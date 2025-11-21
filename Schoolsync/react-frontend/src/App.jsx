import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard/Dashboard';
import Login from './pages/Auth/Login';
import ChangePassword from './pages/Auth/ChangePassword';
import Logout from './pages/Auth/Logout';
import StudentList from './pages/Students/StudentList';
import StudentFilter from './pages/Students/StudentFilter';
import StudentAdd from './pages/Students/StudentAdd';
import StudentEdit from './pages/Students/StudentEdit';
import GradesSummary from './pages/Grades/GradesSummary';
import GradesFilter from './pages/Grades/GradesFilter';
import GradesView from './pages/Grades/GradesView';
import ScheduleList from './pages/Schedule/ScheduleList';
import ScheduleFilter from './pages/Schedule/ScheduleFilter';
import ScheduleCreate from './pages/Schedule/ScheduleCreate';
import ScheduleEdit from './pages/Schedule/ScheduleEdit';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/students" element={<StudentList />} />
        <Route path="/students/filter" element={<StudentFilter />} />
        <Route path="/students/add" element={<StudentAdd />} />
        <Route path="/students/edit/:id" element={<StudentEdit />} />
        <Route path="/grades" element={<GradesSummary />} />
        <Route path="/grades/filter" element={<GradesFilter />} />
        <Route path="/grades/view/:studentId" element={<GradesView />} />
        <Route path="/schedule" element={<ScheduleList />} />
        <Route path="/schedule/filter" element={<ScheduleFilter />} />
        <Route path="/schedule/create" element={<ScheduleCreate />} />
        <Route path="/schedule/edit/:id" element={<ScheduleEdit />} />
      </Routes>
    </Router>
  );
}

export default App;

