import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getCourseEnrollmentsApi, getInstructorCoursesApi, updateEnrollmentGradeApi } from '../../api/umsApi';
import ActorSelector, { usePortalActorId } from '../../components/ActorSelector';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { notifyStudentGradesUpdated } from '../../utils/studentEvents';
import { getCourseMeta } from '../../utils/uiCache';

const PAGE_SIZE = 10;

export default function CourseEnrollmentsPage() {
  const { courseId } = useParams();
  const location = useLocation();
  const toast = useToast();
  const { user, role } = useAuth();
  const {
    actorId: previewInstructorId,
    selectActor,
  } = usePortalActorId('INSTRUCTOR');
  const instructorId =
    role === 'INSTRUCTOR' ? user?.id || '' : previewInstructorId;

  const [course, setCourse] = useState(location.state?.course || null);
  const [enrollments, setEnrollments] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [gradeModal, setGradeModal] = useState(null);
  const [numericGrade, setNumericGrade] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!instructorId || !courseId) {
      setEnrollments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [coursesPage, enrollmentsPage] = await Promise.all([
        getInstructorCoursesApi(instructorId, 0, 100),
        getCourseEnrollmentsApi(instructorId, courseId, page, PAGE_SIZE),
      ]);
      const assignedCourse = (coursesPage?.content || []).find(
        (item) => item.id === courseId
      );
      if (assignedCourse) setCourse(assignedCourse);
      setEnrollments(enrollmentsPage?.content || []);
      setTotalPages(enrollmentsPage?.totalPages ?? 0);
      setTotalElements(
        enrollmentsPage?.totalElements ?? enrollmentsPage?.content?.length ?? 0
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load course enrollments.'));
    } finally {
      setLoading(false);
    }
  }, [instructorId, courseId, page, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setCourse(location.state?.course || null);
    setPage(0);
  }, [courseId, location.state?.course]);

  const openGradeModal = (enrollment) => {
    setGradeModal(enrollment);
    setNumericGrade(
      enrollment.numericGrade !== null && enrollment.numericGrade !== undefined
        ? String(enrollment.numericGrade)
        : ''
    );
  };

  const handleSubmitGrade = async (event) => {
    event.preventDefault();
    if (!gradeModal) return;

    setSaving(true);
    try {
      const updated = await updateEnrollmentGradeApi(
        instructorId,
        gradeModal.id,
        Number(numericGrade)
      );
      setEnrollments((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      notifyStudentGradesUpdated();
      toast.success(
        `Grade saved: ${updated.numericGrade} (${updated.letterGrade})`
      );
      setGradeModal(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit grade.'));
    } finally {
      setSaving(false);
    }
  };

  const courseMeta = course ? getCourseMeta(course.id) : null;

  return (
    <div className="page-fade">
      <div style={{ marginBottom: 14 }}>
        <Link to="/instructor" className="manage-link">
          &larr; Back to Assigned Courses
        </Link>
      </div>

      <header className="page-header">
        <div>
          <h2>
            {course?.courseCode || 'Course'}
            {courseMeta?.title ? ` — ${courseMeta.title}` : ''} Enrollments
          </h2>
          <p>Submit or update numeric grades (0.0 – 100.0) for enrolled students.</p>
          <p>
            Student names are not included in the instructor endpoint response; enrollments
            are identified by their enrollment IDs.
          </p>
        </div>
      </header>

      <ActorSelector
        targetRole="INSTRUCTOR"
        value={instructorId}
        onChange={selectActor}
      />

      {!instructorId ? (
        <div className="empty-state">
          <i className="fa-solid fa-chalkboard-user" />
          <h4>Instructor account unavailable</h4>
          <p>Your instructor identity could not be found. Please sign in again.</p>
        </div>
      ) : loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading enrollments...</span>
        </div>
      ) : enrollments.length === 0 && page === 0 ? (
        <div className="empty-state">
          <i className="fa-solid fa-users" />
          <h4>No enrollments in this course yet</h4>
          <p>There are no enrollments to display yet.</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Enrollment ID</th>
                  <th>Status</th>
                  <th>Numeric Grade</th>
                  <th>Letter Grade</th>
                  <th>Grade Points</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((enrollment) => {
                  const isDropped =
                    String(enrollment.status).toUpperCase() === 'DROPPED';
                  return (
                    <tr key={enrollment.id}>
                      <td className="mono-id">{enrollment.id}</td>
                      <td>
                        <StatusBadge status={enrollment.status} />
                      </td>
                      <td>{enrollment.numericGrade ?? '—'}</td>
                      <td>
                        {enrollment.letterGrade ? (
                          <span className="badge olive">{enrollment.letterGrade}</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>{enrollment.gradePoints ?? '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          disabled={isDropped}
                          onClick={() => openGradeModal(enrollment)}
                        >
                          <i className="fa-solid fa-pen" />{' '}
                          {enrollment.numericGrade !== null &&
                          enrollment.numericGrade !== undefined
                            ? 'Update Grade'
                            : 'Grade'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            totalElements={totalElements}
            size={PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        isOpen={Boolean(gradeModal)}
        title="Submit Numeric Grade"
        onClose={() => setGradeModal(null)}
      >
        <form onSubmit={handleSubmitGrade}>
          <div className="form-group">
            <label>Enrollment ID</label>
            <input type="text" value={gradeModal?.id || ''} readOnly disabled />
          </div>
          <div className="form-group">
            <label htmlFor="numeric-grade-input">Numeric Grade (0.0 – 100.0)</label>
            <input
              id="numeric-grade-input"
              type="number"
              step="any"
              min={0}
              max={100}
              placeholder="e.g., 87.5"
              value={numericGrade}
              onChange={(event) => setNumericGrade(event.target.value)}
              required
            />
          </div>
          <div className="divider" />
          <div className="form-footer">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => setGradeModal(null)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? 'Saving...' : 'Submit Grade'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
