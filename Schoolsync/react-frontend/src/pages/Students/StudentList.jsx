import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './StudentList.css';

const StudentList = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const fetchStudents = useCallback(async () => {
        try {
            const response = await fetch('http://localhost/Schoolsync/php-backend/api/students.php?action=list', {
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
                throw new Error('Failed to fetch students');
            }

            const data = await response.json();
            setStudents(data.students || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching students:', error);
            setError(error.message);
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchStudents();
    }, [fetchStudents]);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this student?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/students.php?id=${id}`, {
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete student');
            }

            // Refresh the list
            fetchStudents();
        } catch (error) {
            console.error('Error deleting student:', error);
            alert('Failed to delete student');
        }
    };

    if (loading) {
        return (
            <div className="dashboard">
                <Sidebar />
                <div className="main">
                    <h2>Loading...</h2>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard">
                <Sidebar />
                <div className="main">
                    <h2>Error: {error}</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main">
                <h2>Student List</h2>

                <div className="button-row">
                    <Link className="btn" to="/students/add">+ Add New Student</Link>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>Student ID</th>
                            <th>Full Name</th>
                            <th>Year Level</th>
                            <th>Section</th>
                            <th>Status</th>
                            <th style={{width: '100px'}}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((student) => (
                            <tr key={student.id}>
                                <td>{student.student_id}</td>
                                <td>{student.full_name}</td>
                                <td>{student.year_level}</td>
                                <td>{student.section}</td>
                                <td>{student.status}</td>
                                <td className="action-buttons">
                                    <Link to={`/students/edit/${student.id}`}>✏️</Link>
                                    <button onClick={() => handleDelete(student.id)}>🗑</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StudentList;

