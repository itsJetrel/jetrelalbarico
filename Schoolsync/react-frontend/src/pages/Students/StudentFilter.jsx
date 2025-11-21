import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './StudentFilter.css';

const StudentFilter = () => {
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
                {!year && (
                    <>
                        <h3>Select Year Level</h3>
                        <div className="card-container">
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
                        <h3>Select Section under {year} Year</h3>
                        <div className="card-container">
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
                        <table>
                            <thead style={{width: '350px', textAlign: 'center'}}>
                                <tr>
                                    <th style={{width: '100px', textAlign: 'center'}}>Student ID</th>
                                    <th style={{width: '350px', textAlign: 'center'}}>Full Name</th>
                                    <th style={{width: '200px', textAlign: 'center'}}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map((student) => (
                                    <tr key={student.id}>
                                        <td style={{textAlign: 'center'}}>{student.student_id}</td>
                                        <td style={{textAlign: 'center'}}>{student.full_name}</td>
                                        <td style={{textAlign: 'center'}}>{student.status}</td>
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

export default StudentFilter;

