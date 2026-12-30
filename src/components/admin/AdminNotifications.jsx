import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell,
  ShoppingBag,
  Star,
  AlertTriangle,
  Tag,
  UserCheck,
  CheckCheck,
  Check,
  Trash2,
  RefreshCw,
  Clock,
  ExternalLink,
  Mail,
  Send,
  X,
  Loader2
} from 'lucide-react';
import './AdminNotifications.css';
import { LIMITS, clampText } from '../../utils/validation';
import { apiUrl } from '../../config/api';

const API_BASE = apiUrl('/api/admin/notifications');
const EMAIL_LOGS_API = apiUrl('/api/admin/email-logs');

const EMAIL_TEMPLATE_LABELS = {
  account_verification: 'Verification Code',
  welcome: 'Welcome Email',
  support_reply: 'Support Reply',
  order_received: 'Order Received + PDF',
  order_confirmed: 'Order Confirmed & Tracking',
  order_dispatched: 'Order Dispatched',
  order_delivered: 'Order Delivered',
  order_cancelled: 'Order Cancelled'
};

export const NOTIFICATION_TYPES = [
  { id: 'all', label: 'All Notifications', icon: Bell },
  { id: 'new_order', label: 'New Order', icon: ShoppingBag },
  { id: 'customer_review', label: 'Customer Reviews', icon: Star },
  { id: 'low_stock', label: 'Low Stock Warnings', icon: AlertTriangle },
  { id: 'coupon_redemption', label: 'Coupon Redemptions', icon: Tag },
  { id: 'account_activity', label: 'Account Registered & Login', icon: UserCheck },
  { id: 'contact_message', label: 'Contact Messages', icon: Mail },
];

export const getTypeMeta = (type) => {
  switch (type) {
    case 'new_order':
      return { label: 'New Order', icon: ShoppingBag, tone: 'important' };
    case 'customer_review':
      return { label: 'Customer Reviews', icon: Star, tone: 'soft' };
    case 'low_stock':
      return { label: 'Low Stock Warnings', icon: AlertTriangle, tone: 'important' };
    case 'coupon_redemption':
      return { label: 'Coupon Redemptions', icon: Tag, tone: 'soft' };
    case 'account_activity':
      return { label: 'Account Registered & Login', icon: UserCheck, tone: 'neutral' };
    case 'contact_message':
      return { label: 'Contact Messages', icon: Mail, tone: 'soft' };
    default:
      return { label: 'Notification', icon: Bell, tone: 'soft' };
  }
};

export const formatRelativeTime = (iso) => {
  if (!iso) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const getOrderReminderStatus = (notif) => {
  if (notif.isSeen) {
    return { text: 'Seen • Reminders stopped', urgent: false };
  }
  if (notif.type === 'new_order') {
    if (notif.reminderStage === 0) {
      return { text: 'Unseen • 1h reminder active (then 3h)', urgent: true };
    }
    if (notif.reminderStage === 1) {
      return { text: '1h Reminder Sent • Next reminder in 3h', urgent: true };
    }
    return { text: '3h Final Reminder Sent • Action needed', urgent: true };
  }
  if (notif.reminderStage === 0) {
    return { text: 'Unseen • 1h reminder scheduled', urgent: true };
  }
  return { text: '1h Reminder Sent • Mark seen to clear', urgent: true };
};

const AdminNotifications = ({
  globalSearchQuery = '',
  onNavigateTab,
  onNotificationsChanged,
}) => {
  const [notifications, setNotifications] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    unseen: 0,
    byType: {
      new_order: { total: 0, unseen: 0 },
      customer_review: { total: 0, unseen: 0 },
      low_stock: { total: 0, unseen: 0 },
      coupon_redemption: { total: 0, unseen: 0 },
      account_activity: { total: 0, unseen: 0 },
      contact_message: { total: 0, unseen: 0 },
    },
  });
  const [activeType, setActiveType] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // all | unseen | seen
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [viewMode, setViewMode] = useState('alerts'); // alerts | emails
  const [emailLogs, setEmailLogs] = useState([]);
  const [emailCounts, setEmailCounts] = useState({ total: 0, sent: 0, failed: 0, pending: 0 });
  const [emailStatusFilter, setEmailStatusFilter] = useState('all');
  const [emailLoading, setEmailLoading] = useState(false);
  const [retryingLogId, setRetryingLogId] = useState('');
  const [emailActionMsg, setEmailActionMsg] = useState({ type: '', text: '' });
  const [replyingId, setReplyingId] = useState('');
  const [replySubject, setReplySubject] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replySending, setReplySending] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState({ id: '', type: '', text: '' });
  const autoSeenDoneRef = React.useRef(false);

  const fetchNotifications = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (activeType !== 'all') params.set('type', activeType);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (globalSearchQuery.trim()) params.set('search', globalSearchQuery.trim());

      const res = await fetch(`${API_BASE}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const list = data.notifications || [];
        setNotifications(list);
        if (data.counts) setCounts(data.counts);

        // When admin opens & views the Notifications page, automatically mark unseen notifications as seen
        if (!autoSeenDoneRef.current && (data.counts?.unseen || 0) > 0) {
          autoSeenDoneRef.current = true;
          fetch(`${API_BASE}/seen-all`, {
            method: 'PATCH',
            headers: { Authorization: `Bearer ${token}` },
          })
            .then((r) => {
              if (r.ok) {
                setNotifications((prev) =>
                  prev.map((n) => ({ ...n, isSeen: true, nextReminderAt: null }))
                );
                setCounts((prev) => {
                  const nextByType = {};
                  Object.keys(prev.byType || {}).forEach((k) => {
                    nextByType[k] = { ...(prev.byType[k] || { total: 0 }), unseen: 0 };
                  });
                  return { ...prev, unseen: 0, byType: nextByType };
                });
                onNotificationsChanged?.();
              }
            })
            .catch(() => {});
        }
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [activeType, statusFilter, globalSearchQuery, onNotificationsChanged]);

  useEffect(() => {
    fetchNotifications(false);
    const interval = setInterval(() => fetchNotifications(true), 25000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleMarkSeen = async (notif, e) => {
    if (e) e.stopPropagation();
    if (!notif || notif.isSeen) return;
    try {
      setBusyId(notif._id);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/${notif._id}/seen`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchNotifications(true);
        onNotificationsChanged?.();
      }
    } catch (err) {
      console.error('Mark seen error:', err);
    } finally {
      setBusyId('');
    }
  };

  const handleMarkAllSeen = async () => {
    try {
      setBulkBusy(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/seen-all`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchNotifications(true);
        onNotificationsChanged?.();
      }
    } catch (err) {
      console.error('Mark all seen error:', err);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleClearSeen = async () => {
    try {
      setBulkBusy(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/clear/seen`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchNotifications(true);
        onNotificationsChanged?.();
      }
    } catch (err) {
      console.error('Clear seen error:', err);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleDeleteOne = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      setBusyId(id);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchNotifications(true);
        onNotificationsChanged?.();
      }
    } catch (err) {
      console.error('Delete notification error:', err);
    } finally {
      setBusyId('');
    }
  };

  const handleOpenNotification = async (notif) => {
    if (!notif.isSeen) {
      await handleMarkSeen(notif);
    }
    if (notif.linkTab && notif.linkTab !== 'Notifications') {
      onNavigateTab?.(notif.linkTab);
    }
  };

  const fetchEmailLogs = useCallback(async (silent = false) => {
    try {
      if (!silent) setEmailLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (emailStatusFilter !== 'all') params.set('status', emailStatusFilter);
      if (globalSearchQuery.trim()) params.set('search', globalSearchQuery.trim());
      const res = await fetch(`${EMAIL_LOGS_API}?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setEmailLogs(data.logs || []);
        if (data.counts) setEmailCounts(data.counts);
      }
    } catch (err) {
      console.error('Failed to fetch email logs:', err);
    } finally {
      setEmailLoading(false);
    }
  }, [emailStatusFilter, globalSearchQuery]);

  useEffect(() => {
    if (viewMode === 'emails') {
      fetchEmailLogs(false);
    }
  }, [viewMode, fetchEmailLogs]);

  const handleRetryEmailLog = async (logId) => {
    try {
      setRetryingLogId(logId);
      setEmailActionMsg({ type: '', text: '' });
      const token = localStorage.getItem('token');
      const res = await fetch(`${EMAIL_LOGS_API}/${logId}/retry`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setEmailActionMsg({ type: 'success', text: data.message || 'Email resent successfully!' });
        await fetchEmailLogs(true);
      } else {
        setEmailActionMsg({ type: 'error', text: data.message || 'Retry failed.' });
      }
    } catch {
      setEmailActionMsg({ type: 'error', text: 'Network error while retrying email.' });
    } finally {
      setRetryingLogId('');
    }
  };

  const handleToggleReplyBox = (notif, e) => {
    if (e) e.stopPropagation();
    if (replyingId === notif._id) {
      setReplyingId('');
      setReplySubject('');
      setReplyText('');
      return;
    }
    setReplyingId(notif._id);
    setReplySubject(notif.meta?.inquirySubject || 'Your Elsa Closet Inquiry');
    setReplyText('');
    setReplyFeedback({ id: '', type: '', text: '' });
  };

  const handleSendReply = async (notif, e) => {
    if (e) e.preventDefault();
    const trimmed = replyText.trim();
    if (trimmed.length < 2) {
      setReplyFeedback({
        id: notif._id,
        type: 'error',
        text: 'Please write your reply message before sending.'
      });
      return;
    }

    try {
      setReplySending(true);
      setReplyFeedback({ id: '', type: '', text: '' });
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/${notif._id}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          replyMessage: trimmed,
          inquirySubject: replySubject.trim() || notif.meta?.inquirySubject || 'Your Elsa Closet Inquiry'
        })
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        if (data.notification) {
          setNotifications((prev) =>
            prev.map((item) => (item._id === notif._id ? data.notification : item))
          );
        }
        setReplyingId('');
        setReplyText('');
        setReplyFeedback({
          id: notif._id,
          type: 'success',
          text: data.message || `Reply sent to ${notif.meta?.senderEmail || 'customer'}!`
        });
        onNotificationsChanged?.();
      } else {
        setReplyFeedback({
          id: notif._id,
          type: 'error',
          text: data.message || 'Could not send reply email. Please try again.'
        });
      }
    } catch {
      setReplyFeedback({
        id: notif._id,
        type: 'error',
        text: 'Network error while sending reply email.'
      });
    } finally {
      setReplySending(false);
    }
  };

  if (loading && notifications.length === 0) {
    return <AdminNotificationsSkeleton />;
  }

  return (
    <div className="anot-page">
      {/* ── VIEW SWITCHER: STORE ALERTS vs AUTOMATED EMAIL HISTORY ── */}
      <div className="anot-mode-bar">
        <div className="anot-seg-group">
          <button
            type="button"
            className={`anot-seg-btn ${viewMode === 'alerts' ? 'active' : ''}`}
            onClick={() => setViewMode('alerts')}
          >
            Store Alerts ({counts.total})
          </button>
          <button
            type="button"
            className={`anot-seg-btn ${viewMode === 'emails' ? 'active' : ''}`}
            onClick={() => setViewMode('emails')}
          >
            Email History {emailCounts.total > 0 ? `(${emailCounts.total})` : ''}
          </button>
        </div>
      </div>

      {viewMode === 'emails' ? (
        <div className="anot-email-view">
          <section className="anot-kpi-grid">
            <div className="anot-kpi-card">
              <span className="anot-kpi-icon"><Mail size={17} /></span>
              <div>
                <span className="anot-kpi-label">Total Emails</span>
                <strong className="anot-kpi-val">{emailCounts.total}</strong>
              </div>
            </div>
            <div className="anot-kpi-card highlight">
              <span className="anot-kpi-icon"><Check size={17} /></span>
              <div>
                <span className="anot-kpi-label">Delivered</span>
                <strong className="anot-kpi-val">{emailCounts.sent}</strong>
              </div>
            </div>
            <div className="anot-kpi-card">
              <span className="anot-kpi-icon"><AlertTriangle size={17} /></span>
              <div>
                <span className="anot-kpi-label">Failed</span>
                <strong className="anot-kpi-val">{emailCounts.failed}</strong>
              </div>
            </div>
            <div className="anot-kpi-card">
              <span className="anot-kpi-icon"><Clock size={17} /></span>
              <div>
                <span className="anot-kpi-label">Pending</span>
                <strong className="anot-kpi-val">{emailCounts.pending}</strong>
              </div>
            </div>
          </section>

          <div className="anot-toolbar-card">
            <div className="anot-controls-row">
              <div className="anot-seg-group">
                {[
                  { id: 'all', label: `All (${emailCounts.total})` },
                  { id: 'sent', label: `Sent (${emailCounts.sent})` },
                  { id: 'failed', label: `Failed (${emailCounts.failed})` },
                  { id: 'pending', label: `Pending (${emailCounts.pending})` }
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`anot-seg-btn ${emailStatusFilter === st.id ? 'active' : ''}`}
                    onClick={() => setEmailStatusFilter(st.id)}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="anot-btn-outline"
                onClick={() => fetchEmailLogs(false)}
                disabled={emailLoading}
              >
                <RefreshCw size={14} className={emailLoading ? 'anot-spin' : ''} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {emailActionMsg.text && (
            <div className={`anot-reply-status ${emailActionMsg.type === 'error' ? 'is-error' : 'is-success'}`}>
              {emailActionMsg.text}
            </div>
          )}

          <div className="anot-feed-card">
            {emailLoading && emailLogs.length === 0 ? (
              <div className="anot-empty-state"><p>Loading email delivery logs...</p></div>
            ) : emailLogs.length === 0 ? (
              <div className="anot-empty-state">
                <div className="anot-empty-icon"><Mail size={26} /></div>
                <h3>No Email History Yet</h3>
                <p>Automated verification, welcome, order receipt, tracking, delivery, and support reply emails will be logged here.</p>
              </div>
            ) : (
              <div className="anot-list">
                {emailLogs.map((log) => (
                  <div key={log._id} className="anot-item">
                    <div className={`anot-item-icon ${log.status === 'failed' ? 'important' : 'soft'}`}>
                      <Mail size={18} />
                    </div>
                    <div className="anot-item-body">
                      <div className="anot-item-top">
                        <div className="anot-item-badges">
                          <span className="anot-type-pill soft">
                            {EMAIL_TEMPLATE_LABELS[log.templateType] || log.templateType}
                          </span>
                          <span className={`anot-replied-pill ${log.status === 'failed' ? 'is-failed' : ''}`}>
                            {log.status === 'sent' ? 'Sent' : log.status === 'failed' ? 'Failed' : 'Pending'}
                          </span>
                          {log.hasAttachment && (
                            <span className="anot-type-pill neutral">PDF Attached</span>
                          )}
                        </div>
                        <span className="anot-item-time">{formatRelativeTime(log.sentAt || log.createdAt)}</span>
                      </div>
                      <h4 className="anot-item-title">{log.subject}</h4>
                      <p className="anot-item-msg">
                        To: <strong>{log.recipientEmail}</strong>
                        {log.recipientName ? ` (${log.recipientName})` : ''} &bull; Attempts: {log.attempts || 1}
                      </p>
                      {log.status === 'failed' && log.lastError && (
                        <div className="anot-reply-status is-error" style={{ marginTop: 6 }}>
                          Error: {log.lastError}
                        </div>
                      )}
                    </div>
                    <div className="anot-item-actions">
                      {log.status === 'failed' && log.templateType !== 'account_verification' && (
                        <button
                          type="button"
                          className="anot-btn-primary"
                          disabled={retryingLogId === log._id}
                          onClick={() => handleRetryEmailLog(log._id)}
                        >
                          {retryingLogId === log._id ? (
                            <>
                              <Loader2 size={14} className="anot-spin" />
                              <span>Retrying...</span>
                            </>
                          ) : (
                            <>
                              <RefreshCw size={14} />
                              <span>Retry</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
      {/* ── KPI SUMMARY ROW ── */}
      <section className="anot-kpi-grid">
        <div className="anot-kpi-card">
          <span className="anot-kpi-icon"><Bell size={17} /></span>
          <div>
            <span className="anot-kpi-label">Total Notifications</span>
            <strong className="anot-kpi-val">{counts.total}</strong>
          </div>
        </div>

        <div className="anot-kpi-card highlight">
          <span className="anot-kpi-icon"><Clock size={17} /></span>
          <div>
            <span className="anot-kpi-label">Unseen Alerts</span>
            <strong className="anot-kpi-val">{counts.unseen}</strong>
          </div>
        </div>

        <div className="anot-kpi-card">
          <span className="anot-kpi-icon"><ShoppingBag size={17} /></span>
          <div>
            <span className="anot-kpi-label">New Orders</span>
            <strong className="anot-kpi-val">
              {counts.byType?.new_order?.total || 0}
              {(counts.byType?.new_order?.unseen || 0) > 0 && (
                <small className="anot-kpi-sub"> ({counts.byType.new_order.unseen} unseen)</small>
              )}
            </strong>
          </div>
        </div>

        <div className="anot-kpi-card">
          <span className="anot-kpi-icon"><AlertTriangle size={17} /></span>
          <div>
            <span className="anot-kpi-label">Low Stock &amp; Reviews</span>
            <strong className="anot-kpi-val">
              {(counts.byType?.low_stock?.total || 0) + (counts.byType?.customer_review?.total || 0)}
            </strong>
          </div>
        </div>
      </section>

      {/* ── FILTER PILLS & ACTION BAR ── */}
      <div className="anot-toolbar-card">
        <div className="anot-category-pills">
          {NOTIFICATION_TYPES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeType === cat.id;
            const catCount =
              cat.id === 'all' ? counts.total : (counts.byType?.[cat.id]?.total || 0);
            const catUnseen =
              cat.id === 'all' ? counts.unseen : (counts.byType?.[cat.id]?.unseen || 0);

            return (
              <button
                key={cat.id}
                type="button"
                className={`anot-cat-pill ${isActive ? 'active' : ''}`}
                onClick={() => setActiveType(cat.id)}
              >
                <Icon size={14} />
                <span>{cat.label}</span>
                <span className={`anot-cat-count ${catUnseen > 0 ? 'has-unseen' : ''}`}>
                  {catCount}
                </span>
              </button>
            );
          })}
        </div>

        <div className="anot-controls-row">
          <div className="anot-seg-group">
            {[
              { id: 'all', label: 'All' },
              { id: 'unseen', label: `Unseen (${counts.unseen})` },
              { id: 'seen', label: 'Seen' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                className={`anot-seg-btn ${statusFilter === st.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(st.id)}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="anot-action-btns">
            <button
              type="button"
              className="anot-btn-outline"
              onClick={() => fetchNotifications(false)}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? 'anot-spin' : ''} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              className="anot-btn-outline"
              onClick={handleClearSeen}
              disabled={bulkBusy || counts.total - counts.unseen <= 0}
            >
              <Trash2 size={14} />
              <span>Clear Seen</span>
            </button>

            <button
              type="button"
              className="anot-btn-primary"
              onClick={handleMarkAllSeen}
              disabled={bulkBusy || counts.unseen === 0}
            >
              <CheckCheck size={15} />
              <span>Mark All Seen</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── NOTIFICATIONS FEED ── */}
      <div className="anot-feed-card">
        {notifications.length === 0 ? (
          <div className="anot-empty-state">
            <div className="anot-empty-icon"><Bell size={28} /></div>
            <h3>No Notifications Yet</h3>
            <p>
              New orders, customer reviews, low stock warnings, coupon redemptions, and account registrations or logins will appear here in real time.
            </p>
          </div>
        ) : (
          <div className="anot-list">
            {notifications.map((notif) => {
              const meta = getTypeMeta(notif.type);
              const Icon = meta.icon;
              const reminderInfo = getOrderReminderStatus(notif);
              const isBusy = busyId === notif._id;

              return (
                <div
                  key={notif._id}
                  className={`anot-item ${!notif.isSeen ? 'unseen' : ''} ${notif.isImportant && !notif.isSeen ? 'important' : ''}`}
                  onClick={() => handleMarkSeen(notif)}
                >
                  <div className={`anot-item-icon ${meta.tone}`}>
                    <Icon size={18} />
                  </div>

                  <div className="anot-item-body">
                    <div className="anot-item-top">
                      <div className="anot-item-badges">
                        {!notif.isSeen && <span className="anot-unseen-dot" title="Unseen" />}
                        <span className={`anot-type-pill ${meta.tone}`}>{meta.label}</span>
                        {notif.isImportant && (
                          <span className="anot-important-pill">Important</span>
                        )}
                        {notif.type === 'contact_message' && Array.isArray(notif.meta?.replies) && notif.meta.replies.length > 0 && (
                          <span className="anot-replied-pill">Replied</span>
                        )}
                      </div>
                      <span className="anot-item-time">{formatRelativeTime(notif.createdAt)}</span>
                    </div>

                    <h4 className="anot-item-title">{notif.title}</h4>
                    <p className="anot-item-msg">
                      {notif.type === 'contact_message' && notif.meta?.question
                        ? `${notif.meta.senderEmail ? `${notif.meta.senderEmail} — ` : ''}${notif.meta.question}`
                        : notif.message}
                    </p>

                    {notif.type === 'contact_message' && Array.isArray(notif.meta?.replies) && notif.meta.replies.length > 0 && (
                      <div className="anot-reply-history" onClick={(e) => e.stopPropagation()}>
                        {notif.meta.replies.map((rep, rIdx) => (
                          <div key={rIdx} className="anot-reply-bubble">
                            <div className="anot-reply-bubble-meta">
                              <span>Replied by {rep.sentBy || 'Admin'}</span>
                              <span>{formatRelativeTime(rep.sentAt)}</span>
                            </div>
                            <p className="anot-reply-bubble-text">{rep.message}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {replyFeedback.id === notif._id && replyFeedback.text && (
                      <div
                        className={`anot-reply-status ${replyFeedback.type === 'error' ? 'is-error' : 'is-success'}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {replyFeedback.text}
                      </div>
                    )}

                    {replyingId === notif._id && (
                      <form
                        className="anot-reply-box"
                        onClick={(e) => e.stopPropagation()}
                        onSubmit={(e) => handleSendReply(notif, e)}
                      >
                        <div className="anot-reply-box-head">
                          <span>
                            Replying to{' '}
                            <strong>{notif.meta?.senderName || 'Customer'}</strong>{' '}
                            ({notif.meta?.senderEmail || notif.relatedId})
                          </span>
                          <button
                            type="button"
                            className="anot-reply-close"
                            onClick={(e) => handleToggleReplyBox(notif, e)}
                            aria-label="Close reply box"
                          >
                            <X size={14} />
                          </button>
                        </div>

                        <input
                          type="text"
                          className="anot-reply-subject"
                          placeholder="Inquiry Subject (sent as Re: ...)"
                          value={replySubject}
                          onChange={(e) => setReplySubject(clampText(e.target.value, LIMITS.REPLY_SUBJECT_MAX))}
                          maxLength={LIMITS.REPLY_SUBJECT_MAX}
                          disabled={replySending}
                        />

                        <textarea
                          className="anot-reply-textarea"
                          placeholder="Write your full reply message here..."
                          rows={4}
                          value={replyText}
                          onChange={(e) => setReplyText(clampText(e.target.value, LIMITS.REPLY_MESSAGE_MAX))}
                          maxLength={LIMITS.REPLY_MESSAGE_MAX}
                          autoFocus
                          disabled={replySending}
                        />

                        <div className="anot-reply-footer">
                          <span className="anot-reply-hint">
                            Will be sent directly via email to {notif.meta?.senderEmail || notif.relatedId} ({replyText.length} / {LIMITS.REPLY_MESSAGE_MAX})
                          </span>
                          <div className="anot-reply-btns">
                            <button
                              type="button"
                              className="anot-btn-outline anot-reply-cancel"
                              onClick={(e) => handleToggleReplyBox(notif, e)}
                              disabled={replySending}
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="anot-btn-primary anot-reply-send"
                              disabled={replySending || replyText.trim().length < 2}
                            >
                              {replySending ? (
                                <>
                                  <Loader2 size={14} className="anot-spin" />
                                  <span>Sending...</span>
                                </>
                              ) : (
                                <>
                                  <Send size={14} />
                                  <span>Send Reply</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </form>
                    )}

                    {reminderInfo && (
                      <div className={`anot-reminder-strip ${reminderInfo.urgent ? 'active' : 'done'}`}>
                        <Clock size={12} />
                        <span>{reminderInfo.text}</span>
                      </div>
                    )}
                  </div>

                  <div className="anot-item-actions" onClick={(e) => e.stopPropagation()}>
                    {!notif.isSeen && (
                      <button
                        type="button"
                        className="anot-seen-btn"
                        disabled={isBusy}
                        onClick={(e) => handleMarkSeen(notif, e)}
                        title="Mark as seen (stops any order reminders)"
                      >
                        <Check size={14} />
                        <span>Mark Seen</span>
                      </button>
                    )}

                    {notif.type === 'contact_message' && (notif.meta?.senderEmail || notif.relatedId) && (
                      <button
                        type="button"
                        className={`anot-open-btn ${replyingId === notif._id ? 'is-active' : ''}`}
                        onClick={(e) => handleToggleReplyBox(notif, e)}
                        title={`Reply to ${notif.meta?.senderEmail || notif.relatedId}`}
                      >
                        <Mail size={14} />
                        <span>{replyingId === notif._id ? 'Close' : 'Reply'}</span>
                      </button>
                    )}

                    {notif.linkTab && notif.linkTab !== 'Notifications' && (
                      <button
                        type="button"
                        className="anot-open-btn"
                        onClick={() => handleOpenNotification(notif)}
                        title={`Go to ${notif.linkTab}`}
                      >
                        <ExternalLink size={14} />
                        <span>{notif.linkTab}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      className="anot-del-btn"
                      disabled={isBusy}
                      onClick={(e) => handleDeleteOne(notif._id, e)}
                      title="Delete notification"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
};

export const AdminNotificationsSkeleton = () => (
  <div className="anot-page" aria-label="Loading notifications...">
    {/* KPI Skeleton */}
    <section className="anot-kpi-grid">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="anot-kpi-card">
          <div className="anot-skel-bone" style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1 }}>
            <div className="anot-skel-bone" style={{ width: 96, height: 11 }} />
            <div className="anot-skel-bone" style={{ width: 58, height: 22 }} />
          </div>
        </div>
      ))}
    </section>

    {/* Toolbar Skeleton */}
    <div className="anot-toolbar-card">
      <div className="anot-category-pills">
        {[128, 96, 134, 146, 144, 178].map((w, idx) => (
          <div
            key={idx}
            className={`anot-skel-bone ${idx === 0 ? 'anot-skel-rose' : ''}`}
            style={{ width: w, height: 34, borderRadius: 999 }}
          />
        ))}
      </div>
      <div className="anot-controls-row">
        <div className="anot-skel-bone" style={{ width: 220, height: 36, borderRadius: 10 }} />
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="anot-skel-bone" style={{ width: 96, height: 36, borderRadius: 10 }} />
          <div className="anot-skel-bone anot-skel-rose" style={{ width: 132, height: 36, borderRadius: 10 }} />
        </div>
      </div>
    </div>

    {/* Feed Items Skeleton */}
    <div className="anot-feed-card">
      <div className="anot-list">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="anot-item">
            <div className="anot-skel-bone" style={{ width: 42, height: 42, borderRadius: 12, flexShrink: 0 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div className="anot-skel-bone anot-skel-rose" style={{ width: 112, height: 20, borderRadius: 999 }} />
                <div className="anot-skel-bone" style={{ width: 54, height: 12 }} />
              </div>
              <div className="anot-skel-bone" style={{ width: '48%', height: 16 }} />
              <div className="anot-skel-bone" style={{ width: '82%', height: 13 }} />
            </div>
            <div className="anot-skel-bone" style={{ width: 94, height: 32, borderRadius: 9, flexShrink: 0 }} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default AdminNotifications;
