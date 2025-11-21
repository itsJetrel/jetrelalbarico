import React from 'react';
import { Link } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
    return (
        <div className="sidebar">
            <h2>SchoolSync</h2>
            <nav className="nav-links">
                <Link to="/dashboard">🏠 Dashboard</Link>
                <Link to="/students">👨‍🎓 Students</Link>
                <Link to="/schedule">📅 Class Schedules</Link>
                <Link to="/grades/filter">📝 Grades</Link>
                <Link to="/change-password">🔑 Change Password</Link>
                <Link to="/logout">🚪 Logout</Link>
            </nav>
        </div>
    );
};

export default Sidebar;

