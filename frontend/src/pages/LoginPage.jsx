import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errorHelper';

export default function LoginPage() {
  const { login, isAuthenticated, role, loading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    if (role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (role === 'INSTRUCTOR') return <Navigate to="/instructor" replace />;
    return <Navigate to="/student" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const loggedInUser = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${loggedInUser.fullName || loggedInUser.email}!`);
      if (loggedInUser.role === 'ADMIN') {
        navigate('/admin');
      } else if (loggedInUser.role === 'INSTRUCTOR') {
        navigate('/instructor');
      } else {
        navigate('/student');
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid email or password.');
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="top-logo">
        <i className="fa-solid fa-graduation-cap" />
        <div className="logo-text">
          <h3>University</h3>
          <span>System</span>
        </div>
      </div>

      <div className="login-card">
        <header>
          <h2>Welcome to University System</h2>
          <p>sign in to access your account</p>
        </header>

        {error && (
          <div className="login-error-banner" role="alert">
            <i className="fa-solid fa-circle-exclamation" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="login-email">Email</label>
            <div className="input-wrapper">
              <i className="fa-solid fa-envelope icon-left" />
              <input
                id="login-email"
                type="email"
                placeholder="mohamed@test.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-wrapper">
              <i className="fa-solid fa-lock icon-left" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="icon-right"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={`fa-solid ${showPassword ? 'fa-eye' : 'fa-eye-slash'}`} />
              </button>
            </div>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner" /> Signing in...
              </>
            ) : (
              'Log in'
            )}
          </button>
        </form>

        <div className="login-hint">
          <strong>Seeded Admin account:</strong>
          <br />
          Email: <code>mohamed@test.com</code> &nbsp;|&nbsp; Password: <code>password</code>
        </div>
      </div>
    </div>
  );
}
