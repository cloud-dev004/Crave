/**
 * CRAVE — Login Page
 * Split-screen on desktop, stacked on mobile.
 */
import { useState, useRef } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Login.css';

const STATES = { idle: 'idle', loading: 'loading', success: 'success' };

export default function Login() {
  const { login, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [rollNumber, setRollNumber] = useState('');
  const [password, setPassword]     = useState('');
  const [showPwd, setShowPwd]       = useState(false);
  const [remember, setRemember]     = useState(false);
  const [state, setState]           = useState(STATES.idle);
  const [error, setError]           = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const rollRef = useRef();
  const pwdRef  = useRef();

  // Already authenticated — redirect
  if (!authLoading && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
  }

  function validate() {
    const errs = {};
    if (!rollNumber.trim()) errs.rollNumber = 'Roll number is required';
    if (!password)          errs.password   = 'Password is required';
    else if (password.length < 4) errs.password = 'Password must be at least 4 characters';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setState(STATES.loading);
    setError('');
    try {
      const u = await login(rollNumber.trim(), password);
      setState(STATES.success);
      setTimeout(() => {
        navigate(u.role === 'admin' ? '/admin' : '/student', { replace: true });
      }, 500);
    } catch (err) {
      setState(STATES.idle);
      const msg = err.message || 'Invalid credentials. Please try again.';
      if (msg.toLowerCase().includes('roll') || msg.toLowerCase().includes('invalid')) {
        setError(msg);
      } else {
        setError('Network error. Please check your connection.');
      }
    }
  }

  const isLoading = state === STATES.loading;
  const isSuccess = state === STATES.success;

  return (
    <div className="login-page">
      {/* LEFT — Brand panel */}
      <div className="login-brand" aria-hidden="true">
        <div className="login-brand-overlay" />
        <div className="login-brand-content">
          <div className="login-brand-logo">
            <span className="login-brand-flame">🔥</span>
            <span className="login-brand-name">CRAVE</span>
          </div>
          <p className="login-brand-tagline">Smart Canteen Pre-Order System</p>
          <div className="login-brand-headline">
            <span className="login-brand-headline-line1">Good Food</span>
            <span className="login-brand-headline-line2">Better <em>Days</em></span>
          </div>
          <p className="login-brand-sub">
            Skip the queue. Pre-order your favourites,<br />
            pay quickly, and pick up with ease.
          </p>
          <div className="login-brand-stats">
            <div className="login-brand-stat">
              <span className="login-brand-stat-num">2 min</span>
              <span className="login-brand-stat-label">Avg pickup wait</span>
            </div>
            <div className="login-brand-stat-divider" />
            <div className="login-brand-stat">
              <span className="login-brand-stat-num">₹0</span>
              <span className="login-brand-stat-label">Convenience fee</span>
            </div>
            <div className="login-brand-stat-divider" />
            <div className="login-brand-stat">
              <span className="login-brand-stat-num">Live</span>
              <span className="login-brand-stat-label">Order tracking</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT — Login form */}
      <div className="login-form-panel">
        <div className="login-form-card">
          {/* Logo mark — visible on mobile only (brand panel is hidden) */}
          <div className="login-form-logo hide-desktop">
            <span>🔥</span>
            <span>CRAVE</span>
          </div>

          <div className="login-form-header">
            <h1 className="login-form-title">Canteen Staff Login</h1>
            <p className="login-form-subtitle">Sign in to manage CRAVE</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            {/* General error */}
            {error && (
              <div className="login-error-banner" role="alert" aria-live="assertive">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            {/* Roll Number */}
            <div className="form-group">
              <label htmlFor="rollNumber" className="form-label">Roll Number / Admin ID</label>
              <input
                id="rollNumber"
                type="text"
                className={`form-input ${fieldErrors.rollNumber ? 'error' : ''}`}
                placeholder="Enter your Admin ID"
                value={rollNumber}
                onChange={(e) => {
                  setRollNumber(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, rollNumber: '' }));
                }}
                autoComplete="username"
                ref={rollRef}
                aria-describedby={fieldErrors.rollNumber ? 'rollNumber-error' : undefined}
                disabled={isLoading || isSuccess}
              />
              {fieldErrors.rollNumber && (
                <span id="rollNumber-error" className="form-error" role="alert">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {fieldErrors.rollNumber}
                </span>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="login-pwd-wrapper">
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  className={`form-input login-pwd-input ${fieldErrors.password ? 'error' : ''}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  autoComplete="current-password"
                  ref={pwdRef}
                  aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                  disabled={isLoading || isSuccess}
                />
                <button
                  type="button"
                  className="login-pwd-toggle"
                  onClick={() => setShowPwd((s) => !s)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <span id="password-error" className="form-error" role="alert">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {fieldErrors.password}
                </span>
              )}
            </div>

            {/* Remember me */}
            <label className="login-remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                disabled={isLoading || isSuccess}
                aria-label="Remember me"
              />
              <span>Remember me</span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              className={`btn btn-primary w-full login-submit-btn ${isSuccess ? 'login-submit-btn--success' : ''}`}
              disabled={isLoading || isSuccess}
              aria-label="Login"
            >
              {isLoading && <span className="login-spinner" aria-hidden="true" />}
              {isSuccess && <span aria-hidden="true">✓</span>}
              {isLoading ? 'Signing in...' : isSuccess ? 'Welcome!' : 'Login'}
            </button>
          </form>

          <p className="login-signup">
            Don&apos;t have staff access?{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/staff/register'); }}>
              Register Staff
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
