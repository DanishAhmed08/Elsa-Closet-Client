import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Lock,
  Tag,
  Trash2,
  Truck,
  Banknote,
  Building2,
  X,
  User,
  MapPin,
  CreditCard,
  Receipt,
  Clock,
  Package,
  Star,
  CheckCircle2
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { GrandRevealButterfly } from '../components/LoadingScreen';
import { primeOrderSuccessAudio, playOrderSuccessSound } from '../utils/orderSuccessSound';
import {
  updateCartQuantity,
  removeFromCart,
  clearCart,
  syncCartWithLiveProducts,
  setAppliedCoupon,
  removeAppliedCoupon
} from '../store/cartSlice';
import {
  LIMITS,
  clampText,
  sanitizePhoneInput,
  sanitizePostalCodeInput,
  sanitizeCouponInput,
  validateRequiredText,
  validateEmail,
  validatePhone,
  validatePostalCode
} from '../utils/validation';
import '../components/Home.css';
import './Checkout.css';
import { API_BASE_URL } from '../config/api';

const API_BASE = API_BASE_URL;
const STANDARD_SHIPPING_FEE = 250;

export default function Checkout() {
  const dispatch = useDispatch();
  const { items, appliedCoupon } = useSelector((state) => state.cart);
  const { user, token } = useSelector((state) => state.auth);
  const isAdminUser = user?.role === 'admin';

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    notes: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');

  // Coupon state (appliedCoupon synced via Redux cartSlice; strictly 1 coupon per order)
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState({ type: '', text: '' });
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  // Submission & Order confirmation state
  const [placingOrder, setPlacingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const submittingRef = useRef(false);

  // Post-Order Experience Rating prompt state
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingStars, setRatingStars] = useState(0);
  const [ratingHover, setRatingHover] = useState(0);
  const [ratingFeedback, setRatingFeedback] = useState('');
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [ratingError, setRatingError] = useState('');

  const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Loved It!'];

  // Automatically open rating prompt shortly after Order Placed celebration
  useEffect(() => {
    if (!placedOrder || ratingSubmitted) return undefined;
    const timer = setTimeout(() => {
      setShowRatingModal(true);
    }, 1800);
    return () => clearTimeout(timer);
  }, [placedOrder, ratingSubmitted]);

  const handleSubmitOrderRating = async (e) => {
    e.preventDefault();
    if (!placedOrder) return;
    if (ratingStars < 1 || ratingStars > 5) {
      setRatingError('Please tap a star to select your rating.');
      return;
    }

    try {
      setRatingSubmitting(true);
      setRatingError('');
      const res = await fetch(
        `${API_BASE}/api/orders/${encodeURIComponent(placedOrder.orderNumber)}/rating`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: placedOrder._id,
            stars: ratingStars,
            feedback: ratingFeedback.trim()
          })
        }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        try {
          localStorage.setItem('ec_site_review_submitted_at', String(Date.now()));
          sessionStorage.setItem('ec_site_review_dismissed', '1');
        } catch {
          // ignore
        }
        setRatingSubmitted(true);
        setTimeout(() => {
          setShowRatingModal(false);
        }, 1600);
      } else {
        setRatingError(data.message || 'Unable to submit rating. Please try again.');
      }
    } catch {
      setRatingError('Network error while saving your rating.');
    } finally {
      setRatingSubmitting(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    let active = true;
    fetch(`${API_BASE}/api/products`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.products)) {
          dispatch(syncCartWithLiveProducts(data.products));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || '',
        email: prev.email || user.email || ''
      }));
    }
  }, [user]);

  const subtotal = items.reduce((sum, it) => sum + Number(it.price || 0) * (it.quantity || 1), 0);
  const discountAmount = appliedCoupon
    ? appliedCoupon.discountType === 'percentage'
      ? Math.round((subtotal * appliedCoupon.discountValue) / 100)
      : Math.min(subtotal, appliedCoupon.discountValue)
    : 0;
  const shippingFee = subtotal > 0 ? STANDARD_SHIPPING_FEE : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (appliedCoupon) {
      setCouponMsg({
        type: 'err',
        text: `Coupon "${appliedCoupon.code}" is already active. Remove it first to apply another code.`
      });
      return;
    }
    const clean = sanitizeCouponInput(couponInput);
    if (clean.length < LIMITS.COUPON_CODE_MIN) {
      setCouponMsg({ type: 'err', text: `Coupon code must be at least ${LIMITS.COUPON_CODE_MIN} characters.` });
      return;
    }
    try {
      setCheckingCoupon(true);
      setCouponMsg({ type: '', text: '' });
      const res = await fetch(`${API_BASE}/api/coupons/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: clean,
          subtotal,
          productIds: items.map((it) => it.productId)
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setCouponMsg({ type: 'err', text: data.message || 'Invalid coupon code.' });
        return;
      }
      dispatch(setAppliedCoupon(data.coupon));
      setCouponInput('');
      setCouponMsg({ type: 'ok', text: data.message || `Coupon "${clean}" applied!` });
    } catch {
      setCouponMsg({ type: 'err', text: 'Failed to validate coupon.' });
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(removeAppliedCoupon());
    setCouponInput('');
    setCouponMsg({ type: '', text: '' });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submittingRef.current || placingOrder) return;
    setErrorMsg('');

    if (isAdminUser) {
      setErrorMsg('Admin accounts cannot place storefront orders.');
      return;
    }

    const fieldError =
      validateRequiredText(form.fullName, 'Full name', {
        min: LIMITS.FULL_NAME_MIN,
        max: LIMITS.FULL_NAME_MAX
      }) ||
      validatePhone(form.phone, { required: true, label: 'Phone number' }) ||
      validateEmail(form.email, { required: false, label: 'Email address' }) ||
      validateRequiredText(form.address, 'Delivery address', {
        min: LIMITS.ADDRESS_MIN,
        max: LIMITS.ADDRESS_MAX
      }) ||
      validateRequiredText(form.city, 'City', {
        min: LIMITS.CITY_MIN,
        max: LIMITS.CITY_MAX
      }) ||
      validatePostalCode(form.postalCode);

    if (fieldError) {
      setErrorMsg(fieldError);
      return;
    }
    if (form.notes.length > LIMITS.ORDER_NOTES_MAX) {
      setErrorMsg(`Order notes cannot exceed ${LIMITS.ORDER_NOTES_MAX} characters.`);
      return;
    }
    if (items.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }
    if (items.some((it) => Number(it.maxStock ?? 0) <= 0)) {
      setErrorMsg('One or more items in your bag are out of stock. Please remove them before placing your order.');
      return;
    }

    const minLoadingDurationMs = 1000;
    const startedAt = Date.now();

    try {
      submittingRef.current = true;
      primeOrderSuccessAudio();
      setPlacingOrder(true);
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customer: form,
          items: items.map((it) => ({
            productId: it.productId,
            quantity: it.quantity,
            size: it.size,
            colorName: it.colorName,
            colorHex: it.colorHex,
            image: it.image
          })),
          paymentMethod,
          couponCode: appliedCoupon?.code || ''
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to place your order');
      }

      // Ensure smooth loading feedback for at least 1 second before revealing confirmation screen
      const elapsed = Date.now() - startedAt;
      if (elapsed < minLoadingDurationMs) {
        await new Promise((resolve) => setTimeout(resolve, minLoadingDurationMs - elapsed));
      }

      setPlacedOrder(data.order);
      playOrderSuccessSound();
      dispatch(clearCart());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setPlacingOrder(false);
      submittingRef.current = false;
    }
  };

  if (placedOrder) {
    /* ════════════════════════════════════════════════════════════════
       FULL-VIEWPORT EDITORIAL "ORDER PLACED" CONFIRMATION SCREEN
       ════════════════════════════════════════════════════════════════ */
    return (
      <div className="chk-placed-screen">
        {/* Grand Couture Butterfly flies bottom-left -> top-right strictly on Order Placed */}
        <GrandRevealButterfly />
        {/* Subtle Satin Corner Accents */}
        <svg className="chk-silk-accent chk-silk-top-left" viewBox="0 0 320 260" fill="none" aria-hidden="true">
          <path d="M-20 -10 C90 20, 150 10, 230 -20 C175 65, 110 120, 40 165 C10 185, -10 215, -20 250 Z" fill="url(#chkSilkGradTL)" />
          <path d="M-15 10 C60 45, 105 70, 155 15 C115 88, 62 135, -15 190 Z" fill="rgba(255,255,255,0.45)" />
          <defs>
            <linearGradient id="chkSilkGradTL" x1="0" y1="0" x2="220" y2="210" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E9C7C1" stopOpacity="0.65" />
              <stop offset="65%" stopColor="#F3DBD6" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#F9EFEA" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <svg className="chk-silk-accent chk-silk-bottom-right" viewBox="0 0 340 260" fill="none" aria-hidden="true">
          <path d="M360 270 C245 245, 185 245, 95 275 C160 190, 225 140, 295 90 C325 68, 345 38, 360 5 Z" fill="url(#chkSilkGradBR)" />
          <path d="M355 245 C275 210, 225 188, 170 240 C215 170, 275 122, 355 68 Z" fill="rgba(255,255,255,0.42)" />
          <defs>
            <linearGradient id="chkSilkGradBR" x1="340" y1="260" x2="110" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E9C7C1" stopOpacity="0.68" />
              <stop offset="65%" stopColor="#F3DBD6" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#F9EFEA" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <div className="chk-placed-center">
          {/* Top Brand Line: ——— ELSA CLOSET ——— */}
          <div className="chk-placed-brand-row chk-stagger-1">
            <span className="chk-brand-hairline" />
            <span className="chk-placed-brand">ELSA CLOSET</span>
            <span className="chk-brand-hairline" />
          </div>

          {/* Serif Heading */}
          <h1 className="chk-serif chk-placed-title chk-stagger-1">
            Order <span className="chk-serif-italic">Placed</span>
          </h1>

          {/* Pending Confirmation Pill */}
          <span className="chk-placed-status-pill chk-stagger-2">
            <span className="chk-placed-status-dot" />
            Pending confirmation
          </span>

          {/* 4-Step Order Progress Stepper */}
          <div className="chk-stepper chk-stagger-2" role="list" aria-label="Order progress">
            {/* Step 1: Order Placed (Completed) */}
            <div className="chk-step is-done" role="listitem">
              <div className="chk-step-circle-wrap">
                <span className="chk-tick-ripple" aria-hidden="true" />
                <div className="chk-step-circle is-done">
                  <svg className="chk-step-check-svg" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                    <path
                      className="chk-tick-check"
                      d="M7.5 14.5L12 19L20.5 9.5"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
              <span className="chk-step-label">Order Placed</span>
            </div>

            <div className="chk-step-line is-active" aria-hidden="true" />

            {/* Step 2: Confirmation (Current) */}
            <div className="chk-step is-current" role="listitem">
              <div className="chk-step-circle is-current">
                <Clock size={18} strokeWidth={1.8} />
              </div>
              <span className="chk-step-label">Confirmation</span>
            </div>

            <div className="chk-step-line" aria-hidden="true" />

            {/* Step 3: Dispatch */}
            <div className="chk-step" role="listitem">
              <div className="chk-step-circle">
                <Truck size={18} strokeWidth={1.65} />
              </div>
              <span className="chk-step-label">Dispatch</span>
            </div>

            <div className="chk-step-line" aria-hidden="true" />

            {/* Step 4: Delivered */}
            <div className="chk-step" role="listitem">
              <div className="chk-step-circle">
                <Package size={18} strokeWidth={1.65} />
              </div>
              <span className="chk-step-label">Delivered</span>
            </div>
          </div>

          {/* Concise Centered Notification Copy */}
          <div className="chk-placed-message-group chk-stagger-3">
            <p className="chk-placed-message">
              We&apos;ve sent your order details and Order ID to your email.
            </p>
            <p className="chk-placed-message">
              Once confirmed, we&apos;ll send your tracking ID to your email.
            </p>
          </div>

          {/* Single Horizontal 4-Column Summary Strip Card */}
          <div className="chk-placed-strip-card chk-stagger-4">
            <div className="chk-strip-col">
              <div className="chk-strip-label">
                <User size={15} strokeWidth={1.8} />
                <span>RECIPIENT</span>
              </div>
              <div className="chk-strip-value">{placedOrder.customer?.fullName}</div>
              <div className="chk-strip-sub">{placedOrder.customer?.phone}</div>
            </div>

            <div className="chk-strip-col chk-strip-col-addr">
              <div className="chk-strip-label">
                <MapPin size={15} strokeWidth={1.8} />
                <span>DELIVERY ADDRESS</span>
              </div>
              <div className="chk-strip-value">
                {placedOrder.customer?.address}
                {placedOrder.customer?.city ? `, ${placedOrder.customer.city}` : ''}
              </div>
              <div className="chk-strip-sub">Delivery within 7 days</div>
            </div>

            <div className="chk-strip-col">
              <div className="chk-strip-label">
                <CreditCard size={15} strokeWidth={1.8} />
                <span>PAYMENT METHOD</span>
              </div>
              <div className="chk-strip-value">
                {placedOrder.paymentMethod === 'bank_transfer'
                  ? 'Bank Transfer / Online Payment'
                  : 'Cash on Delivery'}
              </div>
              {placedOrder.couponCode && (
                <div className="chk-strip-sub">
                  Coupon {placedOrder.couponCode} (− PKR{' '}
                  {Number(placedOrder.discountAmount || 0).toLocaleString()})
                </div>
              )}
            </div>

            <div className="chk-strip-col chk-strip-col-total">
              <div className="chk-strip-label">
                <Receipt size={15} strokeWidth={1.8} />
                <span>TOTAL AMOUNT</span>
              </div>
              <div className="chk-strip-total">
                PKR {Number(placedOrder.totalAmount || 0).toLocaleString()}
              </div>
              <div className="chk-strip-sub">Includes PKR 250 delivery</div>
            </div>
          </div>

          {/* Side-by-Side Buttons + Subtle Underlined Back to Home */}
          <div className="chk-placed-actions-wrap chk-stagger-4">
            <div className="chk-placed-actions">
              <Link to="/track-order" className="chk-primary-pill">
                Track Your Order
              </Link>
              <Link to="/shop/all-products" className="chk-outline-pill">
                <span>Continue Shopping</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <Link to="/" className="chk-home-text-link">
              <ArrowLeft size={14} />
              <span>Back to Home</span>
            </Link>

            {ratingSubmitted ? (
              <span className="chk-rated-pill">
                <Star size={13} fill="#B45C58" stroke="#B45C58" />
                <span>Rated {ratingStars}/5 — Thank you for your feedback!</span>
              </span>
            ) : (
              <button
                type="button"
                className="chk-rating-trigger-btn"
                onClick={() => setShowRatingModal(true)}
              >
                <Star size={13} />
                <span>Rate your shopping experience</span>
              </button>
            )}
          </div>
        </div>

        {/* Post-Order Shopping Experience Rating Modal */}
        {showRatingModal && (
          <div
            className="chk-rating-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="chk-rating-heading"
            onClick={(e) => {
              if (e.target === e.currentTarget && !ratingSubmitting) {
                setShowRatingModal(false);
              }
            }}
          >
            <div className="chk-rating-modal">
              <button
                type="button"
                className="chk-rating-close"
                aria-label="Close rating prompt"
                disabled={ratingSubmitting}
                onClick={() => setShowRatingModal(false)}
              >
                <X size={17} />
              </button>

              {ratingSubmitted ? (
                <div className="chk-rating-thanks">
                  <div className="chk-rating-thanks-icon">
                    <CheckCircle2 size={28} strokeWidth={1.8} />
                  </div>
                  <h2 id="chk-rating-heading" className="chk-serif chk-rating-title">
                    Thank <span className="chk-serif-italic">You!</span>
                  </h2>
                  <p className="chk-rating-sub">
                    Your {ratingStars}-star rating means the world to Elsa Closet.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitOrderRating} className="chk-rating-form">
                  <span className="chk-rating-eyebrow">Your Feedback Matters</span>
                  <h2 id="chk-rating-heading" className="chk-serif chk-rating-title">
                    How was your <span className="chk-serif-italic">Experience?</span>
                  </h2>
                  <p className="chk-rating-sub">
                    Rate your shopping &amp; checkout experience with Elsa Closet.
                  </p>

                  <div
                    className="chk-rating-stars"
                    role="radiogroup"
                    aria-label="Star rating"
                    onMouseLeave={() => setRatingHover(0)}
                  >
                    {[1, 2, 3, 4, 5].map((starVal) => {
                      const active = starVal <= (ratingHover || ratingStars);
                      return (
                        <button
                          key={starVal}
                          type="button"
                          role="radio"
                          aria-checked={ratingStars === starVal}
                          aria-label={`${starVal} ${starVal === 1 ? 'star' : 'stars'}`}
                          className={`chk-rating-star-btn ${active ? 'is-active' : ''}`}
                          onMouseEnter={() => setRatingHover(starVal)}
                          onClick={() => {
                            setRatingStars(starVal);
                            setRatingError('');
                          }}
                        >
                          <Star
                            size={30}
                            strokeWidth={1.65}
                            fill={active ? '#B45C58' : 'none'}
                            stroke={active ? '#B45C58' : '#C9B5AE'}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="chk-rating-label-text">
                    {RATING_LABELS[ratingHover || ratingStars] || 'Tap a star to rate'}
                  </div>

                  <div className="chk-rating-field">
                    <textarea
                      className="chk-rating-textarea"
                      rows={3}
                      placeholder="Share a quick thought about shopping with us (optional)..."
                      value={ratingFeedback}
                      onChange={(e) => setRatingFeedback(clampText(e.target.value, 300))}
                      maxLength={300}
                    />
                    <span className="chk-rating-charcount">{ratingFeedback.length}/300</span>
                  </div>

                  {ratingError && (
                    <p className="chk-rating-error" role="alert">
                      {ratingError}
                    </p>
                  )}

                  <div className="chk-rating-actions">
                    <button
                      type="submit"
                      className="chk-primary-pill chk-rating-submit"
                      disabled={ratingSubmitting}
                    >
                      {ratingSubmitting ? 'Submitting...' : 'Submit Rating'}
                    </button>
                    <button
                      type="button"
                      className="chk-rating-later"
                      disabled={ratingSubmitting}
                      onClick={() => setShowRatingModal(false)}
                    >
                      Maybe Later
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="chk-page-wrapper">
      <Navbar isScrolled={true} />

      <main className="chk-main">
        {items.length === 0 ? (
          /* ════════════════════════════════════════════════════════════════
             EMPTY BAG STATE
             ════════════════════════════════════════════════════════════════ */
          <div className="chk-state-card">
            <ShoppingBag size={42} color="#B76E69" strokeWidth={1.5} style={{ marginBottom: 10 }} />
            <h1 className="chk-serif" style={{ margin: '0 0 8px', fontSize: '1.9rem' }}>
              Your Shopping Bag is <span className="chk-serif-italic">Empty</span>
            </h1>
            <p style={{ margin: '0 0 24px', color: '#78716C', fontSize: '0.92rem' }}>
              Add your favorite Elsa Closet pieces to your bag before proceeding to checkout.
            </p>
            <div className="chk-state-actions">
              <Link to="/shop/all-products" className="chk-primary-pill">
                Browse Collection
              </Link>
              <Link to="/" className="chk-outline-pill">
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          /* ════════════════════════════════════════════════════════════════
             CHECKOUT FORM + STICKY ORDER SUMMARY
             ════════════════════════════════════════════════════════════════ */
          <>
            <div className="chk-top-header">
              <div>
                <h1 className="chk-serif chk-title">
                  Secure <span className="chk-serif-italic">Checkout</span>
                </h1>
              </div>

              <Link to="/shop/all-products" className="chk-back-link">
                <ArrowLeft size={15} />
                <span>Continue Shopping</span>
              </Link>
            </div>

            {errorMsg && <div className="chk-alert-error">{errorMsg}</div>}

            <form className="chk-grid" onSubmit={handlePlaceOrder}>
              {/* Left Column: Customer Contact, Address & Payment */}
              <div className="chk-left-col">
                {/* Step 1: Contact Information */}
                <section className="chk-card">
                  <div className="chk-card-head">
                    <span className="chk-step-num">1</span>
                    <h2 className="chk-card-title">Contact Information</h2>
                  </div>

                  <div className="chk-form-row-2">
                    <div className="chk-field">
                      <label className="chk-label">Full Name *</label>
                      <input
                        type="text"
                        className="chk-input"
                        placeholder="e.g. Ayesha Khan"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: clampText(e.target.value, LIMITS.FULL_NAME_MAX) })}
                        maxLength={LIMITS.FULL_NAME_MAX}
                        required
                      />
                    </div>
                    <div className="chk-field">
                      <label className="chk-label">Phone Number *</label>
                      <input
                        type="tel"
                        className="chk-input"
                        placeholder="+92 3XX-XXXXXXX"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: sanitizePhoneInput(e.target.value) })}
                        maxLength={LIMITS.PHONE_RAW_MAX}
                        required
                      />
                    </div>
                  </div>

                  <div className="chk-field">
                    <label className="chk-label">Email Address (for order updates)</label>
                    <input
                      type="email"
                      className="chk-input"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: clampText(e.target.value, LIMITS.EMAIL_MAX) })}
                      maxLength={LIMITS.EMAIL_MAX}
                    />
                  </div>
                </section>

                {/* Step 2: Shipping Address */}
                <section className="chk-card">
                  <div className="chk-card-head">
                    <span className="chk-step-num">2</span>
                    <h2 className="chk-card-title">Delivery Address</h2>
                  </div>

                  <div className="chk-field">
                    <label className="chk-label">Complete Street Address *</label>
                    <input
                      type="text"
                      className="chk-input"
                      placeholder="House / Apartment, Street, Area / Sector"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: clampText(e.target.value, LIMITS.ADDRESS_MAX) })}
                      maxLength={LIMITS.ADDRESS_MAX}
                      required
                    />
                  </div>

                  <div className="chk-form-row-2">
                    <div className="chk-field">
                      <label className="chk-label">City *</label>
                      <input
                        type="text"
                        className="chk-input"
                        placeholder="e.g. Karachi, Lahore, Islamabad"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: clampText(e.target.value, LIMITS.CITY_MAX) })}
                        maxLength={LIMITS.CITY_MAX}
                        required
                      />
                    </div>
                    <div className="chk-field">
                      <label className="chk-label">Postal Code (Optional)</label>
                      <input
                        type="text"
                        className="chk-input"
                        placeholder="e.g. 75500"
                        value={form.postalCode}
                        onChange={(e) => setForm({ ...form, postalCode: sanitizePostalCodeInput(e.target.value) })}
                        maxLength={LIMITS.POSTAL_CODE_MAX}
                      />
                    </div>
                  </div>

                  <div className="chk-field">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="chk-label">Order Notes / Delivery Instructions (Optional)</label>
                      <span style={{ fontSize: '0.72rem', color: '#8A7674' }}>
                        {form.notes.length} / {LIMITS.ORDER_NOTES_MAX}
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      className="chk-textarea"
                      placeholder="Any special delivery timing or sizing notes..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: clampText(e.target.value, LIMITS.ORDER_NOTES_MAX) })}
                      maxLength={LIMITS.ORDER_NOTES_MAX}
                    />
                  </div>
                </section>

                {/* Step 3: Payment Method */}
                <section className="chk-card">
                  <div className="chk-card-head">
                    <span className="chk-step-num">3</span>
                    <h2 className="chk-card-title">Payment Method</h2>
                  </div>

                  <div className="chk-payment-options">
                    <div
                      role="radio"
                      aria-checked={paymentMethod === 'cod'}
                      tabIndex={0}
                      className={`chk-payment-option ${paymentMethod === 'cod' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('cod')}
                      onKeyDown={(e) => e.key === 'Enter' && setPaymentMethod('cod')}
                    >
                      <span className="chk-payment-radio" />
                      <Banknote size={20} color="#B76E69" style={{ flexShrink: 0 }} />
                      <div className="chk-payment-meta">
                        <strong>Cash On Delivery</strong>
                      </div>
                    </div>

                    <div
                      role="radio"
                      aria-checked={paymentMethod === 'bank_transfer'}
                      tabIndex={0}
                      className={`chk-payment-option ${paymentMethod === 'bank_transfer' ? 'active' : ''}`}
                      onClick={() => setPaymentMethod('bank_transfer')}
                      onKeyDown={(e) => e.key === 'Enter' && setPaymentMethod('bank_transfer')}
                    >
                      <span className="chk-payment-radio" />
                      <Building2 size={20} color="#B76E69" style={{ flexShrink: 0 }} />
                      <div className="chk-payment-meta">
                        <strong>Bank Transfer / Online Payment</strong>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column: Sticky Order Summary */}
              <aside className="chk-summary-card">
                <div className="chk-card-head" style={{ marginBottom: 0 }}>
                  <ShoppingBag size={18} color="#B76E69" />
                  <h2 className="chk-card-title">Order Summary</h2>
                </div>

                <div className="chk-items-list">
                  {items.map((item) => (
                    <div key={item.key} className="chk-summary-item">
                      <div className="chk-item-thumb-wrap">
                        <img src={item.image} alt={item.title} className="chk-item-thumb" />
                        <span className="chk-item-qty-badge">{item.quantity}</span>
                      </div>

                      <div className="chk-item-details">
                        <p className="chk-item-name">{item.title}</p>
                        <div className="chk-item-sub">
                          <span>Size: {item.size}</span>
                          {item.colorName && (
                            <>
                              <span>•</span>
                              <span className="chk-item-dot" style={{ backgroundColor: item.colorHex }} />
                              <span>{item.colorName}</span>
                            </>
                          )}
                        </div>
                        <div className="chk-item-qty-controls">
                          <div className="chk-item-qty-stepper">
                            <button
                              type="button"
                              className="chk-stepper-btn"
                              onClick={() =>
                                dispatch(updateCartQuantity({ key: item.key, quantity: item.quantity - 1 }))
                              }
                              disabled={item.quantity <= 1}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="chk-qty-val">{item.quantity}</span>
                            <button
                              type="button"
                              className="chk-stepper-btn"
                              onClick={() =>
                                dispatch(updateCartQuantity({ key: item.key, quantity: item.quantity + 1 }))
                              }
                              disabled={item.quantity >= (item.maxStock || 99)}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            className="chk-remove-mini-btn"
                            onClick={() => dispatch(removeFromCart(item.key))}
                            title="Remove item"
                            aria-label="Remove item"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      <span className="chk-item-line-price">
                        PKR {(Number(item.price || 0) * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Coupon Code Box (Strictly 1 coupon per order — must remove active coupon first) */}
                {appliedCoupon ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '11px 13px',
                      borderRadius: '12px',
                      background: '#FBF4F2',
                      border: '1px solid #DFC2BC'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <Tag size={14} color="#8B4346" style={{ flexShrink: 0 }} />
                      <div style={{ fontSize: '0.82rem', color: '#261C1B', lineHeight: 1.35 }}>
                        <strong style={{ color: '#8B4346' }}>{appliedCoupon.code}</strong> applied
                        <div style={{ fontSize: '0.73rem', color: '#7A6865' }}>
                          Only 1 coupon per order — remove to switch
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '6px 11px',
                        borderRadius: '999px',
                        border: '1px solid #D7B3AC',
                        background: '#FFFFFF',
                        color: '#8B4346',
                        fontSize: '0.74rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        flexShrink: 0
                      }}
                    >
                      <X size={13} /> Remove
                    </button>
                  </div>
                ) : (
                  <div className="chk-coupon-form">
                    <input
                      type="text"
                      className="chk-coupon-input"
                      placeholder="Coupon code (optional)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(sanitizeCouponInput(e.target.value))}
                      maxLength={LIMITS.COUPON_CODE_MAX}
                    />
                    <button
                      type="button"
                      className="chk-coupon-btn"
                      onClick={handleApplyCoupon}
                      disabled={checkingCoupon}
                    >
                      <Tag size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {checkingCoupon ? '...' : 'Apply'}
                    </button>
                  </div>
                )}
                {couponMsg.text && (
                  <p className={`chk-coupon-msg ${couponMsg.type}`}>{couponMsg.text}</p>
                )}

                {/* Totals */}
                <div className="chk-totals-box">
                  <div className="chk-total-row">
                    <span>Subtotal</span>
                    <span>PKR {subtotal.toLocaleString()}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="chk-total-row discount">
                      <span>Coupon ({appliedCoupon?.code})</span>
                      <span>− PKR {discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="chk-total-row">
                    <span>Delivery Charges</span>
                    <span>PKR {shippingFee.toLocaleString()}</span>
                  </div>
                  <div className="chk-total-row grand">
                    <span>Total</span>
                    <span>PKR {grandTotal.toLocaleString()}</span>
                  </div>
                </div>

                {/* Pre-Checkout 7-Day Exchange Policy Disclosure */}
                <div
                  style={{
                    padding: '11px 13px',
                    borderRadius: '12px',
                    backgroundColor: '#FBF4F2',
                    border: '1px solid #E5CFC9',
                    fontSize: '0.78rem',
                    lineHeight: 1.55,
                    color: '#5A4B49'
                  }}
                >
                  <strong style={{ color: '#8B4346' }}>7-Day Exchange Policy (Exchange Only):</strong>{' '}
                  Please double-check your selected product, size, color, and design before placing
                  your order. No returns or monetary refunds (except where required by law).
                  Exchanges are permitted within 7 days of delivery only when the mistake is made by
                  Elsa Closet — customer selection errors or change of mind are not eligible for
                  exchange.{' '}
                  <Link
                    to="/exchange-policy"
                    style={{ color: '#8B4346', fontWeight: 600, textDecoration: 'underline' }}
                  >
                    Read Exchange Policy
                  </Link>
                </div>

                <button
                  type="submit"
                  className={`chk-place-order-btn ${placingOrder ? 'is-loading' : ''}`}
                  disabled={placingOrder || isAdminUser}
                  aria-busy={placingOrder}
                >
                  {placingOrder ? (
                    <>
                      <span className="chk-btn-spinner" aria-hidden="true" />
                      <span>Placing Order...</span>
                    </>
                  ) : (
                    <>
                      <Lock size={16} />
                      <span>{`Place Order · PKR ${grandTotal.toLocaleString()}`}</span>
                    </>
                  )}
                </button>

                <div className="chk-trust-strip">
                  <span><Truck size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />Delivery Within 7 Days</span>
                  <span>•</span>
                  <span>7-Day Exchange Policy</span>
                </div>
              </aside>
            </form>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
