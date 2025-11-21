import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './ScheduleCreate.css';

const ScheduleCreate = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        year_level: '',
        subject_code: '',
        subject_name: '',
        semester: '',
        academic_year: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const yearLevels = ['1st', '2nd', '3rd', '4th'];
    const semesters = ['1st', '2nd'];
    
    // Generate academic years
    const academicYears = [];
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 10; i++) {
        const start = currentYear + i;
        const end = start + 1;
        academicYears.push(`${start}-${end}`);
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch('http://localhost/Schoolsync/php-backend/api/schedules.php', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Failed to create schedule');
                setLoading(false);
                return;
            }

            if (data.success) {
                navigate('/schedule/filter');
            }
        } catch (error) {
            console.error('Error creating schedule:', error);
            setError('An error occurred while creating schedule');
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
                <h2>Create Class Schedule</h2>
                {error && <div className="error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Year Level</label>
                        <select 
                            name="year_level" 
                            value={formData.year_level}
                            onChange={handleChange}
                            required
                        >
                            <option value="">-- Select Year Level --</option>
                            {yearLevels.map(yl => (
                                <option key={yl} value={yl}>{yl}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Subject Code</label>
                        <input 
                            type="text" 
                            name="subject_code" 
                            value={formData.subject_code}
                            onChange={handleChange}
                            required 
                        />
                    </div>

                    <div className="form-group">
                        <label>Subject Name</label>
                        <input 
                            type="text" 
                            name="subject_name" 
                            value={formData.subject_name}
                            onChange={handleChange}
                            required 
                        />
                    </div>

                    <div className="form-group">
                        <label>Semester</label>
                        <select 
                            name="semester" 
                            value={formData.semester}
                            onChange={handleChange}
                            required
                        >
                            <option value="">-- Select Semester --</option>
                            {semesters.map(sem => (
                                <option key={sem} value={sem}>{sem}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Academic Year</label>
                        <select 
                            name="academic_year" 
                            value={formData.academic_year}
                            onChange={handleChange}
                            required
                        >
                            <option value="">-- Select Academic Year --</option>
                            {academicYears.map(ay => (
                                <option key={ay} value={ay}>{ay}</option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" className="btn" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Schedule'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ScheduleCreate;

