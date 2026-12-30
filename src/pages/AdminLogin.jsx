import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setAdminUser, clearAuthError } from '../store/authSlice';
import { setAdminCsrfToken } from '../utils/adminSession';
import { Eye, EyeOff, ShieldCheck, Copy, Check, KeyRound } from 'lucide-react';
import { useAuthPageAnimation } from '../hooks/useAuthPageAnimation';
import { LIMITS, clampText, validateEmail, validatePassword } from '../utils/validation';

import bg1 from '../assets/bg1.png';
import './AdminLogin.css';
import { apiUrl } from '../config/api';

const API_BASE = apiUrl('/api/admin-auth');

const AdminLogin = () => {
  const [step, setStep] = useState('credentials'); // credentials | mfa_enroll | mfa_verify | recovery_codes
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [useRecoveryMode, setUseRecoveryMode] = useState(false);
  const [enrollData, setEnrollData] = useState({ secretBase32: '', otpauthUri: '' });
  const [recoveryCodes, setRecoveryCodes] = useState([]);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedRecovery, setCopiedRecovery] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [adminError, setAdminError] = useState('');

  // Refs for luxury GSAP entrance animation
  const bgRef = useRef(null);
  const leftRef = useRef(null);
  const cardRef = useRef(null);
  const backRef = useRef(null);

  useAuthPageAnimation({ bgRef, leftRef, cardRef, backRef });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Check if a verified HttpOnly admin session is already active
  useEffect(() => {
    dispatch(clearAuthError());
    let active = true;
    fetch(`${API_BASE}/session`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store'
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.authenticated && data?.data?.user?.role === 'admin') {
          if (data.csrfToken) setAdminCsrfToken(data.csrfToken);
          dispatch(setAdminUser(data.data.user));
          navigate('/admin', { replace: true });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [dispatch, navigate]);

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    setAdminError('');

    const emailErr = validateEmail(email, { required: true });
    if (emailErr) {
      setAdminError(emailErr);
      return;
    }

    const passErr = validatePassword(password, { required: true, min: 0 });
    if (passErr) {
      setAdminError(passErr);
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setAdminError(data.message || 'Invalid credentials.');
        return;
      }

      setPassword('');
      setMfaCode('');

      if (data.mfaEnrollmentRequired) {
        setEnrollData({
          secretBase32: data.secretBase32 || '',
          otpauthUri: data.otpauthUri || ''
        });
        setStep('mfa_enroll');
      } else {
        setStep('mfa_verify');
      }
    } catch {
      setAdminError('Unable to reach authentication server.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    setAdminError('');
    const cleanCode = mfaCode.trim();
    if (!cleanCode) {
      setAdminError('Please enter your verification code.');
      return;
    }

    const endpoint = step === 'mfa_enroll' ? `${API_BASE}/mfa/enroll-verify` : `${API_BASE}/mfa/verify`;

    try {
      setSubmitting(true);
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleanCode })
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setAdminError(data.message || 'Invalid verification code.');
        return;
      }

      if (data.csrfToken) {
        setAdminCsrfToken(data.csrfToken);
      }
      if (data.data?.user) {
        dispatch(setAdminUser(data.data.user));
      }

      if (step === 'mfa_enroll' && Array.isArray(data.recoveryCodes) && data.recoveryCodes.length > 0) {
        setRecoveryCodes(data.recoveryCodes);
        setStep('recovery_codes');
        return;
      }

      navigate('/admin', { replace: true });
    } catch {
      setAdminError('Unable to verify authenticator code right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyText = async (text, setter) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="admin-login-page">
      {/* ── Cinematic Background Layer with Slow Zoom ── */}
      <div
        ref={bgRef}
        className="auth-bg-layer"
        style={{ backgroundImage: `url(${bg1})` }}
      />

      {/* ── Top Left Back Button ── */}
      <Link to="/" ref={backRef} className="admin-back-btn" aria-label="Back to home">
        <span className="admin-back-arrow">&larr;</span>
        <span>Back</span>
      </Link>

      {/* ── Main Two-Column Layout ── */}
      <div className="admin-login-layout">
        {/* ── LEFT: Admin Portal Typography ── */}
        <div ref={leftRef} className="admin-portal-left">
          <div className="admin-portal-dash"></div>
          <h1 className="admin-portal-title-main">Admin</h1>
          <h2 className="admin-portal-title-sub">Portal</h2>
          <p className="admin-portal-subtitle">MFA-PROTECTED DASHBOARD LOGIN.</p>
        </div>

        {/* ── RIGHT: Glossy Admin Login Card ── */}
        <div ref={cardRef} className="admin-login-card">
          <h2 className="admin-card-title">
            {step === 'credentials'
              ? 'Admin Login'
              : step === 'mfa_enroll'
                ? 'Setup 2FA Authenticator'
                : step === 'mfa_verify'
                  ? 'Two-Factor Verification'
                  : 'Save Recovery Codes'}
          </h2>
          <div className="admin-card-dash"></div>

          {adminError && (
            <div className="admin-error-banner" role="alert">
              {adminError}
            </div>
          )}

          {step === 'credentials' && (
            <form onSubmit={handleStep1Submit} className="admin-login-form" noValidate>
              <div className="admin-input-group">
                <input
                  type="email"
                  className="admin-input"
                  placeholder="Admin Email"
                  value={email}
                  onChange={(e) => setEmail(clampText(e.target.value, LIMITS.EMAIL_MAX))}
                  maxLength={LIMITS.EMAIL_MAX}
                  required
                  autoComplete="username"
                />
              </div>

              <div className="admin-input-group password-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="admin-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(clampText(e.target.value, LIMITS.PASSWORD_MAX))}
                  maxLength={LIMITS.PASSWORD_MAX}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="admin-eye-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="admin-submit-btn"
              >
                {submitting ? 'Verifying...' : 'Continue to 2FA'}
              </button>
            </form>
          )}

          {step === 'mfa_enroll' && (
            <form onSubmit={handleMfaSubmit} className="admin-login-form" noValidate>
              <div
                style={{
                  background: 'rgba(255,255,255,0.85)',
                  border: '1px solid #E8D5D0',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  fontSize: '0.8rem',
                  color: '#4A3C3A',
                  lineHeight: 1.55,
                  textAlign: 'left',
                  marginBottom: '6px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#8B4346', marginBottom: '6px' }}>
                  <ShieldCheck size={16} />
                  <span>Mandatory Admin 2FA Setup</span>
                </div>
                <p style={{ margin: '0 0 8px' }}>
                  Open <strong>Google Authenticator</strong>, <strong>Authy</strong>, or <strong>Microsoft Authenticator</strong>, choose <em>Enter a setup key</em> (Time-based), and enter this key:
                </p>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    background: '#FBF5F2',
                    border: '1px dashed #C79A94',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    fontFamily: 'monospace',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: '#261C1B',
                    wordBreak: 'break-all'
                  }}
                >
                  <span>{enrollData.secretBase32}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(enrollData.secretBase32, setCopiedSecret)}
                    style={{
                      border: 'none',
                      background: '#B76E69',
                      color: '#fff',
                      borderRadius: '6px',
                      padding: '5px 8px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.72rem',
                      flexShrink: 0
                    }}
                  >
                    {copiedSecret ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedSecret ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="admin-input-group">
                <input
                  type="text"
                  inputMode="numeric"
                  className="admin-input"
                  placeholder="Enter 6-digit code from app"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  autoFocus
                />
              </div>

              <button type="submit" disabled={submitting || mfaCode.length !== 6} className="admin-submit-btn">
                {submitting ? 'Confirming...' : 'Enable 2FA & Sign In'}
              </button>
            </form>
          )}

          {step === 'mfa_verify' && (
            <form onSubmit={handleMfaSubmit} className="admin-login-form" noValidate>
              <p style={{ margin: '0 0 8px', fontSize: '0.82rem', color: '#5A4B49', lineHeight: 1.5 }}>
                {useRecoveryMode
                  ? 'Enter one of your single-use backup recovery codes (e.g. A1B2C-3D4E5).'
                  : 'Enter the 6-digit verification code from your authenticator app.'}
              </p>

              <div className="admin-input-group">
                <input
                  type="text"
                  inputMode={useRecoveryMode ? 'text' : 'numeric'}
                  className="admin-input"
                  placeholder={useRecoveryMode ? 'XXXXX-XXXXX' : '6-digit authenticator code'}
                  value={mfaCode}
                  onChange={(e) =>
                    setMfaCode(
                      useRecoveryMode
                        ? clampText(e.target.value.toUpperCase(), 20)
                        : e.target.value.replace(/\D/g, '').slice(0, 6)
                    )
                  }
                  maxLength={useRecoveryMode ? 20 : 6}
                  required
                  autoComplete="one-time-code"
                  autoFocus
                />
              </div>

              <button type="submit" disabled={submitting} className="admin-submit-btn">
                {submitting ? 'Verifying...' : 'Verify & Open Dashboard'}
              </button>

              <button
                type="button"
                className="admin-forgot-link"
                style={{ marginTop: '6px', background: 'none', border: 'none', cursor: 'pointer' }}
                onClick={() => {
                  setUseRecoveryMode(!useRecoveryMode);
                  setMfaCode('');
                  setAdminError('');
                }}
              >
                {useRecoveryMode ? 'Use 6-digit authenticator code instead' : 'Lost device? Use a backup recovery code'}
              </button>
            </form>
          )}

          {step === 'recovery_codes' && (
            <div className="admin-login-form">
              <div
                style={{
                  background: '#FBF5F2',
                  border: '1px solid #E3C9C3',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  textAlign: 'left',
                  fontSize: '0.8rem',
                  color: '#4A3C3A'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, color: '#8B4346', marginBottom: '6px' }}>
                  <KeyRound size={15} />
                  <span>One-Time Recovery Codes (Shown Once)</span>
                </div>
                <p style={{ margin: '0 0 10px', lineHeight: 1.45 }}>
                  Store these codes offline in a password manager. Each code works once if you lose access to your authenticator app.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontFamily: 'monospace', fontSize: '0.82rem', fontWeight: 700, color: '#1F1616' }}>
                  {recoveryCodes.map((code) => (
                    <div key={code} style={{ background: '#fff', border: '1px solid #EBDAD6', borderRadius: '6px', padding: '5px 8px', textAlign: 'center' }}>
                      {code}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="admin-forgot-link"
                onClick={() => handleCopyText(recoveryCodes.join('\n'), setCopiedRecovery)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid #D7B3AC',
                  background: '#fff',
                  color: '#8B4346',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {copiedRecovery ? 'Recovery Codes Copied!' : 'Copy All Recovery Codes'}
              </button>

              <button
                type="button"
                className="admin-submit-btn"
                onClick={() => navigate('/admin', { replace: true })}
              >
                I Saved These Codes — Enter Dashboard
              </button>
            </div>
          )}

          {/* Bottom Authorized Personnel Line */}
          <div className="admin-auth-divider">
            <div className="admin-auth-line"></div>
            <span className="admin-auth-text">Authorized personnel only.</span>
            <div className="admin-auth-line"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
