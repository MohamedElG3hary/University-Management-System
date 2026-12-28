import React, { useCallback, useEffect, useState } from 'react';
import {
  createDepartmentApi,
  deleteDepartmentApi,
  getDepartmentsApi,
  updateDepartmentApi,
} from '../../api/umsApi';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { getDeptName, saveDeptName } from '../../utils/uiCache';

const INITIAL_FORM = { code: '', name: '', isActive: true };

export default function DepartmentsPage() {
  const toast = useToast();
  const [departments, setDepartments] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);

  const size = 10;

  const loadDepartments = useCallback(
    async (pageNum = page) => {
      setLoading(true);
      try {
        const data = await getDepartmentsApi(pageNum, size);
        setDepartments(data?.content || []);
        setTotalPages(data?.totalPages ?? 1);
        setTotalElements(data?.totalElements ?? (data?.content?.length || 0));
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load departments.'));
      } finally {
        setLoading(false);
      }
    },
    [page, toast]
  );

  useEffect(() => {
    loadDepartments(page);
  }, [page, loadDepartments]);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (dept) => {
    setEditing(dept);
    setForm({
      code: dept.code || '',
      name: getDeptName(dept.id) || dept.name || '',
      isActive: Boolean(dept.isActive),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      isActive: Boolean(form.isActive),
    };

    try {
      if (editing) {
        const updated = await updateDepartmentApi(editing.id, payload);
        saveDeptName(updated?.id || editing.id, payload.name);
        toast.success(`Department ${payload.code} updated.`);
      } else {
        const created = await createDepartmentApi(payload);
        saveDeptName(created?.id, payload.name);
        toast.success(`Department ${payload.code} created.`);
      }
      setModalOpen(false);
      loadDepartments(page);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save department.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dept) => {
    if (!window.confirm(`Deactivate department "${dept.code}"?`)) return;
    try {
      await deleteDepartmentApi(dept.id);
      toast.success(`Department ${dept.code} deactivated.`);
      loadDepartments(page);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to deactivate department.'));
    }
  };

  const filtered = departments.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const cachedName = (getDeptName(d.id) || '').toLowerCase();
    return (
      d.code?.toLowerCase().includes(q) ||
      cachedName.includes(q) ||
      d.id?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="page-fade">
      <header className="page-header">
        <div>
          <h2>Department Management</h2>
          <p>Create, edit, and manage academic departments across the university.</p>
        </div>
      </header>

      <div className="controls-bar">
        <div className="search-wrapper">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            type="text"
            placeholder="Search by code, name, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="button" className="btn-add-new" onClick={openCreate}>
          <i className="fa-solid fa-plus" /> Add Department
        </button>
      </div>

      {loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading departments...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <i className="fa-regular fa-building" />
          <h4>No departments found</h4>
          <p>Create your first department to start adding students, instructors, and courses.</p>
          <button type="button" className="btn-add-new" onClick={openCreate}>
            <i className="fa-solid fa-plus" /> Add Department
          </button>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Status</th>
                <th>Department ID</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((dept) => (
                <tr key={dept.id}>
                  <td>
                    <span className="badge blue">{dept.code}</span>
                  </td>
                  <td>
                    <strong>{getDeptName(dept.id) || dept.name || dept.code}</strong>
                  </td>
                  <td>
                    <StatusBadge active={dept.isActive} />
                  </td>
                  <td className="mono-id">{dept.id}</td>
                  <td>
                    <div className="actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit Department"
                        onClick={() => openEdit(dept)}
                      >
                        <i className="fa-solid fa-pen" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Deactivate Department"
                        onClick={() => handleDelete(dept)}
                        disabled={!dept.isActive}
                      >
                        <i className="fa-solid fa-trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        totalElements={totalElements}
        size={size}
        onPageChange={setPage}
      />

      <Modal
        isOpen={modalOpen}
        title={editing ? `Edit Department (${editing.code})` : 'Add New Department'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="dept-code">Department Code (uppercase letters/numbers)</label>
            <input
              id="dept-code"
              type="text"
              placeholder="e.g., CS"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="dept-name">Department Name</label>
            <input
              id="dept-name"
              type="text"
              placeholder="e.g., Computer Science"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          {editing && (
            <div className="form-group">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Department is Active</span>
              </label>
            </div>
          )}

          <div className="divider" />
          <div className="form-footer">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Department' : 'Save Department'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
