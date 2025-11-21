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
        if ($action === 'list') {
            getSchedules();
        } elseif ($action === 'filter') {
            getFilteredSchedules();
        } elseif ($action === 'year_levels') {
            getYearLevels();
        } elseif ($action === 'sections') {
            getSections();
        } elseif (isset($_GET['id'])) {
            getSchedule($_GET['id']);
        } else {
            getSchedules();
        }
        break;
    case 'POST':
        createSchedule();
        break;
    case 'PUT':
    case 'PATCH':
        updateSchedule();
        break;
    case 'DELETE':
        deleteSchedule();
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getSchedules() {
    global $conn;
    $sort = $_GET['sort'] ?? 'day';
    $order_by = ($sort === 'year')
        ? "year_level, section, semester, day, time_start"
        : "day, time_start, room";

    $result = $conn->query("SELECT * FROM class_schedules ORDER BY $order_by");
    $schedules = [];
    
    while ($row = $result->fetch_assoc()) {
        $schedules[] = $row;
    }

    // Detect conflicts
    $conflicts = [];
    for ($i = 0; $i < count($schedules); $i++) {
        for ($j = $i + 1; $j < count($schedules); $j++) {
            $a = $schedules[$i];
            $b = $schedules[$j];
            if (
                $a['room'] === $b['room'] &&
                $a['day'] === $b['day'] &&
                $a['semester'] === $b['semester'] &&
                $a['academic_year'] === $b['academic_year'] &&
                $a['time_start'] < $b['time_end'] &&
                $a['time_end'] > $b['time_start']
            ) {
                $conflicts[$a['id']] = true;
                $conflicts[$b['id']] = true;
            }
        }
    }

    echo json_encode([
        'success' => true,
        'schedules' => $schedules,
        'conflicts' => array_keys($conflicts)
    ]);
}

function getSchedule($id) {
    global $conn;
    $stmt = $conn->prepare("SELECT * FROM class_schedules WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    $schedule = $result->fetch_assoc();
    
    if ($schedule) {
        echo json_encode(['success' => true, 'schedule' => $schedule]);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Schedule not found']);
    }
}

function getYearLevels() {
    global $conn;
    $result = $conn->query("SELECT DISTINCT year_level FROM class_schedules ORDER BY year_level ASC");
    $year_levels = [];
    while ($row = $result->fetch_assoc()) {
        $year_levels[] = $row['year_level'];
    }
    echo json_encode(['success' => true, 'year_levels' => $year_levels]);
}

function getSections() {
    global $conn;
    $year_level = $_GET['year_level'] ?? '';
    if ($year_level) {
        $stmt = $conn->prepare("SELECT DISTINCT section FROM class_schedules WHERE year_level = ? ORDER BY section ASC");
        $stmt->bind_param("s", $year_level);
        $stmt->execute();
        $result = $stmt->get_result();
        $sections = [];
        while ($row = $result->fetch_assoc()) {
            $sections[] = $row['section'];
        }
        echo json_encode(['success' => true, 'sections' => $sections]);
    } else {
        http_response_code(400);
        echo json_encode(['error' => 'Year level is required']);
    }
}

function getFilteredSchedules() {
    global $conn;
    $year_level = $_GET['year_level'] ?? '';
    $section = $_GET['section'] ?? '';

    if ($year_level && $section) {
        $stmt = $conn->prepare("SELECT * FROM class_schedules WHERE year_level = ? AND section = ? ORDER BY day, time_start");
        $stmt->bind_param("ss", $year_level, $section);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $schedule_1st = [];
        $schedule_2nd = [];
        
        while ($row = $result->fetch_assoc()) {
            if (strtolower($row['semester']) === '1st') {
                $schedule_1st[] = $row;
            } elseif (strtolower($row['semester']) === '2nd') {
                $schedule_2nd[] = $row;
            }
        }
        
        echo json_encode([
            'success' => true,
            'schedule_1st' => $schedule_1st,
            'schedule_2nd' => $schedule_2nd
        ]);
    } else {
        http_response_code(400);
        echo json_encode(['error' => 'Year level and section are required']);
    }
}

function createSchedule() {
    global $conn;
    $data = json_decode(file_get_contents('php://input'), true);
    
    $year_level = $data['year_level'] ?? '';
    $subject_code = trim($data['subject_code'] ?? '');
    $subject_name = trim($data['subject_name'] ?? '');
    $semester = $data['semester'] ?? '';
    $academic_year = $data['academic_year'] ?? '';
    $day = $data['day'] ?? '';
    $time_start = $data['time_start'] ?? '';
    $time_end = $data['time_end'] ?? '';
    $room = $data['room'] ?? '';

    if (empty($year_level) || empty($subject_code) || empty($subject_name) || empty($semester) || empty($academic_year)) {
        http_response_code(400);
        echo json_encode(['error' => 'Required fields are missing']);
        return;
    }

    // Check if subject exists in subjects table, insert if not
    $check_subject = $conn->prepare("SELECT subject_code FROM subjects WHERE subject_code = ?");
    $check_subject->bind_param("s", $subject_code);
    $check_subject->execute();
    $subject_result = $check_subject->get_result();

    if ($subject_result->num_rows === 0) {
        $insert_subject = $conn->prepare("INSERT INTO subjects (subject_code, subject_name, semester) VALUES (?, ?, ?)");
        $insert_subject->bind_param("sss", $subject_code, $subject_name, $semester);
        $insert_subject->execute();
    }

    // Default all year levels to A-D sections
    $sections = ['A', 'B', 'C', 'D'];
    $created = [];

    foreach ($sections as $section) {
        // Check for duplicates
        $check_stmt = $conn->prepare("SELECT id FROM class_schedules WHERE year_level = ? AND section = ? AND subject_code = ? AND semester = ? AND academic_year = ?");
        $check_stmt->bind_param("sssss", $year_level, $section, $subject_code, $semester, $academic_year);
        $check_stmt->execute();
        $result = $check_stmt->get_result();

        if ($result->num_rows === 0) {
            $stmt = $conn->prepare("INSERT INTO class_schedules (year_level, section, subject_code, subject_name, semester, academic_year, day, time_start, time_end, room)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->bind_param("ssssssssss", $year_level, $section, $subject_code, $subject_name, $semester, $academic_year, $day, $time_start, $time_end, $room);
            
            if ($stmt->execute()) {
                $created[] = $conn->insert_id;
            }
        }
    }

    if (!empty($created)) {
        echo json_encode(['success' => true, 'message' => 'Schedules created successfully', 'ids' => $created]);
    } else {
        http_response_code(400);
        echo json_encode(['error' => 'All schedules already exist']);
    }
}

function updateSchedule() {
    global $conn;
    $data = json_decode(file_get_contents('php://input'), true);
    $id = $_GET['id'] ?? $data['id'] ?? null;

    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Schedule ID is required']);
        return;
    }

    $day = $data['day'] ?? '';
    $time_start = $data['time_start'] ?? '';
    $time_end = $data['time_end'] ?? '';
    $room = $data['room'] ?? '';

    if (empty($day) || empty($time_start) || empty($time_end) || empty($room)) {
        http_response_code(400);
        echo json_encode(['error' => 'All fields are required']);
        return;
    }

    $stmt = $conn->prepare("UPDATE class_schedules SET day=?, time_start=?, time_end=?, room=? WHERE id=?");
    $stmt->bind_param("ssssi", $day, $time_start, $time_end, $room, $id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Schedule updated successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update schedule']);
    }
}

function deleteSchedule() {
    global $conn;
    $id = $_GET['id'] ?? null;

    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Schedule ID is required']);
        return;
    }

    $stmt = $conn->prepare("DELETE FROM class_schedules WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Schedule deleted successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete schedule']);
    }
}
?>

