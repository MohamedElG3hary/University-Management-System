import React, { useEffect, useState } from 'react';
import {
  getCourseByIdApi,
  getCoursesApi,
  getDepartmentsApi,
  getUsersApi,
  updateCourseApi,
} from '../../api/umsApi';
import Modal from '../../components/Modal';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { getDeptName } from '../../utils/uiCache';

const DAYS = ['SATURDAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY'];

function toTimeInput(value) {
  return value ? String(value).slice(0, 5) : '';
}

function toLocalTime(value) {
  return value.length === 5 ? `${value}:00` : value;
}

function courseForm(course) {
  return {
    courseCode: course.courseCode || '',
    title: course.title || '',
    creditHours: course.creditHours ?? 3,
    maxCapacity: course.maxCapacity ?? 60,
    departmentId: course.departmentId || '',
    instructorId: course.instructorId || '',
    prerequisiteCourseId: course.prerequisiteCourseId || '',
    isActive: Boolean(course.isActive),
    schedules: (course.schedules || []).map((schedule) => ({
      dayOfWeek: schedule.dayOfWeek || 'MONDAY',
      startTime: toTimeInput(schedule.startTime),
      endTime: toTimeInput(schedule.endTime),
      room: schedule.room || '',
    })),
  };
}

export default function CourseEditModal({ course, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(() => courseForm(course));
  const [departments, setDepartments] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [existingCourses, setExistingCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      getCourseByIdApi(course.id),
      getDepartmentsApi(0, 200),
      getUsersApi(0, 200),
      getCoursesApi(0, 200),
    ])
      .then(([courseData, departmentsPage, usersPage, coursesPage]) => {
        if (!active) return;
        const nextCourse = { ...course, ...courseData };
        setForm(courseForm(nextCourse));
        setDepartments(departmentsPage?.content || []);

        const instructorUsers = (usersPage?.content || []).filter(
          (user) => String(user.role).toUpperCase() === 'INSTRUCTOR'
        );
        setInstructors(
          instructorUsers.filter(
            (user) => user.isActive || user.id === nextCourse.instructorId
          )
        );
        setExistingCourses(
          (coursesPage?.content || []).filter((item) => item.id !== course.id)
        );
      })
      .catch((err) => {
        if (active) {
          toast.error(getErrorMessage(err, 'Failed to load course edit details.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [course, toast]);

  const updateSchedule = (index, field, value) => {
    setForm((current) => ({
      ...current,
      schedules: current.schedules.map((schedule, scheduleIndex) =>
        scheduleIndex === index
          ? { ...schedule, [field]: value }
          : schedule
      ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      courseCode: form.courseCode.trim().toUpperCase(),
      title: form.title.trim(),
      creditHours: Number(form.creditHours),
      maxCapacity: Number(form.maxCapacity),
      departmentId: form.departmentId,
      instructorId: form.instructorId || null,
      prerequisiteCourseId: form.prerequisiteCourseId || null,
      isActive: Boolean(form.isActive),
      schedules: form.schedules.map((schedule) => ({
        dayOfWeek: schedule.dayOfWeek,
        startTime: toLocalTime(schedule.startTime),
        endTime: toLocalTime(schedule.endTime),
        room: schedule.room.trim(),
      })),
    };

    try {
      const updated = await updateCourseApi(course.id, payload);
      onSaved(updated, payload);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update course.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      title={`Edit Course (${course.courseCode})`}
      onClose={onClose}
      maxWidth="850px"
    >
      {loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading course details...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="edit-course-title">Course Name / Title</label>
            <input
              id="edit-course-title"
              type="text"
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-course-code">Course Code</label>
              <input
                id="edit-course-code"
                type="text"
                value={form.courseCode}
                onChange={(event) =>
                  setForm({
                    ...form,
                    courseCode: event.target.value.toUpperCase(),
                  })
                }
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="edit-course-credits">Credit Hours (1–6)</label>
              <input
                id="edit-course-credits"
                type="number"
                min={1}
                max={6}
                value={form.creditHours}
                onChange={(event) =>
                  setForm({ ...form, creditHours: event.target.value })
                }
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="edit-course-capacity">Max Capacity (1–500)</label>
              <input
                id="edit-course-capacity"
                type="number"
                min={1}
                max={500}
                value={form.maxCapacity}
                onChange={(event) =>
                  setForm({ ...form, maxCapacity: event.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-course-department">Department</label>
              <div className="select-wrapper">
                <select
                  id="edit-course-department"
                  value={form.departmentId}
                  onChange={(event) =>
                    setForm({ ...form, departmentId: event.target.value })
                  }
                  required
                >
                  <option value="">Select a Department</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.code}
                      {getDeptName(department.id) || department.name
                        ? ` — ${getDeptName(department.id) || department.name}`
                        : ''}
                    </option>
                  ))}
                </select>
                <i className="fa-solid fa-chevron-down" />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="edit-course-instructor">Instructor</label>
              <div className="select-wrapper">
                <select
                  id="edit-course-instructor"
                  value={form.instructorId}
                  onChange={(event) =>
                    setForm({ ...form, instructorId: event.target.value })
                  }
                >
                  <option value="">Unassigned</option>
                  {instructors.map((instructor) => (
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.fullName} ({instructor.email})
                      {!instructor.isActive ? ' — Inactive' : ''}
                    </option>
                  ))}
                </select>
                <i className="fa-solid fa-chevron-down" />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="edit-course-prerequisite">
              Prerequisite Course (Optional)
            </label>
            <div className="select-wrapper">
              <select
                id="edit-course-prerequisite"
                value={form.prerequisiteCourseId}
                onChange={(event) =>
                  setForm({
                    ...form,
                    prerequisiteCourseId: event.target.value,
                  })
                }
              >
                <option value="">None</option>
                {existingCourses.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.courseCode}
                  </option>
                ))}
              </select>
              <i className="fa-solid fa-chevron-down" />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm({ ...form, isActive: event.target.checked })
                }
              />
              <span>Course is Active</span>
            </label>
          </div>

          <div className="divider" />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <h3 style={{ color: 'var(--text-dark)', fontSize: 16 }}>
              Course Schedules
            </h3>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  schedules: [
                    ...current.schedules,
                    {
                      dayOfWeek: 'MONDAY',
                      startTime: '10:00',
                      endTime: '11:30',
                      room: '',
                    },
                  ],
                }))
              }
            >
              <i className="fa-solid fa-plus" /> Add Time Slot
            </button>
          </div>

          {form.schedules.map((schedule, index) => (
            <div className="schedule-row" key={`${schedule.dayOfWeek}-${index}`}>
              <div className="form-group">
                <label htmlFor={`edit-schedule-day-${index}`}>Day</label>
                <div className="select-wrapper">
                  <select
                    id={`edit-schedule-day-${index}`}
                    value={schedule.dayOfWeek}
                    onChange={(event) =>
                      updateSchedule(index, 'dayOfWeek', event.target.value)
                    }
                  >
                    {DAYS.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                  <i className="fa-solid fa-chevron-down" />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor={`edit-schedule-start-${index}`}>Start</label>
                <input
                  id={`edit-schedule-start-${index}`}
                  type="time"
                  value={schedule.startTime}
                  onChange={(event) =>
                    updateSchedule(index, 'startTime', event.target.value)
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor={`edit-schedule-end-${index}`}>End</label>
                <input
                  id={`edit-schedule-end-${index}`}
                  type="time"
                  value={schedule.endTime}
                  onChange={(event) =>
                    updateSchedule(index, 'endTime', event.target.value)
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor={`edit-schedule-room-${index}`}>Room</label>
                <input
                  id={`edit-schedule-room-${index}`}
                  type="text"
                  value={schedule.room}
                  onChange={(event) =>
                    updateSchedule(index, 'room', event.target.value)
                  }
                  required
                />
              </div>
              <button
                type="button"
                className="icon-btn danger"
                title="Remove schedule slot"
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    schedules: current.schedules.filter(
                      (_, scheduleIndex) => scheduleIndex !== index
                    ),
                  }))
                }
              >
                <i className="fa-solid fa-trash" />
              </button>
            </div>
          ))}

          <div className="divider" />
          <div className="form-footer">
            <button
              type="button"
              className="btn-cancel"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-save"
              disabled={saving || loading}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
