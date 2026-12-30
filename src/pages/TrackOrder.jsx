import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Clock,
  Truck,
  Package,
  User,
  MapPin,
  CreditCard,
  Receipt,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  XCircle,
  Loader2
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { LIMITS, clampText } from '../utils/validation';
import './TrackOrder.css';
import { API_BASE_URL } from '../config/api';

const normalizeOrderStatus = (status) => {
  if (status === 'Shipped') return 'Dispatched';
  if (status === 'Processing') return 'Confirmed';
  return status || 'Pending';
};

// Maps order status to how many steps are completed (0-based highest completed index)
// Step 0: Order Placed | Step 1: Confirmed | Step 2: Dispatched | Step 3: Delivered
const getCompletedStepIndex = (status) => {
  const clean = normalizeOrderStatus(status);
  if (clean === 'Delivered') return 3;
  if (clean === 'Dispatched') return 2;
  if (clean === 'Confirmed') return 1;
  return 0; // Pending -> Order Placed is done, motion line flows from 0 -> 1
};

const getStatusPresentation = (order) => {
  const status = normalizeOrderStatus(order?.status);
  const trackingId = String(order?.tracking?.trackingId || '').trim();

  switch (status) {
    case 'Confirmed':
      return {
        headingPrefix: 'Order',
        headingAccent: 'Confirmed',
        pillLabel: 'Confirmed',
        line1: 'Your order has been confirmed and is being carefully prepared for dispatch.',
        line2: trackingId
          ? `Tracking ID: ${trackingId} • Your order will be delivered within 7 days.`
          : 'Your order will be delivered within 7 days.'
      };
    case 'Dispatched':
      return {
        headingPrefix: 'Order',
        headingAccent: 'Dispatched',
        pillLabel: 'Dispatched',
        line1: 'Good news! Your order has been dispatched and is on its way to you.',
        line2: trackingId
          ? `Tracking ID: ${trackingId} • Delivery within 7 days.`
          : 'Delivery within 7 days.'
      };
    case 'Delivered':
      return {
        headingPrefix: 'Order',
        headingAccent: 'Delivered',
        pillLabel: 'Delivered',
        line1: 'Your Elsa Closet order has been successfully delivered.',
        line2: 'Thank you for shopping with Elsa Closet. We hope you love your new pieces.'
      };
    case 'Cancelled':
      return {
        headingPrefix: 'Order',
        headingAccent: 'Cancelled',
        pillLabel: 'Cancelled',
        line1: 'This order has been cancelled.',
        line2: ''
      };
    case 'Pending':
    default:
      return {
        headingPrefix: 'Order',
        headingAccent: 'Placed',
        pillLabel: 'Pending confirmation',
        line1: 'Your order has been received and is currently awaiting confirmation.',
        line2: 'Once confirmed, your unique tracking ID will be sent to your email.'
      };
  }
};

const getPaymentDisplayLabel = (order) => {
  const status = normalizeOrderStatus(order?.status);
  if (order?.paymentMethod === 'cod') {
    return status === 'Cancelled'
      ? 'Cash on Delivery (No Payment Collected)'
      : 'Cash on Delivery';
  }
  if (order?.paymentStatus === 'refunded') return 'Refunded';
  if (order?.paymentStatus === 'paid') {
    return status === 'Cancelled' ? 'Refund Pending' : 'Paid in Full Online';
  }
  return status === 'Cancelled'
    ? 'Online Payment Not Completed'
    : 'Pending Online Payment Verification';
};

const StepCheckSvg = () => (
  <svg className="trk-step-check-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <path
      className="trk-tick-check"
      d="M7.5 14.5L12 19L20.5 9.5"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const STEP_CONFIG = [
  { key: 'OrderPlaced', label: 'Order Placed', Icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', Icon: Clock },
  { key: 'Dispatched', label: 'Dispatched', Icon: Truck },
  { key: 'Delivered', label: 'Delivered', Icon: Package }
];

export default function TrackOrder() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get('order') || searchParams.get('tracking') || '';

  const [query, setQuery] = useState(initialCode);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookupOrder = useCallback(async (codeToSearch) => {
    const clean = String(codeToSearch || '').trim().slice(0, LIMITS.TRACKING_ID_MAX);
    if (clean.length < LIMITS.TRACKING_ID_MIN) {
      setError(`Please enter a valid Order ID or Tracking ID (at least ${LIMITS.TRACKING_ID_MIN} characters).`);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await fetch(
        `${API_BASE_URL}/api/orders/track/${encodeURIComponent(clean)}`
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.order) {
        setOrder({ ...data.order, status: normalizeOrderStatus(data.order.status) });
      } else {
        setOrder(null);
        setError(data.message || 'Order not found. Please verify your Order ID or Tracking ID.');
      }
    } catch {
      setOrder(null);
      setError('Unable to look up your order right now. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (initialCode) {
      lookupOrder(initialCode);
    }
  }, [initialCode, lookupOrder]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = query.trim().slice(0, LIMITS.TRACKING_ID_MAX);
    if (clean.length < LIMITS.TRACKING_ID_MIN) {
      setError(`Please enter a valid Order ID or Tracking ID (at least ${LIMITS.TRACKING_ID_MIN} characters).`);
      return;
    }
    setSearchParams({ order: clean });
    lookupOrder(clean);
  };

  const handleTrackAnother = () => {
    setOrder(null);
    setError('');
    setQuery('');
    setSearchParams({});
  };

  // ── Full-Viewport Luxury Order Tracking Result Screen (matches Order Placed aesthetic) ──
  if (order) {
    const normalizedStatus = normalizeOrderStatus(order.status);
    const completedIdx = getCompletedStepIndex(normalizedStatus);
    const nextInProgressIdx = normalizedStatus === 'Delivered' ? -1 : completedIdx + 1;
    const pres = getStatusPresentation(order);
    const itemCount = (order.items || []).reduce((s, i) => s + Number(i.quantity || 1), 0);

    return (
      <div className="trk-live-screen">
        {/* Subtle Silk Corner Accents (exact match to Order Placed screen) */}
        <svg className="trk-silk-accent trk-silk-top-left" viewBox="0 0 360 280" fill="none" aria-hidden="true">
          <path d="M-20 -10 C95 8, 175 42, 235 12 C185 88, 118 140, -18 220 Z" fill="url(#trkSilkGradTL)" />
          <path d="M-10 35 C70 68, 120 92, 175 40 C130 110, 70 158, -10 212 Z" fill="rgba(255,255,255,0.42)" />
          <defs>
            <linearGradient id="trkSilkGradTL" x1="0" y1="0" x2="240" y2="220" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E9C7C1" stopOpacity="0.68" />
              <stop offset="65%" stopColor="#F3DBD6" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#F9EFEA" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <svg className="trk-silk-accent trk-silk-bottom-right" viewBox="0 0 360 280" fill="none" aria-hidden="true">
          <path d="M365 290 C250 272, 170 238, 110 268 C160 192, 227 140, 363 60 Z" fill="url(#trkSilkGradBR)" />
          <path d="M355 245 C275 210, 225 188, 170 240 C215 170, 275 122, 355 68 Z" fill="rgba(255,255,255,0.42)" />
          <defs>
            <linearGradient id="trkSilkGradBR" x1="340" y1="260" x2="110" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E9C7C1" stopOpacity="0.68" />
              <stop offset="65%" stopColor="#F3DBD6" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#F9EFEA" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <div className="trk-live-center">
          {/* Top Brand Header: ——— ELSA CLOSET ——— */}
          <div className="trk-live-brand-row trk-stagger-1">
            <span className="trk-brand-hairline" />
            <span className="trk-live-brand">ELSA CLOSET</span>
            <span className="trk-brand-hairline" />
          </div>

          {/* Serif Heading */}
          <h1 className="trk-live-title trk-stagger-1">
            {pres.headingPrefix} <span className="trk-serif-italic">{pres.headingAccent}</span>
          </h1>

          {/* Live Status Pill */}
          <span
            className={`trk-live-status-pill trk-stagger-2 ${
              normalizedStatus === 'Cancelled' ? 'is-cancelled' : ''
            }`}
          >
            <span className="trk-live-status-dot" />
            {pres.pillLabel}
          </span>

          {/* 4-Step Animated Motion Stepper OR Cancelled Notice */}
          {normalizedStatus === 'Cancelled' ? (
            <div className="trk-live-cancelled-box trk-stagger-2" role="status">
              <div className="trk-live-cancelled-icon">
                <XCircle size={20} />
              </div>
              <div className="trk-live-cancelled-copy">
                <p>
                  {order.paymentMethod === 'cod'
                    ? 'This Cash on Delivery order has been cancelled. No advance payment was collected, so no refund is required.'
                    : order.paymentStatus === 'refunded'
                      ? 'Your order has been cancelled and your online payment has been refunded. Please check your original payment method.'
                      : order.paymentStatus === 'paid'
                        ? 'Your order has been cancelled and your online payment is marked for refund processing. For assistance, please contact us through WhatsApp or email.'
                        : 'Your order has been cancelled before online payment verification was completed. If you transferred any amount, please contact us with your transfer details.'}
                </p>
                <p className="trk-live-cancelled-links">
                  Need assistance? Reach us on{' '}
                  <a href="https://wa.me/923482496283" target="_blank" rel="noopener noreferrer">
                    WhatsApp (0348 2496283)
                  </a>{' '}
                  or via <Link to="/contact">Contact Support</Link>.
                </p>
              </div>
            </div>
          ) : (
            <div className="trk-live-stepper trk-stagger-2" role="list" aria-label="Order progress">
              {STEP_CONFIG.map((step, idx) => {
                const isDone = idx <= completedIdx;
                const isLatestDone = idx === completedIdx;
                const isCurrent = idx === nextInProgressIdx;
                const Icon = step.Icon;

                // Connector line between step `idx` and step `idx + 1`:
                // - Completed (solid rose) if idx < completedIdx
                // - Animated Motion Flow (`is-active`) if idx === completedIdx (right AFTER the current completed stage!)
                // - Inactive (gray) if idx > completedIdx
                const lineClass =
                  idx < completedIdx
                    ? 'is-completed'
                    : idx === completedIdx && normalizedStatus !== 'Delivered'
                      ? 'is-active'
                      : '';

                return (
                  <React.Fragment key={step.key}>
                    <div
                      className={`trk-live-step ${isDone ? 'is-done' : isCurrent ? 'is-current' : ''}`}
                      role="listitem"
                    >
                      <div className="trk-step-circle-wrap">
                        {isLatestDone && <span className="trk-tick-ripple" aria-hidden="true" />}
                        <div
                          className={`trk-step-circle ${
                            isDone ? 'is-done' : isCurrent ? 'is-current' : ''
                          }`}
                        >
                          {isDone ? <StepCheckSvg /> : <Icon size={18} strokeWidth={isCurrent ? 1.85 : 1.65} />}
                        </div>
                      </div>
                      <span className="trk-live-step-label">{step.label}</span>
                    </div>

                    {idx < STEP_CONFIG.length - 1 && (
                      <div className={`trk-live-line ${lineClass}`} aria-hidden="true" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {/* Concise Centered Status Message */}
          {normalizedStatus !== 'Cancelled' && (
            <div className="trk-live-message-group trk-stagger-3">
              <p className="trk-live-message">{pres.line1}</p>
              {pres.line2 && <p className="trk-live-message trk-live-message-sub">{pres.line2}</p>}
            </div>
          )}

          {/* Single Horizontal 4-Column Summary Strip Card */}
          <div className="trk-live-strip-card trk-stagger-4">
            <div className="trk-strip-col">
              <div className="trk-strip-label">
                <User size={15} strokeWidth={1.8} />
                <span>RECIPIENT</span>
              </div>
              <div className="trk-strip-value">{order.customer?.fullName}</div>
              <div className="trk-strip-sub">Order #{order.orderNumber}</div>
            </div>

            <div className="trk-strip-col">
              <div className="trk-strip-label">
                <MapPin size={15} strokeWidth={1.8} />
                <span>DELIVERY ADDRESS</span>
              </div>
              <div className="trk-strip-value">
                {order.customer?.address}
                {order.customer?.city ? `, ${order.customer.city}` : ''}
              </div>
              <div className="trk-strip-sub">
                {normalizedStatus === 'Cancelled' ? 'Order Cancelled' : 'Delivery within 7 days'}
              </div>
            </div>

            <div className="trk-strip-col">
              <div className="trk-strip-label">
                <CreditCard size={15} strokeWidth={1.8} />
                <span>PAYMENT STATUS</span>
              </div>
              <div className="trk-strip-value">{getPaymentDisplayLabel(order)}</div>
              <div className="trk-strip-sub">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </div>
            </div>

            <div className="trk-strip-col">
              <div className="trk-strip-label">
                <Receipt size={15} strokeWidth={1.8} />
                <span>TOTAL AMOUNT</span>
              </div>
              <div className="trk-strip-total">
                PKR {Number(order.totalAmount || 0).toLocaleString('en-PK')}
              </div>
              <div className="trk-strip-sub">Includes PKR 250 delivery</div>
            </div>
          </div>

          {/* Side-by-Side Action Buttons + Subtle Underlined Back to Home */}
          <div className="trk-live-actions-wrap trk-stagger-4">
            <div className="trk-live-actions">
              <button type="button" onClick={handleTrackAnother} className="trk-primary-pill">
                Track Another Order
              </button>
              <Link to="/shop/all-products" className="trk-outline-pill">
                <span>Continue Shopping</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <Link to="/" className="trk-home-text-link">
              <ArrowLeft size={14} />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Search Entry Screen (when no order is loaded yet) ──
  return (
    <div className="trk-page">
      <Navbar isScrolled={true} />

      <main className="trk-main">
        <div className="trk-hero">
          <span className="trk-eyebrow">Order Tracking</span>
          <h1 className="trk-title">
            Track Your <em>Elsa Closet</em> Order
          </h1>
          <p className="trk-subtitle">
            Enter your Order ID (e.g. EC-2026-123456) or Tracking ID below to view live
            status updates — no account login required.
          </p>
        </div>

        <section className="trk-search-card">
          <form className="trk-search-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="trk-input"
              placeholder="Enter Order ID or Tracking ID..."
              value={query}
              onChange={(e) => setQuery(clampText(e.target.value, LIMITS.TRACKING_ID_MAX))}
              maxLength={LIMITS.TRACKING_ID_MAX}
            />
            <button type="submit" className="trk-btn" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={15} className="trk-spin" />
                  <span>Tracking...</span>
                </>
              ) : (
                <>
                  <Search size={15} />
                  <span>Track Order</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="trk-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
