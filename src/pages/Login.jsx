import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, googleLoginUser, clearAuthError, logout } from '../store/authSlice';
import { requestGoogleAuthCode } from '../utils/googleAuth';
import { Eye, EyeOff } from 'lucide-react';
import { useAuthPageAnimation } from '../hooks/useAuthPageAnimation';
import { LIMITS, clampText, validateEmail, validatePassword } from '../utils/validation';

import bg1 from '../assets/bg1.png';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [googleBusy, setGoogleBusy] = useState(false);

  // Refs for luxury GSAP entrance animation
  const bgRef = useRef(null);
  const leftRef = useRef(null);
  const cardRef = useRef(null);
  const backRef = useRef(null);

  useAuthPageAnimation({ bgRef, leftRef, cardRef, backRef });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, token, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  // If already authenticated AND verified as regular customer (NOT admin), redirect to home
  useEffect(() => {
    if (token && user && user.isVerified && user.role !== 'admin') {
      navigate('/');
    }
  }, [token, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');

    const emailErr = validateEmail(email, { required: true });
    if (emailErr) {
      setLoginError(emailErr);
      return;
    }

    const passErr = validatePassword(password, { required: true, min: 0 });
    if (passErr) {
      setLoginError(passErr);
      return;
    }

    const result = await dispatch(loginUser({ email: email.trim(), password, portal: 'user' }));

    if (result.error) {
      setLoginError(result.payload || 'Login failed. Please check your credentials.');
      return;
    }

    const loggedInUser = result.payload?.data?.user;

    // ── STRICT ROLE CHECK: Admin accounts CANNOT log in through customer login ──
    if (loggedInUser?.role === 'admin') {
      // Immediately revoke session and clear tokens
      dispatch(logout());
      setLoginError('Access Denied: Admin accounts cannot log in through the customer portal. Please use the Admin Portal.');
      return;
    }

    // Normal customer login success
    navigate('/');
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    alert('Please enter your email or contact support to reset your password.');
  };

  const handleGoogleSignIn = async () => {
    if (loading || googleBusy) return;
    setLoginError('');
    dispatch(clearAuthError());

    try {
      setGoogleBusy(true);
      const code = await requestGoogleAuthCode();
      const result = await dispatch(googleLoginUser({ code }));

      if (googleLoginUser.rejected.match(result)) {
        setLoginError(result.payload || 'Google sign-in failed. Please try again.');
        return;
      }

      const loggedInUser = result.payload?.data?.user;
      if (loggedInUser?.role === 'admin') {
        dispatch(logout());
        setLoginError('Admin accounts cannot sign in with Google. Please use the Admin Portal.');
        return;
      }

      navigate('/');
    } catch (err) {
      if (err?.message !== 'POPUP_CLOSED') {
        setLoginError(err?.message || 'Unable to sign in with Google right now.');
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <div className="login-page-container">
      {/* ── Cinematic Background Layer with Slow Zoom ── */}
      <div
        ref={bgRef}
        className="auth-bg-layer"
        style={{ backgroundImage: `url(${bg1})` }}
      />

      {/* ── Top Left Back Button ── */}
      <Link to="/" ref={backRef} className="login-back-btn" aria-label="Back to home">
        <span className="login-back-arrow">&larr;</span>
        <span>Back</span>
      </Link>

      {/* ── Main Two-Column Layout ── */}
      <div className="login-main-layout">
        
        {/* ── LEFT: Welcome Back Typography ── */}
        <div ref={leftRef} className="login-left-content">
          <div className="login-editorial-dash"></div>
          <h1 className="login-hero-title-main">Welcome</h1>
          <h2 className="login-hero-title-sub">Back</h2>
          <p className="login-hero-subtitle">SIGN IN TO CONTINUE</p>
        </div>

        {/* ── RIGHT: Single Floating Luxury Login Card ── */}
        <div ref={cardRef} className="login-card">
          <h2 className="login-card-title">Login</h2>
          <div className="login-title-dash"></div>

          {(loginError || error) && (
            <div className="login-error-banner" role="alert">
              <div>{loginError || error}</div>
              {(String(loginError || error).toLowerCase().includes('community guidelines') ||
                String(loginError || error).toLowerCase().includes('block')) && (
                <div style={{ marginTop: '8px' }}>
                  <Link
                    to="/community-guidelines"
                    className="login-guidelines-link"
                    style={{
                      color: '#B76E69',
                      fontWeight: '600',
                      textDecoration: 'underline',
                      fontSize: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    See Our Community Guidelines &rarr;
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form" noValidate>
            {/* Email Address */}
            <div className="login-input-group">
              <input
                type="email"
                className="login-input"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(clampText(e.target.value, LIMITS.EMAIL_MAX))}
                maxLength={LIMITS.EMAIL_MAX}
                required
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="login-input-group password-group">
              <input
                type={showPassword ? 'text' : 'password'}
                className="login-input"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(clampText(e.target.value, LIMITS.PASSWORD_MAX))}
                maxLength={LIMITS.PASSWORD_MAX}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="login-eye-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Forgot Password Link */}
            <div className="login-forgot-row">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="login-forgot-link"
                style={{ background: 'none', border: 'none', padding: 0 }}
              >
                Forgot Password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="login-submit-btn"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          {/* Divider */}
          <div className="login-divider">
            <div className="login-divider-line"></div>
            <span className="login-divider-text">OR</span>
            <div className="login-divider-line"></div>
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            className="login-google-btn"
            onClick={handleGoogleSignIn}
            disabled={loading || googleBusy}
          >
            {googleBusy ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          {/* Footer Sign Up Link */}
          <p className="login-footer-text">
            Don't have an account?{' '}
            <Link to="/signup" className="login-signup-link">
              Sign Up
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
