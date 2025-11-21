import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './GradesSummary.css';

const GradesSummary = () => {
    const [yearLevels, setYearLevels] = useState([]);
    const [sections, setSections] = useState([]);
    const [students, setStudents] = useState([]);
    const [filters, setFilters] = useState({
        year_level: '',
        section: ''
    });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchYearLevels = useCallback(async () => {
        try {
            const response = await fetch('http://localhost/Schoolsync/php-backend/api/students.php?action=year_levels', {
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
        } catch (error) {
            console.error('Error fetching year levels:', error);
        }
    }, [navigate]);

    const fetchSections = useCallback(async (year) => {
        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/students.php?action=sections&year=${encodeURIComponent(year)}`, {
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
    }, []);

    const fetchGradesSummary = useCallback(async () => {
        setLoading(true);
        try {
            let url = 'http://localhost/Schoolsync/php-backend/api/grades.php?action=summary';
            if (filters.year_level) {
                url += `&year_level=${encodeURIComponent(filters.year_level)}`;
            }
            if (filters.section) {
                url += `&section=${encodeURIComponent(filters.section)}`;
            }

            const response = await fetch(url, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch grades summary');
            }

            const data = await response.json();
            setStudents(data.students || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching grades summary:', error);
            setLoading(false);
        }
    }, [filters.year_level, filters.section]);

    useEffect(() => {
        fetchYearLevels();
        if (filters.year_level) {
            fetchSections(filters.year_level);
        }
        if (filters.year_level || filters.section) {
            fetchGradesSummary();
        }
    }, [filters, fetchYearLevels, fetchSections, fetchGradesSummary]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value,
            ...(name === 'year_level' ? { section: '' } : {})
        }));
    };

    const handleDownloadCSV = async () => {
        try {
            let url = 'http://localhost/Schoolsync/php-backend/api/grades.php?action=download_csv';
            if (filters.year_level) {
                url += `&year_level=${encodeURIComponent(filters.year_level)}`;
            }
            if (filters.section) {
                url += `&section=${encodeURIComponent(filters.section)}`;
            }

            const response = await fetch(url, {
                method: 'GET',
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error('Failed to download CSV');
            }

            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = 'grades_summary.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error('Error downloading CSV:', error);
            alert('Failed to download CSV');
        }
    };

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main">
                <h2>Grades Summary</h2>

                <form className="filter-box">
                    <select 
                        name="year_level" 
                        value={filters.year_level}
                        onChange={handleFilterChange}
                    >
                        <option value="">-- All Year Levels --</option>
                        {yearLevels.map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>

                    {sections.length > 0 && (
                        <select 
                            name="section" 
                            value={filters.section}
                            onChange={handleFilterChange}
                        >
                            <option value="">-- All Sections --</option>
                            {sections.map(section => (
                                <option key={section} value={section}>{section}</option>
                            ))}
                        </select>
                    )}

                    <button 
                        type="button" 
                        className="btn-download"
                        onClick={handleDownloadCSV}
                    >
                        Download CSV
                    </button>
                </form>

                {loading ? (
                    <p>Loading...</p>
                ) : students.length > 0 ? (
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Full Name</th>
                                <th>Year Level</th>
                                <th>Section</th>
                                <th>Average Grade</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student) => (
                                <tr key={student.student_id}>
                                    <td>{student.student_id_number}</td>
                                    <td>{student.full_name}</td>
                                    <td>{student.year_level}</td>
                                    <td>{student.section}</td>
                                    <td>{student.avg_grade !== null ? student.avg_grade : 'NG'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p className="no-data">No students found for selected filter.</p>
                )}
            </div>
        </div>
    );
};

export default GradesSummary;

