import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  deleteCourseApi,
  getCoursesApi,
  getDepartmentsApi,
} from '../../api/umsApi';
import CourseEditModal from './CourseEditModal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { getCourseMeta, saveCourseMeta } from '../../utils/uiCache';

const BADGE_COLORS = ['blue', 'green', 'yellow', 'purple', 'red'];
const PAGE_SIZE = 10;

async function getAllPages(fetchPage, pageSize = 100) {
  const firstPage = await fetchPage(0, pageSize);
  const pageCount = firstPage?.totalPages ?? 1;
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
      fetchPage(index + 1, pageSize)
    )
  );
  return [
    ...(firstPage?.content || []),
    ...remainingPages.flatMap((pageData) => pageData?.content || []),
  ];
}

export default function CoursesPage() {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [editingCourse, setEditingCourse] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [courseList, departmentList] = await Promise.all([
        getAllPages(getCoursesApi),
        getAllPages(getDepartmentsApi),
      ]);
      setCourses(courseList);
      setDepartments(departmentList);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load courses or departments.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (course) => {
    if (!window.confirm(`Soft-delete (deactivate) course "${course.courseCode}"?`)) return;
    try {
      await deleteCourseApi(course.id);
      setCourses((current) =>
        current.map((item) =>
          item.id === course.id ? { ...item, isActive: false } : item
        )
      );
      toast.success(`Course ${course.courseCode} deactivated.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to deactivate course.'));
    }
  };

  const handleCourseSaved = (updatedCourse, payload) => {
    const meta = {
      title: updatedCourse.title || payload.title,
      departmentLabel:
        updatedCourse.departmentCode || updatedCourse.departmentName || '',
      instructorName: updatedCourse.instructorName || '',
    };
    saveCourseMeta(updatedCourse.id, meta);
    setCourses((current) =>
      current.map((item) =>
        item.id === updatedCourse.id ? { ...item, ...updatedCourse } : item
      )
    );
    setPage(0);
    setEditingCourse(null);
    toast.success(`Course ${updatedCourse.courseCode} updated successfully.`);
  };

  const departmentForCourse = (course) =>
    departments.find(
      (department) =>
        (course.departmentId && department.id === course.departmentId) ||
        (!course.departmentId &&
          course.departmentCode &&
          department.code === course.departmentCode)
    );

  const courseCountForDepartment = (department) =>
    courses.filter((course) => {
      if (course.departmentId) return course.departmentId === department.id;
      return Boolean(
        course.departmentCode && course.departmentCode === department.code
      );
    }).length;

  const filtered = courses.filter((c) => {
    if (
      selectedDepartmentId !== 'ALL' &&
      c.departmentId !== selectedDepartmentId &&
      !(
        !c.departmentId &&
        c.departmentCode ===
          departments.find((department) => department.id === selectedDepartmentId)
            ?.code
      )
    ) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const meta = getCourseMeta(c.id);
    const department = departmentForCourse(c);
    return (
      c.courseCode?.toLowerCase().includes(q) ||
      (c.title || meta?.title)?.toLowerCase().includes(q) ||
      (
        c.departmentName ||
        c.departmentCode ||
        department?.name ||
        meta?.departmentLabel
      )
        ?.toLowerCase()
        .includes(q) ||
      (c.instructorName || meta?.instructorName)?.toLowerCase().includes(q)
    );
  });
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const visibleCourses = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="page-fade">
      <header className="page-header">
        <div>
          <h2>Course Management</h2>
          <p>Add, view schedules, and manage all university courses from this central hub.</p>
        </div>
      </header>

      <div className="controls-bar">
        <div className="search-wrapper">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            type="text"
            placeholder="Search by course code, title, instructor..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <Link to="/admin/courses/new" className="btn-add-new">
          <i className="fa-solid fa-plus" /> Add New Course
        </Link>
      </div>

      <div className="department-filter-row" aria-label="Filter courses by department">
        <button
          type="button"
          className={`department-pill ${selectedDepartmentId === 'ALL' ? 'active' : ''}`}
          aria-pressed={selectedDepartmentId === 'ALL'}
          onClick={() => {
            setSelectedDepartmentId('ALL');
            setPage(0);
          }}
        >
          All <span className="department-pill-count">{courses.length}</span>
        </button>
        {departments.map((department) => (
          <button
            type="button"
            className={`department-pill ${
              selectedDepartmentId === department.id ? 'active' : ''
            }`}
            key={department.id}
            aria-pressed={selectedDepartmentId === department.id}
            onClick={() => {
              setSelectedDepartmentId(department.id);
              setPage(0);
            }}
          >
            {department.code || department.name}
            <span className="department-pill-count">
              {courseCountForDepartment(department)}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading courses...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="table-container">
          <div className="empty-state department-empty-state">
            <i className="fa-solid fa-book" />
            <h4>
              {selectedDepartmentId !== 'ALL'
                ? 'No courses found in this department.'
                : courses.length === 0
                ? 'No courses found'
                : 'No courses match your search.'}
            </h4>
            <p>
              {selectedDepartmentId === 'ALL' && courses.length === 0
                ? 'Add a course with schedules so students can enroll.'
                : 'Try another department or adjust your search terms.'}
            </p>
            {selectedDepartmentId !== 'ALL' ? (
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => {
                  setSelectedDepartmentId('ALL');
                  setPage(0);
                }}
              >
                Show All Departments
              </button>
            ) : search ? (
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setSearch('')}
              >
                Clear Search
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Course Code</th>
                <th>Title / Info</th>
                <th>Instructor</th>
                <th>Credits</th>
                <th>Capacity</th>
                <th>Schedules</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleCourses.map((course, idx) => {
                const meta = getCourseMeta(course.id);
                const badgeColor = BADGE_COLORS[idx % BADGE_COLORS.length];
                const department = departmentForCourse(course);
                return (
                  <tr key={course.id}>
                    <td>
                      <span className={`badge ${badgeColor}`}>{course.courseCode}</span>
                    </td>
                    <td>
                      <strong>{course.title || meta?.title || course.courseCode}</strong>
                      <div style={{ fontSize: 12, color: '#666' }}>
                        {course.departmentCode ||
                          department?.code ||
                          meta?.departmentLabel ||
                          course.departmentName ||
                          'Department unavailable'}
                      </div>
                    </td>
                    <td>
                      {course.instructorId
                        ? course.instructorName || meta?.instructorName || 'Instructor unavailable'
                        : 'Unassigned'}
                    </td>
                    <td>{course.creditHours}</td>
                    <td>{course.maxCapacity}</td>
                    <td>
                      {course.schedules && course.schedules.length > 0 ? (
                        course.schedules.map((s) => (
                          <span className="schedule-chip" key={s.id || `${s.dayOfWeek}-${s.startTime}`}>
                            <i className="fa-regular fa-clock" />
                            {s.dayOfWeek?.slice(0, 3)} {String(s.startTime || '').slice(0, 5)}–
                            {String(s.endTime || '').slice(0, 5)} ({s.room})
                          </span>
                        ))
                      ) : (
                        <span style={{ color: '#888', fontSize: 12 }}>No schedule</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge active={course.isActive} />
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit Course"
                          aria-label={`Edit ${course.courseCode}`}
                          onClick={() => setEditingCourse(course)}
                        >
                          <i className="fa-solid fa-pen" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Soft-delete Course"
                          onClick={() => handleDelete(course)}
                          disabled={!course.isActive}
                        >
                          <i className="fa-solid fa-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        totalElements={filtered.length}
        size={PAGE_SIZE}
        onPageChange={setPage}
        alwaysShow
      />

      {editingCourse && (
        <CourseEditModal
          course={editingCourse}
          onClose={() => setEditingCourse(null)}
          onSaved={handleCourseSaved}
        />
      )}
    </div>
  );
}
