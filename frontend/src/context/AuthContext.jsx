import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getUsersApi, loginApi } from '../api/umsApi';
import { getUserIdentity, saveUserIdentity } from '../utils/uiCache';

const AuthContext = createContext(null);

function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ums_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ums_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    if (nextToken) {
      localStorage.setItem('ums_token', nextToken);
    } else {
      localStorage.removeItem('ums_token');
    }
    if (nextUser) {
      localStorage.setItem('ums_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('ums_user');
    }
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      setLoading(true);
      try {
        const authData = await loginApi({ email, password });
        const jwt = authData?.token;
        if (!jwt) {
          throw new Error('No token received from server.');
        }

        // Persist token first so interceptor attaches it to user lookup
        localStorage.setItem('ums_token', jwt);

        const payload = decodeJwtPayload(jwt);
        const tokenEmail = (payload?.sub || email).toLowerCase();
        let resolvedUser = {
          id: payload?.id || null,
          email: payload?.sub || email,
          fullName: (payload?.sub || email).split('@')[0],
          role: String(payload?.role || '').toUpperCase() || null,
          isActive: true,
        };

        const cachedIdentity = getUserIdentity(tokenEmail);
        if (cachedIdentity) {
          resolvedUser = { ...resolvedUser, ...cachedIdentity };
        }

        // Backend JWT only includes subject (email); look up real user profile & role
        try {
          const usersPage = await getUsersApi(0, 200);
          const list = Array.isArray(usersPage) ? usersPage : usersPage?.content || [];
          const found = list.find((u) => u.email?.toLowerCase() === tokenEmail);
          if (found) {
            resolvedUser = {
              id: found.id,
              fullName: found.fullName,
              email: found.email,
              phoneNumber: found.phoneNumber,
              role: String(found.role || 'STUDENT').toUpperCase(),
              isActive: found.isActive,
            };
            saveUserIdentity(resolvedUser);
          }
        } catch {
          // Non-fatal fallback if /admin/users is restricted
        }

        if (!resolvedUser.role) {
          throw new Error(
            'Unable to determine your account role. Sign in from an admin session or refresh the user directory first.'
          );
        }

        persistSession(jwt, resolvedUser);
        return resolvedUser;
      } catch (err) {
        localStorage.removeItem('ums_token');
        localStorage.removeItem('ums_user');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    persistSession(null, null);
    localStorage.removeItem('ums_active_student_id');
    localStorage.removeItem('ums_active_instructor_id');
  }, [persistSession]);

  // Keep user synced if token disappears from storage
  useEffect(() => {
    if (!token && user) {
      setUser(null);
    }
  }, [token, user]);

  const role = user?.role ? String(user.role).toUpperCase() : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
