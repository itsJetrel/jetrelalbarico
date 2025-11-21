import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './StudentForm.css';

const StudentEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        student_id: '',
        full_name: '',
        year_level: '1st',
        section: 'A',
        status: 'Enrolled'
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const fetchStudent = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/students.php?id=${id}`, {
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
                throw new Error('Failed to fetch student');
            }

            const data = await response.json();
            if (data.success && data.student) {
                setFormData({
                    student_id: data.student.student_id || '',
                    full_name: data.student.full_name || '',
                    year_level: data.student.year_level || '1st',
                    section: data.student.section || 'A',
                    status: data.student.status || 'Enrolled'
                });
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching student:', error);
            setError('Failed to load student data');
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        fetchStudent();
    }, [id, fetchStudent]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/students.php?id=${id}`, {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Failed to update student');
                setSaving(false);
                return;
            }

            if (data.success) {
                navigate('/students');
            }
        } catch (error) {
            console.error('Error updating student:', error);
            setError('An error occurred while updating student');
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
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

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main">
                <h2 style={{textAlign: 'center', paddingRight: '190px'}}>Edit Student</h2>
                <div className="form-container">
                    {error && <p style={{color: 'red'}}>{error}</p>}
                    <form onSubmit={handleSubmit}>
                        <label htmlFor="student_id">Student ID:</label>
                        <input 
                            type="text" 
                            id="student_id"
                            name="student_id" 
                            value={formData.student_id}
                            onChange={handleChange}
                            required 
                        />

                        <label htmlFor="full_name">Full Name:</label>
                        <input 
                            type="text" 
                            id="full_name"
                            name="full_name" 
                            value={formData.full_name}
                            onChange={handleChange}
                            required 
                        />

                        <label htmlFor="year_level">Year Level:</label>
                        <select 
                            id="year_level"
                            name="year_level" 
                            value={formData.year_level}
                            onChange={handleChange}
                            required
                        >
                            <option value="1st">1st</option>
                            <option value="2nd">2nd</option>
                            <option value="3rd">3rd</option>
                            <option value="4th">4th</option>
                        </select>

                        <label htmlFor="section">Section:</label>
                        <select 
                            id="section"
                            name="section" 
                            value={formData.section}
                            onChange={handleChange}
                            required
                        >
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="C">C</option>
                            <option value="D">D</option>
                        </select>

                        <label htmlFor="status">Status:</label>
                        <select 
                            id="status"
                            name="status" 
                            value={formData.status}
                            onChange={handleChange}
                            required
                        >
                            <option value="Enrolled">Enrolled</option>
                            <option value="Pending">Pending</option>
                            <option value="Graduated">Graduated</option>
                            <option value="Dropped">Dropped</option>
                        </select>

                        <button type="submit" disabled={saving}>
                            {saving ? 'Updating...' : 'Update'}
                        </button>
                        <button 
                            type="button" 
                            onClick={() => navigate('/students')}
                        >
                            Cancel
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default StudentEdit;

