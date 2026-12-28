import React, { useEffect, useState } from 'react';
import { getUsersApi } from '../api/umsApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errorHelper';

export function usePortalActorId(targetRole) {
  const { user, role } = useAuth();
  const storageKey =
    targetRole === 'STUDENT' ? 'ums_active_student_id' : 'ums_active_instructor_id';

  const [actorId, setActorId] = useState(() => {
    if (role === targetRole && user?.id) return user.id;
    return localStorage.getItem(storageKey) || '';
  });

  useEffect(() => {
    if (role === targetRole && user?.id) {
      setActorId(user.id);
    }
  }, [role, targetRole, user]);

  const selectActor = (id) => {
    setActorId(id);
    if (id) {
      localStorage.setItem(storageKey, id);
    } else {
      localStorage.removeItem(storageKey);
    }
  };

  return { actorId, selectActor, isAdminPreview: role === 'ADMIN' };
}

export default function ActorSelector({ targetRole, value, onChange }) {
  const { role } = useAuth();
  const toast = useToast();
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (role !== 'ADMIN') return;
    setLoading(true);
    getUsersApi(0, 200)
      .then((data) => {
        const list = (data?.content || []).filter(
          (u) => String(u.role).toUpperCase() === targetRole
        );
        setOptions(list);
        if (!value && list.length > 0) {
          onChange(list[0].id);
        }
      })
      .catch((err) =>
        toast.error(getErrorMessage(err, `Failed to load ${targetRole.toLowerCase()}s.`))
      )
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, targetRole]);

  if (role !== 'ADMIN') return null;

  return (
    <div className="context-banner">
      <label htmlFor={`actor-select-${targetRole}`}>
        <i
          className={`fa-solid ${
            targetRole === 'STUDENT' ? 'fa-user-graduate' : 'fa-chalkboard-user'
          }`}
        />
        Acting as {targetRole === 'STUDENT' ? 'Student' : 'Instructor'}:
      </label>
      <div className="select-wrapper" style={{ minWidth: 280 }}>
        <select
          id={`actor-select-${targetRole}`}
          className="filter-select"
          style={{ width: '100%' }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={loading}
        >
          <option value="">
            {loading
              ? 'Loading...'
              : options.length === 0
              ? `No ${targetRole.toLowerCase()}s found`
              : `Select a ${targetRole.toLowerCase()}`}
          </option>
          {options.map((u) => (
            <option key={u.id} value={u.id}>
              {u.fullName} ({u.email}){u.isActive ? '' : ' [Inactive]'}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
