import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getCoursesApi,
  getDepartmentsApi,
  getSemestersApi,
  getUsersApi,
} from '../../api/umsApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';

export default function AdminDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState({
    students: 0,
    instructors: 0,
    courses: 0,
    departments: 0,
    semesters: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [usersPage, coursesPage, deptsPage, semsPage] = await Promise.all([
          getUsersApi(0, 200),
          getCoursesApi(0, 100),
          getDepartmentsApi(0, 100),
          getSemestersApi(0, 100),
        ]);
        if (!active) return;

        const usersList = usersPage?.content || [];
        const students = usersList.filter((u) => String(u.role).toUpperCase() === 'STUDENT').length;
        const instructors = usersList.filter(
          (u) => String(u.role).toUpperCase() === 'INSTRUCTOR'
        ).length;

        setStats({
          students,
          instructors,
          totalUsers: usersPage?.totalElements ?? usersList.length,
          courses: coursesPage?.totalElements ?? (coursesPage?.content?.length || 0),
          departments: deptsPage?.totalElements ?? (deptsPage?.content?.length || 0),
          semesters: semsPage?.totalElements ?? (semsPage?.content?.length || 0),
        });
      } catch (err) {
        if (active) {
          toast.error(getErrorMessage(err, 'Failed to load dashboard overview.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [toast]);

  const initials = (user?.fullName || 'A')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="page-fade">
      <header className="app-header">
        <h2>Welcome, {user?.fullName || 'Admin'}!</h2>
        <div className="user-profile">
          <div className="header-avatar">{initials}</div>
          <div className="user-info">
            <h4>{user?.fullName || 'Administrator'}</h4>
            <small>Administrator</small>
          </div>
        </div>
      </header>

      <section className="dashboard-intro">
        <h1>Admin Dashboard</h1>
        <p>Welcome back! Here&apos;s a live overview of the university system.</p>
      </section>

      {loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading live university stats...</span>
        </div>
      ) : (
        <section className="stats-grid">
          <div className="card stat-card">
            <span className="label">Total Students</span>
            <h3>{stats.students}</h3>
            <span className="change">{stats.totalUsers} total users</span>
          </div>
          <div className="card stat-card">
            <span className="label">Total Courses</span>
            <h3>{stats.courses}</h3>
            <span className="change">Catalog offerings</span>
          </div>
          <div className="card stat-card">
            <span className="label">Total Instructors</span>
            <h3>{stats.instructors}</h3>
            <span className="change">Faculty members</span>
          </div>
          <div className="card stat-card">
            <span className="label">Total Departments</span>
            <h3>{stats.departments}</h3>
            <span className="change">{stats.semesters} semesters</span>
          </div>
        </section>
      )}

      <h3 className="section-title">Management Sections</h3>
      <section className="management-grid">
        <div className="card manage-card">
          <div className="icon-box">
            <i className="fa-regular fa-building" />
          </div>
          <h4>Departments</h4>
          <p>Create, edit, and manage academic departments.</p>
          <Link to="/admin/departments" className="manage-link">
            Manage Departments &rarr;
          </Link>
        </div>

        <div className="card manage-card">
          <div className="icon-box">
            <i className="fa-regular fa-calendar" />
          </div>
          <h4>Semesters</h4>
          <p>Configure academic terms and toggle active registration semesters.</p>
          <Link to="/admin/semesters" className="manage-link">
            Manage Semesters &rarr;
          </Link>
        </div>

        <div className="card manage-card">
          <div className="icon-box">
            <i className="fa-solid fa-users" />
          </div>
          <h4>Students &amp; Instructors</h4>
          <p>Register students and instructors, and toggle user active status.</p>
          <Link to="/admin/users" className="manage-link">
            Manage Users &rarr;
          </Link>
        </div>

        <div className="card manage-card">
          <div className="icon-box">
            <i className="fa-solid fa-book" />
          </div>
          <h4>Courses</h4>
          <p>Add courses with schedules, assign instructors, and manage capacity.</p>
          <Link to="/admin/courses" className="manage-link">
            Manage Courses &rarr;
          </Link>
        </div>

        <div className="card manage-card">
          <div className="icon-box">
            <i className="fa-solid fa-book-open" />
          </div>
          <h4>Student Enrollment Flow</h4>
          <p>Preview enrolling and dropping courses inside the Student Portal.</p>
          <Link to="/student" className="manage-link">
            Open Student Portal &rarr;
          </Link>
        </div>

        <div className="card manage-card">
          <div className="icon-box">
            <i className="fa-solid fa-medal" />
          </div>
          <h4>Instructor Grading Flow</h4>
          <p>View assigned courses and submit numeric grades for enrollments.</p>
          <Link to="/instructor" className="manage-link">
            Open Instructor Portal &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
