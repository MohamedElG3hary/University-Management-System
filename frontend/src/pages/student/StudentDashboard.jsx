import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStudentEnrollmentsApi, getStudentProfileApi } from '../../api/umsApi';
import ActorSelector, { usePortalActorId } from '../../components/ActorSelector';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { STUDENT_GRADES_UPDATED_EVENT } from '../../utils/studentEvents';
import { getEnrollmentMeta } from '../../utils/uiCache';

export default function StudentDashboard() {
  const toast = useToast();
  const { actorId: studentId, selectActor } = usePortalActorId('STUDENT');

  const [profile, setProfile] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!studentId) {
      setProfile(null);
      setEnrollments([]);
      return;
    }
    let active = true;
    const loadData = async () => {
      setLoading(true);
      try {
        const [prof, enrPage] = await Promise.all([
          getStudentProfileApi(studentId),
          getStudentEnrollmentsApi(studentId, 0, 50),
        ]);
        if (active) {
          setProfile(prof);
          setEnrollments(enrPage?.content || prof?.enrollments || []);
        }
      } catch (err) {
        if (active) {
          toast.error(getErrorMessage(err, 'Failed to load student dashboard.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    window.addEventListener(STUDENT_GRADES_UPDATED_EVENT, loadData);

    return () => {
      active = false;
      window.removeEventListener(STUDENT_GRADES_UPDATED_EVENT, loadData);
    };
  }, [studentId, toast]);

  const activeEnrollments = enrollments.filter(
    (e) => String(e.status).toUpperCase() === 'ENROLLED'
  );
  const gradedEnrollments = enrollments.filter(
    (e) => e.numericGrade !== null && e.numericGrade !== undefined
  );

  return (
    <div className="page-fade">
      <header className="app-header">
        <h2>Welcome, {profile?.fullName || 'Student'}!</h2>
      </header>

      <ActorSelector targetRole="STUDENT" value={studentId} onChange={selectActor} />

      {!studentId ? (
        <div className="empty-state">
          <i className="fa-solid fa-user-graduate" />
          <h4>No student selected</h4>
          <p>Create a student from the Admin Portal or select one above to view their dashboard.</p>
          <Link to="/admin/students/new" className="btn-add-new">
            <i className="fa-solid fa-plus" /> Add Student
          </Link>
        </div>
      ) : loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading student dashboard...</span>
        </div>
      ) : (
        <div className="dashboard-grid">
          <div className="card courses-card">
            <h3>Registered Courses ({activeEnrollments.length})</h3>
            {activeEnrollments.length === 0 ? (
              <p style={{ fontSize: 13, color: '#666' }}>
                No active course enrollments yet. Browse courses to register!
              </p>
            ) : (
              <div className="courses-list">
                {activeEnrollments.slice(0, 5).map((enr) => {
                  const meta = getEnrollmentMeta(enr.id);
                  return (
                    <div className="course-item" key={enr.id}>
                      <div>
                        <h4>
                          {meta?.courseCode
                            ? `${meta.courseCode}${meta.title ? ` — ${meta.title}` : ''}`
                            : `Enrollment ${String(enr.id).slice(0, 8)}`}
                        </h4>
                        <span>
                          {meta?.semesterName || 'Active Semester'}
                          {meta?.scheduleText ? ` | ${meta.scheduleText}` : ''}
                        </span>
                      </div>
                      <StatusBadge status={enr.status} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card profile-summary-card">
            <div className="profile-header">
              <div className="avatar-circle">
                <i className="fa-solid fa-user" />
              </div>
              <div className="profile-text">
                <h4>{profile?.fullName || 'Student'}</h4>
                <span>{profile?.studentNumber || profile?.email}</span>
              </div>
            </div>

            <div className="stats-row">
              <div className="stat-box">
                <small>CGPA</small>
                <strong>{Number(profile?.cumulativeGpa ?? 0).toFixed(2)}</strong>
              </div>
              <div className="stat-box">
                <small>Level</small>
                <strong>{profile?.academicLevel ?? '—'}</strong>
              </div>
              <div className="stat-box">
                <small>Courses</small>
                <strong>{activeEnrollments.length}</strong>
              </div>
            </div>

            <Link to="/student/profile" className="btn-full-profile">
              View Full Profile
            </Link>
          </div>

          <div className="card grades-card">
            <h3>Recent Grades</h3>
            {gradedEnrollments.length === 0 ? (
              <p style={{ fontSize: 13, color: '#666' }}>
                No grades posted yet. Once an instructor submits a grade, it appears here.
              </p>
            ) : (
              <table className="grades-table">
                <thead>
                  <tr>
                    <th>Course / Enrollment</th>
                    <th>Score</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {gradedEnrollments.slice(0, 5).map((enr) => {
                    const meta = getEnrollmentMeta(enr.id);
                    return (
                      <tr key={enr.id}>
                        <td>{meta?.courseCode || String(enr.id).slice(0, 8)}</td>
                        <td>{enr.numericGrade}</td>
                        <td>{enr.letterGrade || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="card registration-card">
            <div className="reg-content">
              <div className="reg-icon">
                <i className="fa-solid fa-book-bookmark" />
              </div>
              <div className="reg-text">
                <h4>Course Registration</h4>
                <p>
                  Browse the university course catalog, enroll for an active semester,
                  or drop an existing enrollment anytime during registration.
                </p>
              </div>
            </div>
            <Link to="/student/register" className="btn-register-cta">
              <i className="fa-solid fa-book-open" /> Register for Courses
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
