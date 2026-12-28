import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createInstructorApi, getDepartmentsApi } from '../../api/umsApi';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { getDeptName, saveUserIdentity } from '../../utils/uiCache';

export default function AddInstructorPage() {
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
    employeeNumber: '',
    academicTitle: 'Assistant Professor',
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
        employeeNumber: form.employeeNumber.trim(),
        academicTitle: form.academicTitle.trim(),
      };
      const created = await createInstructorApi(payload);
      saveUserIdentity({
        ...created,
        role: created?.role || 'INSTRUCTOR',
        email: created?.email || payload.email,
        fullName: created?.fullName || payload.fullName,
      });
      toast.success(`Instructor "${created.fullName}" created successfully!`);
      navigate('/admin/users');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create instructor.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-fade">
      <h1 className="page-title">Add New Instructor</h1>

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="ins-name">Full Name</label>
            <input
              id="ins-name"
              type="text"
              placeholder="e.g., Dr. Alan Turing"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ins-email">Email</label>
              <input
                id="ins-email"
                type="email"
                placeholder="e.g., alan@university.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="ins-password">Password (min 8 chars)</label>
              <input
                id="ins-password"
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
              <label htmlFor="ins-emp">Employee Number</label>
              <input
                id="ins-emp"
                type="text"
                placeholder="e.g., EMP-1001"
                value={form.employeeNumber}
                onChange={(e) => setForm({ ...form, employeeNumber: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="ins-title">Academic Title</label>
              <input
                id="ins-title"
                type="text"
                placeholder="e.g., Professor"
                value={form.academicTitle}
                onChange={(e) => setForm({ ...form, academicTitle: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ins-phone">Phone Number</label>
              <input
                id="ins-phone"
                type="text"
                placeholder="e.g., +201000009999"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="ins-dept">Department</label>
              <div className="select-wrapper">
                <select
                  id="ins-dept"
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
              {saving ? 'Saving...' : 'Save Instructor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
