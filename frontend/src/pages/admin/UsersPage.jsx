import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUsersApi, updateUserStatusApi } from '../../api/umsApi';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errorHelper';
import { saveUserIdentity } from '../../utils/uiCache';

export default function UsersPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);

  const size = 10;

  const loadUsers = useCallback(
    async (pageNum = page) => {
      setLoading(true);
      try {
        const data = await getUsersApi(pageNum, size);
        setUsers(data?.content || []);
        (data?.content || []).forEach(saveUserIdentity);
        setTotalPages(data?.totalPages ?? 1);
        setTotalElements(data?.totalElements ?? (data?.content?.length || 0));
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load users.'));
      } finally {
        setLoading(false);
      }
    },
    [page, toast]
  );

  useEffect(() => {
    loadUsers(page);
  }, [page, loadUsers]);

  const handleToggleStatus = async (u) => {
    setTogglingId(u.id);
    const nextStatus = !u.isActive;
    try {
      await updateUserStatusApi(u.id, nextStatus);
      toast.success(`${u.fullName} is now ${nextStatus ? 'Active' : 'Inactive'}.`);
      setUsers((prev) =>
        prev.map((item) =>
          item.id === u.id ? { ...item, isActive: nextStatus } : item
        )
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update user status.'));
    } finally {
      setTogglingId(null);
    }
  };

  const openAsStudent = (studentId) => {
    localStorage.setItem('ums_active_student_id', studentId);
    navigate('/student');
  };

  const openAsInstructor = (instructorId) => {
    localStorage.setItem('ums_active_instructor_id', instructorId);
    navigate('/instructor');
  };

  const filtered = users.filter((u) => {
    const roleMatch =
      roleFilter === 'ALL' || String(u.role).toUpperCase() === roleFilter;
    const q = search.trim().toLowerCase();
    const searchMatch =
      !q ||
      u.fullName?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.id?.toLowerCase().includes(q);
    return roleMatch && searchMatch;
  });

  return (
    <div className="page-fade">
      <header className="page-header">
        <div>
          <h2>Student &amp; User Management</h2>
          <p>Search, filter, toggle active status, and jump straight into Student/Instructor portals.</p>
        </div>
      </header>

      <div className="controls-bar">
        <div className="controls-left">
          <div className="search-wrapper">
            <i className="fa-solid fa-magnifying-glass" />
            <input
              type="text"
              placeholder="Search by name, email, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">All Roles</option>
            <option value="STUDENT">Students</option>
            <option value="INSTRUCTOR">Instructors</option>
            <option value="ADMIN">Admins</option>
          </select>
        </div>

        <div className="controls-right">
          <Link to="/admin/students/new" className="btn-add-new">
            <i className="fa-solid fa-plus" /> Add Student
          </Link>
          <Link to="/admin/instructors/new" className="btn-secondary">
            <i className="fa-solid fa-plus" /> Add Instructor
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="loading-box">
          <div className="spinner-dark" />
          <span>Loading users...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <i className="fa-solid fa-users" />
          <h4>No users match your filter</h4>
          <p>Try clearing your search or create a new student/instructor.</p>
        </div>
      ) : (
        <div className="students-list">
          {filtered.map((u) => {
            const roleUpper = String(u.role || '').toUpperCase();
            return (
              <div className="student-card" key={u.id}>
                <div className="card-top">
                  <div className="student-info">
                    <div className="avatar-circle">
                      <i
                        className={`fa-solid ${
                          roleUpper === 'INSTRUCTOR'
                            ? 'fa-chalkboard-user'
                            : roleUpper === 'ADMIN'
                            ? 'fa-user-shield'
                            : 'fa-user'
                        }`}
                      />
                    </div>
                    <div className="info-text">
                      <h3>
                        {u.fullName}
                        <StatusBadge status={roleUpper} />
                        <StatusBadge active={u.isActive} />
                      </h3>
                      <span className="student-id">ID: {u.id}</span>
                    </div>
                  </div>

                  <div className="card-actions">
                    {roleUpper === 'STUDENT' && (
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => openAsStudent(u.id)}
                      >
                        <i className="fa-solid fa-book-open" /> Student Portal
                      </button>
                    )}
                    {roleUpper === 'INSTRUCTOR' && (
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => openAsInstructor(u.id)}
                      >
                        <i className="fa-solid fa-medal" /> Grading Portal
                      </button>
                    )}
                    <button
                      type="button"
                      className={u.isActive ? 'btn-danger-outline' : 'btn-primary btn-sm'}
                      onClick={() => handleToggleStatus(u)}
                      disabled={togglingId === u.id}
                    >
                      {togglingId === u.id
                        ? 'Updating...'
                        : u.isActive
                        ? 'Deactivate'
                        : 'Activate'}
                    </button>
                  </div>
                </div>

                <div className="card-divider" />

                <div className="card-details">
                  <div className="detail-item">
                    <i className="fa-regular fa-envelope" />
                    <span>{u.email}</span>
                  </div>
                  <div className="detail-item">
                    <i className="fa-solid fa-phone" />
                    <span>{u.phoneNumber || '—'}</span>
                  </div>
                  <div className="detail-item">
                    <i className="fa-solid fa-shield-halved" />
                    <span>Role: {roleUpper}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        totalElements={totalElements}
        size={size}
        onPageChange={setPage}
      />
    </div>
  );
}
