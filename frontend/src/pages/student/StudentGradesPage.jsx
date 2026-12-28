import React, { useCallback, useEffect, useState } from 'react';
import {
  dropEnrollmentApi,
  getStudentEnrollmentsApi,
  getStudentProfileApi,
} from '../../api/umsApi';
import ActorSelector, { usePortalActorId } from '../../components/ActorSelector';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { STUDENT_GRADES_UPDATED_EVENT } from '../../utils/studentEvents';
import { getEnrollmentMeta } from '../../utils/uiCache';

export default function StudentGradesPage() {
  const toast = useToast();
  const { actorId: studentId, selectActor } = usePortalActorId('STUDENT');
  const [profile, setProfile] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [droppingId, setDroppingId] = useState(null);

  const loadEnrollments = useCallback(async () => {
    if (!studentId) {
      setProfile(null);
      setEnrollments([]);
      return;
    }
    setLoading(true);
    try {
      const [studentProfile, data] = await Promise.all([
        getStudentProfileApi(studentId),
        getStudentEnrollmentsApi(studentId, 0, 100),
      ]);
      setProfile(studentProfile);
      setEnrollments(data?.content || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load student grades.'));
    } finally {
      setLoading(false);
    }
  }, [studentId, toast]);

  useEffect(() => {
    loadEnrollments();
    window.addEventListener(STUDENT_GRADES_UPDATED_EVENT, loadEnrollments);
    return () =>
      window.removeEventListener(STUDENT_GRADES_UPDATED_EVENT, loadEnrollments);
  }, [loadEnrollments]);

  const handleDrop = async (enr) => {
    setDroppingId(enr.id);
    try {
      await dropEnrollmentApi(studentId, enr.id);
      toast.success('Enrollment dropped successfully.');
      loadEnrollments();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to drop enrollment.'));
    } finally {
      setDroppingId(null);
    }
  };

  return (
    <div className="page-fade">
      <header className="page-header">
        <div>
          <h2>Grades &amp; Enrollments</h2>
          <p>Review all course enrollments, statuses, numeric scores, and letter grades.</p>
          <p>
            Cumulative GPA:{' '}
            <strong>{Number(profile?.cumulativeGpa ?? 0).toFixed(2)}</strong>
          </p>
        </div>
      </header>

      <ActorSelector targetRole="STUDENT" value={studentId} onChange={selectActor} />

      {loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading grades...</span>
        </div>
      ) : enrollments.length === 0 ? (
        <div className="empty-state">
          <i className="fa-solid fa-medal" />
          <h4>No enrollments recorded yet</h4>
          <p>Enroll in a course from Course Registration to view it here.</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Course / Enrollment</th>
                <th>Status</th>
                <th>Numeric Grade</th>
                <th>Letter Grade</th>
                <th>Grade Points</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((enr) => {
                const meta = getEnrollmentMeta(enr.id);
                const canDrop = String(enr.status).toUpperCase() === 'ENROLLED';
                return (
                  <tr key={enr.id}>
                    <td>
                      <strong>
                        {meta?.courseCode
                          ? `${meta.courseCode}${meta.title ? ` — ${meta.title}` : ''}`
                          : `Enrollment ${String(enr.id).slice(0, 8)}`}
                      </strong>
                      <div className="mono-id">{enr.id}</div>
                    </td>
                    <td>
                      <StatusBadge status={enr.status} />
                    </td>
                    <td>{enr.numericGrade ?? '—'}</td>
                    <td>
                      {enr.letterGrade ? (
                        <span className="badge olive">{enr.letterGrade}</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>{enr.gradePoints ?? '—'}</td>
                    <td>
                      {canDrop ? (
                        <button
                          type="button"
                          className="btn-unregister"
                          onClick={() => handleDrop(enr)}
                          disabled={droppingId === enr.id}
                        >
                          {droppingId === enr.id ? 'Dropping...' : 'Drop'}
                        </button>
                      ) : (
                        <span style={{ color: '#888', fontSize: 12 }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
