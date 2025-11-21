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

try {
    // Fetch total number of students
    $studentQuery = $conn->query("SELECT COUNT(*) as total FROM students");
    $studentRow = $studentQuery->fetch_assoc();
    $studentCount = $studentRow['total'];

    // Fetch total number of schedules
    $scheduleQuery = $conn->query("SELECT COUNT(*) as total FROM class_schedules");
    $scheduleRow = $scheduleQuery->fetch_assoc();
    $scheduleCount = $scheduleRow['total'];

    // Count grades
    $gradesResult = $conn->query("SELECT COUNT(*) AS total FROM student_grades");
    $gradesRow = $gradesResult->fetch_assoc();
    $gradesCount = $gradesRow['total'];

    // Return JSON response
    echo json_encode([
        'success' => true,
        'studentCount' => (int)$studentCount,
        'scheduleCount' => (int)$scheduleCount,
        'gradesCount' => (int)$gradesCount
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
}
?>
