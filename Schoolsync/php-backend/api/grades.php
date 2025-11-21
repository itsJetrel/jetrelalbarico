<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Check if user is authenticated
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

require_once '../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

switch ($method) {
    case 'GET':
        if ($action === 'summary') {
            getGradesSummary();
        } elseif ($action === 'student') {
            getStudentGrades();
        } elseif ($action === 'download_csv') {
            downloadGradesCSV();
        } else {
            getGradesSummary();
        }
        break;
    case 'POST':
        if ($action === 'save') {
            saveStudentGrades();
        } else {
            createGrade();
        }
        break;
    case 'PUT':
    case 'PATCH':
        updateGrade();
        break;
    case 'DELETE':
        deleteGrade();
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getGradesSummary() {
    global $conn;
    $filter_year = $_GET['year_level'] ?? '';
    $filter_section = $_GET['section'] ?? '';

    $query = "
        SELECT 
            s.id AS student_id,
            s.student_id AS student_id_number,
            s.full_name,
            s.year_level,
            s.section,
            ROUND(AVG(CASE WHEN sg.grade IS NOT NULL THEN sg.grade END), 2) AS avg_grade
        FROM students s
        LEFT JOIN student_grades sg ON sg.student_id = s.id
        WHERE 1 = 1
    ";

    $params = [];
    $types = '';

    if ($filter_year) {
        $query .= " AND s.year_level = ?";
        $params[] = $filter_year;
        $types .= 's';
    }
    if ($filter_section) {
        $query .= " AND s.section = ?";
        $params[] = $filter_section;
        $types .= 's';
    }
    $query .= " GROUP BY s.id ORDER BY s.year_level ASC, s.section ASC, s.full_name ASC";

    $stmt = $conn->prepare($query);
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();
    
    $students = [];
    while ($row = $result->fetch_assoc()) {
        $students[] = [
            'student_id' => $row['student_id'],
            'student_id_number' => $row['student_id_number'],
            'full_name' => $row['full_name'],
            'year_level' => $row['year_level'],
            'section' => $row['section'],
            'avg_grade' => is_numeric($row['avg_grade']) ? $row['avg_grade'] : null
        ];
    }
    
    echo json_encode(['success' => true, 'students' => $students]);
}

function getStudentGrades() {
    global $conn;
    $student_id = $_GET['student_id'] ?? null;

    if (!$student_id) {
        http_response_code(400);
        echo json_encode(['error' => 'Student ID is required']);
        return;
    }

    // Get student info
    $student_stmt = $conn->prepare("SELECT id, full_name, year_level, section FROM students WHERE id = ?");
    $student_stmt->bind_param("i", $student_id);
    $student_stmt->execute();
    $student_result = $student_stmt->get_result();
    $student = $student_result->fetch_assoc();

    if (!$student) {
        http_response_code(404);
        echo json_encode(['error' => 'Student not found']);
        return;
    }

    $year_level = $student['year_level'];
    $section = $student['section'];

    // Get grades grouped by semester
    $query = "
        SELECT 
            cs.subject_code,
            cs.subject_name,
            cs.semester,
            sg.grade,
            sg.status,
            sg.id as grade_id
        FROM class_schedules cs
        LEFT JOIN student_grades sg 
            ON sg.subject_code = cs.subject_code AND sg.student_id = ?
        WHERE cs.year_level = ? AND cs.section = ?
        ORDER BY cs.semester, cs.subject_name
    ";
    
    $stmt = $conn->prepare($query);
    $stmt->bind_param("iss", $student_id, $year_level, $section);
    $stmt->execute();
    $result = $stmt->get_result();

    $grades_by_semester = [
        '1st Semester' => [],
        '2nd Semester' => [],
        'Unknown Semester' => []
    ];

    function normalizeSemester($sem) {
        $sem = strtolower(trim($sem));
        if (in_array($sem, ['1st', '1st semester', 'first', '1', '1st sem'])) return '1st Semester';
        if (in_array($sem, ['2nd', '2nd semester', 'second', '2', '2nd sem'])) return '2nd Semester';
        return 'Unknown Semester';
    }

    while ($row = $result->fetch_assoc()) {
        $normalized_sem = normalizeSemester($row['semester']);
        $grades_by_semester[$normalized_sem][] = $row;
    }

    echo json_encode([
        'success' => true,
        'student' => $student,
        'grades_by_semester' => $grades_by_semester
    ]);
}

function saveStudentGrades() {
    global $conn;
    $data = json_decode(file_get_contents('php://input'), true);
    
    $student_id = $data['student_id'] ?? null;
    $grades = $data['grades'] ?? [];

    if (!$student_id || empty($grades)) {
        http_response_code(400);
        echo json_encode(['error' => 'Student ID and grades are required']);
        return;
    }

    foreach ($grades as $subject_code => $gradeData) {
        $grade_raw = trim($gradeData['grade'] ?? '');
        $status = trim($gradeData['status'] ?? 'NG');
        $subject_name = trim($gradeData['subject_name'] ?? '');

        $grade = ($grade_raw === '') ? null : floatval($grade_raw);

        // Check if grade record already exists
        $check_stmt = $conn->prepare("SELECT id FROM student_grades WHERE student_id = ? AND subject_code = ?");
        $check_stmt->bind_param("is", $student_id, $subject_code);
        $check_stmt->execute();
        $check_result = $check_stmt->get_result();

        // Get semester from class_schedules
        $sem_stmt = $conn->prepare("SELECT semester FROM class_schedules WHERE subject_code = ? LIMIT 1");
        $sem_stmt->bind_param("s", $subject_code);
        $sem_stmt->execute();
        $sem_result = $sem_stmt->get_result();
        $sem_row = $sem_result->fetch_assoc();
        $semester = $sem_row ? $sem_row['semester'] : '';

        if ($check_result->num_rows > 0) {
            // Update existing
            if ($grade === null) {
                $update_stmt = $conn->prepare("UPDATE student_grades SET grade = NULL, status = ? WHERE student_id = ? AND subject_code = ?");
                $update_stmt->bind_param("sis", $status, $student_id, $subject_code);
            } else {
                $update_stmt = $conn->prepare("UPDATE student_grades SET grade = ?, status = ? WHERE student_id = ? AND subject_code = ?");
                $update_stmt->bind_param("dsis", $grade, $status, $student_id, $subject_code);
            }
            $update_stmt->execute();
            $update_stmt->close();
        } else {
            // Insert new
            if ($grade === null) {
                $insert_stmt = $conn->prepare("INSERT INTO student_grades (student_id, subject_code, grade, status, semester) VALUES (?, ?, NULL, ?, ?)");
                $insert_stmt->bind_param("isss", $student_id, $subject_code, $status, $semester);
            } else {
                $insert_stmt = $conn->prepare("INSERT INTO student_grades (student_id, subject_code, grade, status, semester) VALUES (?, ?, ?, ?, ?)");
                $insert_stmt->bind_param("isdss", $student_id, $subject_code, $grade, $status, $semester);
            }
            $insert_stmt->execute();
            $insert_stmt->close();
        }

        $check_stmt->close();
    }

    echo json_encode(['success' => true, 'message' => 'Grades saved successfully']);
}

function createGrade() {
    global $conn;
    $data = json_decode(file_get_contents('php://input'), true);
    
    $student_id = $data['student_id'] ?? null;
    $subject_code = $data['subject_code'] ?? '';
    $grade = $data['grade'] ?? null;
    $status = $data['status'] ?? 'NG';

    if (!$student_id || empty($subject_code)) {
        http_response_code(400);
        echo json_encode(['error' => 'Student ID and subject code are required']);
        return;
    }

    // Get semester from class_schedules
    $sem_stmt = $conn->prepare("SELECT semester FROM class_schedules WHERE subject_code = ? LIMIT 1");
    $sem_stmt->bind_param("s", $subject_code);
    $sem_stmt->execute();
    $sem_result = $sem_stmt->get_result();
    $sem_row = $sem_result->fetch_assoc();
    $semester = $sem_row ? $sem_row['semester'] : '';

    // Check if grade already exists
    $check_stmt = $conn->prepare("SELECT id FROM student_grades WHERE student_id = ? AND subject_code = ?");
    $check_stmt->bind_param("is", $student_id, $subject_code);
    $check_stmt->execute();
    $check_result = $check_stmt->get_result();

    if ($check_result->num_rows > 0) {
        http_response_code(400);
        echo json_encode(['error' => 'Grade for this subject already exists']);
        return;
    }

    if ($grade === null || $grade === '') {
        $insert_stmt = $conn->prepare("INSERT INTO student_grades (student_id, subject_code, grade, status, semester) VALUES (?, ?, NULL, ?, ?)");
        $insert_stmt->bind_param("isss", $student_id, $subject_code, $status, $semester);
    } else {
        $insert_stmt = $conn->prepare("INSERT INTO student_grades (student_id, subject_code, grade, status, semester) VALUES (?, ?, ?, ?, ?)");
        $insert_stmt->bind_param("isdss", $student_id, $subject_code, $grade, $status, $semester);
    }
    
    if ($insert_stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Grade created successfully', 'id' => $conn->insert_id]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to create grade']);
    }
}

function updateGrade() {
    global $conn;
    $data = json_decode(file_get_contents('php://input'), true);
    $id = $_GET['id'] ?? $data['id'] ?? null;

    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Grade ID is required']);
        return;
    }

    $subject_code = $data['subject_code'] ?? '';
    $grade = $data['grade'] ?? null;
    $status = $data['status'] ?? 'NG';

    // Get semester from class_schedules
    $sem_stmt = $conn->prepare("SELECT semester FROM class_schedules WHERE subject_code = ? LIMIT 1");
    $sem_stmt->bind_param("s", $subject_code);
    $sem_stmt->execute();
    $sem_result = $sem_stmt->get_result();
    $sem_row = $sem_result->fetch_assoc();
    $semester = $sem_row ? $sem_row['semester'] : '';

    if ($grade === null || $grade === '') {
        $update_stmt = $conn->prepare("UPDATE student_grades SET subject_code = ?, grade = NULL, status = ?, semester = ? WHERE id = ?");
        $update_stmt->bind_param("sssi", $subject_code, $status, $semester, $id);
    } else {
        $update_stmt = $conn->prepare("UPDATE student_grades SET subject_code = ?, grade = ?, status = ?, semester = ? WHERE id = ?");
        $update_stmt->bind_param("sdssi", $subject_code, $grade, $status, $semester, $id);
    }
    
    if ($update_stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Grade updated successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update grade']);
    }
}

function deleteGrade() {
    global $conn;
    $id = $_GET['id'] ?? null;

    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Grade ID is required']);
        return;
    }

    // Get student_id before deleting
    $stmt = $conn->prepare("SELECT student_id FROM student_grades WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    $grade = $result->fetch_assoc();

    if (!$grade) {
        http_response_code(404);
        echo json_encode(['error' => 'Grade not found']);
        return;
    }

    $delete_stmt = $conn->prepare("DELETE FROM student_grades WHERE id = ?");
    $delete_stmt->bind_param("i", $id);
    
    if ($delete_stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Grade deleted successfully', 'student_id' => $grade['student_id']]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete grade']);
    }
}

function downloadGradesCSV() {
    global $conn;
    $filter_year = $_GET['year_level'] ?? '';
    $filter_section = $_GET['section'] ?? '';

    // Same query as getGradesSummary
    $query = "
        SELECT 
            s.id AS student_id,
            s.student_id AS student_id_number,
            s.full_name,
            s.year_level,
            s.section,
            ROUND(AVG(CASE WHEN sg.grade IS NOT NULL THEN sg.grade END), 2) AS avg_grade
        FROM students s
        LEFT JOIN student_grades sg ON sg.student_id = s.id
        WHERE 1 = 1
    ";

    $params = [];
    $types = '';

    if ($filter_year) {
        $query .= " AND s.year_level = ?";
        $params[] = $filter_year;
        $types .= 's';
    }
    if ($filter_section) {
        $query .= " AND s.section = ?";
        $params[] = $filter_section;
        $types .= 's';
    }
    $query .= " GROUP BY s.id ORDER BY s.year_level ASC, s.section ASC, s.full_name ASC";

    $stmt = $conn->prepare($query);
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    $stmt->execute();
    $result = $stmt->get_result();

    header('Content-Type: text/csv');
    header('Content-Disposition: attachment;filename="grades_summary.csv"');

    $output = fopen('php://output', 'w');
    fputcsv($output, ['Student ID', 'Full Name', 'Year Level', 'Section', 'Average Grade']);

    while ($row = $result->fetch_assoc()) {
        $avg = is_numeric($row['avg_grade']) ? $row['avg_grade'] : 'NG';
        fputcsv($output, [
            $row['student_id_number'],
            $row['full_name'],
            $row['year_level'],
            $row['section'],
            $avg
        ]);
    }

    fclose($output);
    exit;
}
?>

