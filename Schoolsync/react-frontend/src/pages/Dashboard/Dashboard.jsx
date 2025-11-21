import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import './Dashboard.css';
import './index.css';

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState({
        studentCount: 0,
        scheduleCount: 0,
        gradesCount: 0,
        loading: true,
        error: null
    });

    const fetchDashboardData = useCallback(async () => {
        try {
            const response = await fetch('http://localhost/Schoolsync/php-backend/api/dashboard_summary.php', {
                method: 'GET',
                credentials: 'include', // Include cookies for session
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    // Not authenticated, redirect to login
                    window.location.href = '/login';
                    return;
                }
                throw new Error('Failed to fetch dashboard data');
            }

            const data = await response.json();
            setDashboardData({
                studentCount: data.studentCount || 0,
                scheduleCount: data.scheduleCount || 0,
                gradesCount: data.gradesCount || 0,
                loading: false,
                error: null
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setDashboardData(prev => ({
                ...prev,
                loading: false,
                error: error.message
            }));
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    if (dashboardData.loading) {
        return (
            <div className="dashboard">
                <Sidebar />
                <div className="main">
                    <h2>Loading...</h2>
                </div>
            </div>
        );
    }

    if (dashboardData.error) {
        return (
            <div className="dashboard">
                <Sidebar />
                <div className="main">
                    <h2>Error: {dashboardData.error}</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <Sidebar />
            <div className="main">
                <h2>Welcome to SchoolSync Dashboard</h2>

                <div className="cards">
                    <Link to="/students/filter" className="card">
                        <h3>Total Students</h3>
                        <p>{dashboardData.studentCount}</p>
                    </Link>

                    <Link to="/schedule/filter" className="card">
                        <h3>Class Schedules</h3>
                        <p>{dashboardData.scheduleCount}</p>
                    </Link>

                    <Link to="/grades/filter" className="card">
                        <h3>Grades</h3>
                        <p>{dashboardData.gradesCount}</p>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

