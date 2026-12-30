import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { X, ShoppingBag, Trash2, Tag } from 'lucide-react';
import {
  closeCart,
  updateCartQuantity,
  removeFromCart,
  syncCartWithLiveProducts,
  setAppliedCoupon,
  removeAppliedCoupon
} from '../store/cartSlice';
import { LIMITS, sanitizeCouponInput } from '../utils/validation';
import './CartDrawer.css';
import { API_BASE_URL } from '../config/api';

const API_BASE = API_BASE_URL;
const STANDARD_DELIVERY_FEE = 250;

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, isOpen, appliedCoupon } = useSelector((state) => state.cart);

  const [couponCode, setCouponCode] = useState('');
  const [couponMsg, setCouponMsg] = useState({ type: '', text: '' });
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  // Whenever Cart Drawer opens, verify items against live DB so deleted products never appear in Cart
  useEffect(() => {
    if (!isOpen || items.length === 0) return;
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
  }, [isOpen, dispatch]);

  if (!isOpen) return null;

  const totalCount = items.reduce((sum, it) => sum + (it.quantity || 1), 0);
  const subtotal = items.reduce((sum, it) => sum + Number(it.price || 0) * (it.quantity || 1), 0);
  const discountAmount = appliedCoupon
    ? appliedCoupon.discountType === 'percentage'
      ? Math.round((subtotal * appliedCoupon.discountValue) / 100)
      : Math.min(subtotal, appliedCoupon.discountValue)
    : 0;
  const shippingFee = subtotal > 0 ? STANDARD_DELIVERY_FEE : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (appliedCoupon) {
      setCouponMsg({
        type: 'err',
        text: `Coupon "${appliedCoupon.code}" is already applied. Remove it first to use another code.`
      });
      return;
    }
    const clean = sanitizeCouponInput(couponCode);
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
        setCouponMsg({ type: 'err', text: data.message || 'Invalid coupon code' });
        return;
      }
      dispatch(setAppliedCoupon(data.coupon));
      setCouponCode('');
      setCouponMsg({ type: 'ok', text: data.message || `Coupon ${clean} applied!` });
    } catch {
      setCouponMsg({ type: 'err', text: 'Could not verify coupon right now.' });
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(removeAppliedCoupon());
    setCouponCode('');
    setCouponMsg({ type: '', text: '' });
  };

  return (
    <div
      className="cart-drawer-backdrop"
      onClick={() => dispatch(closeCart())}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div className="cart-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer-header">
          <div className="cart-drawer-title-wrap">
            <ShoppingBag size={19} color="#B76E69" />
            <h3 className="cart-drawer-title">Your Bag</h3>
            <span className="cart-drawer-count">{totalCount} item{totalCount === 1 ? '' : 's'}</span>
          </div>
          <button
            type="button"
            className="cart-drawer-close"
            onClick={() => dispatch(closeCart())}
            aria-label="Close Cart"
          >
            <X size={17} />
          </button>
        </div>

        {items.length > 0 && (
          <div className="cart-shipping-bar">
            <span>
              Standard nationwide delivery: <strong>PKR {STANDARD_DELIVERY_FEE}</strong> — Pay upon delivery (no advance required)
            </span>
          </div>
        )}

        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty-state">
              <ShoppingBag size={38} color="#C7A59D" strokeWidth={1.5} />
              <h4>Your bag is empty</h4>
              <p>Explore our collections and add your favorite luxury pieces to your cart.</p>
              <Link
                to="/shop/all-products"
                className="cart-empty-cta"
                onClick={() => dispatch(closeCart())}
              >
                Explore Shop
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="cart-item-card">
                <Link to={`/product/${item.productId}`} onClick={() => dispatch(closeCart())}>
                  <img src={item.image} alt={item.title} className="cart-item-img" />
                </Link>
                <div className="cart-item-info">
                  <div>
                    <div className="cart-item-top">
                      <Link
                        to={`/product/${item.productId}`}
                        className="cart-item-title"
                        onClick={() => dispatch(closeCart())}
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        className="cart-item-remove"
                        onClick={() => dispatch(removeFromCart(item.key))}
                        title="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="cart-item-variants">
                      <span>Size: {item.size}</span>
                      {item.colorName && (
                        <>
                          <span>•</span>
                          <span className="cart-item-color-dot" style={{ backgroundColor: item.colorHex }} />
                          <span>{item.colorName}</span>
                        </>
                      )}
                    </div>
                    {item.maxStock > 0 && item.maxStock <= 5 && (
                      <div className="cart-item-low-stock">
                        Only {item.maxStock} left in stock
                      </div>
                    )}
                  </div>

                  <div className="cart-item-bottom">
                    <div className="cart-qty-stepper">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(updateCartQuantity({ key: item.key, quantity: item.quantity - 1 }))
                        }
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(updateCartQuantity({ key: item.key, quantity: item.quantity + 1 }))
                        }
                        disabled={item.quantity >= (item.maxStock || 99)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <span className="cart-item-price">
                      PKR {(Number(item.price || 0) * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-footer">
            {appliedCoupon ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '11px',
                  background: '#FBF4F2',
                  border: '1px solid #DFC2BC',
                  marginBottom: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                  <Tag size={14} color="#8B4346" style={{ flexShrink: 0 }} />
                  <div style={{ fontSize: '0.8rem', color: '#261C1B', lineHeight: 1.35 }}>
                    <strong style={{ color: '#8B4346' }}>{appliedCoupon.code}</strong> applied
                    <div style={{ fontSize: '0.72rem', color: '#7A6865' }}>
                      Remove to apply a different coupon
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
                    padding: '5px 10px',
                    borderRadius: '999px',
                    border: '1px solid #D7B3AC',
                    background: '#FFFFFF',
                    color: '#8B4346',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  <X size={12} /> Remove
                </button>
              </div>
            ) : (
              <form className="cart-coupon-row" onSubmit={handleApplyCoupon}>
                <input
                  type="text"
                  className="cart-coupon-input"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(sanitizeCouponInput(e.target.value))}
                  maxLength={LIMITS.COUPON_CODE_MAX}
                />
                <button type="submit" className="cart-coupon-btn" disabled={checkingCoupon}>
                  <Tag size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {checkingCoupon ? '...' : 'Apply'}
                </button>
              </form>
            )}
            {couponMsg.text && (
              <p className={`cart-coupon-msg ${couponMsg.type}`}>{couponMsg.text}</p>
            )}

            <div className="cart-summary-line">
              <span>Subtotal</span>
              <span>PKR {subtotal.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div className="cart-summary-line" style={{ color: '#9E5550', fontWeight: 600 }}>
                <span>Discount ({appliedCoupon?.code})</span>
                <span>− PKR {discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="cart-summary-line">
              <span>Delivery Charges</span>
              <span>PKR {shippingFee.toLocaleString()}</span>
            </div>
            <div className="cart-summary-line total">
              <span>Total</span>
              <span>PKR {finalTotal.toLocaleString()}</span>
            </div>

            <p
              style={{
                margin: '6px 0 10px',
                fontSize: '0.73rem',
                color: '#7A6865',
                textAlign: 'center',
                lineHeight: 1.48
              }}
            >
              Please verify your size, color &amp; design before checkout.{' '}
              <Link
                to="/exchange-policy"
                onClick={() => dispatch(closeCart())}
                style={{ color: '#8B4346', fontWeight: 600, textDecoration: 'underline' }}
              >
                7-Day Exchange Policy
              </Link>{' '}
              applies to Elsa Closet errors only (no returns or refunds).
            </p>

            <button
              type="button"
              className="cart-checkout-btn"
              onClick={() => {
                dispatch(closeCart());
                navigate('/checkout');
              }}
            >
              Continue to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
