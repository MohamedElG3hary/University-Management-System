import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStudentProfileApi } from '../../api/umsApi';
import ActorSelector, { usePortalActorId } from '../../components/ActorSelector';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { STUDENT_GRADES_UPDATED_EVENT } from '../../utils/studentEvents';

export default function StudentProfilePage() {
  const toast = useToast();
  const { actorId: studentId, selectActor } = usePortalActorId('STUDENT');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!studentId) {
      setProfile(null);
      return;
    }
    let active = true;
    const loadProfile = async () => {
      setLoading(true);
      try {
        const data = await getStudentProfileApi(studentId);
        if (active) setProfile(data);
      } catch (err) {
        if (active) toast.error(getErrorMessage(err, 'Failed to load profile.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();
    window.addEventListener(STUDENT_GRADES_UPDATED_EVENT, loadProfile);

    return () => {
      active = false;
      window.removeEventListener(STUDENT_GRADES_UPDATED_EVENT, loadProfile);
    };
  }, [studentId, toast]);

  const enrollments = profile?.enrollments || [];
  const gpa = Number(profile?.cumulativeGpa ?? 0);
  const standing =
    gpa >= 3.5 ? 'Excellent' : gpa >= 3.0 ? 'Very Good' : gpa >= 2.0 ? 'Good' : 'In Progress';

  return (
    <div className="page-fade">
      <h2 className="page-title">Student Profile</h2>

      <ActorSelector targetRole="STUDENT" value={studentId} onChange={selectActor} />

      {loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading profile...</span>
        </div>
      ) : !profile ? (
        <div className="empty-state">
          <i className="fa-solid fa-circle-user" />
          <h4>No student profile selected</h4>
          <p>Select a student above or sign in with a student account.</p>
        </div>
      ) : (
        <>
          <div className="header-card">
            <div className="avatar-circle">
              <i className="fa-solid fa-user" />
            </div>
            <div className="header-info">
              <h1>{profile.fullName}</h1>
              <p>Student Number: {profile.studentNumber}</p>
              <span className="status-badge">
                {profile.isActive ? 'Enrolled · Active' : 'Inactive'}
              </span>
            </div>
          </div>

          <div className="profile-grid">
            <div className="card info-card">
              <h3>Personal Information</h3>
              <div className="info-list">
                <div className="info-item">
                  <i className="fa-regular fa-envelope" />
                  <span>{profile.email}</span>
                </div>
                <div className="info-item">
                  <i className="fa-solid fa-phone" />
                  <span>{profile.phoneNumber || '—'}</span>
                </div>
                <div className="info-item">
                  <i className="fa-solid fa-id-card" />
                  <span className="mono-id">{profile.id}</span>
                </div>
              </div>
            </div>

            <div className="card uni-card">
              <h3>University Information</h3>
              <div className="uni-grid-inner">
                <div className="uni-field">
                  <label>Student Number</label>
                  <span>{profile.studentNumber}</span>
                </div>
                <div className="uni-field">
                  <label>Academic Level</label>
                  <span>Level {profile.academicLevel}</span>
                </div>
                <div className="uni-field">
                  <label>Role</label>
                  <span>{profile.role}</span>
                </div>
                <div className="uni-field">
                  <label>Status</label>
                  <span>{profile.isActive ? 'Active' : 'Inactive'}</span>
                </div>
              </div>
            </div>

            <div className="card grades-card">
              <h3>Registered Grades</h3>
              <div className="divider" />
              <p style={{ fontSize: 13, color: '#666', marginBottom: 18 }}>
                You currently have <strong>{enrollments.length}</strong> recorded enrollments.
              </p>
              <Link
                to="/student/grades"
                className="btn-full-profile"
                style={{ width: 170, alignSelf: 'center' }}
              >
                View All Grades
              </Link>
            </div>

            <div className="card academic-card">
              <h3>Academic Overview</h3>
              <div className="stats-container">
                <div className="stat-box">
                  <span className="stat-label">Cumulative GPA</span>
                  <span className="stat-value">{gpa.toFixed(2)}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Enrollments</span>
                  <span className="stat-value">{enrollments.length}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Standing</span>
                  <span className="stat-value" style={{ fontSize: 18 }}>
                    {standing}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
