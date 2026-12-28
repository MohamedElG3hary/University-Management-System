import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createCourseApi,
  getCoursesApi,
  getDepartmentsApi,
  getUsersApi,
} from '../../api/umsApi';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { getDeptName, saveCourseMeta } from '../../utils/uiCache';

const DAYS = ['SATURDAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY'];

const EMPTY_SLOT = {
  dayOfWeek: 'MONDAY',
  startTime: '10:00',
  endTime: '11:30',
  room: 'Hall A1',
};

function toLocalTime(value) {
  if (!value) return '09:00:00';
  return value.length === 5 ? `${value}:00` : value;
}

export default function AddCoursePage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [departments, setDepartments] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [existingCourses, setExistingCourses] = useState([]);
  const [loadingLookups, setLoadingLookups] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    courseCode: '',
    title: '',
    creditHours: 3,
    maxCapacity: 60,
    departmentId: '',
    instructorId: '',
    prerequisiteCourseId: '',
    isActive: true,
  });

  const [schedules, setSchedules] = useState([{ ...EMPTY_SLOT }]);

  useEffect(() => {
    Promise.all([getDepartmentsApi(0, 100), getUsersApi(0, 200), getCoursesApi(0, 100)])
      .then(([deptPage, userPage, coursePage]) => {
        setDepartments((deptPage?.content || []).filter((d) => d.isActive));
        setInstructors(
          (userPage?.content || []).filter(
            (u) => String(u.role).toUpperCase() === 'INSTRUCTOR' && u.isActive
          )
        );
        setExistingCourses((coursePage?.content || []).filter((c) => c.isActive));
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load lookup data.')))
      .finally(() => setLoadingLookups(false));
  }, [toast]);

  const updateSchedule = (index, field, value) => {
    setSchedules((prev) =>
      prev.map((slot, i) => (i === index ? { ...slot, [field]: value } : slot))
    );
  };

  const addSchedule = () => {
    setSchedules((prev) => [...prev, { ...EMPTY_SLOT }]);
  };

  const removeSchedule = (index) => {
    setSchedules((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        courseCode: form.courseCode.trim().toUpperCase(),
        title: form.title.trim(),
        creditHours: Number(form.creditHours),
        maxCapacity: Number(form.maxCapacity),
        departmentId: form.departmentId,
        instructorId: form.instructorId || null,
        prerequisiteCourseId: form.prerequisiteCourseId || null,
        isActive: Boolean(form.isActive),
        schedules: schedules
          .filter((s) => s.room.trim())
          .map((s) => ({
            dayOfWeek: s.dayOfWeek,
            startTime: toLocalTime(s.startTime),
            endTime: toLocalTime(s.endTime),
            room: s.room.trim(),
          })),
      };

      const created = await createCourseApi(payload);
      const dept = departments.find((d) => d.id === form.departmentId);
      const inst = instructors.find((i) => i.id === form.instructorId);

      saveCourseMeta(created?.id, {
        title: payload.title,
        departmentLabel: dept ? getDeptName(dept.id) || dept.code : '',
        instructorName: inst?.fullName || '',
      });

      toast.success(`Course ${payload.courseCode} created successfully!`);
      navigate('/admin/courses');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create course.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-fade">
      <h1 className="page-title">Add New Course</h1>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="course-title">Course Name / Title</label>
            <input
              id="course-title"
              type="text"
              placeholder="e.g., Introduction to Computer Science"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="course-code">Course Code</label>
              <input
                id="course-code"
                type="text"
                placeholder="e.g., CS101"
                value={form.courseCode}
                onChange={(e) =>
                  setForm({ ...form, courseCode: e.target.value.toUpperCase() })
                }
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="course-credits">Credit Hours (1–6)</label>
              <input
                id="course-credits"
                type="number"
                min={1}
                max={6}
                value={form.creditHours}
                onChange={(e) => setForm({ ...form, creditHours: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="course-capacity">Max Capacity (1–500)</label>
              <input
                id="course-capacity"
                type="number"
                min={1}
                max={500}
                value={form.maxCapacity}
                onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="course-dept">Department</label>
              <div className="select-wrapper">
                <select
                  id="course-dept"
                  value={form.departmentId}
                  onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                  required
                  disabled={loadingLookups}
                >
                  <option value="">
                    {loadingLookups ? 'Loading...' : 'Select a Department'}
                  </option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code}
                      {getDeptName(d.id) ? ` — ${getDeptName(d.id)}` : ''}
                    </option>
                  ))}
                </select>
                <i className="fa-solid fa-chevron-down" />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="course-inst">Instructor</label>
              <div className="select-wrapper">
                <select
                  id="course-inst"
                  value={form.instructorId}
                  onChange={(e) => setForm({ ...form, instructorId: e.target.value })}
                  disabled={loadingLookups}
                >
                  <option value="">
                    {loadingLookups ? 'Loading...' : 'Unassigned'}
                  </option>
                  {instructors.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.fullName} ({i.email})
                    </option>
                  ))}
                </select>
                <i className="fa-solid fa-chevron-down" />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="course-prereq">Prerequisite Course (Optional)</label>
            <div className="select-wrapper">
              <select
                id="course-prereq"
                value={form.prerequisiteCourseId}
                onChange={(e) =>
                  setForm({ ...form, prerequisiteCourseId: e.target.value })
                }
              >
                <option value="">None</option>
                {existingCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseCode}
                  </option>
                ))}
              </select>
              <i className="fa-solid fa-chevron-down" />
            </div>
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
              onClick={addSchedule}
            >
              <i className="fa-solid fa-plus" /> Add Time Slot
            </button>
          </div>

          {schedules.map((slot, index) => (
            <div className="schedule-row" key={index}>
              <div className="form-group">
                <label>Day</label>
                <div className="select-wrapper">
                  <select
                    value={slot.dayOfWeek}
                    onChange={(e) => updateSchedule(index, 'dayOfWeek', e.target.value)}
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
                <label>Start</label>
                <input
                  type="time"
                  value={slot.startTime}
                  onChange={(e) => updateSchedule(index, 'startTime', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>End</label>
                <input
                  type="time"
                  value={slot.endTime}
                  onChange={(e) => updateSchedule(index, 'endTime', e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Room</label>
                <input
                  type="text"
                  placeholder="Hall A1"
                  value={slot.room}
                  onChange={(e) => updateSchedule(index, 'room', e.target.value)}
                  required
                />
              </div>
              <button
                type="button"
                className="icon-btn danger"
                onClick={() => removeSchedule(index)}
                title="Remove schedule slot"
                disabled={schedules.length <= 1}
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
              onClick={() => navigate('/admin/courses')}
            >
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? 'Saving...' : 'Save Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
