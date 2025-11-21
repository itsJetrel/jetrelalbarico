import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './StudentForm.css';

const StudentAdd = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        student_id: '',
        full_name: '',
        year_level: '1st',
        section: 'A',
        status: 'Enrolled'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch('http://localhost/Schoolsync/php-backend/api/students.php', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Failed to add student');
                setLoading(false);
                return;
            }

            if (data.success) {
                navigate('/students');
            }
        } catch (error) {
            console.error('Error adding student:', error);
            setError('An error occurred while adding student');
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main">
                <h2 style={{textAlign: 'center', paddingRight: '100px'}}>Add New Student</h2>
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
                        >
                            <option value="Enrolled">Enrolled</option>
                            <option value="Pending">Pending</option>
                            <option value="Graduated">Graduated</option>
                            <option value="Dropped">Dropped</option>
                        </select>

                        <button className="btn" type="submit" disabled={loading}>
                            {loading ? 'Adding...' : 'Add Student'}
                        </button>
                        <button 
                            className="btn cancel-btn" 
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

export default StudentAdd;

