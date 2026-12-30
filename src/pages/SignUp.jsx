import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signupUser, googleLoginUser, resetState, clearAuthError, logout } from '../store/authSlice';
import { requestGoogleAuthCode } from '../utils/googleAuth';
import { Eye, EyeOff } from 'lucide-react';
import { useAuthPageAnimation } from '../hooks/useAuthPageAnimation';
import {
  LIMITS,
  clampText,
  validateRequiredText,
  validateEmail,
  validatePassword
} from '../utils/validation';

import bg1 from '../assets/bg1.png';
import './SignUp.css';

const SignUp = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [googleBusy, setGoogleBusy] = useState(false);

  // Refs for luxury GSAP entrance animation
  const bgRef = useRef(null);
  const leftRef = useRef(null);
  const cardRef = useRef(null);
  const backRef = useRef(null);

  useAuthPageAnimation({ bgRef, leftRef, cardRef, backRef });

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, success } = useSelector((state) => state.auth);

  useEffect(() => {
    if (success) {
      dispatch(resetState());
      navigate('/verify');
    }
  }, [success, navigate, dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const maxMap = {
      firstName: 30,
      lastName: 30,
      email: LIMITS.EMAIL_MAX,
      password: LIMITS.PASSWORD_MAX,
      confirmPassword: LIMITS.PASSWORD_MAX
    };
    const nextVal = maxMap[name] ? clampText(value, maxMap[name]) : value;
    setFormError('');
    setFormData((prev) => ({ ...prev, [name]: nextVal }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    const first = formData.firstName.trim();
    const last = formData.lastName.trim();
    const fullName = `${first} ${last}`.trim();

    const nameErr =
      validateRequiredText(first, 'First name', { min: 1, max: 30 }) ||
      validateRequiredText(last, 'Last name', { min: 1, max: 30 }) ||
      validateRequiredText(fullName, 'Full name', {
        min: LIMITS.FULL_NAME_MIN,
        max: LIMITS.FULL_NAME_MAX
      });
    if (nameErr) {
      setFormError(nameErr);
      return;
    }

    const emailErr = validateEmail(formData.email, { required: true });
    if (emailErr) {
      setFormError(emailErr);
      return;
    }

    const passErr = validatePassword(formData.password, {
      required: true,
      min: LIMITS.PASSWORD_MIN
    });
    if (passErr) {
      setFormError(passErr);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setFormError("Passwords don't match. Please re-enter to confirm.");
      return;
    }

    const data = new FormData();
    data.append('fullName', fullName);
    data.append('email', formData.email.trim());
    data.append('password', formData.password);

    dispatch(signupUser(data));
  };

  const handleGoogleSignUp = async () => {
    if (loading || googleBusy) return;
    setFormError('');
    dispatch(clearAuthError());

    try {
      setGoogleBusy(true);
      const code = await requestGoogleAuthCode();
      const result = await dispatch(googleLoginUser({ code }));

      if (googleLoginUser.rejected.match(result)) {
        setFormError(result.payload || 'Google sign-up failed. Please try again.');
        return;
      }

      const loggedInUser = result.payload?.data?.user;
      if (loggedInUser?.role === 'admin') {
        dispatch(logout());
        setFormError('Admin accounts cannot sign in with Google. Please use the Admin Portal.');
        return;
      }

      navigate('/');
    } catch (err) {
      if (err?.message !== 'POPUP_CLOSED') {
        setFormError(err?.message || 'Unable to continue with Google right now.');
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <div className="signup-page-container">
      {/* ── Cinematic Background Layer with Slow Zoom ── */}
      <div
        ref={bgRef}
        className="auth-bg-layer"
        style={{ backgroundImage: `url(${bg1})` }}
      />

      {/* ── Top Left Back Button ── */}
      <Link to="/" ref={backRef} className="signup-back-btn" aria-label="Back to home">
        <span className="signup-back-arrow">&larr;</span>
        <span>Back</span>
      </Link>

      {/* ── Main Two-Column Layout ── */}
      <div className="signup-main-layout">
        
        {/* ── LEFT: Editorial Typography ── */}
        <div ref={leftRef} className="signup-left-content">
          <div className="signup-editorial-dash"></div>
          <h1 className="signup-hero-title-main">Create</h1>
          <h2 className="signup-hero-title-sub">Your Account</h2>
          <p className="signup-hero-subtitle">JOIN THE EXPERIENCE</p>
        </div>

        {/* ── RIGHT: Glossy Floating Sign Up Card ── */}
        <div ref={cardRef} className="signup-card">
          <h2 className="signup-card-title">Sign Up</h2>
          <div className="signup-title-dash"></div>

          {(formError || error) && (
            <div className="signup-error-banner" role="alert">
              {formError || error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="signup-form" noValidate>
            {/* First Name & Last Name (Side by Side) */}
            <div className="signup-name-row">
              <div className="signup-input-group">
                <input
                  type="text"
                  name="firstName"
                  className="signup-input"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                  maxLength={30}
                  required
                  autoComplete="given-name"
                />
              </div>

              <div className="signup-input-group">
                <input
                  type="text"
                  name="lastName"
                  className="signup-input"
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={handleChange}
                  maxLength={30}
                  required
                  autoComplete="family-name"
                />
              </div>
            </div>

            {/* Email Address */}
            <div className="signup-input-group">
              <input
                type="email"
                name="email"
                className="signup-input"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                maxLength={LIMITS.EMAIL_MAX}
                required
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="signup-input-group password-group">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="signup-input"
                placeholder="Password (min 8 characters)"
                value={formData.password}
                onChange={handleChange}
                minLength={LIMITS.PASSWORD_MIN}
                maxLength={LIMITS.PASSWORD_MAX}
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                className="signup-eye-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Confirm Password */}
            <div className="signup-input-group password-group">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                className="signup-input"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={LIMITS.PASSWORD_MIN}
                maxLength={LIMITS.PASSWORD_MAX}
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                className="signup-eye-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex={-1}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="signup-submit-btn"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div className="signup-divider">
            <div className="signup-divider-line"></div>
            <span className="signup-divider-text">OR</span>
            <div className="signup-divider-line"></div>
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            className="signup-google-btn"
            onClick={handleGoogleSignUp}
            disabled={loading || googleBusy}
          >
            {googleBusy ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          {/* Footer Login Link */}
          <p className="signup-footer-text">
            Already have an account?{' '}
            <Link to="/login" className="signup-login-link">
              Login
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default SignUp;
