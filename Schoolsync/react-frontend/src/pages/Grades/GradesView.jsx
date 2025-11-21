import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import './GradesView.css';

const GradesView = () => {
    const { studentId } = useParams();
    const navigate = useNavigate();
    const [student, setStudent] = useState(null);
    const [gradesBySemester, setGradesBySemester] = useState({
        '1st Semester': [],
        '2nd Semester': [],
        'Unknown Semester': []
    });
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const fetchStudentGrades = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/grades.php?action=student&student_id=${studentId}`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    navigate('/login');
                    return;
                }
                throw new Error('Failed to fetch student grades');
            }

            const data = await response.json();
            if (data.success) {
                setStudent(data.student);
                setGradesBySemester(data.grades_by_semester || {});
                
                // Initialize form data
                const initialFormData = {};
                Object.values(data.grades_by_semester).forEach(subjects => {
                    subjects.forEach(subject => {
                        initialFormData[subject.subject_code] = {
                            grade: subject.grade || '',
                            status: subject.status || '',
                            subject_name: subject.subject_name || ''
                        };
                    });
                });
                setFormData(initialFormData);
                setLoading(false);
            }
        } catch (error) {
            console.error('Error fetching student grades:', error);
            setError('Failed to load grades');
            setLoading(false);
        }
    }, [studentId, navigate]);

    useEffect(() => {
        if (studentId) {
            fetchStudentGrades();
        }
    }, [studentId, fetchStudentGrades]);

    const handleGradeChange = (subjectCode, field, value) => {
        setFormData(prev => ({
            ...prev,
            [subjectCode]: {
                ...prev[subjectCode],
                [field]: value
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            // Prepare grades data
            const grades = {};
            Object.keys(formData).forEach(subjectCode => {
                const data = formData[subjectCode];
                grades[subjectCode] = {
                    grade: data.grade || '',
                    status: data.status || 'NG',
                    subject_name: data.subject_name || ''
                };
            });

            const response = await fetch('http://localhost/Schoolsync/php-backend/api/grades.php?action=save', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    student_id: parseInt(studentId),
                    grades: grades
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Failed to save grades');
                setSaving(false);
                return;
            }

            if (data.success) {
                alert('Grades successfully saved!');
                // Refresh the data
                fetchStudentGrades();
            }
        } catch (error) {
            console.error('Error saving grades:', error);
            setError('An error occurred while saving grades');
        } finally {
            setSaving(false);
        }
    };

    const handleDownloadCSV = () => {
        const rows = [];
        const headers = ['Subject Code', 'Subject Name', 'Grade', 'Status'];
        rows.push(headers.join(','));

        Object.values(gradesBySemester).forEach(subjects => {
            subjects.forEach(subject => {
                const subjectCode = subject.subject_code;
                const subjectName = subject.subject_name || '';
                const grade = formData[subjectCode]?.grade || subject.grade || '';
                const status = formData[subjectCode]?.status || subject.status || '';

                const escapeCsv = str => `"${String(str).replace(/"/g, '""')}"`;

                rows.push([
                    escapeCsv(subjectCode),
                    escapeCsv(subjectName),
                    escapeCsv(grade),
                    escapeCsv(status)
                ].join(','));
            });
        });

        const csvContent = rows.join('\n');
        const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `grades_${student?.full_name || 'student'}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="grades-view-container">
                <h2>Loading...</h2>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="grades-view-container">
                <h2>Student not found</h2>
            </div>
        );
    }

    const hasSubjects = Object.values(gradesBySemester).some(subjects => subjects.length > 0);

    return (
        <div className="grades-view-container">
            <h2 style={{textAlign: 'center'}}>Grades for {student.full_name}</h2>

            <div className="form-container">
                <button id="downloadCsvBtn" className="btn" type="button" onClick={handleDownloadCSV}>
                    Download Grades CSV
                </button>

                {error && <p style={{color: 'red'}}>{error}</p>}

                <form onSubmit={handleSubmit} id="gradesForm">
                    <input type="hidden" name="student_id" value={studentId} />
                    
                    {['1st Semester', '2nd Semester'].map((semester) => {
                        const subjects = gradesBySemester[semester] || [];
                        if (subjects.length === 0) return null;

                        return (
                            <div key={semester}>
                                <h3>{semester}</h3>
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Subject Code</th>
                                            <th>Subject Name</th>
                                            <th>Grade</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {subjects.map((subject) => {
                                            const subjectCode = subject.subject_code;
                                            const currentData = formData[subjectCode] || {
                                                grade: subject.grade || '',
                                                status: subject.status || '',
                                                subject_name: subject.subject_name || ''
                                            };

                                            return (
                                                <tr key={subjectCode}>
                                                    <td>{subjectCode}</td>
                                                    <td>{subject.subject_name}</td>
                                                    <td>
                                                        <input 
                                                            type="number" 
                                                            step="0.01"
                                                            name={`grades[${subjectCode}][grade]`}
                                                            value={currentData.grade}
                                                            onChange={(e) => handleGradeChange(subjectCode, 'grade', e.target.value)}
                                                            required
                                                        />
                                                        <input 
                                                            type="hidden" 
                                                            name={`grades[${subjectCode}][subject_name]`}
                                                            value={currentData.subject_name}
                                                        />
                                                    </td>
                                                    <td>
                                                        <select 
                                                            name={`grades[${subjectCode}][status]`}
                                                            value={currentData.status}
                                                            onChange={(e) => handleGradeChange(subjectCode, 'status', e.target.value)}
                                                            required
                                                        >
                                                            <option value="Passed">Passed</option>
                                                            <option value="Failed">Failed</option>
                                                            <option value="INC">INC</option>
                                                            <option value="NG">NG</option>
                                                        </select>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        );
                    })}

                    {hasSubjects && (
                        <button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Grades'}
                        </button>
                    )}

                    {!hasSubjects && (
                        <p>No subjects found for this student.</p>
                    )}
                </form>

                <Link className="btn back-link" to="/dashboard">← Back to Dashboard</Link>
            </div>
        </div>
    );
};

export default GradesView;

