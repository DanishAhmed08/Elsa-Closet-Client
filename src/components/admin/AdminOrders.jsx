import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
  Mail,
  RefreshCw,
  Loader2,
  ChevronDown,
  Star,
  X
} from 'lucide-react';
import './AdminOrders.css';
import { apiUrl } from '../../config/api';
import { buildAdminRequestInit } from '../../utils/adminSession';

const API_URL = apiUrl('/api/admin/orders');
const STATUS_FILTERS = ['All', 'Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'];
const DROPDOWN_STATUS_OPTIONS = ['Confirmed', 'Dispatched', 'Delivered', 'Cancelled'];

const ALLOWED_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Dispatched', 'Delivered', 'Cancelled'],
  Dispatched: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: []
};

const normalizeStatus = (status = 'Pending') => {
  if (status === 'Shipped') return 'Dispatched';
  if (status === 'Processing') return 'Confirmed';
  return status || 'Pending';
};

const getPaymentStatusDisplay = (order) => {
  const status = normalizeStatus(order?.status);
  const method = order?.paymentMethod;
  const payStatus = order?.paymentStatus;

  if (method === 'cod') {
    if (status === 'Cancelled') {
      return {
        label: 'Cash on Delivery',
        note: 'No payment collected — no refund required'
      };
    }
    return {
      label: 'Cash on Delivery',
      note: 'Collected upon delivery'
    };
  }

  if (payStatus === 'refunded') {
    return {
      label: 'Refunded',
      note: 'Online payment refunded'
    };
  }

  if (payStatus === 'paid') {
    if (status === 'Cancelled') {
      return {
        label: 'Refund Pending',
        note: 'Paid in full online — refund pending'
      };
    }
    return {
      label: 'Paid in Full Online',
      note: 'Online payment verified'
    };
  }

  if (status === 'Cancelled') {
    return {
      label: 'Online Payment Pending',
      note: 'Payment not marked paid'
    };
  }

  return {
    label: 'Online Payment (Pending Verification)',
    note: 'Awaiting verified payment confirmation'
  };
};

export default function AdminOrders({ globalSearchQuery = '' }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [savingId, setSavingId] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchOrders = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await fetch(API_URL, buildAdminRequestInit({ method: 'GET' }));
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders((data.orders || []).map((o) => ({ ...o, status: normalizeStatus(o.status) })));
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(false);
  }, [fetchOrders]);

  const handleStatusChange = async (order, nextStatus) => {
    if (!nextStatus || nextStatus === order.status) return;
    try {
      setSavingId(order._id);
      setFeedback({ type: '', text: '' });
      const res = await fetch(
        `${API_URL}/${order._id}`,
        buildAdminRequestInit({
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: nextStatus })
        })
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.order) {
        const updated = { ...data.order, status: normalizeStatus(data.order.status) };
        setOrders((prev) => prev.map((o) => (o._id === order._id ? updated : o)));
        setFeedback({ type: 'success', text: data.message || `Order updated to ${nextStatus}.` });
      } else {
        setFeedback({ type: 'error', text: data.message || 'Failed to update order status.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating order status.' });
    } finally {
      setSavingId('');
    }
  };

  const filteredOrders = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      const st = normalizeStatus(o.status);
      if (statusFilter !== 'All' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        String(o.orderNumber || '').toLowerCase().includes(q) ||
        String(o.customer?.fullName || '').toLowerCase().includes(q) ||
        String(o.customer?.email || '').toLowerCase().includes(q) ||
        String(o.customer?.phone || '').toLowerCase().includes(q) ||
        String(o.tracking?.trackingId || '').toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, globalSearchQuery]);

  const counts = useMemo(
    () => ({
      total: orders.length,
      pending: orders.filter((o) => normalizeStatus(o.status) === 'Pending').length,
      active: orders.filter((o) => {
        const st = normalizeStatus(o.status);
        return st === 'Confirmed' || st === 'Dispatched';
      }).length,
      delivered: orders.filter((o) => normalizeStatus(o.status) === 'Delivered').length
    }),
    [orders]
  );

  return (
    <div className="aord-page">
      {/* KPI Row */}
      <section className="aord-kpi-grid">
        <div className="aord-kpi-card">
          <span className="aord-kpi-icon"><ShoppingBag size={18} /></span>
          <div>
            <span className="aord-kpi-label">Total Orders</span>
            <strong className="aord-kpi-val">{counts.total}</strong>
          </div>
        </div>
        <div className="aord-kpi-card">
          <span className="aord-kpi-icon"><Clock size={18} /></span>
          <div>
            <span className="aord-kpi-label">Pending Confirmation</span>
            <strong className="aord-kpi-val">{counts.pending}</strong>
          </div>
        </div>
        <div className="aord-kpi-card">
          <span className="aord-kpi-icon"><Truck size={18} /></span>
          <div>
            <span className="aord-kpi-label">Confirmed &amp; Dispatched</span>
            <strong className="aord-kpi-val">{counts.active}</strong>
          </div>
        </div>
        <div className="aord-kpi-card">
          <span className="aord-kpi-icon"><CheckCircle2 size={18} /></span>
          <div>
            <span className="aord-kpi-label">Delivered</span>
            <strong className="aord-kpi-val">{counts.delivered}</strong>
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <div className="aord-toolbar">
        <div className="aord-pills">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              className={`aord-pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="aord-btn-outline"
          onClick={() => fetchOrders(false)}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'anot-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {feedback.text && (
        <div className={`aord-feedback ${feedback.type === 'error' ? 'is-error' : ''}`}>
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback({ type: '', text: '' })}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Orders List */}
      {loading ? (
        <div className="aord-empty">Loading orders...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="aord-empty">No orders found matching this filter.</div>
      ) : (
        <div className="aord-list">
          {filteredOrders.map((order) => {
            const currentStatus = normalizeStatus(order.status);
            const isBusy = savingId === order._id;
            const em = order.emailNotifications || {};
            const paymentInfo = getPaymentStatusDisplay(order);
            const allowedNext = ALLOWED_TRANSITIONS[currentStatus] || [];
            const isTerminal = allowedNext.length === 0;
            const dropdownValue = DROPDOWN_STATUS_OPTIONS.includes(currentStatus) ? currentStatus : '';

            return (
              <div key={order._id} className="aord-card">
                <div className="aord-card-top">
                  <div>
                    <h3 className="aord-order-id">
                      <span>Order #{order.orderNumber}</span>
                      <span
                        className={`aord-status-badge ${
                          currentStatus === 'Cancelled'
                            ? 'is-cancelled'
                            : currentStatus === 'Delivered'
                              ? 'is-delivered'
                              : ''
                        }`}
                      >
                        {currentStatus === 'Pending' ? 'Pending Confirmation' : currentStatus}
                      </span>
                    </h3>
                    <p className="aord-sub">
                      {order.customer?.fullName} &bull; {order.customer?.phone}
                      {order.customer?.email ? ` • ${order.customer.email}` : ' • (No checkout email)'}
                    </p>
                  </div>

                  {/* Simplified Automated Order Status Dropdown (ONLY 4 options) */}
                  <div className="aord-actions">
                    <div
                      className={`aord-status-select-wrap ${
                        currentStatus === 'Pending' ? 'is-action-needed' : ''
                      } ${isTerminal ? 'is-locked' : ''}`}
                    >
                      {isBusy ? (
                        <span className="aord-select-spinner">
                          <Loader2 size={14} className="anot-spin" />
                          <span>Updating...</span>
                        </span>
                      ) : (
                        <>
                          <select
                            aria-label={`Order status for ${order.orderNumber}`}
                            className="aord-status-select"
                            value={dropdownValue}
                            disabled={isBusy || isTerminal}
                            onChange={(e) => handleStatusChange(order, e.target.value)}
                          >
                            {!dropdownValue && (
                              <option value="" disabled>
                                Update Status...
                              </option>
                            )}
                            {DROPDOWN_STATUS_OPTIONS.map((opt) => {
                              const isCurrent = opt === currentStatus;
                              const isAllowed = isCurrent || allowedNext.includes(opt);
                              return (
                                <option key={opt} value={opt} disabled={!isAllowed}>
                                  {opt}
                                </option>
                              );
                            })}
                          </select>
                          {!isTerminal && (
                            <ChevronDown size={15} className="aord-select-chevron" aria-hidden="true" />
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="aord-meta-grid">
                  <div>
                    <span className="aord-meta-label">Items, Total &amp; Payment</span>
                    <div>
                      {(order.items || []).reduce((s, i) => s + Number(i.quantity || 1), 0)} item(s) &bull;{' '}
                      <strong>PKR {Number(order.totalAmount || 0).toLocaleString('en-PK')}</strong>
                    </div>
                    <div className="aord-payment-row">
                      <span className="aord-payment-pill">{paymentInfo.label}</span>
                    </div>
                  </div>

                  <div>
                    <span className="aord-meta-label">Shipping Address</span>
                    <div>{order.customer?.address}</div>
                    <div style={{ fontSize: '0.78rem', color: '#7A6865' }}>
                      {order.customer?.city}
                      {currentStatus !== 'Cancelled' ? ' • Delivery within 7 days' : ''}
                    </div>
                  </div>

                  {currentStatus === 'Cancelled' ? (
                    <div>
                      <span className="aord-meta-label">Cancellation &amp; Refund</span>
                      <div style={{ fontWeight: 600, color: '#6E3437' }}>Order Cancelled</div>
                      <div style={{ fontSize: '0.78rem', color: '#7A6865', marginTop: 2 }}>
                        {paymentInfo.note}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <span className="aord-meta-label">Tracking Info</span>
                      {order.tracking?.trackingId ? (
                        <>
                          <div style={{ fontWeight: 700, color: '#8B4346', letterSpacing: '0.03em' }}>
                            {order.tracking.trackingId}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#7A6865', marginTop: 2 }}>
                            Auto-generated &bull; Within 7 days
                          </div>
                        </>
                      ) : (
                        <div style={{ color: '#8A7674' }}>
                          Auto-generated when marked Confirmed
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Automated Email Delivery Badges */}
                <div className="aord-email-badges">
                  {em.orderReceivedSentAt && (
                    <span className="aord-email-chip">
                      <Mail size={12} /> Order Receipt Sent
                    </span>
                  )}
                  {em.orderConfirmedSentAt && (
                    <span className="aord-email-chip">
                      <Mail size={12} /> Confirmation &amp; Tracking Emailed
                    </span>
                  )}
                  {em.orderDispatchedSentAt && (
                    <span className="aord-email-chip">
                      <Mail size={12} /> Dispatched Email Sent
                    </span>
                  )}
                  {em.orderDeliveredSentAt && (
                    <span className="aord-email-chip">
                      <Mail size={12} /> Delivered Email Sent
                    </span>
                  )}
                  {em.orderCancelledSentAt && (
                    <span className="aord-email-chip">
                      <Mail size={12} /> Cancellation Email Sent
                    </span>
                  )}
                  {order.experienceRating?.stars && (
                    <span
                      className="aord-email-chip"
                      title={order.experienceRating.feedback || 'Customer checkout rating'}
                    >
                      <Star size={12} fill="#8B4346" stroke="#8B4346" />
                      Rated {order.experienceRating.stars}/5
                      {order.experienceRating.feedback ? ` — "${order.experienceRating.feedback}"` : ''}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
