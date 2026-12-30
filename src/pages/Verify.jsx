import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { verifyOtp, resendOtp, clearAuthError, resetState } from '../store/authSlice';
import { useAuthPageAnimation } from '../hooks/useAuthPageAnimation';

import bg1 from '../assets/bg1.png';
import './Verify.css';

const Verify = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { user, pendingEmail, loading, error, verificationSuccess } = useSelector((state) => state.auth);

  // Email state from location or Redux state or fallback
  const userEmail = location.state?.email || user?.email || pendingEmail || 'example@email.com';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendStatus, setResendStatus] = useState('');
  const inputRefs = useRef([]);

  // Refs for luxury GSAP entrance animation
  const bgRef = useRef(null);
  const leftRef = useRef(null);
  const cardRef = useRef(null);
  const backRef = useRef(null);

  useAuthPageAnimation({ bgRef, leftRef, cardRef, backRef });

  // Auto-focus first input on mount & clear previous errors
  useEffect(() => {
    inputRefs.current[0]?.focus();
    dispatch(clearAuthError());
  }, [dispatch]);

  // Redirect to login when verification succeeds (user must log in to see their account)
  useEffect(() => {
    if (verificationSuccess) {
      dispatch(resetState());
      navigate('/login', { replace: true });
    }
  }, [verificationSuccess, navigate, dispatch]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Handle single digit input change
  const handleOtpChange = (index, value) => {
    // Only accept numeric digit
    const cleaned = value.replace(/\D/g, '');
    const newOtp = [...otp];

    if (!cleaned) {
      newOtp[index] = '';
      setOtp(newOtp);
      return;
    }

    // Take only the last character entered
    newOtp[index] = cleaned[cleaned.length - 1];
    setOtp(newOtp);

    // Auto-advance to the next input box
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace and navigation keys
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle paste of 6-digit code
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pastedData) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pastedData[i] || '';
    }
    setOtp(newOtp);

    // Focus on next empty box or last box
    const nextEmptyIndex = newOtp.findIndex((char) => !char);
    if (nextEmptyIndex !== -1) {
      inputRefs.current[nextEmptyIndex]?.focus();
    } else {
      inputRefs.current[5]?.focus();
    }
  };

  // Submit OTP Verification
  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length !== 6) return;

    dispatch(verifyOtp({ email: userEmail, otp: otpCode }));
  };

  // Resend OTP Code
  const handleResend = async () => {
    if (resendCooldown > 0 || loading) return;
    try {
      await dispatch(resendOtp({ email: userEmail })).unwrap();
      setResendStatus('Verification code resent successfully!');
      setResendCooldown(60);
      setTimeout(() => setResendStatus(''), 4000);
    } catch (err) {
      // Error handled via Redux state
    }
  };

  return (
    <div className="verify-page-container">
      {/* ── Cinematic Background Layer with Slow Zoom ── */}
      <div
        ref={bgRef}
        className="verify-bg-layer"
        style={{ backgroundImage: `url(${bg1})` }}
      />

      {/* ── Top Left Back Button ── */}
      <Link to="/login" ref={backRef} className="verify-back-btn" aria-label="Back">
        <span className="verify-back-arrow">&larr;</span>
        <span>Back</span>
      </Link>

      {/* ── Main Two-Column Layout ── */}
      <div className="verify-main-layout">

        {/* ── LEFT: Editorial Typography ── */}
        <div ref={leftRef} className="verify-left-content">
          <div className="verify-editorial-dash"></div>
          <h1 className="verify-hero-title-main">Verify Your</h1>
          <h2 className="verify-hero-title-sub">Account</h2>
          <p className="verify-hero-subtitle">ENTER THE CODE TO CONTINUE</p>
        </div>

        {/* ── RIGHT: Single Floating Luxury Card ── */}
        <div ref={cardRef} className="verify-card">
          <h2 className="verify-card-title">Verify</h2>
          <div className="verify-title-dash"></div>

          <p className="verify-instruction">
            We sent a 6-digit code to your email
          </p>

          {error && (
            <div className="verify-error-banner" role="alert">
              {error}
            </div>
          )}

          {resendStatus && (
            <div className="verify-success-banner" role="status">
              {resendStatus}
            </div>
          )}

          <form onSubmit={handleSubmit} className="verify-form">
            {/* 6-Digit OTP Inputs */}
            <div className="verify-otp-inputs">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  placeholder="–"
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  onPaste={handlePaste}
                  className="verify-otp-input"
                  autoComplete="one-time-code"
                />
              ))}
            </div>

            {/* Verify Submit Button */}
            <button
              type="submit"
              className="verify-submit-btn"
              disabled={loading || otp.join('').length < 6}
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </form>

          {/* Resend Code Link */}
          <button
            type="button"
            onClick={handleResend}
            className="verify-resend-btn"
            disabled={loading || resendCooldown > 0}
          >
            {resendCooldown > 0 ? `Resend Code (${resendCooldown}s)` : 'Resend Code'}
          </button>

          {/* Divider Line */}
          <div className="verify-divider"></div>

          {/* Back to Login Footer */}
          <div className="verify-footer-text">
            Back to <Link to="/login" className="verify-login-link">Login</Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Verify;
