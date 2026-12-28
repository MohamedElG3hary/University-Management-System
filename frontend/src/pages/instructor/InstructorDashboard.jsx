import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getInstructorCoursesApi } from '../../api/umsApi';
import ActorSelector, { usePortalActorId } from '../../components/ActorSelector';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { getCourseMeta } from '../../utils/uiCache';

const PAGE_SIZE = 10;

export default function InstructorDashboard() {
  const toast = useToast();
  const { user, role } = useAuth();
  const { actorId: previewInstructorId, selectActor } = usePortalActorId('INSTRUCTOR');
  const instructorId =
    role === 'INSTRUCTOR' ? user?.id || '' : previewInstructorId;

  const [courses, setCourses] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!instructorId) {
      setCourses([]);
      setTotalPages(0);
      setTotalElements(0);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    getInstructorCoursesApi(instructorId, page, PAGE_SIZE)
      .then((data) => {
        if (!active) return;
        setCourses(data?.content || []);
        setTotalPages(data?.totalPages ?? 0);
        setTotalElements(data?.totalElements ?? data?.content?.length ?? 0);
      })
      .catch((err) => {
        if (active) {
          toast.error(getErrorMessage(err, 'Failed to load assigned courses.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [instructorId, page, toast]);

  useEffect(() => {
    setPage(0);
  }, [instructorId]);

  return (
    <div className="page-fade">
      <header className="page-header">
        <div>
          <h2>Instructor Portal</h2>
          <p>View your assigned courses and submit numeric grades for enrolled students.</p>
        </div>
      </header>

      <ActorSelector targetRole="INSTRUCTOR" value={instructorId} onChange={selectActor} />

      {!instructorId ? (
        <div className="empty-state">
          <i className="fa-solid fa-chalkboard-user" />
          <h4>Instructor account unavailable</h4>
          <p>Your instructor identity could not be found. Please sign in again.</p>
        </div>
      ) : loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading assigned courses...</span>
        </div>
      ) : courses.length === 0 && page === 0 ? (
        <div className="empty-state">
          <i className="fa-solid fa-book" />
          <h4>No courses assigned yet</h4>
          <p>Please contact the administrator to have courses assigned to you.</p>
        </div>
      ) : (
        <>
          <div className="management-grid">
            {courses.map((course) => {
              const meta = getCourseMeta(course.id);
              return (
                <div className="card manage-card" key={course.id}>
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 12,
                      }}
                    >
                      <div className="icon-box" style={{ marginBottom: 0 }}>
                        <i className="fa-solid fa-book" />
                      </div>
                      <StatusBadge active={course.isActive} />
                    </div>
                    <h4>
                      {course.courseCode}
                      {course.title || meta?.title
                        ? ` — ${course.title || meta.title}`
                        : ''}
                    </h4>
                    {(course.departmentName || course.departmentCode || meta?.departmentLabel) && (
                      <p>
                        {course.departmentName ||
                          course.departmentCode ||
                          meta.departmentLabel}
                      </p>
                    )}
                    <p>
                      {course.creditHours} credit hours · Capacity {course.maxCapacity}
                    </p>
                    {course.schedules?.length > 0 && (
                      <div style={{ marginBottom: 14 }}>
                        {course.schedules.map((schedule) => (
                          <span
                            className="schedule-chip"
                            key={schedule.id || `${schedule.dayOfWeek}-${schedule.startTime}`}
                          >
                            {String(schedule.dayOfWeek || '').slice(0, 3)}{' '}
                            {String(schedule.startTime || '').slice(0, 5)}
                            {schedule.endTime
                              ? `–${String(schedule.endTime).slice(0, 5)}`
                              : ''}{' '}
                            {schedule.room ? `(${schedule.room})` : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <Link
                    to={`/instructor/courses/${course.id}/enrollments`}
                    state={{ course }}
                    className="btn-primary btn-sm"
                    style={{ marginTop: 8 }}
                  >
                    <i className="fa-solid fa-users" /> View Students / Enrollments
                  </Link>
                </div>
              );
            })}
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
    </div>
  );
}
