import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { resetPasswordWithToken, clearAuthError } from '../store/authSlice';
import bgImage from '../assets/bg1.PNG';
import heartImg from '../assets/Heart.png';
import { Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { LIMITS, clampText, validatePassword } from '../utils/validation';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [isDone, setIsDone] = useState(false);

  const { loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    const passErr = validatePassword(password, { required: true, min: LIMITS.PASSWORD_MIN });
    if (passErr) {
      setFormError(passErr);
      return;
    }
    if (password !== confirmPassword) {
      setFormError("Passwords don't match. Please re-enter to confirm.");
      return;
    }

    dispatch(resetPasswordWithToken({ token, password })).then((result) => {
      if (!result.error) {
        setIsDone(true);
      }
    });
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100dvh', 
      width: '100%',
      padding: '16px',
      boxSizing: 'border-box',
      fontFamily: "var(--font-secondary)",
      backgroundImage: `url(${bgImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      position: 'relative'
    }}>

      <div style={{ 
        backgroundColor: '#ffffff', 
        padding: 'clamp(24px, 4.5vw, 40px) clamp(20px, 5vw, 38px)', 
        borderRadius: '24px', 
        boxShadow: '0 15px 35px rgba(0,0,0,0.07)', 
        width: '100%',
        maxWidth: '420px', 
        boxSizing: 'border-box',
        textAlign: 'center'
      }}>
        
        {/* Brand Header */}
        <div style={{ display: 'inline-flex', alignItems: 'center', position: 'relative', marginBottom: '8px' }}>
          <span style={{ 
            fontFamily: "var(--font-accent)", 
            fontSize: '2.2rem', 
            fontWeight: '500', 
            color: '#1c1917',
            letterSpacing: '0.2px'
          }}>
            Elsa Closet
          </span>
          <img 
            src={heartImg} 
            alt="Heart" 
            style={{ 
              width: '18px', 
              height: 'auto', 
              position: 'absolute', 
              top: '-4px', 
              right: '-16px', 
              objectFit: 'contain' 
            }} 
          />
        </div>

        {isDone ? (
          <div>
            <div style={{ margin: '20px 0', display: 'flex', justifyContent: 'center' }}>
              <CheckCircle2 color="#c97a82" size={54} />
            </div>
            <h2 style={{ fontFamily: "var(--font-accent)", fontSize: '1.8rem', color: '#1c1917', margin: '0 0 10px 0' }}>
              Password Reset Successfully!
            </h2>
            <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '24px' }}>
              Your password has been updated. You can now login with your new password.
            </p>
            <Link 
              to="/login" 
              style={{ 
                display: 'block', 
                width: '100%', 
                padding: '13px', 
                backgroundColor: '#c97a82', 
                color: '#ffffff', 
                borderRadius: '12px', 
                textDecoration: 'none', 
                fontWeight: '500',
                boxSizing: 'border-box'
              }}
            >
              Go to Login
            </Link>
          </div>
        ) : (
          <div>
            <h2 style={{ 
              fontSize: '1.9rem', 
              margin: '10px 0 6px 0', 
              fontFamily: "var(--font-accent)", 
              color: '#1c1917', 
              fontWeight: '400' 
            }}>
              Reset Your Password
            </h2>
            <p style={{ color: '#78716c', marginBottom: '24px', fontSize: '0.85rem' }}>
              Please enter your new password below.
            </p>

            {(formError || error) && (
              <div style={{ 
                color: '#8B4346', 
                marginBottom: '16px', 
                fontSize: '0.82rem', 
                backgroundColor: '#F8EAE9', 
                border: '1px solid #E8CAC8',
                padding: '8px 12px', 
                borderRadius: '8px' 
              }}>
                {formError || error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ textAlign: 'left' }} noValidate>
              {/* New Password */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', color: '#444', fontWeight: '500', marginBottom: '6px' }}>
                  New Password
                </label>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  border: '1px solid #e7e5e4', 
                  borderRadius: '12px', 
                  padding: '11px 14px',
                  backgroundColor: '#ffffff'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                    <Lock size={17} color="#c97a82" />
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      placeholder="Enter new password (min 8 chars)" 
                      value={password} 
                      onChange={(e) => {
                        setFormError('');
                        setPassword(clampText(e.target.value, LIMITS.PASSWORD_MAX));
                      }} 
                      required
                      minLength={LIMITS.PASSWORD_MIN}
                      maxLength={LIMITS.PASSWORD_MAX}
                      style={{ 
                        border: 'none', 
                        outline: 'none', 
                        width: '100%', 
                        fontSize: '0.88rem', 
                        color: '#1c1917' 
                      }} 
                    />
                  </div>
                  <div 
                    onClick={() => setShowPassword(!showPassword)} 
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#a8a29e' }}
                  >
                    {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
                  </div>
                </div>
              </div>

              {/* Confirm Password */}
              <div style={{ marginBottom: '22px' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', color: '#444', fontWeight: '500', marginBottom: '6px' }}>
                  Confirm New Password
                </label>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  border: '1px solid #e7e5e4', 
                  borderRadius: '12px', 
                  padding: '11px 14px',
                  backgroundColor: '#ffffff'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                    <Lock size={17} color="#c97a82" />
                    <input 
                      type={showConfirmPassword ? 'text' : 'password'} 
                      placeholder="Confirm new password" 
                      value={confirmPassword} 
                      onChange={(e) => {
                        setFormError('');
                        setConfirmPassword(clampText(e.target.value, LIMITS.PASSWORD_MAX));
                      }} 
                      required
                      minLength={LIMITS.PASSWORD_MIN}
                      maxLength={LIMITS.PASSWORD_MAX}
                      style={{ 
                        border: 'none', 
                        outline: 'none', 
                        width: '100%', 
                        fontSize: '0.88rem', 
                        color: '#1c1917' 
                      }} 
                    />
                  </div>
                  <div 
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)} 
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#a8a29e' }}
                  >
                    {showConfirmPassword ? <Eye size={17} /> : <EyeOff size={17} />}
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                style={{ 
                  width: '100%', 
                  height: '48px',
                  backgroundColor: '#c97a82', 
                  color: '#ffffff', 
                  border: 'none', 
                  borderRadius: '12px', 
                  fontSize: '0.98rem', 
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  fontWeight: '500'
                }}
              >
                {loading ? 'Updating...' : 'Reset Password'}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};

export default ResetPassword;
