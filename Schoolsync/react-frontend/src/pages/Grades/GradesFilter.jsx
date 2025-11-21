import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './GradesFilter.css';

const GradesFilter = () => {
    const [yearLevels, setYearLevels] = useState([]);
    const [sections, setSections] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const year = searchParams.get('year');
    const section = searchParams.get('section');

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
            setLoading(false);
        } catch (error) {
            console.error('Error fetching year levels:', error);
            setLoading(false);
        }
    }, [navigate]);

    const fetchSections = useCallback(async (selectedYear) => {
        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/students.php?action=sections&year=${encodeURIComponent(selectedYear)}`, {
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
            setLoading(false);
        } catch (error) {
            console.error('Error fetching sections:', error);
            setLoading(false);
        }
    }, [navigate]);

    const fetchStudents = useCallback(async (selectedYear, selectedSection) => {
        try {
            const response = await fetch(`http://localhost/Schoolsync/php-backend/api/students.php?action=filter&year=${encodeURIComponent(selectedYear)}&section=${encodeURIComponent(selectedSection)}`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch students');
            }

            const data = await response.json();
            setStudents(data.students || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching students:', error);
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        if (!year) {
            fetchYearLevels();
        } else if (!section) {
            fetchSections(year);
        } else {
            fetchStudents(year, section);
        }
    }, [year, section, fetchYearLevels, fetchSections, fetchStudents]);

    if (loading) {
        return (
            <div className="dashboard">
                <Sidebar />
                <div className="main">
                    <h3>Loading...</h3>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main">
                <h2>Grades</h2>

                {!year && (
                    <>
                        <h3>Select Year Level</h3>
                        <div className="card-list">
                            {yearLevels.map((yearLevel) => (
                                <Link 
                                    key={yearLevel} 
                                    className="card" 
                                    to={`?year=${encodeURIComponent(yearLevel)}`}
                                >
                                    {yearLevel}
                                </Link>
                            ))}
                        </div>
                    </>
                )}

                {year && !section && (
                    <>
                        <h3>Select Section for {year} Year</h3>
                        <div className="card-list">
                            {sections.map((sectionName) => (
                                <Link 
                                    key={sectionName} 
                                    className="card" 
                                    to={`?year=${encodeURIComponent(year)}&section=${encodeURIComponent(sectionName)}`}
                                >
                                    {sectionName}
                                </Link>
                            ))}
                        </div>
                    </>
                )}

                {year && section && (
                    <>
                        <h3>Students in {year} Year - Section {section}</h3>
                        <table className="student-table">
                            <thead>
                                <tr>
                                    <th style={{width: '50px', textAlign: 'center'}}>#</th>
                                    <th style={{width: '350px', textAlign: 'center'}}>Full Name</th>
                                    <th style={{width: '200px', textAlign: 'center'}}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map((student, index) => (
                                    <tr key={student.id}>
                                        <td style={{textAlign: 'center'}}>{index + 1}</td>
                                        <td style={{textAlign: 'center'}}>{student.full_name}</td>
                                        <td style={{textAlign: 'center'}}>
                                            <Link 
                                                className="view-link" 
                                                to={`/grades/view/${student.id}`}
                                            >
                                                View Grades
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}
            </div>
        </div>
    );
};

export default GradesFilter;

