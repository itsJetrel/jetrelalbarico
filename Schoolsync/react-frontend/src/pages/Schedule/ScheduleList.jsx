import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './ScheduleList.css';

const ScheduleList = () => {
    const [schedules, setSchedules] = useState([]);
    const [conflicts, setConflicts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const sort = searchParams.get('sort') || 'day';

    const fetchSchedules = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/schedules.php?action=list&sort=${sort}`, {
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
                throw new Error('Failed to fetch schedules');
            }

            const data = await response.json();
            if (data.success) {
                setSchedules(data.schedules || []);
                setConflicts(data.conflicts || []);
                setLoading(false);
            }
        } catch (error) {
            console.error('Error fetching schedules:', error);
            setLoading(false);
        }
    }, [sort, navigate]);

    useEffect(() => {
        fetchSchedules();
    }, [fetchSchedules]);

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this schedule?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/schedules.php?id=${id}`, {
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete schedule');
            }

            // Refresh the list
            fetchSchedules();
        } catch (error) {
            console.error('Error deleting schedule:', error);
            alert('Failed to delete schedule');
        }
    };

    const toggleSort = () => {
        const newSort = sort === 'year' ? 'day' : 'year';
        setSearchParams({ sort: newSort });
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
                <Link className="btn" to="/schedule/create">+ Add New Subjects and Schedule</Link>
                
                <h2>
                    All Class Schedules
                    <button className="sort-btn" onClick={toggleSort}>
                        Sort by {sort === 'year' ? 'Day & Time' : 'Year & Section'}
                    </button>
                </h2>

                <table>
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Day</th>
                            <th>Time</th>
                            <th>Room</th>
                            <th>Year</th>
                            <th>Section</th>
                            <th>Semester</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {schedules.map((schedule) => (
                            <tr 
                                key={schedule.id}
                                className={conflicts.includes(schedule.id) ? 'conflict' : ''}
                            >
                                <td>{schedule.subject_code} - {schedule.subject_name}</td>
                                <td>{schedule.day}</td>
                                <td>{schedule.time_start} - {schedule.time_end}</td>
                                <td>{schedule.room}</td>
                                <td>{schedule.year_level}</td>
                                <td>{schedule.section}</td>
                                <td>{schedule.semester}</td>
                                <td className="actions">
                                    <Link 
                                        to={`/schedule/edit/${schedule.id}`} 
                                        className="btn-action edit"
                                    >
                                        ✏️
                                    </Link>
                                    <button 
                                        onClick={() => handleDelete(schedule.id)}
                                        className="btn-action delete"
                                    >
                                        🗑
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ScheduleList;

