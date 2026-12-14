/**
 * CRAVE — Staff Registration Page
 * Split-screen on desktop, stacked on mobile. Uses exact styling from Login.
 */
import { useState, useRef } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { registerStaffApi } from '../api/auth.api.js';
import './Login.css';

const STATES = { idle: 'idle', loading: 'loading', success: 'success' };

export default function RegisterStaff() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [name, setName]                       = useState('');
  const [rollNumber, setRollNumber]           = useState('');
  const [email, setEmail]                     = useState('');
  const [password, setPassword]               = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registrationSecret, setRegistrationSecret] = useState('');
  const [showPwd, setShowPwd]                 = useState(false);
  
  const [state, setState]           = useState(STATES.idle);
  const [error, setError]           = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const nameRef = useRef();

  // Already authenticated — redirect
  if (!authLoading && user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
  }

  function validate() {
    const errs = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!rollNumber.trim()) errs.rollNumber = 'Admin ID is required';
    if (!password) errs.password = 'Password is required';
    else if (password.length < 6) errs.password = 'Password must be at least 6 characters';
    
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (!registrationSecret.trim()) errs.registrationSecret = 'Invite code is required';
    
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setState(STATES.loading);
    setError('');
    try {
      await registerStaffApi({
        name: name.trim(),
        rollNumber: rollNumber.trim(),
        email: email.trim(),
        password,
        registrationSecret: registrationSecret.trim()
      });
      
      setState(STATES.success);
    } catch (err) {
      setState(STATES.idle);
      setError(err.message || 'Network error. Please check your connection.');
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

      {/* RIGHT — Registration form */}
      <div className="login-form-panel">
        <div className="login-form-card">
          {/* Logo mark — visible on mobile only */}
          <div className="login-form-logo hide-desktop">
            <span>🔥</span>
            <span>CRAVE</span>
          </div>

          <div className="login-form-header">
            <h1 className="login-form-title">Staff Registration</h1>
            <p className="login-form-subtitle">Create a new Canteen Staff account</p>
          </div>
          
          {isSuccess ? (
            <div style={{ textAlign: 'center', margin: '32px 0' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎉</div>
              <h2 style={{ marginBottom: '8px' }}>Staff account created successfully.</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>You can now log in using your Admin ID and password.</p>
              <button className="btn btn-primary w-full" onClick={() => navigate('/login')}>
                Continue to Staff Login
              </button>
            </div>
          ) : (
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

              {/* Name */}
              <div className="form-group">
                <label htmlFor="name" className="form-label">Staff Name</label>
                <input
                  id="name"
                  type="text"
                  className={`form-input ${fieldErrors.name ? 'error' : ''}`}
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  autoComplete="name"
                  ref={nameRef}
                  disabled={isLoading}
                />
                {fieldErrors.name && (
                  <span className="form-error" role="alert">{fieldErrors.name}</span>
                )}
              </div>

              {/* Roll Number / Admin ID */}
              <div className="form-group">
                <label htmlFor="rollNumber" className="form-label">Admin ID</label>
                <input
                  id="rollNumber"
                  type="text"
                  className={`form-input ${fieldErrors.rollNumber ? 'error' : ''}`}
                  placeholder="Enter a unique Admin ID"
                  value={rollNumber}
                  onChange={(e) => {
                    setRollNumber(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, rollNumber: '' }));
                  }}
                  autoComplete="username"
                  disabled={isLoading}
                />
                {fieldErrors.rollNumber && (
                  <span className="form-error" role="alert">{fieldErrors.rollNumber}</span>
                )}
              </div>
              
              {/* Email */}
              <div className="form-group">
                <label htmlFor="email" className="form-label">Email (Optional)</label>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  disabled={isLoading}
                />
              </div>

              {/* Password */}
              <div className="form-group">
                <label htmlFor="password" className="form-label">Password</label>
                <div className="login-pwd-wrapper">
                  <input
                    id="password"
                    type={showPwd ? 'text' : 'password'}
                    className={`form-input login-pwd-input ${fieldErrors.password ? 'error' : ''}`}
                    placeholder="Enter password (min 6 chars)"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    autoComplete="new-password"
                    disabled={isLoading}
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
                  <span className="form-error" role="alert">{fieldErrors.password}</span>
                )}
              </div>
              
              {/* Confirm Password */}
              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type={showPwd ? 'text' : 'password'}
                  className={`form-input ${fieldErrors.confirmPassword ? 'error' : ''}`}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }}
                  autoComplete="new-password"
                  disabled={isLoading}
                />
                {fieldErrors.confirmPassword && (
                  <span className="form-error" role="alert">{fieldErrors.confirmPassword}</span>
                )}
              </div>
              
              {/* Secret code */}
              <div className="form-group">
                <label htmlFor="registrationSecret" className="form-label">Staff Invite Code</label>
                <input
                  id="registrationSecret"
                  type="password"
                  className={`form-input ${fieldErrors.registrationSecret ? 'error' : ''}`}
                  placeholder="Enter secure invite code"
                  value={registrationSecret}
                  onChange={(e) => {
                    setRegistrationSecret(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, registrationSecret: '' }));
                  }}
                  disabled={isLoading}
                />
                {fieldErrors.registrationSecret && (
                  <span className="form-error" role="alert">{fieldErrors.registrationSecret}</span>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                className={`btn btn-primary w-full login-submit-btn`}
                disabled={isLoading}
                aria-label="Create Staff Account"
              >
                {isLoading && <span className="login-spinner" aria-hidden="true" />}
                {isLoading ? 'Registering...' : 'Create Staff Account'}
              </button>
            </form>
          )}

          {!isSuccess && (
            <p className="login-signup" style={{ marginTop: '24px', textAlign: 'center' }}>
              Already have an account?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('/login'); }}>
                Back to Login
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
