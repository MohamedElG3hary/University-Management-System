import React, { useCallback, useEffect, useState } from 'react';
import {
  dropEnrollmentApi,
  enrollStudentApi,
  getActiveSemestersApi,
  getAvailableCoursesApi,
  getStudentEnrollmentsApi,
} from '../../api/umsApi';
import ActorSelector, { usePortalActorId } from '../../components/ActorSelector';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { getCourseMeta, getEnrollmentMeta, saveEnrollmentMeta } from '../../utils/uiCache';

const COURSE_ICONS = [
  'fa-desktop',
  'fa-chart-line',
  'fa-atom',
  'fa-brain',
  'fa-book',
  'fa-flask',
];

function formatSchedules(schedules) {
  if (!schedules || schedules.length === 0) return 'Schedule TBA';
  return schedules
    .map(
      (s) =>
        `${String(s.dayOfWeek || '').slice(0, 3)} ${String(s.startTime || '').slice(
          0,
          5
        )}–${String(s.endTime || '').slice(0, 5)} (${s.room})`
    )
    .join(' | ');
}

export default function CourseRegistrationPage() {
  const toast = useToast();
  const { actorId: studentId, selectActor } = usePortalActorId('STUDENT');

  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [selectedSemesterId, setSelectedSemesterId] = useState('');
  const [enrollments, setEnrollments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyCourseId, setBusyCourseId] = useState(null);
  const [busyEnrollmentId, setBusyEnrollmentId] = useState(null);

  const loadData = useCallback(async () => {
    if (!studentId) {
      setCourses([]);
      setEnrollments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const activeSemsPage = await getActiveSemestersApi(0, 50);
      const semList = activeSemsPage?.content || [];
      setSemesters(semList);
      const activeSemesterId = selectedSemesterId || semList[0]?.id || '';
      if (!selectedSemesterId && activeSemesterId) {
        setSelectedSemesterId(activeSemesterId);
      }

      if (!activeSemesterId) {
        setCourses([]);
      } else {
        const coursesPage = await getAvailableCoursesApi(
          studentId,
          activeSemesterId,
          0,
          100
        );
        setCourses(coursesPage?.content || []);
      }

      const enrPage = await getStudentEnrollmentsApi(studentId, 0, 100);
      setEnrollments(enrPage?.content || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load courses or semesters.'));
    } finally {
      setLoading(false);
    }
  }, [studentId, selectedSemesterId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Match enrollment to course using our lightweight client cache
  const findEnrollmentForCourse = (courseId) =>
    enrollments.find((e) => {
      const meta = getEnrollmentMeta(e.id);
      return (
        meta?.courseId === courseId &&
        String(e.status).toUpperCase() === 'ENROLLED'
      );
    });

  const handleEnroll = async (course) => {
    if (!studentId) {
      toast.error('Please select a student first.');
      return;
    }
    if (!selectedSemesterId) {
      toast.error('Please select an active semester first (create one in Admin → Semesters).');
      return;
    }
    setBusyCourseId(course.id);
    try {
      const created = await enrollStudentApi(studentId, {
        courseId: course.id,
        semesterId: selectedSemesterId,
      });
      const courseMeta = getCourseMeta(course.id);
      const sem = semesters.find((s) => s.id === selectedSemesterId);
      saveEnrollmentMeta(created?.id, {
        courseId: course.id,
        courseCode: course.courseCode,
        title: courseMeta?.title || '',
        semesterName: sem?.name || '',
        scheduleText: formatSchedules(course.schedules),
      });
      toast.success(`Enrolled in ${course.courseCode}!`);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to enroll in course.'));
    } finally {
      setBusyCourseId(null);
    }
  };

  const handleDrop = async (enrollmentId, label) => {
    if (!studentId) return;
    setBusyEnrollmentId(enrollmentId);
    try {
      await dropEnrollmentApi(studentId, enrollmentId);
      toast.success(`Dropped ${label || 'enrollment'}.`);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to drop enrollment.'));
    } finally {
      setBusyEnrollmentId(null);
    }
  };

  const filteredCourses = courses.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const meta = getCourseMeta(c.id);
    return (
      c.courseCode?.toLowerCase().includes(q) ||
      meta?.title?.toLowerCase().includes(q) ||
      meta?.instructorName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="page-fade">
      <header className="page-header">
        <div>
          <h1>Course Registration</h1>
          <p>Browse and register for available courses for an active semester.</p>
        </div>
      </header>

      <ActorSelector targetRole="STUDENT" value={studentId} onChange={selectActor} />

      <div className="controls-bar">
        <div className="controls-left">
          <label
            htmlFor="semester-select"
            style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-dark)' }}
          >
            Active Semester:
          </label>
          <select
            id="semester-select"
            className="filter-select"
            value={selectedSemesterId}
            onChange={(e) => setSelectedSemesterId(e.target.value)}
          >
            {semesters.length === 0 ? (
              <option value="">No active semesters available</option>
            ) : (
              semesters.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.startDate} → {s.endDate})
                </option>
              ))
            )}
          </select>
        </div>

        <div className="search-wrapper">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            type="text"
            placeholder="Search by course code or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading course catalog...</span>
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="empty-state">
          <i className="fa-solid fa-book-open" />
          <h4>No active courses found</h4>
          <p>Ask an admin to create active courses in Course Management.</p>
        </div>
      ) : (
        <div className="courses-list">
          {filteredCourses.map((course, idx) => {
            const meta = getCourseMeta(course.id);
            const activeEnr = findEnrollmentForCourse(course.id);
            const iconClass = COURSE_ICONS[idx % COURSE_ICONS.length];

            return (
              <div className="course-card" key={course.id}>
                <div className="course-info">
                  <div className="course-icon">
                    <i className={`fa-solid ${iconClass}`} />
                  </div>
                  <div className="course-details">
                    <h3>
                      {course.courseCode}
                      {meta?.title ? `: ${meta.title}` : ''}
                    </h3>
                    <span>
                      {course.creditHours} credits | Max {course.maxCapacity} seats |{' '}
                      {formatSchedules(course.schedules)}
                    </span>
                  </div>
                </div>

                {activeEnr ? (
                  <div className="action-group">
                    <span className="badge-registered">
                      <i className="fa-solid fa-check" /> Registered
                    </span>
                    <button
                      type="button"
                      className="btn-unregister"
                      onClick={() => handleDrop(activeEnr.id, course.courseCode)}
                      disabled={busyEnrollmentId === activeEnr.id}
                    >
                      {busyEnrollmentId === activeEnr.id ? 'Dropping...' : '− Unregister'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-register"
                    onClick={() => handleEnroll(course)}
                    disabled={busyCourseId === course.id || !selectedSemesterId || !studentId}
                  >
                    <i className="fa-solid fa-plus" />{' '}
                    {busyCourseId === course.id ? 'Registering...' : 'Register'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {studentId && enrollments.length > 0 && (
        <div style={{ marginTop: 34 }}>
          <h3 className="section-title">Current Enrollments ({enrollments.length})</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Course / Enrollment ID</th>
                  <th>Status</th>
                  <th>Numeric Grade</th>
                  <th>Letter Grade</th>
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
                            : String(enr.id).slice(0, 8)}
                        </strong>
                        <div className="mono-id">{enr.id}</div>
                      </td>
                      <td>
                        <StatusBadge status={enr.status} />
                      </td>
                      <td>{enr.numericGrade ?? '—'}</td>
                      <td>{enr.letterGrade ?? '—'}</td>
                      <td>
                        {canDrop ? (
                          <button
                            type="button"
                            className="btn-unregister"
                            onClick={() =>
                              handleDrop(enr.id, meta?.courseCode || 'course')
                            }
                            disabled={busyEnrollmentId === enr.id}
                          >
                            {busyEnrollmentId === enr.id ? 'Dropping...' : 'Drop'}
                          </button>
                        ) : (
                          <span style={{ fontSize: 12, color: '#888' }}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
