import React, { useCallback, useEffect, useState } from 'react';
import {
  createSemesterApi,
  getSemestersApi,
  updateSemesterActivationApi,
  updateSemesterApi,
} from '../../api/umsApi';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';

const INITIAL_FORM = {
  name: '',
  startDate: '',
  endDate: '',
  isActive: true,
};

export default function SemestersPage() {
  const toast = useToast();
  const [semesters, setSemesters] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const size = 10;

  const loadSemesters = useCallback(
    async (pageNum = page) => {
      setLoading(true);
      try {
        const data = await getSemestersApi(pageNum, size);
        setSemesters(data?.content || []);
        setTotalPages(data?.totalPages ?? 1);
        setTotalElements(data?.totalElements ?? (data?.content?.length || 0));
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load semesters.'));
      } finally {
        setLoading(false);
      }
    },
    [page, toast]
  );

  useEffect(() => {
    loadSemesters(page);
  }, [page, loadSemesters]);

  const openCreate = () => {
    setEditing(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (sem) => {
    setEditing(sem);
    setForm({
      name: sem.name || '',
      startDate: sem.startDate || '',
      endDate: sem.endDate || '',
      isActive: Boolean(sem.isActive),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      isActive: Boolean(form.isActive),
    };

    try {
      if (editing) {
        await updateSemesterApi(editing.id, payload);
        toast.success(`Semester "${payload.name}" updated.`);
      } else {
        await createSemesterApi(payload);
        toast.success(`Semester "${payload.name}" created.`);
      }
      setModalOpen(false);
      loadSemesters(page);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save semester.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (sem) => {
    setTogglingId(sem.id);
    try {
      const next = !sem.isActive;
      await updateSemesterActivationApi(sem.id, next);
      toast.success(`Semester "${sem.name}" is now ${next ? 'Active' : 'Inactive'}.`);
      loadSemesters(page);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to toggle semester status.'));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="page-fade">
      <header className="page-header">
        <div>
          <h2>Semester Management</h2>
          <p>Create academic semesters and control which term is active for enrollments.</p>
        </div>
      </header>

      <div className="controls-bar">
        <div className="controls-left">
          <span style={{ fontSize: 13.5, color: '#555' }}>
            Total Semesters: <strong>{totalElements}</strong>
          </span>
        </div>
        <button type="button" className="btn-add-new" onClick={openCreate}>
          <i className="fa-solid fa-plus" /> Add Semester
        </button>
      </div>

      {loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading semesters...</span>
        </div>
      ) : semesters.length === 0 ? (
        <div className="empty-state">
          <i className="fa-regular fa-calendar" />
          <h4>No semesters found</h4>
          <p>Add an active semester so students can enroll in courses.</p>
          <button type="button" className="btn-add-new" onClick={openCreate}>
            <i className="fa-solid fa-plus" /> Add Semester
          </button>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Semester Name</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {semesters.map((sem) => (
                <tr key={sem.id}>
                  <td>
                    <strong>{sem.name}</strong>
                  </td>
                  <td>{sem.startDate}</td>
                  <td>{sem.endDate}</td>
                  <td>
                    <StatusBadge active={sem.isActive} />
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => handleToggleActive(sem)}
                        disabled={togglingId === sem.id}
                      >
                        {togglingId === sem.id
                          ? 'Updating...'
                          : sem.isActive
                          ? 'Deactivate'
                          : 'Activate'}
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit Semester"
                        onClick={() => openEdit(sem)}
                      >
                        <i className="fa-solid fa-pen" />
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
        title={editing ? `Edit Semester (${editing.name})` : 'Add New Semester'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="sem-name">Semester Name</label>
            <input
              id="sem-name"
              type="text"
              placeholder="e.g., Fall 2026"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sem-start">Start Date</label>
              <input
                id="sem-start"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="sem-end">End Date</label>
              <input
                id="sem-end"
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              <span>Active (open for enrollment)</span>
            </label>
          </div>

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
              {saving ? 'Saving...' : editing ? 'Update Semester' : 'Save Semester'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
