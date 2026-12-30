import React, { Component, useEffect, useState, useRef, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, setAdminUser } from './store/authSlice';
import { syncCartWithLiveProducts, mergeCartItems } from './store/cartSlice';
import { syncWishlistWithLiveProducts, mergeWishlistIds } from './store/wishlistSlice';
import {
  buildAdminRequestInit,
  setAdminCsrfToken,
  clearAdminCsrfToken,
  notifyAdminReauthRequired
} from './utils/adminSession';
import Home from './components/Home';
import LoadingScreen from './components/LoadingScreen';
import CursorButterfly from './components/CursorButterfly';
import RandomReviewPopup from './components/RandomReviewPopup';
import SmoothScroll from './components/SmoothScroll';
import useActivityTracker from './hooks/useActivityTracker';
import NotFound404 from './pages/NotFound404';
import { routeLoaders, warmUpCoreRoutes } from './utils/routePrefetch';
import { apiUrl } from './config/api';

// Route-level code splitting with shared prefetch loaders for 0ms navigation
const SignUp = lazy(routeLoaders.signUp);
const Verify = lazy(routeLoaders.verify);
const Login = lazy(routeLoaders.login);
const ResetPassword = lazy(routeLoaders.resetPassword);
const Shop = lazy(routeLoaders.shop);
const About = lazy(routeLoaders.about);
const TermsAndConditions = lazy(routeLoaders.terms);
const PrivacyPolicy = lazy(routeLoaders.privacy);
const ExchangePolicy = lazy(routeLoaders.exchange);
const ShippingDeliveryPolicy = lazy(routeLoaders.shipping);
const FAQs = lazy(routeLoaders.faqs);
const Contact = lazy(routeLoaders.contact);
const TrackOrder = lazy(routeLoaders.trackOrder);
const ProductDetails = lazy(routeLoaders.productDetails);
const Checkout = lazy(routeLoaders.checkout);

// Admin code is completely excluded from public storefront production builds (__ENABLE_ADMIN_APP__ === false)
const Admin = __ENABLE_ADMIN_APP__ ? lazy(() => import('./pages/Admin')) : null;
const AdminLogin = __ENABLE_ADMIN_APP__ ? lazy(() => import('./pages/AdminLogin')) : null;

// Luxury branded route suspense fallback (delayed 160ms so cached navigations have 0ms flicker)
const RouteFallback = () => <LoadingScreen mode="route" />;

// React Error Boundary: if any UI/logistic component crashes, lock down public site with standalone 404
class SiteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Critical UI logistic error:', error);
  }

  render() {
    if (this.state.hasError) {
      return <NotFound404 showChrome={false} />;
    }
    return this.props.children;
  }
}

// Track activity only while storefront is live and operational
const ActivityTrackerRunner = () => {
  useActivityTracker();
  return null;
};

// Strict Deny-by-Default Admin Route Gate:
// - Verifies HttpOnly MFA-backed admin session directly against backend (/api/admin-auth/session)
// - NEVER trusts Redux state, localStorage, or client roles
// - NEVER renders admin UI or skeleton momentarily before authorization is confirmed
// - NEVER redirects unauthorized visitors to the private admin login URL — always returns standard 404
const AdminSessionGate = ({ children }) => {
  const dispatch = useDispatch();
  const [status, setStatus] = useState('checking'); // checking | authorized | denied

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/admin-auth/session'), {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store'
    })
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json().catch(() => null);
      })
      .then((data) => {
        if (!active) return;
        if (data?.success && data?.authenticated && data?.data?.user?.role === 'admin') {
          if (data.csrfToken) setAdminCsrfToken(data.csrfToken);
          dispatch(setAdminUser(data.data.user));
          setStatus('authorized');
        } else {
          clearAdminCsrfToken();
          setStatus('denied');
        }
      })
      .catch(() => {
        if (active) {
          clearAdminCsrfToken();
          setStatus('denied');
        }
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  if (status === 'checking') {
    return <div style={{ minHeight: '100vh', background: '#F5ECE5' }} aria-hidden="true" />;
  }

  if (status !== 'authorized') {
    return <NotFound404 showChrome={true} />;
  }

  return children;
};

function AppContent() {
  const dispatch = useDispatch();
  const location = useLocation();
  const nativeFetchRef = useRef(window.fetch.bind(window));
  const { user: authUser, token: authToken } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items);
  const wishlistIds = useSelector((state) => state.wishlist.ids);
  const hydratedAccountRef = useRef('');
  const [showInitialLoader, setShowInitialLoader] = useState(true);
  const [siteState, setSiteState] = useState(() => {
    const wasDown = sessionStorage.getItem('bb_site_down') === '1';
    return {
      checked: wasDown,
      operational: !wasDown,
      reason: wasDown ? 'admin_shutdown' : 'ok'
    };
  });

  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';
  const isAdminPortalRoute = __ENABLE_ADMIN_APP__
    ? normalizedPath === '/secure-portal09/login' ||
      normalizedPath === '/admin' ||
      normalizedPath.startsWith('/admin/')
    : false;

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(fetchProfile());
    }
    warmUpCoreRoutes();
  }, [dispatch]);

  // Keep Cart synced with live MongoDB products so any Admin-deleted product disappears everywhere immediately
  useEffect(() => {
    let active = true;
    const syncCartFromBackend = async () => {
      try {
        const res = await nativeFetchRef.current(apiUrl('/api/products'), {
          cache: 'no-store'
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => null);
        if (active && data?.success && Array.isArray(data.products)) {
          dispatch(syncCartWithLiveProducts(data.products));
          dispatch(syncWishlistWithLiveProducts(data.products));
        }
      } catch {
        // Handled by site health monitor
      }
    };

    syncCartFromBackend();
    window.addEventListener('products-updated', syncCartFromBackend);
    return () => {
      active = false;
      window.removeEventListener('products-updated', syncCartFromBackend);
    };
  }, [dispatch]);

  // Hydrate & merge verified customer's persisted MongoDB Cart & Wishlist on login
  useEffect(() => {
    const verifiedCustomerId =
      authToken && authUser && authUser.isVerified && authUser.role !== 'admin'
        ? String(authUser._id || authUser.id || '')
        : '';

    if (!verifiedCustomerId) {
      hydratedAccountRef.current = '';
      return;
    }

    if (hydratedAccountRef.current === verifiedCustomerId) return;
    let active = true;

    Promise.all([
      nativeFetchRef.current(apiUrl('/api/auth/cart'), {
        headers: { Authorization: `Bearer ${authToken}` }
      }).then((r) => (r.ok ? r.json() : null)),
      nativeFetchRef.current(apiUrl('/api/auth/wishlist'), {
        headers: { Authorization: `Bearer ${authToken}` }
      }).then((r) => (r.ok ? r.json() : null))
    ])
      .then(([cartData, wishData]) => {
        if (!active) return;
        if (cartData?.success && Array.isArray(cartData.items) && cartData.items.length > 0) {
          dispatch(mergeCartItems(cartData.items));
        }
        if (wishData?.success && Array.isArray(wishData.wishlist) && wishData.wishlist.length > 0) {
          dispatch(mergeWishlistIds(wishData.wishlist));
        }
        hydratedAccountRef.current = verifiedCustomerId;
      })
      .catch(() => {
        if (active) hydratedAccountRef.current = verifiedCustomerId;
      });

    return () => {
      active = false;
    };
  }, [authToken, authUser, dispatch]);

  // Persist verified customer's Cart & Wishlist changes back to MongoDB (debounced)
  useEffect(() => {
    const verifiedCustomerId =
      authToken && authUser && authUser.isVerified && authUser.role !== 'admin'
        ? String(authUser._id || authUser.id || '')
        : '';
    if (!verifiedCustomerId || hydratedAccountRef.current !== verifiedCustomerId) return;

    const timer = setTimeout(() => {
      nativeFetchRef.current(apiUrl('/api/auth/cart'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ items: cartItems })
      }).catch(() => {});
    }, 350);

    return () => clearTimeout(timer);
  }, [cartItems, authToken, authUser]);

  useEffect(() => {
    const verifiedCustomerId =
      authToken && authUser && authUser.isVerified && authUser.role !== 'admin'
        ? String(authUser._id || authUser.id || '')
        : '';
    if (!verifiedCustomerId || hydratedAccountRef.current !== verifiedCustomerId) return;

    const timer = setTimeout(() => {
      nativeFetchRef.current(apiUrl('/api/auth/wishlist'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ wishlist: wishlistIds })
      }).catch(() => {});
    }, 350);

    return () => clearTimeout(timer);
  }, [wishlistIds, authToken, authUser]);

  // Monitor critical backend logistics & admin website shutdown status (runs in background without blocking Shop skeleton)
  useEffect(() => {
    let active = true;
    let pollTimer = null;

    const scheduleNext = (delayMs) => {
      if (!active) return;
      clearTimeout(pollTimer);
      pollTimer = setTimeout(() => verifySiteStatus(false), delayMs);
    };

    const verifySiteStatus = async (isRetry = false) => {
      try {
        const res = await nativeFetchRef.current(apiUrl('/api/site/status'), {
          cache: 'no-store'
        });
        const data = await res.json().catch(() => null);
        if (!active) return;

        if (res.ok && data?.operational === true) {
          sessionStorage.removeItem('bb_site_down');
          setSiteState({ checked: true, operational: true, reason: 'ok' });
          scheduleNext(20000);
        } else {
          const isAdminShutdown = Boolean(data?.isShutdown);
          sessionStorage.setItem('bb_site_down', '1');
          setSiteState({
            checked: true,
            operational: false,
            reason: isAdminShutdown ? 'admin_shutdown' : 'system_failure'
          });
          scheduleNext(isAdminShutdown ? 15000 : 3000);
        }
      } catch {
        if (!active) return;
        // Retry once quickly on transient backend restarts before locking to 404
        if (!isRetry) {
          clearTimeout(pollTimer);
          pollTimer = setTimeout(() => verifySiteStatus(true), 1500);
          return;
        }
        sessionStorage.setItem('bb_site_down', '1');
        setSiteState({
          checked: true,
          operational: false,
          reason: 'system_failure'
        });
        // Auto-recover within 3s once backend comes back online
        scheduleNext(3000);
      }
    };

    const onStatusChanged = () => verifySiteStatus(false);
    verifySiteStatus(false);
    window.addEventListener('site-status-changed', onStatusChanged);

    return () => {
      active = false;
      clearTimeout(pollTimer);
      window.removeEventListener('site-status-changed', onStatusChanged);
    };
  }, []);

  // Fail-safe fetch monitor + automatic HttpOnly cookie & CSRF attachment for /api/admin requests
  useEffect(() => {
    const origFetch = nativeFetchRef.current;

    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input?.url || '';
      const isAdminApi =
        __ENABLE_ADMIN_APP__ &&
        (url.includes('/api/admin/') || url.endsWith('/api/admin') || url.includes('/api/admin-auth/'));
      const isStorefrontApi =
        url.includes('/api/') &&
        !url.includes('/api/site/status') &&
        !url.includes('/api/admin') &&
        !url.includes('/api/auth');

      const finalInit = isAdminApi ? buildAdminRequestInit(init) : init;

      try {
        const response = await origFetch(input, finalInit);
        if (isAdminApi && response.status === 428) {
          const clone = response.clone();
          clone
            .json()
            .then((d) => {
              if (d?.requireReauth) {
                notifyAdminReauthRequired(d.message);
              }
            })
            .catch(() => {});
        }
        if (isStorefrontApi && response.status >= 500) {
          setSiteState({ checked: true, operational: false, reason: 'system_failure' });
        }
        return response;
      } catch (err) {
        if (isStorefrontApi) {
          setSiteState({ checked: true, operational: false, reason: 'system_failure' });
        }
        throw err;
      }
    };

    return () => {
      window.fetch = origFetch;
    };
  }, []);

  // Do not block initial child route mounting; /api/site/status verifies in parallel while page skeletons render
  // System logistic failure or Admin Shutdown -> entire public website shows standalone 404 (no Navbar, no Footer)
  if (!isAdminPortalRoute && siteState.checked && !siteState.operational) {
    return <NotFound404 showChrome={false} />;
  }

  return (
    <SmoothScroll>
      {showInitialLoader && !isAdminPortalRoute && (
        <LoadingScreen
          mode="splash"
          onComplete={() => setShowInitialLoader(false)}
        />
      )}
      {!isAdminPortalRoute && !showInitialLoader && <CursorButterfly />}
      {!isAdminPortalRoute && !showInitialLoader && <RandomReviewPopup />}
      {!isAdminPortalRoute && <ActivityTrackerRunner />}
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/unstitched" element={<Shop forcedSlug="unstitched" />} />
          <Route path="/shop/:pageSlug" element={<Shop />} />
          <Route path="/about" element={<About />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/exchange-policy" element={<ExchangePolicy />} />
          <Route path="/refund-return-policy" element={<Navigate to="/exchange-policy" replace />} />
          <Route path="/shipping-delivery-policy" element={<ShippingDeliveryPolicy />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/community-guidelines" element={
            <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', fontFamily: "var(--font-secondary)", textAlign: 'center' }}>
              <span style={{ fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase', color: '#B76E69', fontWeight: '600', marginBottom: '8px' }}>
                Elsa Closet Policy
              </span>
              <h1 style={{ fontFamily: "var(--font-primary)", fontSize: '2.5rem', color: '#1E1515', marginBottom: '16px' }}>
                Community Guidelines
              </h1>
              <p style={{ color: '#6A5A5A', maxWidth: '540px', lineHeight: '1.7', fontSize: '15px', marginBottom: '28px' }}>
                Elsa Closet is committed to maintaining a safe, respectful, and authentic luxury experience for all shoppers and visitors. Violation of platform integrity, unauthorized activities, or abusive behaviors results in immediate account restrictions.
              </p>
              <Link
                to="/"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 28px',
                  background: '#B76E69',
                  color: '#FFFFFF',
                  borderRadius: '9999px',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '14px',
                  transition: 'background 0.2s ease',
                  boxShadow: '0 4px 12px rgba(183, 110, 105, 0.2)'
                }}
              >
                Return to Storefront
              </Link>
            </div>
          } />
          <Route path="/verify" element={<Verify />} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          {__ENABLE_ADMIN_APP__ && (
            <>
              <Route path="/secure-portal09/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <AdminSessionGate>
                    <Admin />
                  </AdminSessionGate>
                }
              />
              <Route
                path="/admin/*"
                element={
                  <AdminSessionGate>
                    <Admin />
                  </AdminSessionGate>
                }
              />
            </>
          )}
          <Route path="*" element={<NotFound404 showChrome={true} />} />
        </Routes>
      </Suspense>
    </SmoothScroll>
  );
}

function App() {
  return (
    <SiteErrorBoundary>
      <AppContent />
    </SiteErrorBoundary>
  );
}

export default App;
