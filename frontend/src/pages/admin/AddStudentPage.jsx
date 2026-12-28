import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createStudentApi, getDepartmentsApi } from '../../api/umsApi';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { getDeptName, saveUserIdentity } from '../../utils/uiCache';

export default function AddStudentPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    departmentId: '',
    studentNumber: '',
    academicLevel: 1,
  });

  useEffect(() => {
    getDepartmentsApi(0, 100)
      .then((data) => {
        const list = (data?.content || []).filter((d) => d.isActive);
        setDepartments(list);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load departments.')))
      .finally(() => setLoadingDepts(false));
  }, [toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        phoneNumber: form.phoneNumber.trim(),
        departmentId: form.departmentId,
        studentNumber: form.studentNumber.trim(),
        academicLevel: Number(form.academicLevel),
      };
      const created = await createStudentApi(payload);
      saveUserIdentity({
        ...created,
        role: created?.role || 'STUDENT',
        email: created?.email || payload.email,
        fullName: created?.fullName || payload.fullName,
      });
      toast.success(`Student "${created.fullName}" created successfully!`);
      navigate('/admin/users');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create student.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-fade">
      <h1 className="page-title">Add New Student</h1>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="stu-name">Full Name</label>
            <input
              id="stu-name"
              type="text"
              placeholder="e.g., Nour Eissa"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stu-email">Email</label>
              <input
                id="stu-email"
                type="email"
                placeholder="e.g., nour@university.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="stu-password">Password (min 8 chars)</label>
              <input
                id="stu-password"
                type="password"
                placeholder="StrongPass123"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stu-number">Student Number</label>
              <input
                id="stu-number"
                type="text"
                placeholder="e.g., 20241001"
                value={form.studentNumber}
                onChange={(e) => setForm({ ...form, studentNumber: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="stu-level">Academic Level (1–7)</label>
              <input
                id="stu-level"
                type="number"
                min={1}
                max={7}
                value={form.academicLevel}
                onChange={(e) => setForm({ ...form, academicLevel: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stu-phone">Phone Number</label>
              <input
                id="stu-phone"
                type="text"
                placeholder="e.g., +201000001234"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="stu-dept">Department</label>
              <div className="select-wrapper">
                <select
                  id="stu-dept"
                  value={form.departmentId}
                  onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                  required
                  disabled={loadingDepts}
                >
                  <option value="">
                    {loadingDepts ? 'Loading departments...' : 'Select a Department'}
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
          </div>

          <div className="divider" />

          <div className="form-footer">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/admin/users')}
            >
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? 'Saving...' : 'Save Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
