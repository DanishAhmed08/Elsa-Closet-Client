import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, updateProfile, fetchProfile } from '../store/authSlice';
import { fetchAdminStats, clearAdminState } from '../store/adminSlice';
import { clearAdminCsrfToken, buildAdminRequestInit } from '../utils/adminSession';
import AdminDashboardSkeleton from '../components/admin/AdminDashboardSkeleton';
import ImageCropperModal from '../components/admin/ImageCropperModal';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  FolderTree,
  Tag,
  MessageSquare,
  Star,
  FileText,
  Settings,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ExternalLink,
  Bell,
  Menu,
  User,
  Camera,
  Eye,
  EyeOff,
  X,
  Power,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Volume2,
  VolumeX,
  House,
  Store
} from 'lucide-react';

import AdminCustomers from '../components/admin/AdminCustomers';
import AdminOrders from '../components/admin/AdminOrders';
import AdminProducts from '../components/admin/AdminProducts';
import AdminEditPages from '../components/admin/AdminEditPages';
import AdminEditHomePage, { AdminEditHomePageSkeleton } from '../components/admin/AdminEditHomePage';
import AdminCoupons from '../components/admin/AdminCoupons';
import AdminReviews from '../components/admin/AdminReviews';
import AdminOrderReviews from '../components/admin/AdminOrderReviews';
import AdminSettings, { AdminSettingsSkeleton } from '../components/admin/AdminSettings';
import AdminNotifications, {
  AdminNotificationsSkeleton,
  getTypeMeta,
  formatRelativeTime
} from '../components/admin/AdminNotifications';

import sidebarBg from '../assets/Admin Assets/Sidebar Bg.PNG';
import adminCard1Bg from '../assets/Admin Assets/Admin Card 1.PNG';
import adminCard2Bg from '../assets/Admin Assets/Admin Card 2,4.PNG';

import img1 from '../assets/img1.PNG';
import img2 from '../assets/img2.PNG';
import img4 from '../assets/img4.PNG';
import reviewerImg from '../assets/ReviewImg.png';
import adminAvatar from '../assets/img6.jpeg';
import logo from '../assets/Logo Without BG.png';
import { makeLogoTransparent } from '../utils/imageHelper';
import {
  playAdminClickSound,
  playAdminNotificationSound,
  preloadAdminSound,
  isAdminSoundEnabled,
  setAdminSoundEnabled
} from '../utils/adminSound';
import './Admin.css';
import { LIMITS, clampText } from '../utils/validation';
import { API_BASE_URL, apiUrl } from '../config/api';

const TAB_SLUG_MAP = {
  dashboard: 'Dashboard',
  orders: 'Orders',
  products: 'Products',
  customers: 'Customers',
  'edit-pages': 'Edit Pages',
  categories: 'Edit Pages',
  'edit-home-page': 'Edit Home Page',
  coupons: 'Coupons & Sale',
  'coupons-sale': 'Coupons & Sale',
  analytics: 'Reviews',
  reviews: 'Reviews',
  'product-rating': 'Product Rating',
  notifications: 'Notifications',
  reports: 'Notifications',
  settings: 'Settings',
};

const Admin = () => {
  const params = useParams();
  const rawTabSlug = params.tab || (params['*'] ? params['*'].split('/')[0] : '');
  const resolvedTab = rawTabSlug ? (TAB_SLUG_MAP[rawTabSlug.toLowerCase()] || 'Dashboard') : 'Dashboard';

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(resolvedTab);
  const [activeChartRange, setActiveChartRange] = useState('30 Days');
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [editPagesOpen, setEditPagesOpen] = useState(
    () => resolvedTab === 'Edit Pages' || resolvedTab === 'Edit Home Page'
  );

  // Auto-expand the Edit Pages dropdown when navigating into one of its pages (still closable afterwards)
  useEffect(() => {
    if (activeTab === 'Edit Pages' || activeTab === 'Edit Home Page') {
      setEditPagesOpen(true);
    }
  }, [activeTab]);
  const [soundEnabled, setSoundEnabled] = useState(() => isAdminSoundEnabled());
  const [notifSummary, setNotifSummary] = useState({ recent: [], total: 0, unseen: 0 });
  const [activeReviewIndex, setActiveReviewIndex] = useState(0);
  const [hoveredChartIdx, setHoveredChartIdx] = useState(null);
  const [cleanLogo, setCleanLogo] = useState(logo);

  const profileRef = useRef(null);
  const bellRef = useRef(null);
  const adminRootRef = useRef(null);
  const notifSnapshotRef = useRef({ initialized: false, latestId: null, total: 0, reminderKey: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { stats, loading: statsLoading, hasFetchedStats } = useSelector((state) => state.admin);

  // Avatar upload & cropping states
  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropperImageSrc, setCropperImageSrc] = useState('');
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarUploadMsg, setAvatarUploadMsg] = useState({ type: '', text: '' });
  const avatarInputRef = useRef(null);

  // Website Shutdown & System Logistics Health states
  const [siteStatus, setSiteStatus] = useState(null);
  const [siteStatusLoading, setSiteStatusLoading] = useState(false);
  const [siteToggling, setSiteToggling] = useState(false);
  const [siteMsg, setSiteMsg] = useState({ type: '', text: '' });

  // Sensitive Action Re-Authentication Modal state (triggered on HTTP 428)
  const [reauthModal, setReauthModal] = useState({ open: false, message: '' });
  const [reauthForm, setReauthForm] = useState({ password: '', code: '' });
  const [reauthBusy, setReauthBusy] = useState(false);
  const [reauthError, setReauthError] = useState('');

  useEffect(() => {
    const onReauthNeeded = (e) => {
      setReauthError('');
      setReauthForm({ password: '', code: '' });
      setReauthModal({
        open: true,
        message:
          e?.detail?.message ||
          'Please confirm your admin password and 6-digit authenticator code to perform this sensitive action.'
      });
    };
    window.addEventListener('admin-reauth-required', onReauthNeeded);
    return () => window.removeEventListener('admin-reauth-required', onReauthNeeded);
  }, []);

  const handleConfirmReauth = async (e) => {
    e.preventDefault();
    setReauthError('');
    if (!reauthForm.password || reauthForm.code.trim().length !== 6) {
      setReauthError('Please enter your password and 6-digit authenticator code.');
      return;
    }
    try {
      setReauthBusy(true);
      const res = await fetch(
        apiUrl('/api/admin-auth/reauth'),
        buildAdminRequestInit({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            password: reauthForm.password,
            code: reauthForm.code.trim()
          })
        })
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setReauthError(data.message || 'Re-authentication failed.');
        return;
      }
      setReauthModal({ open: false, message: '' });
      setReauthForm({ password: '', code: '' });
      setSiteMsg({ type: 'success', text: 'Identity confirmed for 10 minutes. You may now retry your action.' });
      setTimeout(() => setSiteMsg({ type: '', text: '' }), 4500);
    } catch {
      setReauthError('Unable to verify right now. Please try again.');
    } finally {
      setReauthBusy(false);
    }
  };

  const fetchSiteStatus = async () => {
    try {
      setSiteStatusLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(apiUrl('/api/admin/site-status'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSiteStatus(data);
      }
    } catch (err) {
      console.error('Failed to fetch site status:', err);
    } finally {
      setSiteStatusLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'Settings') {
      fetchSiteStatus();
    }
  }, [activeTab]);

  const handleToggleWebsiteShutdown = async () => {
    const nextShutdown = !siteStatus?.isShutdown;
    const confirmMsg = nextShutdown
      ? 'Shut down the entire public website? Every public page will immediately display 404 (without Navbar or Footer) until you restore it from Admin Settings.'
      : 'Restore the website online so customers can access the storefront again?';

    if (!window.confirm(confirmMsg)) return;

    try {
      setSiteToggling(true);
      const token = localStorage.getItem('token');
      const res = await fetch(apiUrl('/api/admin/site-status'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isShutdown: nextShutdown })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update website status');
      }
      setSiteStatus(data);
      setSiteMsg({ type: 'success', text: data.message });
      window.dispatchEvent(new Event('site-status-changed'));
      setTimeout(() => setSiteMsg({ type: '', text: '' }), 4500);
    } catch (err) {
      setSiteMsg({ type: 'error', text: err.message });
      setTimeout(() => setSiteMsg({ type: '', text: '' }), 4500);
    } finally {
      setSiteToggling(false);
    }
  };

  const fetchBellSummary = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch(apiUrl('/api/admin/notifications?limit=3'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const recentList = (data.recent || []).slice(0, 3);
        const total = data.counts?.total || 0;
        const unseen = data.counts?.unseen || 0;
        const latestId = recentList[0]?._id || null;
        const reminderKey = recentList
          .map((n) => `${n._id}:${n.reminderStage || 0}`)
          .join('|');

        // Play notification chime whenever a new notification or order reminder arrives after initial load
        const prev = notifSnapshotRef.current;
        if (prev.initialized) {
          const hasNewItem = (latestId && latestId !== prev.latestId && total >= prev.total) || total > prev.total;
          const hasNewReminder = reminderKey !== prev.reminderKey && recentList.some((n) => !n.isSeen && (n.reminderStage || 0) > 0);
          if (hasNewItem || hasNewReminder) {
            playAdminNotificationSound();
          }
        }
        notifSnapshotRef.current = { initialized: true, latestId, total, reminderKey };

        setNotifSummary({
          recent: recentList,
          total,
          unseen
        });
      }
    } catch (err) {
      console.error('Failed to fetch notification summary:', err);
    }
  };

  useEffect(() => {
    fetchBellSummary();
    const interval = setInterval(fetchBellSummary, 10000);
    return () => clearInterval(interval);
  }, []);

  const markBellRecentAsSeen = async (recentList) => {
    const unseenIds = (recentList || []).filter((n) => !n.isSeen).map((n) => n._id);
    if (unseenIds.length === 0) return;
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      await Promise.all(
        unseenIds.map((id) =>
          fetch(`${API_BASE_URL}/api/admin/notifications/${id}/seen`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${token}` }
          })
        )
      );
      setNotifSummary((prev) => ({
        ...prev,
        unseen: Math.max(0, prev.unseen - unseenIds.length),
        recent: prev.recent.map((n) => (unseenIds.includes(n._id) ? { ...n, isSeen: true } : n))
      }));
    } catch {
      // Ignore transient errors
    }
  };

  const handleBellItemClick = async (notif) => {
    setShowBellDropdown(false);
    if (notif && !notif.isSeen) {
      try {
        const token = localStorage.getItem('token');
        await fetch(`${API_BASE_URL}/api/admin/notifications/${notif._id}/seen`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchBellSummary();
      } catch {
        // Ignore transient mark-seen errors
      }
    }
    const rawTarget = notif?.linkTab || 'Notifications';
    const target = rawTarget === 'Coupons' ? 'Coupons & Sale' : rawTarget;
    const slug = target === 'Coupons & Sale' ? 'coupons-sale' : target.toLowerCase().replace(/\s+/g, '-');
    setActiveTab(target);
    navigate(`/admin/${slug}`);
  };

  const handleBellMarkAllSeen = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(apiUrl('/api/admin/notifications/seen-all'), {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBellSummary();
    } catch {
      // Ignore transient errors
    }
  };

  // Fetch admin dashboard stats immediately (no artificial delay) & refresh when returning to Dashboard tab
  useEffect(() => {
    if (activeTab === 'Dashboard' || !hasFetchedStats) {
      dispatch(fetchAdminStats());
    }
    if (!user) {
      dispatch(fetchProfile());
    }
  }, [dispatch, activeTab]);

  // Unified skeleton state: covers sidebar, header (title, search, bell, profile), and dashboard cards until live data arrives
  const showSkeleton = !user || !hasFetchedStats || (statsLoading && !stats);

  const currentAdminAvatar = user?.profileImage && user.profileImage !== 'default-profile.png'
    ? user.profileImage
    : '';
  const adminInitial = (user?.fullName || user?.email || 'A').trim().charAt(0).toUpperCase() || 'A';

  // File selection triggers the crop modal
  const handleFileSelectForCrop = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAvatarUploadMsg({ type: 'error', text: 'Please select an image file (JPG, PNG, WebP)' });
      setTimeout(() => setAvatarUploadMsg({ type: '', text: '' }), 4000);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAvatarUploadMsg({ type: 'error', text: 'Image size must be less than 10MB' });
      setTimeout(() => setAvatarUploadMsg({ type: '', text: '' }), 4000);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setCropperImageSrc(objectUrl);
    setCropperOpen(true);
    if (e.target) e.target.value = '';
  };

  // Upload the cropped image file to Cloudinary & update user profile
  const handleCroppedSave = async (croppedFile) => {
    const formData = new FormData();
    formData.append('profileImage', croppedFile);
    if (user?.fullName) {
      formData.append('fullName', user.fullName);
    }

    try {
      setIsUploadingAvatar(true);
      setAvatarUploadMsg({ type: 'info', text: 'Updating profile picture...' });
      await dispatch(updateProfile(formData)).unwrap();
      setAvatarUploadMsg({ type: 'success', text: 'Profile picture updated successfully!' });
      setCropperOpen(false);
      setTimeout(() => setAvatarUploadMsg({ type: '', text: '' }), 3500);
    } catch (err) {
      setAvatarUploadMsg({
        type: 'error',
        text: typeof err === 'string' ? err : (err?.message || 'Failed to update profile picture')
      });
      setTimeout(() => setAvatarUploadMsg({ type: '', text: '' }), 4000);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Sync activeTab whenever URL :tab / wildcard param changes
  useEffect(() => {
    const nextTab = rawTabSlug ? (TAB_SLUG_MAP[rawTabSlug.toLowerCase()] || 'Dashboard') : 'Dashboard';
    setActiveTab(nextTab);
  }, [rawTabSlug]);

  // Load transparent boutique logo
  useEffect(() => {
    makeLogoTransparent(logo, (transparentUrl) => {
      setCleanLogo(transparentUrl);
    });
  }, []);

  // Preload & attach pop-up click sound strictly scoped to Admin Dashboard interactive elements
  useEffect(() => {
    preloadAdminSound();
    const rootEl = adminRootRef.current;
    if (!rootEl) return;

    const INTERACTIVE_SELECTOR = [
      'button:not(:disabled)',
      'a[href]',
      '[role="button"]',
      '[role="switch"]',
      'input[type="checkbox"]:not(:disabled)',
      'input[type="radio"]:not(:disabled)',
      'select:not(:disabled)',
      '.anot-item',
      '.cust-table-row',
      '.aset-status-cell.clickable',
      '.aset-avatar-ring',
      '.admin-avatar-trigger'
    ].join(', ');

    const handleAdminClick = (e) => {
      const target = e.target?.closest?.(INTERACTIVE_SELECTOR);
      if (!target || target.dataset?.silentClick === 'true') return;
      playAdminClickSound();
    };

    rootEl.addEventListener('click', handleAdminClick, true);
    return () => rootEl.removeEventListener('click', handleAdminClick, true);
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setAdminSoundEnabled(next);
    if (next) {
      playAdminClickSound();
    }
  };

  // Close profile & notification dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileDropdown(false);
      }
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setShowBellDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(
        apiUrl('/api/admin-auth/logout'),
        buildAdminRequestInit({ method: 'POST' })
      );
    } catch {
      // Proceed with local cleanup regardless of network error
    }
    clearAdminCsrfToken();
    dispatch(clearAdminState());
    dispatch(logout());
    navigate('/', { replace: true });
  };

  const navMenuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Orders', icon: ShoppingBag },
    { name: 'Products', icon: Package },
    { name: 'Customers', icon: Users },
    { name: 'Edit Pages', icon: FolderTree, slug: 'edit-pages', children: [
      { name: 'Edit Pages', label: 'Shop Pages', icon: Store, slug: 'edit-pages' },
      { name: 'Edit Home Page', label: 'Edit Home Page', icon: House, slug: 'edit-home-page' }
    ] },
    { name: 'Coupons & Sale', icon: Tag, slug: 'coupons-sale' },
    { name: 'Reviews', icon: MessageSquare, slug: 'reviews' },
    { name: 'Product Rating', icon: Star, slug: 'product-rating' },
    { name: 'Notifications', icon: Bell },
    { name: 'Settings', icon: Settings },
  ];

  // PKR Formatting Helpers
  const formatPKR = (amount) => `PKR ${Math.round(Number(amount) || 0).toLocaleString('en-PK')}`;

  const formatCompactPKR = (amount) => {
    const val = Number(amount) || 0;
    if (val <= 0) return 'PKR 0';
    if (val >= 1000000) return `PKR ${(val / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
    if (val >= 1000) return `PKR ${(val / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    return `PKR ${Math.round(val)}`;
  };

  // Real Dashboard Stats from MongoDB (/api/admin/stats)
  const totalOrdersCount = Number(stats?.totalOrders ?? 0);
  const totalRevenuePKR = Number(stats?.totalRevenue ?? 0);
  const totalProductsCount = Number(stats?.totalProducts ?? 0);
  const totalCustomersCount = Number(stats?.totalCustomers ?? stats?.totalUsers ?? 0);
  const registeredCustomersCount = Number(stats?.registeredCustomers ?? 0);
  const guestCustomersCount = Number(stats?.guestCustomers ?? 0);

  const dashboardStats = {
    totalOrders: totalOrdersCount.toLocaleString('en-PK'),
    totalOrdersGrowth: stats?.totalOrdersGrowth || '0.0%',
    revenue: formatPKR(totalRevenuePKR),
    revenueGrowth: stats?.revenueGrowth || '0.0%',
    products: totalProductsCount.toLocaleString('en-PK'),
    productsGrowth: stats?.productsGrowth || '0.0%',
    customers: totalCustomersCount.toLocaleString('en-PK'),
    customersGrowth: stats?.customersGrowth || stats?.userGrowth || '0.0%',
  };

  // Real Chart Series for active range ('7 Days' | '30 Days' | '3 Months' | '1 Year')
  const activeSeries = stats?.chartData?.[activeChartRange] || {
    points: [],
    totalRevenue: 0,
    totalOrders: 0
  };
  const chartPoints = activeSeries.points || [];

  const CHART_LEFT = 68;
  const CHART_RIGHT = 724;
  const CHART_TOP = 20;
  const CHART_BOTTOM = 200;
  const CHART_HEIGHT = CHART_BOTTOM - CHART_TOP;

  // Compute crisp rounded Y-axis ceiling (6 equal intervals)
  const rawMaxRev = chartPoints.reduce((max, p) => Math.max(max, Number(p.revenue) || 0), 0);
  const computeNiceStep = (rawStep) => {
    if (rawStep <= 0) return 1000;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const normalized = rawStep / magnitude;
    if (normalized <= 1) return 1 * magnitude;
    if (normalized <= 2) return 2 * magnitude;
    if (normalized <= 2.5) return 2.5 * magnitude;
    if (normalized <= 5) return 5 * magnitude;
    return 10 * magnitude;
  };
  const yStep = computeNiceStep(rawMaxRev / 6);
  const yMax = rawMaxRev > 0 ? yStep * 6 : 6000;
  const yTicks = [6, 5, 4, 3, 2, 1, 0].map((idx) => ({
    value: idx * (yMax / 6),
    y: CHART_BOTTOM - (idx / 6) * CHART_HEIGHT,
    label: formatCompactPKR(idx * (yMax / 6))
  }));

  const maxOrdersInRange = chartPoints.reduce((max, p) => Math.max(max, Number(p.orders) || 0), 0);

  // Map data points to SVG coordinates
  const plottedPoints = chartPoints.map((pt, idx) => {
    const ratioX = chartPoints.length > 1 ? idx / (chartPoints.length - 1) : 0.5;
    const x = CHART_LEFT + ratioX * (CHART_RIGHT - CHART_LEFT);
    const revVal = Math.max(0, Number(pt.revenue) || 0);
    const ordVal = Math.max(0, Number(pt.orders) || 0);
    const yRev = CHART_BOTTOM - Math.min(1, revVal / yMax) * CHART_HEIGHT;
    const yOrd =
      maxOrdersInRange > 0
        ? CHART_BOTTOM - Math.min(1, ordVal / (maxOrdersInRange * 1.15)) * CHART_HEIGHT
        : CHART_BOTTOM;
    return {
      ...pt,
      x: Number(x.toFixed(2)),
      yRev: Number(yRev.toFixed(2)),
      yOrd: Number(yOrd.toFixed(2))
    };
  });

  // Build smooth monotonic cubic Bezier path that never dips below CHART_BOTTOM
  const buildSmoothPath = (pts, yKey) => {
    if (!pts.length) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0][yKey]}`;
    let d = `M ${pts[0].x} ${pts[0][yKey]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const midX = Number(((p0.x + p1.x) / 2).toFixed(2));
      d += ` C ${midX} ${p0[yKey]}, ${midX} ${p1[yKey]}, ${p1.x} ${p1[yKey]}`;
    }
    return d;
  };

  const revenueLinePath = buildSmoothPath(plottedPoints, 'yRev');
  const revenueAreaPath =
    plottedPoints.length > 1
      ? `${revenueLinePath} L ${plottedPoints[plottedPoints.length - 1].x} ${CHART_BOTTOM} L ${plottedPoints[0].x} ${CHART_BOTTOM} Z`
      : '';
  const ordersLinePath = maxOrdersInRange > 0 ? buildSmoothPath(plottedPoints, 'yOrd') : '';

  const hoveredPoint =
    hoveredChartIdx != null && plottedPoints[hoveredChartIdx]
      ? plottedPoints[hoveredChartIdx]
      : null;

  // Real Key Metrics, Latest Orders, Top Products, Reviews & At a Glance
  const keyMetrics = stats?.keyMetrics || {
    conversionRate: 0,
    customerSatisfaction: 0,
    avgOrderValue: 0
  };
  const latestOrdersList = stats?.latestOrders || [];
  const topProductsList = stats?.topProducts || [];
  const reviewsList = stats?.recentReviews || [];
  const safeReviewIdx = reviewsList.length > 0 ? activeReviewIndex % reviewsList.length : 0;
  const currentReview = reviewsList[safeReviewIdx] || null;
  const atAGlance = stats?.atAGlance || {
    stockAlerts: 0,
    pendingOrders: 0,
    fulfillmentRate: 0,
    newCustomersThisMonth: 0
  };

  return (
    <div className="admin-layout-wrapper" ref={adminRootRef}>
      
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="admin-mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ====================================================================
          1. GLOSSY SIDEBAR with Sidebar Bg.PNG & Glassmorphism
          ==================================================================== */}
      <aside className={`admin-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        {/* Silk drape background image from Admin Assets */}
        <div
          className="admin-sidebar-bg"
          style={{ backgroundImage: `url("${sidebarBg}")` }}
        />

        {/* Glossy blur & saturate glass layer */}
        <div className="admin-sidebar-glass" />

        {/* Floating Toggle Arrow */}
        <button
          type="button"
          className="admin-sidebar-toggle-btn"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label="Toggle sidebar collapse"
        >
          <ChevronLeft size={14} />
        </button>

        {/* Sidebar Content */}
        <div className="admin-sidebar-content">
          
          {/* Brand Logo replacing "Boutique Admin FASHION BOUTIQUE PORTAL" */}
          <div className="admin-sidebar-brand-logo-container">
            {showSkeleton ? (
              <div className="admin-skel-bone admin-skel-sidebar-logo" />
            ) : (
              <Link to="/" className="admin-brand-logo-link" title="Visit Storefront">
                <img
                  src={cleanLogo}
                  alt="ElsaCloset Logo"
                  className={`admin-brand-logo-img ${sidebarCollapsed ? 'collapsed' : ''}`}
                />
                {!sidebarCollapsed && (
                  <span className="admin-brand-wordmark">
                    <span className="admin-brand-lsa">lsa</span>
                    <span className="admin-brand-closet">Closet</span>
                  </span>
                )}
              </Link>
            )}
          </div>

          {/* Navigation Menu (Shows Icons always; Icons + Text when open) */}
          <nav className="admin-sidebar-nav" aria-label="Admin Navigation">
            {showSkeleton ? (
              <div className="admin-skel-sidebar-nav">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => (
                  <div key={idx} className="admin-skel-nav-item">
                    <div className="admin-skel-bone admin-skel-nav-icon" />
                    {!sidebarCollapsed && (
                      <div
                        className="admin-skel-bone admin-skel-nav-text"
                        style={{ width: `${55 + (idx % 4) * 12}%` }}
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              navMenuItems.map((item) => {
                const Icon = item.icon;

                // Expandable group (Edit Pages -> Shop Pages / Edit Home Page)
                if (item.children) {
                  const childNames = item.children.map((c) => c.name);
                  const groupActive = childNames.includes(activeTab);
                  const isOpen = editPagesOpen;
                  return (
                    <div key={item.name} className={`admin-nav-group ${isOpen ? 'open' : ''}`}>
                      <button
                        type="button"
                        onClick={() => {
                          if (sidebarCollapsed) {
                            setActiveTab(item.children[0].name);
                            setMobileMenuOpen(false);
                            navigate(`/admin/${item.children[0].slug}`);
                            return;
                          }
                          setEditPagesOpen((prev) => !prev);
                        }}
                        className={`admin-nav-item-btn ${groupActive ? 'group-active' : ''}`}
                        title={item.name}
                        aria-expanded={isOpen}
                      >
                        <Icon size={19} className="admin-nav-icon" />
                        {!sidebarCollapsed && (
                          <>
                            <span className="admin-nav-text">{item.name}</span>
                            <ChevronDown size={15} className={`admin-nav-chevron ${isOpen ? 'open' : ''}`} />
                          </>
                        )}
                      </button>

                      {!sidebarCollapsed && isOpen && (
                        <div className="admin-nav-submenu">
                          {item.children.map((child) => {
                            const ChildIcon = child.icon;
                            const childActive = activeTab === child.name;
                            return (
                              <button
                                key={child.slug}
                                type="button"
                                onClick={() => {
                                  setActiveTab(child.name);
                                  setMobileMenuOpen(false);
                                  navigate(`/admin/${child.slug}`);
                                }}
                                className={`admin-nav-subitem-btn ${childActive ? 'active' : ''}`}
                                title={child.label}
                              >
                                <ChildIcon size={15} className="admin-nav-subicon" />
                                <span>{child.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                const isActive = activeTab === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.name);
                      setMobileMenuOpen(false);
                      navigate(item.name === 'Dashboard' ? '/admin' : `/admin/${item.slug || item.name.toLowerCase()}`);
                    }}
                    className={`admin-nav-item-btn ${isActive ? 'active' : ''}`}
                    title={item.name}
                  >
                    <Icon size={19} className="admin-nav-icon" />
                    {!sidebarCollapsed && (
                      <>
                        <span className="admin-nav-text">{item.name}</span>
                        {item.name === 'Notifications' && notifSummary.unseen > 0 && (
                          <span className="admin-nav-count-badge">
                            {notifSummary.unseen > 99 ? '99+' : notifSummary.unseen}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })
            )}
          </nav>

          {/* Sidebar Footer Link */}
          {!sidebarCollapsed && (
            showSkeleton ? (
              <div className="admin-skel-sidebar-footer">
                <div className="admin-skel-bone admin-skel-footer-btn" style={{ width: '80%', height: '28px' }} />
                <div className="admin-skel-bone admin-skel-footer-btn" style={{ width: '60%', height: '28px' }} />
              </div>
            ) : (
              <div className="admin-sidebar-footer">
                <Link to="/" className="admin-footer-btn" title="View customer website">
                  <ExternalLink size={14} />
                  <span>Visit Storefront</span>
                </Link>
                <button
                  type="button"
                  className="admin-footer-btn"
                  onClick={handleLogout}
                  title="Log out of admin"
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            )
          )}

        </div>
      </aside>

      {/* ====================================================================
          2. MAIN DASHBOARD CONTENT AREA
          ==================================================================== */}
      <main className={`admin-main-container ${sidebarCollapsed ? 'expanded' : ''}`}>
        
        {/* ── TOP BAR HEADER ── */}
        <header className="admin-top-header">
          
          {/* Page Heading + Mobile Menu Button */}
          <div className="admin-header-left-group">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              <Menu size={20} />
            </button>
            {showSkeleton ? (
              <div className="admin-header-title-box">
                <div className="admin-skel-bone admin-skel-header-title" />
                <div className="admin-skel-bone admin-skel-header-subtitle" />
              </div>
            ) : (
              <div className="admin-header-title-box">
                <h1 className="admin-page-title">
                  {activeTab === 'Customers' ? 'Customers & Activity' : activeTab === 'Dashboard' ? 'Dashboard' : activeTab === 'Edit Pages' ? 'Shop Pages' : activeTab}
                </h1>
                <p className="admin-page-subtitle">
                  {activeTab === 'Customers'
                    ? 'MANAGE USERS, VISITORS & THEIR ACTIVITIES'
                    : activeTab === 'Reviews'
                      ? 'CUSTOMER REVIEWS SUBMITTED AFTER ORDERING'
                      : activeTab === 'Product Rating'
                        ? 'MANAGE PRODUCT RATINGS & REVIEWS'
                        : 'OVERVIEW OF ELSA CLOSET'}
                </p>
              </div>
            )}
          </div>

          {/* Pill Search Bar */}
          {showSkeleton ? (
            <div className="admin-skel-bone admin-skel-search-bar" />
          ) : (
            <div className="admin-search-wrapper">
              <Search size={16} className="admin-search-icon" />
              <input
                type="text"
                className="admin-search-input"
                placeholder={
                  activeTab === 'Customers'
                    ? 'Search customers by name, email or ID...'
                    : activeTab === 'Notifications'
                    ? 'Search notifications, orders, reviews...'
                    : 'Search orders, products, customers...'
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(clampText(e.target.value, LIMITS.SEARCH_MAX))}
                maxLength={LIMITS.SEARCH_MAX}
              />
            </div>
          )}

          {/* Admin Profile Area */}
          {showSkeleton ? (
            <div className="admin-header-right">
              <div className="admin-skel-bone admin-skel-bell-btn" />
              <div className="admin-header-divider" />
              <div className="admin-skel-profile-pill">
                <div className="admin-skel-bone admin-skel-profile-avatar" />
                <div className="admin-skel-profile-meta">
                  <div className="admin-skel-bone admin-skel-profile-name" />
                  <div className="admin-skel-bone admin-skel-profile-role" />
                </div>
                <div className="admin-skel-bone admin-skel-profile-chevron" />
              </div>
            </div>
          ) : (
          <div className="admin-header-right" ref={profileRef}>
            <button
              type="button"
              data-silent-click="true"
              className={`admin-header-bell-btn admin-sound-btn ${soundEnabled ? 'active' : ''}`}
              title={soundEnabled ? 'Dashboard click sounds: ON (click to mute)' : 'Dashboard click sounds: OFF (click to enable)'}
              onClick={handleToggleSound}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            <div className="admin-bell-wrap" ref={bellRef}>
              <button
                type="button"
                className={`admin-header-bell-btn ${showBellDropdown ? 'open' : ''}`}
                title={
                  notifSummary.unseen > 0
                    ? `Notifications (${notifSummary.unseen} unseen)`
                    : 'Notifications'
                }
                onClick={() => {
                  setShowProfileDropdown(false);
                  setShowBellDropdown((prev) => {
                    const next = !prev;
                    if (next) {
                      // Opening the bell dropdown shows the recent 3 notifications -> auto-mark those viewed ones as seen
                      markBellRecentAsSeen(notifSummary.recent);
                      fetchBellSummary();
                    }
                    return next;
                  });
                }}
              >
                <Bell size={16} />
                {notifSummary.unseen > 0 && (
                  <span className="admin-bell-count-badge">
                    {notifSummary.unseen > 99 ? '99+' : notifSummary.unseen}
                  </span>
                )}
              </button>

              {showBellDropdown && (
                <div className="admin-bell-dropdown">
                  <div className="admin-bell-dd-header">
                    <div className="admin-bell-dd-title-row">
                      <strong>Notifications</strong>
                      <span className="admin-bell-dd-total">
                        {notifSummary.unseen > 0
                          ? `${notifSummary.unseen} Unseen`
                          : `${notifSummary.total} Total`}
                      </span>
                    </div>
                    {notifSummary.unseen > 0 && (
                      <button
                        type="button"
                        className="admin-bell-dd-markall"
                        onClick={handleBellMarkAllSeen}
                      >
                        Mark all seen
                      </button>
                    )}
                  </div>

                  <div className="admin-bell-dd-list">
                    {notifSummary.recent.length === 0 ? (
                      <div className="admin-bell-dd-empty">
                        <Bell size={20} />
                        <span>No notifications yet</span>
                      </div>
                    ) : (
                      notifSummary.recent.map((notif) => {
                        const meta = getTypeMeta(notif.type);
                        const NIcon = meta.icon;
                        return (
                          <button
                            key={notif._id}
                            type="button"
                            className={`admin-bell-dd-item ${!notif.isSeen ? 'unseen' : ''}`}
                            onClick={() => handleBellItemClick(notif)}
                          >
                            <span className="admin-bell-dd-icon">
                              <NIcon size={14} />
                            </span>
                            <span className="admin-bell-dd-copy">
                              <span className="admin-bell-dd-top">
                                <strong>{notif.title}</strong>
                                <small>{formatRelativeTime(notif.createdAt)}</small>
                              </span>
                              <span className="admin-bell-dd-msg">{notif.message}</span>
                            </span>
                            {!notif.isSeen && <span className="admin-bell-dd-dot" />}
                          </button>
                        );
                      })
                    )}
                  </div>

                  <button
                    type="button"
                    className="admin-bell-dd-footer"
                    onClick={() => {
                      setShowBellDropdown(false);
                      setActiveTab('Notifications');
                      navigate('/admin/notifications');
                    }}
                  >
                    View All Notifications ({notifSummary.total})
                  </button>
                </div>
              )}
            </div>

            <div className="admin-header-divider" />
            
            <div
              className="admin-profile-pill"
              role="button"
              tabIndex={0}
            >
              {/* Profile icon: clicking directly opens file picker to change picture */}
              <div
                className="admin-avatar-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  avatarInputRef.current?.click();
                }}
                title="Click icon to change profile picture"
              >
                {currentAdminAvatar ? (
                  <img
                    src={currentAdminAvatar}
                    alt={user?.fullName || 'Admin'}
                    className="admin-avatar-img"
                  />
                ) : (
                  <span className="admin-avatar-initial">{adminInitial}</span>
                )}
                <div className="admin-avatar-overlay-badge" title="Upload new photo">
                  {isUploadingAvatar ? (
                    <div className="admin-avatar-spinner" />
                  ) : (
                    <Camera size={10} />
                  )}
                </div>
              </div>

              {/* Hidden file input for direct profile picture upload */}
              <input
                type="file"
                ref={avatarInputRef}
                accept="image/*"
                onChange={handleFileSelectForCrop}
                style={{ display: 'none' }}
              />

              {/* Profile name and role */}
              <div
                className="admin-profile-info"
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              >
                <span className="admin-profile-name">
                  {user?.fullName || 'Admin'}
                </span>
                <span className="admin-profile-role">Admin</span>
              </div>

              {/* Arrow button right there to open details & edit profile */}
              <button
                type="button"
                className="admin-profile-arrow-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowProfileDropdown(!showProfileDropdown);
                }}
                title="View Profile Details & Menu"
              >
                <ChevronDown
                  size={14}
                  className="admin-profile-chevron"
                  style={{
                    transform: showProfileDropdown ? 'rotate(180deg)' : 'rotate(0deg)'
                  }}
                />
              </button>
            </div>

            {/* Profile Dropdown right there under arrow */}
            {showProfileDropdown && (
              <div className="admin-profile-dropdown">
                {/* Profile Details right there */}
                <div className="admin-dropdown-user-card">
                  <img
                    src={currentAdminAvatar}
                    alt={user?.fullName || 'Admin'}
                    className="admin-dropdown-user-avatar"
                  />
                  <div className="admin-dropdown-user-info">
                    <span className="admin-dropdown-user-name">
                      {user?.fullName || 'Admin'}
                    </span>
                    <span className="admin-dropdown-user-email">
                      {user?.email || 'admin@elsacloset.com'}
                    </span>
                    <span className="admin-dropdown-role-badge">Admin</span>
                  </div>
                </div>

                <div className="admin-dropdown-divider" />

                {/* Edit Profile button redirects to Settings */}
                <button
                  type="button"
                  className="admin-dropdown-btn primary-action"
                  onClick={() => {
                    setShowProfileDropdown(false);
                    setActiveTab('Settings');
                    navigate('/admin/settings');
                  }}
                >
                  <User size={15} />
                  <span>Edit Profile</span>
                </button>

                <Link
                  to="/"
                  className="admin-dropdown-btn"
                  onClick={() => setShowProfileDropdown(false)}
                >
                  <ExternalLink size={15} />
                  <span>Visit Website</span>
                </Link>

                <div className="admin-dropdown-divider" />

                <button
                  type="button"
                  className="admin-dropdown-btn"
                  onClick={handleLogout}
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            )}

          </div>
          )}
        </header>

        {showSkeleton ? (
          activeTab === 'Settings' ? (
            <AdminSettingsSkeleton />
          ) : activeTab === 'Notifications' ? (
            <AdminNotificationsSkeleton />
          ) : activeTab === 'Edit Home Page' ? (
            <AdminEditHomePageSkeleton />
          ) : (
            <AdminDashboardSkeleton />
          )
        ) : activeTab === 'Customers' ? (
          <AdminCustomers globalSearchQuery={searchQuery} />
        ) : activeTab === 'Orders' ? (
          <AdminOrders globalSearchQuery={searchQuery} />
        ) : activeTab === 'Products' ? (
          <AdminProducts globalSearchQuery={searchQuery} />
        ) : activeTab === 'Edit Pages' ? (
          <AdminEditPages />
        ) : activeTab === 'Edit Home Page' ? (
          <AdminEditHomePage />
        ) : activeTab === 'Coupons & Sale' ? (
          <AdminCoupons globalSearchQuery={searchQuery} />
        ) : activeTab === 'Reviews' ? (
          <AdminOrderReviews globalSearchQuery={searchQuery} />
        ) : activeTab === 'Product Rating' ? (
          <AdminReviews globalSearchQuery={searchQuery} />
        ) : activeTab === 'Notifications' ? (
          <AdminNotifications
            globalSearchQuery={searchQuery}
            onNavigateTab={(tabName) => {
              const resolved = tabName === 'Coupons' ? 'Coupons & Sale' : tabName;
              const slug = resolved === 'Coupons & Sale' ? 'coupons-sale' : resolved.toLowerCase().replace(/\s+/g, '-');
              setActiveTab(resolved);
              navigate(`/admin/${slug}`);
            }}
            onNotificationsChanged={fetchBellSummary}
          />
        ) : activeTab === 'Settings' ? (
          <AdminSettings
            user={user}
            currentAdminAvatar={currentAdminAvatar}
            onTriggerPhotoUpload={() => avatarInputRef.current?.click()}
            siteStatus={siteStatus}
            siteStatusLoading={siteStatusLoading}
            siteToggling={siteToggling}
            siteMsg={siteMsg}
            onRefreshSiteStatus={fetchSiteStatus}
            onToggleWebsiteShutdown={handleToggleWebsiteShutdown}
          />
        ) : (
          <>
        {/* ── ROW 1: 4 KPI STATS CARDS (100% Real MongoDB Data) ── */}
        <section className="admin-kpi-grid">
          
          {/* 1. Total Orders (Admin Card 1.PNG) */}
          <div
            className="admin-kpi-card with-bg-img"
            style={{ backgroundImage: `url("${adminCard1Bg}")` }}
          >
            <div className="admin-kpi-card-content">
              <h3 className="admin-kpi-label">TOTAL ORDERS</h3>
              <div className="admin-kpi-value">{dashboardStats.totalOrders}</div>
              <p className="admin-kpi-subtext">
                <span className="admin-kpi-growth">{dashboardStats.totalOrdersGrowth}</span> from last month
              </p>
            </div>
          </div>

          {/* 2. Revenue in PKR from Product Sales (Admin Card 2,4.PNG) */}
          <div
            className="admin-kpi-card with-bg-img"
            style={{ backgroundImage: `url("${adminCard2Bg}")` }}
          >
            <div className="admin-kpi-card-content">
              <h3 className="admin-kpi-label">REVENUE</h3>
              <div className="admin-kpi-value admin-kpi-value-pkr">{dashboardStats.revenue}</div>
              <p className="admin-kpi-subtext">
                <span className="admin-kpi-growth">{dashboardStats.revenueGrowth}</span> from last month
              </p>
            </div>
          </div>

          {/* 3. Total Currently Listed Products (No image - Clean Luxury Glass) */}
          <div className="admin-kpi-card clean-glass">
            <div className="admin-kpi-card-content">
              <h3 className="admin-kpi-label">PRODUCTS</h3>
              <div className="admin-kpi-value">{dashboardStats.products}</div>
              <p className="admin-kpi-subtext">
                <span className="admin-kpi-growth">{dashboardStats.productsGrowth}</span> from last month
              </p>
            </div>
          </div>

          {/* 4. Customers: Registered + Guest Combined (Admin Card 2,4.PNG) */}
          <div
            className="admin-kpi-card with-bg-img"
            style={{ backgroundImage: `url("${adminCard2Bg}")` }}
            title={`Registered: ${registeredCustomersCount.toLocaleString()} | Guests: ${guestCustomersCount.toLocaleString()}`}
          >
            <div className="admin-kpi-card-content">
              <h3 className="admin-kpi-label">CUSTOMERS</h3>
              <div className="admin-kpi-value">{dashboardStats.customers}</div>
              <p className="admin-kpi-subtext">
                <span className="admin-kpi-growth">{dashboardStats.customersGrowth}</span> &middot; {registeredCustomersCount} login, {guestCustomersCount} guest
              </p>
            </div>
          </div>

        </section>

        {/* ── ROW 2: SALES OVERVIEW (REAL PKR CHART) & KEY METRICS ── */}
        <section className="admin-row-two">
          
          {/* Left: Revenue & Orders Area Chart */}
          <div className="admin-card-base">
            <div className="admin-card-header">
              <div>
                <p className="admin-card-tag">SALES OVERVIEW</p>
                <h2 className="admin-card-heading">
                  Revenue & <span className="admin-card-heading-italic">Orders</span>
                </h2>
                <p className="admin-card-subheading">Track Elsa Closet's real product sales & orders in PKR.</p>
              </div>

              {/* Time Range Pills & Real Legend on the right */}
              <div className="admin-sales-controls-right">
                <div className="admin-filter-pill-group">
                  {['7 Days', '30 Days', '3 Months', '1 Year'].map((range) => (
                    <button
                      key={range}
                      type="button"
                      onClick={() => {
                        setActiveChartRange(range);
                        setHoveredChartIdx(null);
                      }}
                      className={`admin-filter-pill ${activeChartRange === range ? 'active' : ''}`}
                    >
                      {range}
                    </button>
                  ))}
                </div>

                {/* Live Range Legend right beneath filter pills */}
                <div className="admin-chart-legend-right">
                  <div className="admin-legend-item">
                    <span className="admin-legend-dot revenue" />
                    <span className="admin-legend-label">Revenue</span>
                    <span className="admin-legend-val">{formatPKR(activeSeries.totalRevenue)}</span>
                  </div>
                  <div className="admin-legend-item">
                    <span className="admin-legend-dot orders" />
                    <span className="admin-legend-label">Orders</span>
                    <span className="admin-legend-val">{Number(activeSeries.totalOrders || 0).toLocaleString('en-PK')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic SVG Luxury Spline Area Chart (100% Real PKR Data) */}
            <div
              className="admin-svg-chart-container"
              onMouseLeave={() => setHoveredChartIdx(null)}
            >
              {hoveredPoint && (
                <div
                  className="admin-chart-tooltip"
                  style={{
                    left: `${Math.min(82, Math.max(18, (hoveredPoint.x / 740) * 100))}%`
                  }}
                >
                  <div className="admin-chart-tooltip-date">{hoveredPoint.label}</div>
                  <div className="admin-chart-tooltip-row">
                    <span className="admin-legend-dot revenue" />
                    <span>{formatPKR(hoveredPoint.revenue)}</span>
                  </div>
                  <div className="admin-chart-tooltip-row">
                    <span className="admin-legend-dot orders" />
                    <span>{hoveredPoint.orders} {hoveredPoint.orders === 1 ? 'order' : 'orders'}</span>
                  </div>
                </div>
              )}

              <svg
                viewBox="0 0 740 220"
                className="admin-svg-chart"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="luxuryChartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B76E69" stopOpacity="0.30" />
                    <stop offset="60%" stopColor="#B76E69" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#B76E69" stopOpacity="0.00" />
                  </linearGradient>
                </defs>

                {/* Dynamic Horizontal Dotted Gridlines in PKR */}
                {yTicks.map((item) => (
                  <g key={item.y}>
                    <text
                      x="4"
                      y={item.y + 4}
                      fill="#9E928A"
                      fontSize="9.5"
                      fontFamily="var(--font-secondary)"
                    >
                      {item.label}
                    </text>
                    <line
                      x1={CHART_LEFT}
                      y1={item.y}
                      x2={CHART_RIGHT}
                      y2={item.y}
                      stroke="rgba(225, 215, 208, 0.55)"
                      strokeDasharray={item.value === 0 ? 'none' : '3 3'}
                      strokeWidth={item.value === 0 ? '1.2' : '1'}
                    />
                  </g>
                ))}

                {/* Hover Guide Hairline */}
                {hoveredPoint && (
                  <line
                    x1={hoveredPoint.x}
                    y1={CHART_TOP}
                    x2={hoveredPoint.x}
                    y2={CHART_BOTTOM}
                    stroke="rgba(183, 110, 105, 0.35)"
                    strokeDasharray="3 3"
                    strokeWidth="1.2"
                  />
                )}

                {/* Smooth Revenue Area Gradient Fill */}
                {revenueAreaPath && (
                  <path
                    d={revenueAreaPath}
                    fill="url(#luxuryChartGradient)"
                  />
                )}

                {/* Secondary Subtle Dashed Orders Trend Line */}
                {ordersLinePath && (
                  <path
                    d={ordersLinePath}
                    fill="none"
                    stroke="#D9A39E"
                    strokeWidth="1.7"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Smooth Primary Revenue Stroke Line */}
                {revenueLinePath && (
                  <path
                    d={revenueLinePath}
                    fill="none"
                    stroke="#B76E69"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Interactive Real Datapoints */}
                {plottedPoints.map((pt, i) => {
                  const isHovered = hoveredChartIdx === i;
                  const hasData = pt.revenue > 0 || pt.orders > 0;
                  return (
                    <g
                      key={`${pt.label}-${i}`}
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredChartIdx(i)}
                    >
                      {/* Invisible larger hit target for smooth hovering */}
                      <rect
                        x={pt.x - 24}
                        y={CHART_TOP}
                        width="48"
                        height={CHART_HEIGHT}
                        fill="transparent"
                      />
                      {(hasData || isHovered || i === plottedPoints.length - 1) && (
                        <circle
                          cx={pt.x}
                          cy={pt.yRev}
                          r={isHovered ? '5' : '3.5'}
                          fill="#B76E69"
                          stroke="#FFFFFF"
                          strokeWidth="1.8"
                        />
                      )}
                      {isHovered && maxOrdersInRange > 0 && (
                        <circle
                          cx={pt.x}
                          cy={pt.yOrd}
                          r="3.8"
                          fill="#D9A39E"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Dynamic X-Axis Date Labels */}
              <div
                className="admin-chart-xaxis"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingLeft: '62px',
                  paddingRight: '10px',
                  marginTop: '4px',
                  fontFamily: 'var(--font-secondary)',
                  fontSize: '0.68rem',
                  color: '#9E928A'
                }}
              >
                {plottedPoints.map((pt, idx) => (
                  <span key={`${pt.label}-${idx}`}>{pt.label}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Key Metrics Card (Real Data in PKR) */}
          <div className="admin-card-base">
            <div className="admin-card-header">
              <div>
                <p className="admin-card-tag">PERFORMANCE</p>
                <h2 className="admin-card-heading">Key Metrics</h2>
                <p className="admin-card-subheading">Elsa Closet at a glance.</p>
              </div>
            </div>

            <div className="admin-metrics-list">
              
              {/* Metric 1: Conversion Rate */}
              <div className="admin-metric-row">
                <div className="admin-metric-top">
                  <span>Conversion Rate</span>
                  <div className="admin-metric-value-box">
                    <span className="admin-metric-num">{Number(keyMetrics.conversionRate || 0).toFixed(1)}%</span>
                    <span className="admin-metric-change">Live</span>
                  </div>
                </div>
                <div className="admin-progress-track">
                  <div
                    className="admin-progress-fill"
                    style={{ width: `${Math.min(100, Math.max(0, Number(keyMetrics.conversionRate || 0)))}%` }}
                  />
                </div>
              </div>

              {/* Metric 2: Customer Satisfaction */}
              <div className="admin-metric-row">
                <div className="admin-metric-top">
                  <span>Customer Satisfaction</span>
                  <div className="admin-metric-value-box">
                    <span className="admin-metric-num">
                      {keyMetrics.customerSatisfaction > 0
                        ? `${Number(keyMetrics.customerSatisfaction).toFixed(1)} / 5`
                        : '0.0 / 5'}
                    </span>
                    <span className="admin-metric-change">Avg</span>
                  </div>
                </div>
                <div className="admin-progress-track">
                  <div
                    className="admin-progress-fill"
                    style={{ width: `${Math.min(100, (Number(keyMetrics.customerSatisfaction || 0) / 5) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Metric 3: Avg. Order Value in PKR */}
              <div className="admin-metric-row" style={{ marginTop: '4px' }}>
                <div className="admin-metric-top">
                  <span>Avg. Order Value</span>
                  <div className="admin-metric-value-box">
                    <span className="admin-metric-num">{formatPKR(keyMetrics.avgOrderValue)}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </section>

        {/* ── ROW 3: LATEST ORDERS & TOP PRODUCTS (REAL DATA) ── */}
        <section className="admin-row-three">
          
          {/* Left: Latest Orders Table */}
          <div className="admin-card-base">
            <div className="admin-card-header">
              <div>
                <p className="admin-card-tag">RECENT ORDERS</p>
                <h2 className="admin-card-heading">
                  Latest <span className="admin-card-heading-italic">Orders</span>
                </h2>
                <p className="admin-card-subheading">A look at your most recent purchases.</p>
              </div>

              <button
                type="button"
                className="admin-view-all-link admin-view-all-btn"
                onClick={() => {
                  setActiveTab('Orders');
                  navigate('/admin/orders');
                }}
              >
                View All Orders &rarr;
              </button>
            </div>

            {latestOrdersList.length === 0 ? (
              <div className="admin-dash-empty-state">
                No orders placed yet. New customer orders will appear here automatically.
              </div>
            ) : (
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>CUSTOMER</th>
                    <th>ITEMS</th>
                    <th>TOTAL</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {latestOrdersList.map((ord) => (
                    <tr key={ord._id || ord.id}>
                      <td className="admin-order-id">{ord.id}</td>
                      <td className="admin-order-customer">{ord.customer}</td>
                      <td className="admin-order-items">{ord.items}</td>
                      <td className="admin-order-total">{formatPKR(ord.productRevenue)}</td>
                      <td>
                        <span className={`admin-status-badge ${String(ord.status || 'pending').toLowerCase()}`}>
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Right: Best-Selling Top Products */}
          <div className="admin-card-base">
            <div className="admin-card-header">
              <div>
                <p className="admin-card-tag">BEST-SELLING PRODUCTS</p>
                <h2 className="admin-card-heading">
                  Top <span className="admin-card-heading-italic">Products</span>
                </h2>
                <p className="admin-card-subheading">Your most popular styles from real sales.</p>
              </div>

              <button
                type="button"
                className="admin-view-all-link admin-view-all-btn"
                onClick={() => {
                  setActiveTab('Products');
                  navigate('/admin/products');
                }}
              >
                View All Products &rarr;
              </button>
            </div>

            {topProductsList.length === 0 ? (
              <div className="admin-dash-empty-state">
                No listed products yet. Add products to see top performers here.
              </div>
            ) : (
              <div className="admin-top-products-list">
                {topProductsList.map((p) => (
                  <div key={p.id || p.name} className="admin-product-item">
                    <div className="admin-product-info-left">
                      <img
                        src={p.image || img1}
                        alt={p.name}
                        className="admin-product-thumb"
                      />
                      <div className="admin-product-text">
                        <span className="admin-product-name">{p.name}</span>
                        <span className="admin-product-stats">
                          {p.sold} sold &nbsp;|&nbsp; {formatPKR(p.price)}
                        </span>
                      </div>
                    </div>

                    <span className="admin-rank-badge">{p.rank}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>

        {/* ── ROW 4: CUSTOMER FEEDBACK & AT A GLANCE (REAL DATA) ── */}
        <section className="admin-row-four">
          
          {/* Left: Customer Feedback Carousel */}
          <div className="admin-card-base">
            <div className="admin-card-header">
              <div>
                <p className="admin-card-tag">RECENT REVIEWS</p>
                <h2 className="admin-card-heading">
                  Customer <span className="admin-card-heading-italic">Feedback</span>
                </h2>
                <p className="admin-card-subheading">What your customers are saying about our collection.</p>
              </div>

              <button
                type="button"
                className="admin-view-all-link admin-view-all-btn"
                onClick={() => {
                  setActiveTab('Reviews');
                  navigate('/admin/reviews');
                }}
              >
                View All Reviews &rarr;
              </button>
            </div>

            {!currentReview ? (
              <div className="admin-dash-empty-state">
                No customer reviews yet. Reviews submitted on products will appear here.
              </div>
            ) : (
              <>
                <div className="admin-feedback-carousel">
                  {/* Left Arrow */}
                  <button
                    type="button"
                    className="admin-feedback-nav-arrow"
                    onClick={() =>
                      setActiveReviewIndex((prev) => (prev > 0 ? prev - 1 : reviewsList.length - 1))
                    }
                    aria-label="Previous review"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {/* Review Content Card */}
                  <div className="admin-feedback-body">
                    <img
                      src={currentReview.image || reviewerImg}
                      alt={currentReview.author}
                      className="admin-feedback-user-img"
                    />

                    <div className="admin-feedback-content">
                      <div className="admin-feedback-stars-row">
                        {[...Array(Math.max(1, Math.min(5, Math.round(currentReview.rating || 5))))].map((_, i) => (
                          <Star key={i} size={14} className="admin-star-icon" />
                        ))}
                        <span className="admin-star-score">{currentReview.score}</span>
                      </div>

                      <p className="admin-feedback-quote">
                        {currentReview.quote}
                      </p>

                      <div className="admin-feedback-footer">
                        <span className="admin-feedback-author">
                          {currentReview.author} &nbsp;|&nbsp; <span style={{ color: '#7A706A', fontWeight: 'normal' }}>{currentReview.badge}</span>
                        </span>
                        <span className="admin-feedback-date">{currentReview.date}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Arrow */}
                  <button
                    type="button"
                    className="admin-feedback-nav-arrow"
                    onClick={() =>
                      setActiveReviewIndex((prev) => (prev < reviewsList.length - 1 ? prev + 1 : 0))
                    }
                    aria-label="Next review"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>

                {/* Pagination Dots */}
                <div className="admin-feedback-dots">
                  {reviewsList.map((_, i) => (
                    <span
                      key={i}
                      className={`admin-carousel-dot ${i === safeReviewIdx ? 'active' : ''}`}
                      onClick={() => setActiveReviewIndex(i)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right: Quick Stats (At a Glance - Real Data) */}
          <div className="admin-card-base">
            <div className="admin-card-header">
              <div>
                <p className="admin-card-tag">QUICK STATS</p>
                <h2 className="admin-card-heading">At a Glance</h2>
                <p className="admin-card-subheading">Key numbers for this month.</p>
              </div>
            </div>

            <div className="admin-glance-grid">
              
              <div className="admin-glance-item">
                <span className="admin-glance-num">{atAGlance.stockAlerts}</span>
                <span className="admin-glance-desc">Stock Alerts</span>
              </div>

              <div className="admin-glance-item">
                <span className="admin-glance-num">{atAGlance.pendingOrders}</span>
                <span className="admin-glance-desc">Pending Orders</span>
              </div>

              <div className="admin-glance-item">
                <span className="admin-glance-num">{atAGlance.fulfillmentRate}%</span>
                <span className="admin-glance-desc">Fulfillment Rate</span>
              </div>

              <div className="admin-glance-item">
                <span className="admin-glance-num">{atAGlance.newCustomersThisMonth}</span>
                <span className="admin-glance-desc">New Customers</span>
              </div>

            </div>
          </div>

        </section>
        </>
        )}

        {/* Avatar Upload Toast */}
        {avatarUploadMsg.text && (
          <div className={`admin-avatar-toast ${avatarUploadMsg.type}`}>
            {avatarUploadMsg.text}
          </div>
        )}

        {/* Profile Picture Cropper Modal */}
        <ImageCropperModal
          isOpen={cropperOpen}
          imageSrc={cropperImageSrc}
          onClose={() => setCropperOpen(false)}
          onSave={handleCroppedSave}
          isUploading={isUploadingAvatar}
        />

        {/* Sensitive Action Re-Authentication Modal */}
        {reauthModal.open && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(26, 17, 17, 0.55)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '20px'
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Confirm Admin Identity"
          >
            <div
              style={{
                width: '100%',
                maxWidth: '410px',
                background: '#FFFFFF',
                borderRadius: '18px',
                border: '1px solid #EBDAD6',
                padding: '24px',
                boxShadow: '0 24px 60px rgba(31, 22, 22, 0.22)'
              }}
            >
              <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem', color: '#1F1616' }}>
                Confirm Admin Identity
              </h3>
              <p style={{ margin: '0 0 16px', fontSize: '0.84rem', color: '#6A5A58', lineHeight: 1.5 }}>
                {reauthModal.message}
              </p>

              {reauthError && (
                <div style={{ marginBottom: '12px', padding: '9px 12px', borderRadius: '10px', background: '#FDF0EF', border: '1px solid #EBC4C1', color: '#943B3E', fontSize: '0.8rem' }}>
                  {reauthError}
                </div>
              )}

              <form onSubmit={handleConfirmReauth} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input
                  type="password"
                  placeholder="Current Admin Password"
                  value={reauthForm.password}
                  onChange={(e) => setReauthForm((p) => ({ ...p, password: clampText(e.target.value, LIMITS.PASSWORD_MAX) }))}
                  maxLength={LIMITS.PASSWORD_MAX}
                  required
                  style={{ padding: '11px 13px', borderRadius: '10px', border: '1px solid #DFD0CC', fontSize: '0.88rem' }}
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="6-digit Authenticator Code"
                  value={reauthForm.code}
                  onChange={(e) => setReauthForm((p) => ({ ...p, code: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                  maxLength={6}
                  required
                  style={{ padding: '11px 13px', borderRadius: '10px', border: '1px solid #DFD0CC', fontSize: '0.88rem', letterSpacing: '0.14em' }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setReauthModal({ open: false, message: '' })}
                    disabled={reauthBusy}
                    style={{ padding: '9px 16px', borderRadius: '10px', border: '1px solid #DFD0CC', background: '#fff', color: '#5A4B49', cursor: 'pointer', fontSize: '0.84rem' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={reauthBusy}
                    style={{ padding: '9px 18px', borderRadius: '10px', border: 'none', background: '#B76E69', color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.84rem' }}
                  >
                    {reauthBusy ? 'Verifying...' : 'Confirm Identity'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default Admin;
