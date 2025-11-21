import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './ScheduleEdit.css';

const ScheduleEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        day: '',
        time_start: '',
        time_end: '',
        room: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const rooms = ['Room A1', 'Room A2', 'Lab 1', 'Lab 2', 'Lab 3', 'Lab 4'];

    const fetchSchedule = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/schedules.php?id=${id}`, {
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
                throw new Error('Failed to fetch schedule');
            }

            const data = await response.json();
            if (data.success && data.schedule) {
                setFormData({
                    day: data.schedule.day || '',
                    time_start: data.schedule.time_start || '',
                    time_end: data.schedule.time_end || '',
                    room: data.schedule.room || ''
                });
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching schedule:', error);
            setError('Failed to load schedule data');
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        fetchSchedule();
    }, [fetchSchedule]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/schedules.php?id=${id}`, {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.error || 'Failed to update schedule');
                setSaving(false);
                return;
            }

            if (data.success) {
                navigate('/schedule');
            }
        } catch (error) {
            console.error('Error updating schedule:', error);
            setError('An error occurred while updating schedule');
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
            <div className="form-container">
                <h2>Edit Class Schedule</h2>
                {error && <div className="error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Day</label>
                        <select 
                            name="day" 
                            value={formData.day}
                            onChange={handleChange}
                            required
                        >
                            <option value="">-- Select Day --</option>
                            {days.map(day => (
                                <option key={day} value={day}>{day}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Time Start</label>
                        <input 
                            type="time" 
                            name="time_start" 
                            value={formData.time_start}
                            onChange={handleChange}
                            required 
                        />
                    </div>

                    <div className="form-group">
                        <label>Time End</label>
                        <input 
                            type="time" 
                            name="time_end" 
                            value={formData.time_end}
                            onChange={handleChange}
                            required 
                        />
                    </div>

                    <div className="form-group">
                        <label>Room</label>
                        <select 
                            name="room" 
                            value={formData.room}
                            onChange={handleChange}
                            required
                        >
                            <option value="">-- Select Room --</option>
                            {rooms.map(room => (
                                <option key={room} value={room}>{room}</option>
                            ))}
                        </select>
                    </div>

                    <button type="submit" disabled={saving}>
                        {saving ? 'Updating...' : 'Update Schedule'}
                    </button>
                </form>
                <Link to="/schedule" className="cancel-btn">Cancel</Link>
            </div>
        </div>
    );
};

export default ScheduleEdit;

