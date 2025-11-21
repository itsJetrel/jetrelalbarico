import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './ScheduleFilter.css';

const ScheduleFilter = () => {
    const [yearLevels, setYearLevels] = useState([]);
    const [sections, setSections] = useState([]);
    const [schedule1st, setSchedule1st] = useState([]);
    const [schedule2nd, setSchedule2nd] = useState([]);
    const [filters, setFilters] = useState({
        year_level: '',
        section: ''
    });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchYearLevels = useCallback(async () => {
        try {
            const response = await fetch('http://localhost/Schoolsync/php-backend/api/schedules.php?action=year_levels', {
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
                throw new Error('Failed to fetch year levels');
            }

            const data = await response.json();
            setYearLevels(data.year_levels || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching year levels:', error);
            setLoading(false);
        }
    }, [navigate]);

    const fetchSections = useCallback(async (year) => {
        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/schedules.php?action=sections&year_level=${encodeURIComponent(year)}`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch sections');
            }

            const data = await response.json();
            setSections(data.sections || []);
        } catch (error) {
            console.error('Error fetching sections:', error);
        }
    }, [navigate]);

    const fetchSchedules = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/schedules.php?action=filter&year_level=${encodeURIComponent(filters.year_level)}&section=${encodeURIComponent(filters.section)}`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch schedules');
            }

            const data = await response.json();
            if (data.success) {
                setSchedule1st(data.schedule_1st || []);
                setSchedule2nd(data.schedule_2nd || []);
            }
        } catch (error) {
            console.error('Error fetching schedules:', error);
        }
    }, [filters.year_level, filters.section, navigate]);

    useEffect(() => {
        fetchYearLevels();
    }, [fetchYearLevels]);

    useEffect(() => {
        if (filters.year_level) {
            fetchSections(filters.year_level);
        }
    }, [filters.year_level, fetchSections]);

    useEffect(() => {
        if (filters.year_level && filters.section) {
            fetchSchedules();
        }
    }, [filters.year_level, filters.section, fetchSchedules]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value,
            ...(name === 'year_level' ? { section: '' } : {})
        }));
    };

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main">
                <h2>Class Schedules</h2>

                <form>
                    <label htmlFor="year_level">Year Level:</label><br/>
                    <select 
                        name="year_level" 
                        id="year_level" 
                        value={filters.year_level}
                        onChange={handleFilterChange}
                    >
                        <option value="">-- Select Year Level --</option>
                        {yearLevels.map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                    <br/><br/>

                    {sections.length > 0 && (
                        <>
                            <label htmlFor="section">Section:</label><br/>
                            <select 
                                name="section" 
                                id="section"
                                value={filters.section}
                                onChange={handleFilterChange}
                            >
                                <option value="">-- Select Section --</option>
                                {sections.map(section => (
                                    <option key={section} value={section}>{section}</option>
                                ))}
                            </select>
                        </>
                    )}
                </form>

                {filters.year_level && filters.section && (
                    <>
                        {schedule1st.length > 0 && (
                            <>
                                <h3 style={{marginTop: '20px'}}>1st Semester Schedule - {filters.year_level} {filters.section}</h3>
                                <table>
                                    <thead>
                                        <tr>
                                            <th style={{width: '350px', textAlign: 'center'}}>Subject</th>
                                            <th style={{width: '150px', textAlign: 'center'}}>Day</th>
                                            <th style={{width: '250px', textAlign: 'center'}}>Time</th>
                                            <th style={{width: '150px', textAlign: 'center'}}>Room</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {schedule1st.map((schedule) => (
                                            <tr key={schedule.id}>
                                                <td style={{width: '350px', textAlign: 'center'}}>
                                                    {schedule.subject_code} - {schedule.subject_name}
                                                </td>
                                                <td style={{width: '150px', textAlign: 'center'}}>{schedule.day}</td>
                                                <td style={{width: '250px', textAlign: 'center'}}>
                                                    {schedule.time_start} - {schedule.time_end}
                                                </td>
                                                <td style={{width: '150px', textAlign: 'center'}}>{schedule.room}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </>
                        )}

                        {schedule2nd.length > 0 && (
                            <>
                                <h3 style={{marginTop: '20px'}}>2nd Semester Schedule - {filters.year_level} {filters.section}</h3>
                                <table>
                                    <thead>
                                        <tr>
                                            <th style={{width: '350px', textAlign: 'center'}}>Subject</th>
                                            <th style={{width: '150px', textAlign: 'center'}}>Day</th>
                                            <th style={{width: '250px', textAlign: 'center'}}>Time</th>
                                            <th style={{width: '150px', textAlign: 'center'}}>Room</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {schedule2nd.map((schedule) => (
                                            <tr key={schedule.id}>
                                                <td style={{width: '350px', textAlign: 'center'}}>
                                                    {schedule.subject_code} - {schedule.subject_name}
                                                </td>
                                                <td style={{width: '150px', textAlign: 'center'}}>{schedule.day}</td>
                                                <td style={{width: '250px', textAlign: 'center'}}>
                                                    {schedule.time_start} - {schedule.time_end}
                                                </td>
                                                <td style={{width: '150px', textAlign: 'center'}}>{schedule.room}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </>
                        )}

                        {schedule1st.length === 0 && schedule2nd.length === 0 && (
                            <p>No class schedules found for this section.</p>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ScheduleFilter;

