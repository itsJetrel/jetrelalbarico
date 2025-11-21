# API Test Commands (cURL)

Use these commands to test all API endpoints. Replace `http://localhost/php-backend` with your actual server URL.

## Base URL
```
BASE_URL=http://localhost/php-backend
```

## Authentication Endpoints

### 1. Login
```bash
curl -X POST "$BASE_URL/api/auth.php?action=login" \
  -H "Content-Type: application/json" \
  -H "Access-Control-Allow-Origin: *" \
  -d '{"username":"admin","password":"admin123"}' \
  -c cookies.txt
```

### 2. Logout
```bash
curl -X POST "$BASE_URL/api/auth.php?action=logout" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 3. Check Authentication Status
```bash
curl -X GET "$BASE_URL/api/auth.php?action=check" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 4. Change Password
```bash
curl -X POST "$BASE_URL/api/auth.php?action=change_password" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token" \
  -b cookies.txt \
  -d '{"current_password":"oldpass","new_password":"newpass"}'
```

### 5. OPTIONS Preflight Request
```bash
curl -X OPTIONS "$BASE_URL/api/auth.php?action=login" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type"
```

---

## Dashboard Endpoints

### 1. Get Dashboard Summary
```bash
curl -X GET "$BASE_URL/api/dashboard_summary.php" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 2. OPTIONS Preflight
```bash
curl -X OPTIONS "$BASE_URL/api/dashboard_summary.php" \
  -H "Access-Control-Request-Method: GET"
```

---

## Students Endpoints

### 1. Get All Students (List)
```bash
curl -X GET "$BASE_URL/api/students.php?action=list" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 2. Get Single Student
```bash
curl -X GET "$BASE_URL/api/students.php?id=1" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 3. Get Year Levels
```bash
curl -X GET "$BASE_URL/api/students.php?action=year_levels" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 4. Get Sections for Year Level
```bash
curl -X GET "$BASE_URL/api/students.php?action=sections&year=1st" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 5. Get Filtered Students
```bash
curl -X GET "$BASE_URL/api/students.php?action=filter&year=1st&section=A" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 6. Create Student
```bash
curl -X POST "$BASE_URL/api/students.php" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "student_id":"ST001",
    "full_name":"John Doe",
    "year_level":"1st",
    "section":"A",
    "status":"Enrolled"
  }'
```

### 7. Update Student
```bash
curl -X PUT "$BASE_URL/api/students.php?id=1" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "student_id":"ST001",
    "full_name":"John Doe Updated",
    "year_level":"2nd",
    "section":"B",
    "status":"Enrolled"
  }'
```

### 8. Delete Student
```bash
curl -X DELETE "$BASE_URL/api/students.php?id=1" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

---

## Schedules Endpoints

### 1. Get All Schedules (List)
```bash
curl -X GET "$BASE_URL/api/schedules.php?action=list&sort=day" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 2. Get Schedules Sorted by Year
```bash
curl -X GET "$BASE_URL/api/schedules.php?action=list&sort=year" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 3. Get Single Schedule
```bash
curl -X GET "$BASE_URL/api/schedules.php?id=1" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 4. Get Year Levels
```bash
curl -X GET "$BASE_URL/api/schedules.php?action=year_levels" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 5. Get Sections for Year Level
```bash
curl -X GET "$BASE_URL/api/schedules.php?action=sections&year_level=1st" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 6. Get Filtered Schedules
```bash
curl -X GET "$BASE_URL/api/schedules.php?action=filter&year_level=1st&section=A" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 7. Create Schedule (Creates for all sections A-D)
```bash
curl -X POST "$BASE_URL/api/schedules.php" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "year_level":"1st",
    "subject_code":"CS101",
    "subject_name":"Introduction to Computer Science",
    "semester":"1st",
    "academic_year":"2024-2025",
    "day":"Monday",
    "time_start":"08:00",
    "time_end":"09:30",
    "room":"Room A1"
  }'
```

### 8. Update Schedule
```bash
curl -X PUT "$BASE_URL/api/schedules.php?id=1" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "day":"Tuesday",
    "time_start":"10:00",
    "time_end":"11:30",
    "room":"Lab 1"
  }'
```

### 9. Delete Schedule
```bash
curl -X DELETE "$BASE_URL/api/schedules.php?id=1" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

---

## Grades Endpoints

### 1. Get Grades Summary
```bash
curl -X GET "$BASE_URL/api/grades.php?action=summary" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 2. Get Grades Summary with Filters
```bash
curl -X GET "$BASE_URL/api/grades.php?action=summary&year_level=1st&section=A" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 3. Get Student Grades
```bash
curl -X GET "$BASE_URL/api/grades.php?action=student&student_id=1" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 4. Save/Update Student Grades (Multiple)
```bash
curl -X POST "$BASE_URL/api/grades.php?action=save" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "student_id":1,
    "grades":{
      "CS101":{
        "grade":"95",
        "status":"Passed",
        "subject_name":"Introduction to Computer Science"
      },
      "CS102":{
        "grade":"88",
        "status":"Passed",
        "subject_name":"Data Structures"
      }
    }
  }'
```

### 5. Create Single Grade
```bash
curl -X POST "$BASE_URL/api/grades.php" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "student_id":1,
    "subject_code":"CS101",
    "grade":"95",
    "status":"Passed"
  }'
```

### 6. Update Grade
```bash
curl -X PUT "$BASE_URL/api/grades.php?id=1" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "subject_code":"CS101",
    "grade":"96",
    "status":"Passed"
  }'
```

### 7. Delete Grade
```bash
curl -X DELETE "$BASE_URL/api/grades.php?id=1" \
  -H "Content-Type: application/json" \
  -b cookies.txt
```

### 8. Download Grades CSV
```bash
curl -X GET "$BASE_URL/api/grades.php?action=download_csv&year_level=1st&section=A" \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -o grades_summary.csv
```

---

## Testing Notes

1. **Session Management**: Most endpoints require authentication. Use `-c cookies.txt` to save cookies on login, then use `-b cookies.txt` for subsequent requests.

2. **CORS**: All endpoints include CORS headers allowing requests from any origin (`*`).

3. **Error Responses**: All endpoints return JSON with either:
   - Success: `{"success": true, ...}`
   - Error: `{"error": "Error message"}`

4. **Authentication**: Endpoints that require authentication return `401 Unauthorized` if session is not valid.

5. **Validation**: Endpoints validate required fields and return `400 Bad Request` for invalid data.

---

## Quick Test Script

Save this as `test_api.sh` (Linux/Mac) or `test_api.bat` (Windows):

```bash
#!/bin/bash
BASE_URL="http://localhost/php-backend"

# Login first
echo "Testing Login..."
curl -X POST "$BASE_URL/api/auth.php?action=login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  -c cookies.txt

echo -e "\n\nTesting Dashboard Summary..."
curl -X GET "$BASE_URL/api/dashboard_summary.php" \
  -H "Content-Type: application/json" \
  -b cookies.txt

echo -e "\n\nTesting Students List..."
curl -X GET "$BASE_URL/api/students.php?action=list" \
  -H "Content-Type: application/json" \
  -b cookies.txt

echo -e "\n\nTesting Schedules List..."
curl -X GET "$BASE_URL/api/schedules.php?action=list&sort=day" \
  -H "Content-Type: application/json" \
  -b cookies.txt

echo -e "\n\nTesting Grades Summary..."
curl -X GET "$BASE_URL/api/grades.php?action=summary" \
  -H "Content-Type: application/json" \
  -b cookies.txt

echo -e "\n\nDone!"
```

---

## Windows PowerShell Test Script

Save this as `test_api.ps1`:

```powershell
$baseUrl = "http://localhost/php-backend"
$cookiesFile = "cookies.txt"

Write-Host "Testing Login..."
Invoke-WebRequest -Uri "$baseUrl/api/auth.php?action=login" `
  -Method POST `
  -ContentType "application/json" `
  -Body '{"username":"admin","password":"admin123"}' `
  -SessionVariable session

Write-Host "`nTesting Dashboard Summary..."
Invoke-WebRequest -Uri "$baseUrl/api/dashboard_summary.php" `
  -Method GET `
  -WebSession $session

Write-Host "`nDone!"
```

