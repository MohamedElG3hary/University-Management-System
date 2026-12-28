import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.fullName || user?.email || 'U')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <aside className="sidebar">
      <NavLink
        to={
          role === 'ADMIN'
            ? '/admin'
            : role === 'INSTRUCTOR'
            ? '/instructor'
            : '/student'
        }
        className="logo"
      >
        <i className="fa-solid fa-graduation-cap" />
        <div className="logo-text">
          <h3>University</h3>
          <span>System</span>
        </div>
      </NavLink>

      <nav>
        {role === 'ADMIN' && (
          <>
            <div className="sidebar-section-label">Admin Portal</div>
            <ul>
              <li>
                <NavLink to="/admin" end>
                  <i className="fa-solid fa-table-columns" /> Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/departments">
                  <i className="fa-regular fa-building" /> Departments
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/semesters">
                  <i className="fa-regular fa-calendar" /> Semesters
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/courses">
                  <i className="fa-solid fa-book" /> Course Management
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/users">
                  <i className="fa-solid fa-users" /> Users &amp; Status
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/students/new">
                  <i className="fa-solid fa-user-plus" /> Add Student
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/instructors/new">
                  <i className="fa-solid fa-chalkboard-user" /> Add Instructor
                </NavLink>
              </li>
            </ul>

            <div className="sidebar-section-label">Happy Path Portals</div>
            <ul>
              <li>
                <NavLink to="/student">
                  <i className="fa-solid fa-book-open" /> Student Portal
                </NavLink>
              </li>
              <li>
                <NavLink to="/instructor">
                  <i className="fa-solid fa-medal" /> Instructor Grading
                </NavLink>
              </li>
            </ul>
          </>
        )}

        {role === 'STUDENT' && (
          <>
            <div className="sidebar-section-label">Student Portal</div>
            <ul>
              <li>
                <NavLink to="/student" end>
                  <i className="fa-solid fa-table-columns" /> Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/student/register">
                  <i className="fa-solid fa-book-open" /> Courses Registration
                </NavLink>
              </li>
              <li>
                <NavLink to="/student/grades">
                  <i className="fa-solid fa-medal" /> Grades
                </NavLink>
              </li>
              <li>
                <NavLink to="/student/profile">
                  <i className="fa-solid fa-circle-user" /> Profile
                </NavLink>
              </li>
            </ul>
          </>
        )}

        {role === 'INSTRUCTOR' && (
          <>
            <div className="sidebar-section-label">Instructor Portal</div>
            <ul>
              <li>
                <NavLink to="/instructor" end>
                  <i className="fa-solid fa-chalkboard-user" /> Assigned Courses
                </NavLink>
              </li>
            </ul>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user-chip">
          <div className="mini-avatar">{initials}</div>
          <div className="meta">
            <strong>{user?.fullName || 'User'}</strong>
            <small>{role || 'USER'}</small>
          </div>
        </div>
        <button
          type="button"
          className="sidebar-action-btn logout-btn"
          onClick={handleLogout}
        >
          <i className="fa-solid fa-right-from-bracket" /> Log out
        </button>
      </div>
    </aside>
  );
}
