import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import {
  Search,
  User,
  Bell,
  Globe,
  Lock,
  ShieldCheck,
  Camera,
  Activity,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Power,
  ShieldAlert,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  Check
} from 'lucide-react';
import { updateProfile, sendPasswordResetEmail } from '../../store/authSlice';
import './AdminSettings.css';
import { LIMITS, clampText, sanitizePhoneInput } from '../../utils/validation';

const SETTINGS_SECTIONS = [
  {
    group: 'PROFILE & PREFERENCES',
    items: [
      { id: 'edit-profile', label: 'Edit Profile', icon: User, keywords: 'name email phone photo avatar' },
      { id: 'notifications', label: 'Notifications', icon: Bell, keywords: 'alerts email orders reviews stock coupons' },
    ],
  },
  {
    group: 'WEBSITE & SYSTEM',
    items: [
      { id: 'website-system', label: 'Website & System', icon: Globe, keywords: 'shutdown online offline status logistics health maintenance' },
    ],
  },
  {
    group: 'PRIVACY & SECURITY',
    items: [
      { id: 'security-login', label: 'Security & Login', icon: ShieldCheck, keywords: 'password reset security login authentication' },
    ],
  },
];

const RESET_DAILY_LIMIT = 3;
const RESET_WINDOW_MS = 24 * 60 * 60 * 1000;
const RESET_COOLDOWN_STEPS = [60, 180]; // After 1st send: 1 min; after 2nd send: 3 min

const formatCountdown = (sec) => {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
};

const computeResetThrottle = (attempts, nowMs) => {
  const recent = (attempts || [])
    .map((ts) => new Date(ts).getTime())
    .filter((ms) => !Number.isNaN(ms) && nowMs - ms < RESET_WINDOW_MS)
    .sort((a, b) => a - b);

  const used = recent.length;
  if (used >= RESET_DAILY_LIMIT) {
    const resetInSeconds = Math.max(0, Math.ceil((RESET_WINDOW_MS - (nowMs - recent[0])) / 1000));
    return { used, dailyLimitReached: true, cooldownRemaining: 0, resetInSeconds };
  }

  if (used > 0) {
    const gapSec = RESET_COOLDOWN_STEPS[used - 1] || 180;
    const elapsedSec = (nowMs - recent[used - 1]) / 1000;
    const cooldownRemaining = Math.max(0, Math.ceil(gapSec - elapsedSec));
    return { used, dailyLimitReached: false, cooldownRemaining, resetInSeconds: 0 };
  }

  return { used: 0, dailyLimitReached: false, cooldownRemaining: 0, resetInSeconds: 0 };
};

const AdminSettings = ({
  user,
  currentAdminAvatar,
  onTriggerPhotoUpload,
  siteStatus,
  siteStatusLoading,
  siteToggling,
  siteMsg,
  onRefreshSiteStatus,
  onToggleWebsiteShutdown,
}) => {
  const dispatch = useDispatch();

  const [activeSection, setActiveSection] = useState('edit-profile');
  const [settingsSearch, setSettingsSearch] = useState('');

  // Edit Profile form state
  const buildInitialForm = (u) => ({
    fullName: u?.fullName || '',
    phone: u?.phone || '',
  });

  const [profileForm, setProfileForm] = useState(() => buildInitialForm(user));
  const [savingProfile, setSavingProfile] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Preferences state (persisted in MongoDB User.preferences)
  const [prefs, setPrefs] = useState({
    notifications: {
      orderAlerts: user?.preferences?.notifications?.orderAlerts ?? true,
      reviewAlerts: user?.preferences?.notifications?.reviewAlerts ?? true,
      lowStockAlerts: user?.preferences?.notifications?.lowStockAlerts ?? true,
      couponAlerts: user?.preferences?.notifications?.couponAlerts ?? true,
      accountAlerts: user?.preferences?.notifications?.accountAlerts ?? true,
    },
    privacy: {
      hideEmailOnStorefront: user?.preferences?.privacy?.hideEmailOnStorefront ?? true,
      strictAdminPortal: user?.preferences?.privacy?.strictAdminPortal ?? true,
    },
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Security & Login password form state
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false });
  const [savingPwd, setSavingPwd] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [resetAttempts, setResetAttempts] = useState(() => user?.passwordResetAttempts || []);
  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    setResetAttempts(user?.passwordResetAttempts || []);
  }, [user?.passwordResetAttempts]);

  const resetThrottle = useMemo(
    () => computeResetThrottle(resetAttempts, nowTick),
    [resetAttempts, nowTick]
  );

  // Live 1s countdown ticker whenever cooldown or daily window is active
  useEffect(() => {
    if (resetThrottle.cooldownRemaining <= 0 && !resetThrottle.dailyLimitReached) return;
    const timer = setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [resetThrottle.cooldownRemaining, resetThrottle.dailyLimitReached]);

  useEffect(() => {
    setProfileForm(buildInitialForm(user));
    setPrefs({
      notifications: {
        orderAlerts: user?.preferences?.notifications?.orderAlerts ?? true,
        reviewAlerts: user?.preferences?.notifications?.reviewAlerts ?? true,
        lowStockAlerts: user?.preferences?.notifications?.lowStockAlerts ?? true,
        couponAlerts: user?.preferences?.notifications?.couponAlerts ?? true,
        accountAlerts: user?.preferences?.notifications?.accountAlerts ?? true,
      },
      privacy: {
        hideEmailOnStorefront: user?.preferences?.privacy?.hideEmailOnStorefront ?? true,
        strictAdminPortal: user?.preferences?.privacy?.strictAdminPortal ?? true,
      },
    });
  }, [user]);

  const showNotice = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4200);
  };

  // Live filtered menu groups
  const filteredSections = useMemo(() => {
    const q = settingsSearch.trim().toLowerCase();
    if (!q) return SETTINGS_SECTIONS;
    return SETTINGS_SECTIONS.map((sec) => ({
      ...sec,
      items: sec.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q) ||
          sec.group.toLowerCase().includes(q)
      ),
    })).filter((sec) => sec.items.length > 0);
  }, [settingsSearch]);

  const showAccountCenter = useMemo(() => {
    const q = settingsSearch.trim().toLowerCase();
    if (!q) return true;
    return 'account center password security personal details preferences'.includes(q);
  }, [settingsSearch]);

  // Save Edit Profile form
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      showNotice('error', 'Full name cannot be empty.');
      return;
    }
    try {
      setSavingProfile(true);
      await dispatch(
        updateProfile({
          fullName: profileForm.fullName.trim(),
          phone: profileForm.phone.trim(),
        })
      ).unwrap();
      showNotice('success', 'Profile details saved successfully.');
    } catch (err) {
      showNotice('error', err || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleDiscardProfile = () => {
    setProfileForm(buildInitialForm(user));
    showNotice('info', 'Unsaved changes discarded.');
  };

  // Save Preferences silently on toggle (only show notice on error)
  const handleSavePreferences = async (nextPrefs) => {
    try {
      setSavingPrefs(true);
      setPrefs(nextPrefs);
      await dispatch(updateProfile({ preferences: nextPrefs })).unwrap();
    } catch (err) {
      showNotice('error', err || 'Could not save preferences.');
    } finally {
      setSavingPrefs(false);
    }
  };

  // Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!pwdForm.currentPassword || !pwdForm.newPassword) {
      showNotice('error', 'Please enter both your current and new password.');
      return;
    }
    if (pwdForm.newPassword.length < 8) {
      showNotice('error', 'New password must be at least 8 characters long.');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showNotice('error', 'New password and confirmation do not match.');
      return;
    }
    try {
      setSavingPwd(true);
      await dispatch(
        updateProfile({
          currentPassword: pwdForm.currentPassword,
          newPassword: pwdForm.newPassword,
        })
      ).unwrap();
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showNotice('success', 'Password updated successfully.');
    } catch (err) {
      showNotice('error', err || 'Failed to update password.');
    } finally {
      setSavingPwd(false);
    }
  };

  const handleSendResetLink = async () => {
    if (!user?.email) return;
    if (resetThrottle.dailyLimitReached) {
      showNotice('error', 'Daily limit reached (3/3 reset links sent today). Please try again tomorrow.');
      return;
    }
    if (resetThrottle.cooldownRemaining > 0) {
      showNotice('error', `Please wait ${formatCountdown(resetThrottle.cooldownRemaining)} before sending another reset link.`);
      return;
    }
    try {
      setSendingReset(true);
      const res = await dispatch(sendPasswordResetEmail({ email: user.email })).unwrap();
      if (Array.isArray(res?.passwordResetAttempts)) {
        setResetAttempts(res.passwordResetAttempts);
      } else {
        setResetAttempts((prev) => [...prev, new Date().toISOString()]);
      }
      setNowTick(Date.now());
      showNotice('success', res?.message || `Password reset link sent to ${user.email}.`);
    } catch (err) {
      showNotice('error', err || 'Could not send reset email.');
    } finally {
      setSendingReset(false);
    }
  };

  const isWebsiteOnline = !siteStatus?.isShutdown && siteStatus?.healthy !== false;
  const adminInitial = (user?.fullName || user?.email || 'A').trim().charAt(0).toUpperCase() || 'A';
  const isCheckingSite = siteStatusLoading && !siteStatus;
  const websiteStatusText = isCheckingSite
    ? 'Checking...'
    : siteStatus?.isShutdown
      ? 'Shut Down'
      : siteStatus?.healthy === false
        ? 'System Fault'
        : 'Online';

  return (
    <div className="aset-shell">
      {/* ── LEFT SETTINGS SIDEBAR ── */}
      <aside className="aset-sidebar">
        <div className="aset-sidebar-top">
          <h2 className="aset-sidebar-title">Settings</h2>
          <div className="aset-search-box">
            <Search size={15} className="aset-search-icon" />
            <input
              type="text"
              placeholder="Search settings..."
              value={settingsSearch}
              onChange={(e) => setSettingsSearch(clampText(e.target.value, LIMITS.SEARCH_MAX))}
              maxLength={LIMITS.SEARCH_MAX}
              className="aset-search-input"
            />
          </div>
        </div>

        <nav className="aset-nav">
          {/* YOUR ACCOUNT */}
          {showAccountCenter && (
            <div className="aset-nav-group">
              <span className="aset-group-label">YOUR ACCOUNT</span>
              <button
                type="button"
                className={`aset-account-center-btn ${activeSection === 'account-center' ? 'active' : ''}`}
                onClick={() => setActiveSection('account-center')}
              >
                <span className="aset-ac-icon">
                  <User size={17} />
                </span>
                <span className="aset-ac-text">
                  <strong>Account Center</strong>
                  <small>Password, security, personal details and account preferences</small>
                </span>
              </button>
            </div>
          )}

          {/* GROUPED SECTIONS */}
          {filteredSections.map((groupObj) => (
            <div key={groupObj.group} className="aset-nav-group">
              <span className="aset-group-label">{groupObj.group}</span>
              <div className="aset-nav-list">
                {groupObj.items.map((item) => {
                  const IconComp = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`aset-nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => setActiveSection(item.id)}
                    >
                      <IconComp size={16} className="aset-nav-icon" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {!showAccountCenter && filteredSections.length === 0 && (
            <p className="aset-empty-search">No matching settings found.</p>
          )}
        </nav>
      </aside>

      {/* ── RIGHT SETTINGS CONTENT PANEL ── */}
      <section className="aset-content">
        {feedback.text && (
          <div className={`aset-toast ${feedback.type}`}>
            {feedback.type === 'success' && <Check size={15} />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* ==================== 1. EDIT PROFILE ==================== */}
        {activeSection === 'edit-profile' && (
          <div className="aset-pane">
            <div className="aset-pane-header">
              <h1 className="aset-pane-title">Edit Profile</h1>
              <p className="aset-pane-subtitle">
                Manage your profile information and account details.
              </p>
            </div>

            {/* Hero Profile Banner */}
            <div className="aset-profile-banner">
              <div className="aset-banner-floral" aria-hidden="true" />
              <div className="aset-banner-left">
                <div
                  className="aset-avatar-ring"
                  onClick={onTriggerPhotoUpload}
                  title="Change profile photo"
                >
                  {currentAdminAvatar ? (
                    <img
                      src={currentAdminAvatar}
                      alt={user?.fullName || 'Admin'}
                      className="aset-avatar-img"
                    />
                  ) : (
                    <span className="aset-avatar-initial">{adminInitial}</span>
                  )}
                  <span className="aset-avatar-cam">
                    <Camera size={13} />
                  </span>
                </div>

                <div className="aset-banner-meta">
                  <h3 className="aset-banner-name">{user?.fullName || 'Admin'}</h3>
                  <p className="aset-banner-email">{user?.email || 'admin@elsacloset.com'}</p>
                  <span className="aset-role-pill">ADMIN</span>
                </div>
              </div>

              <button
                type="button"
                className="aset-change-photo-btn"
                onClick={onTriggerPhotoUpload}
              >
                Change Photo
              </button>
            </div>

            {/* 3-Column Quick Status Strip */}
            <div className="aset-status-strip">
              <div className="aset-status-cell">
                <span className="aset-status-icon">
                  <User size={16} />
                </span>
                <div className="aset-status-info">
                  <span className="aset-status-label">Role Access</span>
                  <strong className="aset-status-value">Full Administrator</strong>
                </div>
              </div>

              <div className="aset-status-cell">
                <span className="aset-status-icon">
                  <Activity size={16} />
                </span>
                <div className="aset-status-info">
                  <span className="aset-status-label">Profile Status</span>
                  <strong className="aset-status-value is-green">
                    <span className="aset-dot green" />
                    Active
                  </strong>
                </div>
              </div>

              <div
                className="aset-status-cell clickable"
                onClick={() => setActiveSection('website-system')}
                title="Manage Website & System status"
              >
                <span className="aset-status-icon">
                  <Globe size={16} />
                </span>
                <div className="aset-status-info">
                  <span className="aset-status-label">Website Status</span>
                  {isCheckingSite ? (
                    <span className="aset-skel-bone" style={{ width: 68, height: 15, marginTop: 2 }} />
                  ) : (
                    <strong className={`aset-status-value ${isWebsiteOnline ? 'is-green' : 'is-red'}`}>
                      <span className={`aset-dot ${isWebsiteOnline ? 'green' : 'red'}`} />
                      {websiteStatusText}
                    </strong>
                  )}
                </div>
              </div>
            </div>

            {/* Edit Profile Form Card */}
            <form className="aset-form-card" onSubmit={handleSaveProfile}>
              <div className="aset-form-grid">
                {/* Full Name */}
                <div className="aset-field">
                  <label className="aset-label" htmlFor="aset-fullName">Full Name</label>
                  <div className="aset-input-wrap">
                    <User size={16} className="aset-field-icon" />
                    <input
                      id="aset-fullName"
                      type="text"
                      className="aset-input"
                      placeholder="Enter your full name"
                      value={profileForm.fullName}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, fullName: clampText(e.target.value, LIMITS.FULL_NAME_MAX) }))
                      }
                      maxLength={LIMITS.FULL_NAME_MAX}
                    />
                  </div>
                </div>

                {/* Email Address (Locked) */}
                <div className="aset-field">
                  <label className="aset-label" htmlFor="aset-email">Email Address</label>
                  <div className="aset-input-wrap readonly">
                    <Mail size={16} className="aset-field-icon" />
                    <input
                      id="aset-email"
                      type="email"
                      className="aset-input"
                      value={user?.email || ''}
                      readOnly
                    />
                  </div>
                </div>

                {/* Phone Number */}
                <div className="aset-field full">
                  <label className="aset-label" htmlFor="aset-phone">Phone Number</label>
                  <div className="aset-input-wrap">
                    <Phone size={16} className="aset-field-icon" />
                    <input
                      id="aset-phone"
                      type="tel"
                      className="aset-input"
                      placeholder="+92 300 0000000"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, phone: sanitizePhoneInput(e.target.value) }))
                      }
                      maxLength={LIMITS.PHONE_RAW_MAX}
                    />
                  </div>
                </div>
              </div>

              <div className="aset-form-footer">
                <button
                  type="button"
                  className="aset-btn-discard"
                  onClick={handleDiscardProfile}
                  disabled={savingProfile}
                >
                  Discard Changes
                </button>
                <button
                  type="submit"
                  className="aset-btn-save"
                  disabled={savingProfile}
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==================== 2. ACCOUNT CENTER ==================== */}
        {activeSection === 'account-center' && (
          <div className="aset-pane">
            <div className="aset-pane-header">
              <h1 className="aset-pane-title">Account Center</h1>
              <p className="aset-pane-subtitle">
                Central hub for your administrator identity, security, and storefront controls.
              </p>
            </div>

            <div className="aset-profile-banner">
              <div className="aset-banner-floral" aria-hidden="true" />
              <div className="aset-banner-left">
                <div className="aset-avatar-ring" onClick={onTriggerPhotoUpload}>
                  {currentAdminAvatar ? (
                    <img src={currentAdminAvatar} alt={user?.fullName || 'Admin'} className="aset-avatar-img" />
                  ) : (
                    <span className="aset-avatar-initial">{adminInitial}</span>
                  )}
                  <span className="aset-avatar-cam"><Camera size={13} /></span>
                </div>
                <div className="aset-banner-meta">
                  <h3 className="aset-banner-name">{user?.fullName || 'Admin'}</h3>
                  <p className="aset-banner-email">{user?.email || 'admin@elsacloset.com'}</p>
                  <span className="aset-role-pill">ADMIN</span>
                </div>
              </div>
              <button
                type="button"
                className="aset-change-photo-btn"
                onClick={() => setActiveSection('edit-profile')}
              >
                Edit Details
              </button>
            </div>

            <div className="aset-quick-grid">
              {[
                {
                  id: 'edit-profile',
                  icon: User,
                  title: 'Personal Details',
                  desc: 'Update your display name and contact phone number.',
                },
                {
                  id: 'security-login',
                  icon: ShieldCheck,
                  title: 'Password & Security',
                  desc: 'Change your administrator password or request a secure reset email.',
                },
                {
                  id: 'website-system',
                  icon: Globe,
                  title: 'Website & System',
                  desc: `Storefront is currently ${websiteStatusText}. Monitor core services or shut down.`,
                },
                {
                  id: 'notifications',
                  icon: Bell,
                  title: 'Alert Preferences',
                  desc: 'Choose which order, review, and inventory alerts stay active.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    className="aset-quick-card"
                    onClick={() => setActiveSection(card.id)}
                  >
                    <span className="aset-status-icon"><Icon size={17} /></span>
                    <div className="aset-quick-card-body">
                      <strong>{card.title}</strong>
                      <p>{card.desc}</p>
                    </div>
                    <ArrowRight size={15} className="aset-quick-arrow" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 3. NOTIFICATIONS ==================== */}
        {activeSection === 'notifications' && (
          <div className="aset-pane">
            <div className="aset-pane-header">
              <h1 className="aset-pane-title">Notifications</h1>
              <p className="aset-pane-subtitle">
                Control which Elsa Closet alerts stay active. Enabled alerts send a reminder after 1 hour if left unseen (and stop immediately once seen).
              </p>
            </div>

            <div className="aset-form-card">
              <div className="aset-toggle-list">
                {[
                  {
                    key: 'orderAlerts',
                    title: 'New Order Alerts',
                    desc: 'Get notified whenever a customer places an order (reminds after 1h & 3h if unseen).',
                  },
                  {
                    key: 'reviewAlerts',
                    title: 'Customer Reviews',
                    desc: 'Receive alerts when new customer ratings or product reviews are submitted (1h unseen reminder).',
                  },
                  {
                    key: 'lowStockAlerts',
                    title: 'Low Stock Warnings',
                    desc: 'Alert when remaining product stock drops to 5 units or below (1h unseen reminder).',
                  },
                  {
                    key: 'couponAlerts',
                    title: 'Coupon Redemptions',
                    desc: 'Notify whenever promotional coupon codes are redeemed at checkout (1h unseen reminder).',
                  },
                  {
                    key: 'accountAlerts',
                    title: 'Account Registered & Login',
                    desc: 'Receive alerts when a customer registers or logs into Elsa Closet (1h unseen reminder).',
                  },
                ].map((item) => {
                  const checked = Boolean(prefs.notifications[item.key]);
                  return (
                    <div key={item.key} className="aset-toggle-row">
                      <div className="aset-toggle-copy">
                        <strong>{item.title}</strong>
                        <span>{item.desc}</span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        disabled={savingPrefs}
                        className={`aset-switch ${checked ? 'on' : ''}`}
                        onClick={() => {
                          const next = {
                            ...prefs,
                            notifications: {
                              ...prefs.notifications,
                              [item.key]: !checked,
                            },
                          };
                          handleSavePreferences(next);
                        }}
                      >
                        <span className="aset-switch-thumb" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. WEBSITE & SYSTEM ==================== */}
        {activeSection === 'website-system' && (
          <div className="aset-pane">
            <div className="aset-pane-header">
              <h1 className="aset-pane-title">Website &amp; System</h1>
              <p className="aset-pane-subtitle">
                Monitor core storefront logistics and control live website availability.
              </p>
            </div>

            <div className="aset-form-card">
              <div className="aset-system-top">
                <div>
                  <h3 className="aset-card-heading">Website Shutdown &amp; System Logistics</h3>
                  <p className="aset-card-sub">
                    Shut down the storefront anytime or check live health. If any core logistic fails or the site is shut down, all public pages immediately display standalone 404.
                  </p>
                </div>
                <div className={`aset-live-pill ${isWebsiteOnline ? 'online' : 'down'}`}>
                  <span className={`aset-dot ${isWebsiteOnline ? 'green' : 'red'}`} />
                  <span>{websiteStatusText}</span>
                </div>
              </div>

              {siteMsg?.text && (
                <div className={`aset-inline-alert ${siteMsg.type}`}>{siteMsg.text}</div>
              )}

              <div className="aset-logistics-grid">
                {siteStatusLoading && !siteStatus ? (
                  [1, 2, 3, 4].map((idx) => (
                    <div key={`sk-${idx}`} className="aset-skel-box" />
                  ))
                ) : (
                  [
                    { key: 'database', label: 'MongoDB Database' },
                    { key: 'collections', label: 'Store Collections' },
                    { key: 'authConfig', label: 'Auth & JWT Security' },
                    { key: 'mediaStorage', label: 'Media / Cloudinary' },
                  ].map((item) => {
                    const ok = Boolean(siteStatus?.checks?.[item.key]);
                    return (
                      <div key={item.key} className={`aset-logistic-row ${ok ? 'ok' : 'fail'}`}>
                        {ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                        <span>{item.label}</span>
                        <strong>{siteStatus ? (ok ? 'Healthy' : 'Failed') : '...'}</strong>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="aset-system-actions">
                <button
                  type="button"
                  className="aset-btn-discard"
                  onClick={onRefreshSiteStatus}
                  disabled={siteStatusLoading}
                >
                  <RefreshCw size={14} className={siteStatusLoading ? 'aset-spin' : ''} />
                  <span>Re-check Logistics</span>
                </button>

                <button
                  type="button"
                  className={`aset-btn-shutdown ${siteStatus?.isShutdown ? 'restore' : 'shutdown'}`}
                  onClick={onToggleWebsiteShutdown}
                  disabled={siteToggling || !siteStatus}
                >
                  {siteStatus?.isShutdown ? <Power size={15} /> : <ShieldAlert size={15} />}
                  <span>
                    {siteToggling
                      ? 'Updating...'
                      : siteStatus?.isShutdown
                        ? 'Restore Website Online'
                        : 'Shut Down Website'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. SECURITY & LOGIN ==================== */}
        {activeSection === 'security-login' && (
          <div className="aset-pane">
            <div className="aset-pane-header">
              <h1 className="aset-pane-title">Security &amp; Login</h1>
              <p className="aset-pane-subtitle">
                Update your administrator password or send a secure recovery link to your email.
              </p>
            </div>

            <form className="aset-form-card" onSubmit={handleChangePassword}>
              <h3 className="aset-card-heading" style={{ marginBottom: 16 }}>Change Password</h3>
              <div className="aset-form-grid">
                <div className="aset-field full">
                  <label className="aset-label" htmlFor="aset-cur-pwd">Current Password</label>
                  <div className="aset-input-wrap">
                    <KeyRound size={16} className="aset-field-icon" />
                    <input
                      id="aset-cur-pwd"
                      type={showPwd.current ? 'text' : 'password'}
                      className="aset-input"
                      placeholder="Enter current password"
                      value={pwdForm.currentPassword}
                      onChange={(e) =>
                        setPwdForm((p) => ({ ...p, currentPassword: clampText(e.target.value, LIMITS.PASSWORD_MAX) }))
                      }
                      maxLength={LIMITS.PASSWORD_MAX}
                    />
                    <button
                      type="button"
                      className="aset-eye-btn"
                      onClick={() => setShowPwd((s) => ({ ...s, current: !s.current }))}
                    >
                      {showPwd.current ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="aset-field">
                  <label className="aset-label" htmlFor="aset-new-pwd">New Password</label>
                  <div className="aset-input-wrap">
                    <Lock size={16} className="aset-field-icon" />
                    <input
                      id="aset-new-pwd"
                      type={showPwd.next ? 'text' : 'password'}
                      className="aset-input"
                      placeholder="Min. 8 characters"
                      value={pwdForm.newPassword}
                      onChange={(e) =>
                        setPwdForm((p) => ({ ...p, newPassword: clampText(e.target.value, LIMITS.PASSWORD_MAX) }))
                      }
                      minLength={LIMITS.PASSWORD_MIN}
                      maxLength={LIMITS.PASSWORD_MAX}
                    />
                    <button
                      type="button"
                      className="aset-eye-btn"
                      onClick={() => setShowPwd((s) => ({ ...s, next: !s.next }))}
                    >
                      {showPwd.next ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="aset-field">
                  <label className="aset-label" htmlFor="aset-confirm-pwd">Confirm New Password</label>
                  <div className="aset-input-wrap">
                    <Lock size={16} className="aset-field-icon" />
                    <input
                      id="aset-confirm-pwd"
                      type={showPwd.confirm ? 'text' : 'password'}
                      className="aset-input"
                      placeholder="Repeat new password"
                      value={pwdForm.confirmPassword}
                      onChange={(e) =>
                        setPwdForm((p) => ({ ...p, confirmPassword: clampText(e.target.value, LIMITS.PASSWORD_MAX) }))
                      }
                      minLength={LIMITS.PASSWORD_MIN}
                      maxLength={LIMITS.PASSWORD_MAX}
                    />
                    <button
                      type="button"
                      className="aset-eye-btn"
                      onClick={() => setShowPwd((s) => ({ ...s, confirm: !s.confirm }))}
                    >
                      {showPwd.confirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="aset-form-footer between">
                <div className="aset-reset-action-wrap">
                  <button
                    type="button"
                    className="aset-btn-discard"
                    onClick={handleSendResetLink}
                    disabled={
                      sendingReset ||
                      resetThrottle.dailyLimitReached ||
                      resetThrottle.cooldownRemaining > 0
                    }
                  >
                    {sendingReset
                      ? 'Sending link...'
                      : resetThrottle.dailyLimitReached
                        ? 'Daily Limit Reached (3/3)'
                        : resetThrottle.cooldownRemaining > 0
                          ? `Wait ${formatCountdown(resetThrottle.cooldownRemaining)} (${resetThrottle.used}/3)`
                          : 'Email Password Reset Link'}
                  </button>
                  <span className="aset-reset-quota-hint">
                    {resetThrottle.dailyLimitReached
                      ? 'Max 3 links/day used • Resets in 24h'
                      : `${resetThrottle.used}/${RESET_DAILY_LIMIT} sent today • Gap: 1m then 3m`}
                  </span>
                </div>
                <button type="submit" className="aset-btn-save" disabled={savingPwd}>
                  {savingPwd ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        )}
      </section>
    </div>
  );
};

export const AdminSettingsSkeleton = () => (
  <div className="aset-shell aset-skel-shell" aria-label="Loading settings...">
    {/* Left Settings Sidebar Skeleton */}
    <aside className="aset-sidebar">
      <div className="aset-sidebar-top">
        <div className="aset-skel-bone" style={{ width: 108, height: 26, borderRadius: 8 }} />
        <div className="aset-skel-bone" style={{ width: '100%', height: 38, borderRadius: 11 }} />
      </div>

      <div className="aset-nav">
        {/* YOUR ACCOUNT */}
        <div className="aset-nav-group">
          <div className="aset-skel-bone" style={{ width: 88, height: 10, borderRadius: 4, marginLeft: 8 }} />
          <div className="aset-skel-ac-row">
            <div className="aset-skel-bone" style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
              <div className="aset-skel-bone" style={{ width: '68%', height: 13, borderRadius: 5 }} />
              <div className="aset-skel-bone" style={{ width: '95%', height: 10, borderRadius: 4 }} />
              <div className="aset-skel-bone" style={{ width: '78%', height: 10, borderRadius: 4 }} />
            </div>
          </div>
        </div>

        {/* PROFILE & PREFERENCES */}
        <div className="aset-nav-group">
          <div className="aset-skel-bone" style={{ width: 132, height: 10, borderRadius: 4, marginLeft: 8 }} />
          <div className="aset-nav-list">
            <div className="aset-skel-bone aset-skel-pill-active" style={{ width: '100%', height: 38, borderRadius: 11 }} />
            <div className="aset-skel-bone" style={{ width: '82%', height: 32, borderRadius: 10, marginTop: 4 }} />
          </div>
        </div>

        {/* WEBSITE & SYSTEM */}
        <div className="aset-nav-group">
          <div className="aset-skel-bone" style={{ width: 110, height: 10, borderRadius: 4, marginLeft: 8 }} />
          <div className="aset-nav-list">
            <div className="aset-skel-bone" style={{ width: '88%', height: 32, borderRadius: 10 }} />
          </div>
        </div>

        {/* PRIVACY & SECURITY */}
        <div className="aset-nav-group">
          <div className="aset-skel-bone" style={{ width: 116, height: 10, borderRadius: 4, marginLeft: 8 }} />
          <div className="aset-nav-list">
            <div className="aset-skel-bone" style={{ width: '82%', height: 32, borderRadius: 10 }} />
          </div>
        </div>
      </div>
    </aside>

    {/* Right Content Skeleton */}
    <section className="aset-content">
      <div className="aset-pane">
        {/* Heading + Subtitle */}
        <div className="aset-pane-header" style={{ gap: 8 }}>
          <div className="aset-skel-bone" style={{ width: 148, height: 28, borderRadius: 8 }} />
          <div className="aset-skel-bone" style={{ width: 290, height: 13, borderRadius: 5 }} />
        </div>

        {/* Hero Profile Banner Skeleton */}
        <div className="aset-profile-banner">
          <div className="aset-banner-left">
            <div className="aset-skel-bone" style={{ width: 78, height: 78, borderRadius: '50%', flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="aset-skel-bone" style={{ width: 145, height: 20, borderRadius: 6 }} />
              <div className="aset-skel-bone" style={{ width: 195, height: 13, borderRadius: 5 }} />
              <div className="aset-skel-bone aset-skel-pill-active" style={{ width: 64, height: 22, borderRadius: 999 }} />
            </div>
          </div>
          <div className="aset-skel-bone aset-skel-pill-active" style={{ width: 126, height: 38, borderRadius: 12 }} />
        </div>

        {/* 3-Column Quick Status Strip Skeleton */}
        <div className="aset-status-strip">
          {[1, 2, 3].map((i) => (
            <div key={i} className="aset-status-cell">
              <div className="aset-skel-bone" style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                <div className="aset-skel-bone" style={{ width: 76, height: 11, borderRadius: 4 }} />
                <div className="aset-skel-bone" style={{ width: 112, height: 14, borderRadius: 5 }} />
              </div>
            </div>
          ))}
        </div>

        {/* Form Card Skeleton (Full Name + Email + Full-Width Phone + Footer Buttons) */}
        <div className="aset-form-card">
          <div className="aset-form-grid">
            <div className="aset-field">
              <div className="aset-skel-bone" style={{ width: 74, height: 12, borderRadius: 4 }} />
              <div className="aset-skel-bone" style={{ width: '100%', height: 42, borderRadius: 11 }} />
            </div>
            <div className="aset-field">
              <div className="aset-skel-bone" style={{ width: 96, height: 12, borderRadius: 4 }} />
              <div className="aset-skel-bone" style={{ width: '100%', height: 42, borderRadius: 11 }} />
            </div>
            <div className="aset-field full">
              <div className="aset-skel-bone" style={{ width: 104, height: 12, borderRadius: 4 }} />
              <div className="aset-skel-bone" style={{ width: '100%', height: 42, borderRadius: 11 }} />
            </div>
          </div>

          <div className="aset-form-footer">
            <div className="aset-skel-bone" style={{ width: 132, height: 40, borderRadius: 11 }} />
            <div className="aset-skel-bone aset-skel-pill-active" style={{ width: 132, height: 40, borderRadius: 11 }} />
          </div>
        </div>
      </div>
    </section>
  </div>
);

export default AdminSettings;
