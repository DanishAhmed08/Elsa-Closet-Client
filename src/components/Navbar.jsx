import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, sendPasswordResetEmail, logout } from '../store/authSlice';
import { openCart } from '../store/cartSlice';
import { openWishlist } from '../store/wishlistSlice';
import CartDrawer from './CartDrawer';
import WishlistDrawer from './WishlistDrawer';
import logo from '../assets/Logo Without BG.png';
import verifiedTickImg from '../assets/Verified Tick.png';
import { makeLogoTransparent, getCachedTransparentLogo } from '../utils/imageHelper';
import { fastFetchJson, getCachedJson } from '../utils/fastCache';
import { prefetchRoute } from '../utils/routePrefetch';
import { LIMITS, clampText, validateRequiredText } from '../utils/validation';
import { User, Mail, Lock, LogOut, CheckCircle, KeyRound, X, Edit2, Pencil, ChevronDown, ChevronRight, Heart, Package, Menu } from 'lucide-react';
import { apiUrl } from '../config/api';


const DEFAULT_SHOP_PAGES = [
  { name: 'All Products', slug: 'all-products', path: '/shop/all-products' },
  { name: 'UnStitched', slug: 'unstitched', path: '/unstitched' },
  { name: 'Soft Prints', slug: 'soft-prints', path: '/shop/soft-prints' },
];

function Navbar({ isScrolled }) {
  const [cleanLogo, setCleanLogo] = useState(() => getCachedTransparentLogo(logo));
  const [shopPages, setShopPages] = useState(() => {
    const cached = getCachedJson(apiUrl('/api/shop-pages'));
    return cached?.success && Array.isArray(cached.pages) && cached.pages.length > 0
      ? cached.pages
      : DEFAULT_SHOP_PAGES;
  });
  const [activeSale, setActiveSale] = useState(() => {
    const cached = getCachedJson(apiUrl('/api/sale'));
    return cached?.success && cached.sale && cached.sale.isActive && Number(cached.sale.discountPercent || 0) > 0
      ? cached.sale
      : null;
  });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [nameSavedMsg, setNameSavedMsg] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [updating, setUpdating] = useState(false);
  const [imgUploading, setImgUploading] = useState(false);
  const [profileTab, setProfileTab] = useState('profile'); // 'profile' | 'orders'
  const [myOrders, setMyOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(true);

  const modalRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowProfileModal(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const { user: rawAuthUser, token, loading } = useSelector((state) => state.auth);
  // Strictly only show account UI for verified users (or admins)
  const user = rawAuthUser && (rawAuthUser.isVerified || rawAuthUser.role === 'admin') ? rawAuthUser : null;
  const cartItems = useSelector((state) => state.cart?.items || []);
  const cartTotalCount = cartItems.reduce((sum, it) => sum + (it.quantity || 1), 0);
  const wishlistIds = useSelector((state) => state.wishlist?.ids || []);
  const wishlistCount = wishlistIds.length;

  useEffect(() => {
    makeLogoTransparent(logo, (transparentUrl) => {
      setCleanLogo(transparentUrl);
    });
  }, []);

  // Load dynamic Shop dropdown pages (cached + deduplicated; refreshes live when Admin edits pages)
  useEffect(() => {
    let active = true;
    const loadShopPages = (force = false) => {
      fastFetchJson(apiUrl('/api/shop-pages'), { ttlMs: 20000, force })
        .then((data) => {
          if (active && data?.success && Array.isArray(data.pages) && data.pages.length > 0) {
            setShopPages(data.pages);
          }
        })
        .catch(() => {});
    };

    const onUpdated = () => loadShopPages(true);
    loadShopPages(false);
    window.addEventListener('shop-pages-updated', onUpdated);
    return () => {
      active = false;
      window.removeEventListener('shop-pages-updated', onUpdated);
    };
  }, []);

  // Load live Sale Campaign for the top announcement marquee banner above Navbar
  useEffect(() => {
    let active = true;
    const loadActiveSale = (force = false) => {
      fastFetchJson(apiUrl('/api/sale'), { ttlMs: 20000, force })
        .then((data) => {
          if (!active) return;
          if (data?.success && data.sale && data.sale.isActive && Number(data.sale.discountPercent || 0) > 0) {
            setActiveSale(data.sale);
          } else {
            setActiveSale(null);
          }
        })
        .catch(() => {});
    };

    const onUpdated = () => loadActiveSale(true);
    loadActiveSale(false);
    window.addEventListener('sale-campaign-updated', onUpdated);
    return () => {
      active = false;
      window.removeEventListener('sale-campaign-updated', onUpdated);
    };
  }, []);

  const showSaleBanner = Boolean(activeSale && activeSale.isActive && Number(activeSale.discountPercent || 0) > 0);
  const hasCustomAvatar = Boolean(user?.profileImage && user.profileImage !== 'default-profile.png');
  const userInitial = (user?.fullName || user?.email || 'U').trim().charAt(0).toUpperCase() || 'U';
  const saleTickerPhrase = showSaleBanner
    ? `${activeSale.topText || 'Flat'} ${activeSale.highlightText || `${activeSale.discountPercent}% Off`}${activeSale.subtitle ? ` — ${activeSale.subtitle}` : ''}${activeSale.buttonText ? ` • ${activeSale.buttonText}` : ''}`
    : '';

  useEffect(() => {
    if (user) {
      setEditName(user.fullName || '');
    }
  }, [user]);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        setShowProfileModal(false);
      }
    };
    if (showProfileModal) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfileModal]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setNameSavedMsg('Please select a JPG, PNG, WEBP, or GIF image.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setNameSavedMsg('Profile image must be 3 MB or smaller.');
      return;
    }
    setImgUploading(true);
    const formData = new FormData();
    formData.append('profileImage', file);

    dispatch(updateProfile(formData)).then(() => {
      setImgUploading(false);
    });
  };

  const handleSaveName = (e) => {
    e.preventDefault();
    const err = validateRequiredText(editName, 'Full name', {
      min: LIMITS.FULL_NAME_MIN,
      max: LIMITS.FULL_NAME_MAX
    });
    if (err) {
      setNameSavedMsg(err);
      return;
    }
    setUpdating(true);
    dispatch(updateProfile({ fullName: editName.trim() })).then((result) => {
      setUpdating(false);
      if (!result.error) {
        setNameSavedMsg('Name updated successfully!');
        setTimeout(() => setNameSavedMsg(''), 3000);
      }
    });
  };

  const handleSendResetLink = () => {
    if (!user?.email) return;
    dispatch(sendPasswordResetEmail({ email: user.email })).then((result) => {
      if (!result.error) {
        setResetMsg('Password reset link sent to your email!');
        setTimeout(() => setResetMsg(''), 4000);
      }
    });
  };

  // Load strictly private order history ONLY for the currently authenticated verified customer
  useEffect(() => {
    if (!user || !token) {
      setMyOrders([]);
      setOrdersError('');
      setProfileTab('profile');
      return;
    }
    if (!showProfileModal || profileTab !== 'orders') return;

    let active = true;
    setOrdersLoading(true);
    setOrdersError('');
    fetch(apiUrl('/api/orders/my-orders'), {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store'
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (ok && data?.success && Array.isArray(data.orders)) {
          setMyOrders(data.orders);
        } else {
          setMyOrders([]);
          setOrdersError(data?.message || 'Unable to load your order history.');
        }
      })
      .catch(() => {
        if (active) setOrdersError('Unable to reach server. Please try again.');
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [showProfileModal, profileTab, user, token]);

  const handleLogout = () => {
    setMyOrders([]);
    setOrdersError('');
    setProfileTab('profile');
    dispatch(logout());
    setShowProfileModal(false);
    navigate('/');
  };

  return (
    <>
      <style>{`
        /* Dropdown Base Styles */
        .navbar > li {
          display: flex;
          align-items: center;
        }

        .navbar > li > .nav-link {
          display: inline-flex;
          align-items: center;
          line-height: 1.2;
        }

        .nav-dropdown {
          position: relative;
        }
        
        .dropdown-menu {
          position: absolute;
          top: 100%;
          left: 0;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.4);
          min-width: 180px;
          list-style: none;
          padding: 10px 0;
          margin: 0;
          border-radius: 8px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          opacity: 0;
          visibility: hidden;
          transform: translateY(10px);
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          z-index: 1000;
        }

        .nav-dropdown:hover > .dropdown-menu {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }
        
        .nav-dropdown .nav-link-content {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .nav-dropdown .chevron {
          transition: transform 0.3s ease;
          display: inline-block;
          flex-shrink: 0;
        }

        .nav-dropdown:hover .chevron-main {
          transform: rotate(180deg);
        }

        .nav-dropdown:hover > .dropdown-menu {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }

        .dropdown-menu li {
          padding: 0;
          margin: 0;
        }

        .dropdown-menu a {
          display: block;
          padding: 10px 20px;
          color: #1c1917;
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 500;
          transition: background 0.2s, color 0.2s;
        }

        .dropdown-menu a:hover {
          background: #fdf8f8;
          color: #B65657;
        }

        /* Nested Submenu Styles */
        .nav-dropdown-submenu {
          position: relative;
        }

        .dropdown-submenu-menu {
          position: absolute;
          top: 0;
          left: 100%;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.4);
          min-width: 180px;
          list-style: none;
          padding: 10px 0;
          margin: 0;
          border-radius: 8px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.1);
          opacity: 0;
          visibility: hidden;
          transform: translateX(10px);
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
          z-index: 1001;
        }

        .nav-dropdown-submenu > a {
          display: flex !important;
          align-items: center;
          justify-content: space-between;
        }

        .nav-dropdown-submenu:hover > .dropdown-submenu-menu {
          opacity: 1;
          visibility: visible;
          transform: translateX(0);
        }

        /* Live Sale Announcement Banner above Navbar (Left -> Right smooth marquee) */
        .nav-sale-banner {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 36px;
          z-index: 120;
          background: linear-gradient(90deg, #A95F5A 0%, #BF726F 50%, #A95F5A 100%);
          color: #FFFFFF !important;
          display: flex;
          align-items: center;
          overflow: hidden;
          text-decoration: none !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.18);
          box-shadow: 0 2px 12px rgba(139, 67, 70, 0.22);
        }

        .nav-sale-banner:visited,
        .nav-sale-banner:hover,
        .nav-sale-banner:active {
          color: #FFFFFF !important;
          text-decoration: none !important;
        }

        .nav-sale-track {
          display: flex;
          align-items: center;
          width: max-content;
          will-change: transform;
          animation: navSaleMarqueeLTR 28s linear infinite;
        }

        .nav-sale-banner:hover .nav-sale-track {
          animation-play-state: paused;
        }

        .nav-sale-group {
          display: flex;
          align-items: center;
          flex-shrink: 0;
        }

        .nav-sale-item {
          display: inline-flex;
          align-items: center;
          padding: 0 42px;
          font-family: var(--font-brand);
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          white-space: nowrap;
          color: #FFFFFF;
        }

        @keyframes navSaleMarqueeLTR {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0%);
          }
        }

        .header.has-sale-banner {
          top: 36px !important;
        }

        /* Mobile Hamburger Trigger (visible <= 1080px) */
        .nav-mobile-toggle {
          display: none;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.28);
          background: rgba(255, 255, 255, 0.12);
          color: #FFFFFF;
          cursor: pointer;
          transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
          flex-shrink: 0;
        }

        .header.scrolled .nav-mobile-toggle {
          border-color: #EAE0D6;
          background: #FAF6F1;
          color: #2B2523;
        }

        .nav-mobile-toggle:hover {
          background: rgba(183, 110, 105, 0.18);
          border-color: #B76E69;
        }

        /* Mobile Navigation Drawer */
        .nav-mobile-backdrop {
          position: fixed;
          inset: 0;
          z-index: 2200;
          background: rgba(24, 17, 16, 0.5);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          display: flex;
          justify-content: flex-end;
        }

        .nav-mobile-drawer {
          width: min(340px, 86vw);
          height: 100%;
          background: #FAF7F3;
          box-shadow: -14px 0 40px rgba(30, 21, 21, 0.18);
          display: flex;
          flex-direction: column;
          font-family: var(--font-secondary);
          animation: navMobileSlideIn 0.26s cubic-bezier(0.22, 1, 0.36, 1);
          overflow-y: auto;
        }

        @keyframes navMobileSlideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }

        .nav-mobile-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          background: #FFFFFF;
          border-bottom: 1px solid #EFE6DD;
        }

        .nav-mobile-head img {
          height: 44px;
          width: auto;
          object-fit: contain;
        }

        .nav-mobile-close {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid #EAE0D6;
          background: #FFFFFF;
          color: #4A4340;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .nav-mobile-links {
          list-style: none;
          margin: 0;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }

        .nav-mobile-link,
        .nav-mobile-shop-trigger {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 14px;
          border-radius: 12px;
          border: none;
          background: transparent;
          color: #1E1515;
          text-decoration: none;
          font-family: var(--font-brand);
          font-size: 0.88rem;
          font-weight: 500;
          letter-spacing: 0.04em;
          cursor: pointer;
          text-align: left;
          transition: background-color 0.2s ease, color 0.2s ease;
        }

        .nav-mobile-link:hover,
        .nav-mobile-shop-trigger:hover {
          background: #F3E8E2;
          color: #9E524E;
        }

        .nav-mobile-sublist {
          list-style: none;
          margin: 2px 0 6px 14px;
          padding: 0 0 0 12px;
          border-left: 1.5px solid #E5D4CD;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .nav-mobile-sublink {
          display: block;
          padding: 9px 12px;
          border-radius: 9px;
          color: #5C4E4C;
          text-decoration: none;
          font-size: 0.86rem;
          font-weight: 500;
          transition: background-color 0.2s ease, color 0.2s ease;
        }

        .nav-mobile-sublink:hover {
          background: #F3E8E2;
          color: #B76E69;
        }

        .nav-mobile-footer {
          padding: 16px 20px 22px;
          background: #FFFFFF;
          border-top: 1px solid #EFE6DD;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .nav-mobile-cta {
          width: 100%;
          padding: 12px 18px;
          border-radius: 9999px;
          background: linear-gradient(135deg, #C27771 0%, #A85B55 100%);
          color: #FFFFFF;
          text-decoration: none;
          text-align: center;
          font-family: var(--font-brand);
          font-size: 0.84rem;
          font-weight: 600;
          letter-spacing: 0.05em;
          box-shadow: 0 6px 16px rgba(183, 110, 105, 0.24);
        }

        .nav-mobile-account-link {
          width: 100%;
          padding: 10px 16px;
          border-radius: 9999px;
          border: 1px solid #E4D4CC;
          background: #FAF6F1;
          color: #2B2523;
          text-decoration: none;
          text-align: center;
          font-size: 0.84rem;
          font-weight: 600;
          cursor: pointer;
        }

        .nav-profile-modal {
          position: absolute;
          top: 55px;
          right: 0;
          width: min(340px, calc(100vw - 24px));
          max-height: calc(100dvh - 96px);
          overflow-y: auto;
          background-color: #ffffff;
          border-radius: 20px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
          padding: 22px;
          z-index: 1000;
          color: #1c1917;
          font-family: var(--font-secondary);
          animation: fadeIn 0.2s ease-in-out;
          box-sizing: border-box;
        }

        @media (max-width: 1080px) {
          .header nav {
            display: none !important;
          }

          .nav-mobile-toggle {
            display: inline-flex;
          }
        }

        @media (max-width: 640px) {
          .header .order-btn {
            display: none;
          }

          .nav-sale-item {
            padding: 0 24px;
            font-size: 0.66rem;
          }
        }

        @media (max-width: 420px) {
          .nav-profile-modal {
            padding: 18px 16px;
            border-radius: 16px;
          }
        }
      `}</style>
      {showSaleBanner && (
        <Link to="/shop/all-products" className="nav-sale-banner" aria-label={saleTickerPhrase}>
          <div className="nav-sale-track">
            <div className="nav-sale-group">
              {[0, 1, 2, 3, 4].map((idx) => (
                <span key={`a-${idx}`} className="nav-sale-item">
                  <span>{saleTickerPhrase}</span>
                </span>
              ))}
            </div>
            <div className="nav-sale-group" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((idx) => (
                <span key={`b-${idx}`} className="nav-sale-item">
                  <span>{saleTickerPhrase}</span>
                </span>
              ))}
            </div>
          </div>
        </Link>
      )}
        <header className={`header ${isScrolled ? 'scrolled' : ''} ${showSaleBanner ? 'has-sale-banner' : ''}`}>
      <Link to="/" className="logo-container">
        <img src={cleanLogo} alt="ElsaCloset Logo" className="nav-brand-logo" />
      </Link>

        <nav>
          <ul className="navbar">
            <li><Link to="/" className="nav-link">Home</Link></li>
            <li className="nav-dropdown" onMouseEnter={() => prefetchRoute('shop')}>
              <span className="nav-link nav-link-content" style={{ cursor: 'pointer' }}>
                Shop
                <ChevronDown size={14} className="chevron chevron-main" />
              </span>
              <ul className="dropdown-menu">
                {shopPages.map((pg) => (
                  <li key={pg._id || pg.slug}>
                    <Link to={pg.path} onMouseEnter={() => prefetchRoute(pg.path)}>{pg.name}</Link>
                  </li>
                ))}
              </ul>
            </li>

            <li><Link to="/about" className="nav-link" onMouseEnter={() => prefetchRoute('about')}>About Us</Link></li>
            <li><Link to="/contact" className="nav-link" onMouseEnter={() => prefetchRoute('contact')}>Contact</Link></li>
            <li><Link to="/track-order" className="nav-link" onMouseEnter={() => prefetchRoute('trackOrder')}>Track Your Order</Link></li>
          </ul>
        </nav>
        

        <div className="header-right" style={{ position: 'relative' }}>
          {/* Wishlist Heart Icon Button (Accessible for both Guests & Logged-in Customers) */}
          {user?.role !== 'admin' && (
            <button
              className="icon-btn"
              aria-label="Wishlist"
              onClick={() => dispatch(openWishlist())}
              style={{ position: 'relative' }}
              title="Saved Wishlist"
            >
              <Heart
                size={19}
                strokeWidth={2.2}
                fill={wishlistCount > 0 ? '#B76E69' : 'none'}
                stroke={wishlistCount > 0 ? '#B76E69' : 'currentColor'}
              />
              {wishlistCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-4px',
                    minWidth: '17px',
                    height: '17px',
                    padding: '0 4px',
                    borderRadius: '9999px',
                    backgroundColor: '#B76E69',
                    color: '#FFFFFF',
                    fontSize: '10px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                    border: '1.5px solid #FFFFFF'
                  }}
                >
                  {wishlistCount > 99 ? '99+' : wishlistCount}
                </span>
              )}
            </button>
          )}

          {/* Cart Icon Button */}
          <button
            className="icon-btn"
            aria-label="Cart"
            onClick={() => dispatch(openCart())}
            style={{ position: 'relative' }}
          >
            <svg stroke="currentColor" fill="none" strokeWidth="2.5" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            {cartTotalCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-4px',
                  minWidth: '17px',
                  height: '17px',
                  padding: '0 4px',
                  borderRadius: '9999px',
                  backgroundColor: '#B76E69',
                  color: '#FFFFFF',
                  fontSize: '10px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                  border: '1.5px solid #FFFFFF'
                }}
              >
                {cartTotalCount > 99 ? '99+' : cartTotalCount}
              </span>
            )}
          </button>

          {/* Account / Profile Icon Button */}
          {user ? (
            <button
              className="icon-btn"
              aria-label="Account Profile"
              onClick={() => setShowProfileModal(!showProfileModal)}
              style={{
                position: 'relative',
                border: showProfileModal ? '2px solid #d48895' : 'none',
                padding: '2px'
              }}
            >
              {hasCustomAvatar ? (
                <img
                  src={user.profileImage}
                  alt={user.fullName || 'Profile'}
                  style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <span
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #C77A77 0%, #9E5550 100%)',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-brand)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    lineHeight: 1,
                    letterSpacing: 0,
                    textAlign: 'center',
                    border: '1.5px solid rgba(255,255,255,0.85)'
                  }}
                >
                  {userInitial}
                </span>
              )}
              <span style={{
                position: 'absolute',
                bottom: '2px',
                right: '2px',
                width: '8px',
                height: '8px',
                backgroundColor: '#BF726F',
                borderRadius: '50%',
                border: '1.5px solid #fff'
              }}></span>
            </button>
          ) : (
            <Link to="/login" className="icon-btn" aria-label="Account">
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </Link>
          )}

          {/* Shop Now Button */}
          <Link to="/shop/all-products" className="order-btn">
            Shop Now
          </Link>

          {/* Mobile / Tablet Menu Button */}
          <button
            type="button"
            className="nav-mobile-toggle"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => {
              setShowProfileModal(false);
              setMobileMenuOpen(true);
            }}
          >
            <Menu size={20} />
          </button>

          {/* Floating Profile Modal Dropdown */}
          {user && showProfileModal && (
            <div
              ref={modalRef}
              className="nav-profile-modal"
            >
              {/* Modal Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

                  {/* Profile Image Avatar with Pencil Icon */}
                  <label
                    htmlFor="profileImgUploadInput"
                    title="Change Profile Picture"
                    style={{ position: 'relative', display: 'inline-block', cursor: 'pointer' }}
                  >
                    <div style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      background: hasCustomAvatar
                        ? '#fde8ea'
                        : 'linear-gradient(135deg, #C77A77 0%, #9E5550 100%)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      overflow: 'hidden',
                      border: '2px solid #ffffff',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                    }}>
                      {imgUploading ? (
                        <span style={{ fontSize: '0.7rem', color: hasCustomAvatar ? '#c97a82' : '#ffffff', fontWeight: 'bold' }}>...</span>
                      ) : hasCustomAvatar ? (
                        <img src={user.profileImage} alt="User Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{
                          fontFamily: 'var(--font-brand)',
                          fontSize: '1.25rem',
                          fontWeight: 600,
                          color: '#FFFFFF',
                          lineHeight: 1,
                          letterSpacing: 0,
                          textAlign: 'center'
                        }}>
                          {userInitial}
                        </span>
                      )}
                    </div>

                    {/* Pencil Icon Overlay */}
                    <div style={{
                      position: 'absolute',
                      bottom: '-1px',
                      right: '-1px',
                      backgroundColor: '#c97a82',
                      borderRadius: '50%',
                      width: '19px',
                      height: '19px',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      border: '1.5px solid #ffffff',
                      boxShadow: '0 2px 5px rgba(0,0,0,0.15)'
                    }}>
                      <Pencil size={10} color="#ffffff" />
                    </div>

                    <input
                      type="file"
                      id="profileImgUploadInput"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                  </label>

                  {/* User Name & Instagram-Style Pink Verified Tick Badge */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.05rem', fontFamily: "var(--font-accent)", fontWeight: '600', color: '#1c1917' }}>
                        {user.fullName || 'User Profile'}
                      </h3>
                      {/* Verified Tick Badge (Rendered via CSS background so browsers never treat it as an image) */}
                      <span
                        title="Verified Account"
                        onContextMenu={(e) => e.preventDefault()}
                        style={{
                          display: 'inline-block',
                          width: '18px',
                          height: '18px',
                          backgroundImage: `url(${verifiedTickImg})`,
                          backgroundSize: 'contain',
                          backgroundRepeat: 'no-repeat',
                          backgroundPosition: 'center',
                          flexShrink: 0,
                          userSelect: 'none',
                          WebkitUserSelect: 'none',
                          MozUserSelect: 'none',
                          msUserSelect: 'none',
                          WebkitTouchCallout: 'none',
                          WebkitUserDrag: 'none',
                          pointerEvents: 'none'
                        }}
                      />


                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowProfileModal(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#78716c' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Profile / My Orders Segmented Tabs (Registered Customers Only) */}
              {user.role !== 'admin' && (
                <div
                  style={{
                    display: 'flex',
                    gap: '6px',
                    padding: '4px',
                    borderRadius: '12px',
                    backgroundColor: '#FAF4F2',
                    border: '1px solid #EFE0DC',
                    marginBottom: '16px'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setProfileTab('profile')}
                    style={{
                      flex: 1,
                      padding: '7px 10px',
                      borderRadius: '9px',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      fontFamily: 'var(--font-brand)',
                      backgroundColor: profileTab === 'profile' ? '#FFFFFF' : 'transparent',
                      color: profileTab === 'profile' ? '#8B4346' : '#786865',
                      boxShadow: profileTab === 'profile' ? '0 2px 6px rgba(139,67,70,0.1)' : 'none'
                    }}
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileTab('orders')}
                    style={{
                      flex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      padding: '7px 10px',
                      borderRadius: '9px',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      fontFamily: 'var(--font-brand)',
                      backgroundColor: profileTab === 'orders' ? '#FFFFFF' : 'transparent',
                      color: profileTab === 'orders' ? '#8B4346' : '#786865',
                      boxShadow: profileTab === 'orders' ? '0 2px 6px rgba(139,67,70,0.1)' : 'none'
                    }}
                  >
                    <Package size={13} />
                    <span>My Orders</span>
                  </button>
                </div>
              )}

              {profileTab === 'orders' && user.role !== 'admin' ? (
                <div style={{ marginBottom: '16px' }}>
                  {ordersLoading ? (
                    <p style={{ margin: '18px 0', textAlign: 'center', fontSize: '0.82rem', color: '#7A6865' }}>
                      Loading your order history...
                    </p>
                  ) : ordersError ? (
                    <p style={{ margin: '12px 0', fontSize: '0.8rem', color: '#8B4346', textAlign: 'center' }}>
                      {ordersError}
                    </p>
                  ) : myOrders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '18px 8px' }}>
                      <Package size={28} color="#C7A59D" style={{ marginBottom: '8px' }} />
                      <p style={{ margin: '0 0 10px', fontSize: '0.82rem', color: '#7A6865' }}>
                        You haven&apos;t placed any orders yet.
                      </p>
                      <Link
                        to="/shop/all-products"
                        onClick={() => setShowProfileModal(false)}
                        style={{
                          display: 'inline-block',
                          padding: '7px 16px',
                          borderRadius: '999px',
                          backgroundColor: '#BF726F',
                          color: '#FFFFFF',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          textDecoration: 'none'
                        }}
                      >
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    <div
                      style={{
                        maxHeight: '275px',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                        paddingRight: '2px'
                      }}
                    >
                      {myOrders.map((ord) => {
                        const itemCount = (ord.items || []).reduce((s, i) => s + Number(i.quantity || 1), 0);
                        const firstTitle = ord.items?.[0]?.title || 'Elsa Closet Order';
                        return (
                          <div
                            key={ord._id || ord.orderNumber}
                            style={{
                              padding: '11px 12px',
                              borderRadius: '12px',
                              backgroundColor: '#FCF8F6',
                              border: '1px solid #EFE0DC',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                              <strong style={{ fontSize: '0.82rem', color: '#1F1616' }}>
                                #{ord.orderNumber}
                              </strong>
                              <span
                                style={{
                                  padding: '2px 8px',
                                  borderRadius: '999px',
                                  backgroundColor: '#FBF2F0',
                                  border: '1px solid #E4C6C1',
                                  color: '#8B4346',
                                  fontSize: '0.67rem',
                                  fontWeight: 600
                                }}
                              >
                                {ord.status === 'Pending'
                                  ? 'Pending Confirmation'
                                  : ord.status === 'Shipped'
                                    ? 'Dispatched'
                                    : ord.status === 'Processing'
                                      ? 'Confirmed'
                                      : ord.status}
                              </span>
                            </div>

                            <div style={{ fontSize: '0.76rem', color: '#5A4B49', lineHeight: 1.4 }}>
                              {firstTitle}{itemCount > 1 ? ` + ${itemCount - 1} more` : ''}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', color: '#7A6865' }}>
                              <span>
                                {new Date(ord.createdAt).toLocaleDateString('en-PK', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                })}
                              </span>
                              <strong style={{ color: '#8B4346' }}>
                                PKR {Number(ord.totalAmount || 0).toLocaleString('en-PK')}
                              </strong>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px', borderTop: '1px solid #F2E6E2' }}>
                              <span style={{ fontSize: '0.7rem', color: '#8A7674' }}>
                                {ord.tracking?.trackingId ? `Track: ${ord.tracking.trackingId}` : 'Awaiting dispatch'}
                              </span>
                              <Link
                                to={`/track-order?order=${encodeURIComponent(ord.orderNumber)}`}
                                onClick={() => setShowProfileModal(false)}
                                style={{
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                  color: '#9E5550',
                                  textDecoration: 'underline'
                                }}
                              >
                                Track Order
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <>
              {/* Editable Full Name */}
              <form onSubmit={handleSaveName} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', color: '#444', fontWeight: '500', marginBottom: '6px' }}>
                  Full Name
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    border: '1px solid #e7e5e4',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    flex: 1
                  }}>
                    <User size={15} color="#c97a82ff" />
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => {
                        setNameSavedMsg('');
                        setEditName(clampText(e.target.value, LIMITS.FULL_NAME_MAX));
                      }}
                      maxLength={LIMITS.FULL_NAME_MAX}
                      style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.85rem', color: '#1c1917', fontFamily: "var(--font-secondary)" }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={updating}
                    style={{
                      backgroundColor: '#c97a82',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 14px',
                      fontSize: '0.8rem',
                      cursor: updating ? 'not-allowed' : 'pointer',
                      fontWeight: '500'
                    }}
                  >
                    {updating ? 'Saving...' : 'Save'}
                  </button>
                </div>
                {nameSavedMsg && <p style={{ margin: '4px 0 0 0', fontSize: '0.74rem', color: '#BF726F' }}>{nameSavedMsg}</p>}
              </form>

              {/* Read-only Email Address */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', color: '#444', fontWeight: '500', marginBottom: '6px' }}>
                  Email Address <span style={{ fontSize: '0.7rem', color: '#999', fontWeight: 'normal' }}>(Cannot be changed)</span>
                </label>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  border: '1px solid #e7e5e4',
                  backgroundColor: '#f5f5f4',
                  borderRadius: '10px',
                  padding: '9px 12px'
                }}>
                  <Mail size={15} color="#a8a29e" />
                  <input
                    type="email"
                    value={user.email || ''}
                    disabled
                    readOnly
                    style={{
                      border: 'none',
                      outline: 'none',
                      width: '100%',
                      fontSize: '0.85rem',
                      color: '#78716c',
                      backgroundColor: 'transparent',
                      cursor: 'not-allowed',
                      fontFamily: "var(--font-secondary)"
                    }}
                  />
                  <Lock size={13} color="#a8a29e" />
                </div>
              </div>

              {/* Change Password Link / Button */}
              <div style={{ marginBottom: '18px', paddingTop: '10px', borderTop: '1px solid #f5f5f4' }}>
                <button
                  type="button"
                  onClick={handleSendResetLink}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    backgroundColor: '#fff',
                    border: '1px solid #c97a82',
                    color: '#c97a82',
                    borderRadius: '10px',
                    padding: '9px',
                    fontSize: '0.82rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                >
                  <KeyRound size={15} />
                  Reset Password
                </button>
                {resetMsg && (
                  <p style={{ margin: '6px 0 0 0', fontSize: '0.75rem', color: '#BF726F', textAlign: 'center' }}>
                    {resetMsg}
                  </p>
                )}
              </div>
                </>
              )}

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  backgroundColor: '#F8EAE9',
                  border: '1px solid #E8CAC8',
                  color: '#8B4346',
                  borderRadius: '10px',
                  padding: '9px',
                  fontSize: '0.84rem',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                <LogOut size={15} />
                Logout
              </button>

            </div>
          )}
        </div>
      </header>

      {/* Mobile & Tablet Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="nav-mobile-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="nav-mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="nav-mobile-head">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                <img src={cleanLogo} alt="Elsa Closet" />
              </Link>
              <button
                type="button"
                className="nav-mobile-close"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <ul className="nav-mobile-links">
              <li>
                <Link to="/" className="nav-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  <span>Home</span>
                  <ChevronRight size={16} />
                </Link>
              </li>

              <li>
                <button
                  type="button"
                  className="nav-mobile-shop-trigger"
                  aria-expanded={mobileShopOpen}
                  onClick={() => setMobileShopOpen((prev) => !prev)}
                >
                  <span>Shop</span>
                  <ChevronDown
                    size={16}
                    style={{
                      transform: mobileShopOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.22s ease'
                    }}
                  />
                </button>
                {mobileShopOpen && (
                  <ul className="nav-mobile-sublist">
                    {shopPages.map((pg) => (
                      <li key={pg._id || pg.slug}>
                        <Link
                          to={pg.path}
                          className="nav-mobile-sublink"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {pg.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>

              <li>
                <Link to="/about" className="nav-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  <span>About Us</span>
                  <ChevronRight size={16} />
                </Link>
              </li>
              <li>
                <Link to="/contact" className="nav-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  <span>Contact</span>
                  <ChevronRight size={16} />
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="nav-mobile-link" onClick={() => setMobileMenuOpen(false)}>
                  <span>Track Your Order</span>
                  <ChevronRight size={16} />
                </Link>
              </li>
            </ul>

            <div className="nav-mobile-footer">
              <Link
                to="/shop/all-products"
                className="nav-mobile-cta"
                onClick={() => setMobileMenuOpen(false)}
              >
                Shop Now
              </Link>
              {user ? (
                <button
                  type="button"
                  className="nav-mobile-account-link"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowProfileModal(true);
                  }}
                >
                  My Account ({user.fullName || 'Profile'})
                </button>
              ) : (
                <Link
                  to="/login"
                  className="nav-mobile-account-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign In / Create Account
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <CartDrawer />
      <WishlistDrawer />
    </>
  );
}

export default Navbar;
