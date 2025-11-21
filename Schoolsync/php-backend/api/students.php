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
            getStudents();
        } elseif ($action === 'filter') {
            getFilteredStudents();
        } elseif ($action === 'year_levels') {
            getYearLevels();
        } elseif ($action === 'sections') {
            getSections();
        } elseif (isset($_GET['id'])) {
            getStudent($_GET['id']);
        } else {
            getStudents();
        }
        break;
    case 'POST':
        if (isset($_POST['delete_id'])) {
            deleteStudent($_POST['delete_id']);
        } else {
            createStudent();
        }
        break;
    case 'PUT':
    case 'PATCH':
        updateStudent();
        break;
    case 'DELETE':
        deleteStudentById();
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function getStudents() {
    global $conn;
    $result = $conn->query("SELECT * FROM students ORDER BY id ASC");
    $students = [];
    while ($row = $result->fetch_assoc()) {
        $students[] = $row;
    }
    echo json_encode(['success' => true, 'students' => $students]);
}

function getStudent($id) {
    global $conn;
    $stmt = $conn->prepare("SELECT * FROM students WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    $student = $result->fetch_assoc();
    if ($student) {
        echo json_encode(['success' => true, 'student' => $student]);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Student not found']);
    }
}

function getYearLevels() {
    global $conn;
    $result = $conn->query("SELECT DISTINCT year_level FROM students ORDER BY FIELD(year_level, '1st', '2nd', '3rd', '4th')");
    $year_levels = [];
    while ($row = $result->fetch_assoc()) {
        $year_levels[] = $row['year_level'];
    }
    echo json_encode(['success' => true, 'year_levels' => $year_levels]);
}

function getSections() {
    global $conn;
    $year = $_GET['year'] ?? '';
    if ($year) {
        $stmt = $conn->prepare("SELECT DISTINCT section FROM students WHERE year_level = ?");
        $stmt->bind_param("s", $year);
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

function getFilteredStudents() {
    global $conn;
    $year = $_GET['year'] ?? null;
    $section = $_GET['section'] ?? null;

    if ($year && $section) {
        $stmt = $conn->prepare("SELECT * FROM students WHERE year_level = ? AND section = ?");
        $stmt->bind_param("ss", $year, $section);
        $stmt->execute();
        $result = $stmt->get_result();
        $students = [];
        while ($row = $result->fetch_assoc()) {
            $students[] = $row;
        }
        echo json_encode(['success' => true, 'students' => $students]);
    } else {
        http_response_code(400);
        echo json_encode(['error' => 'Year level and section are required']);
    }
}

function createStudent() {
    global $conn;
    $data = json_decode(file_get_contents('php://input'), true);
    
    $student_id = $data['student_id'] ?? '';
    $full_name = $data['full_name'] ?? '';
    $year_level = $data['year_level'] ?? '';
    $section = $data['section'] ?? '';
    $status = $data['status'] ?? '';

    if (empty($student_id) || empty($full_name) || empty($year_level) || empty($section)) {
        http_response_code(400);
        echo json_encode(['error' => 'All fields are required']);
        return;
    }

    $stmt = $conn->prepare("INSERT INTO students (student_id, full_name, year_level, section, status) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", $student_id, $full_name, $year_level, $section, $status);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Student created successfully', 'id' => $conn->insert_id]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to create student']);
    }
}

function updateStudent() {
    global $conn;
    $data = json_decode(file_get_contents('php://input'), true);
    $id = $_GET['id'] ?? $data['id'] ?? null;

    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Student ID is required']);
        return;
    }

    $student_id = $data['student_id'] ?? '';
    $full_name = $data['full_name'] ?? '';
    $year_level = $data['year_level'] ?? '';
    $section = $data['section'] ?? '';
    $status = $data['status'] ?? '';

    $stmt = $conn->prepare("UPDATE students SET student_id=?, full_name=?, year_level=?, section=?, status=? WHERE id=?");
    $stmt->bind_param("sssssi", $student_id, $full_name, $year_level, $section, $status, $id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Student updated successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update student']);
    }
}

function deleteStudent($id) {
    deleteStudentById($id);
}

function deleteStudentById() {
    global $conn;
    $id = $_GET['id'] ?? $_POST['delete_id'] ?? null;

    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Student ID is required']);
        return;
    }

    $stmt = $conn->prepare("DELETE FROM students WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Student deleted successfully']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to delete student']);
    }
}
?>

