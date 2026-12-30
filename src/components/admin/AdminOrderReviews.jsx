import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Star,
  MessageSquare,
  RefreshCw,
  Trash2,
  ShoppingBag,
  MapPin,
  Calendar
} from 'lucide-react';
import adminCard1Bg from '../../assets/Admin Assets/Admin Card 1.PNG';
import adminCard2Bg from '../../assets/Admin Assets/Admin Card 2,4.PNG';
import { apiUrl } from '../../config/api';
import { buildAdminRequestInit } from '../../utils/adminSession';
import './AdminOrderReviews.css';

const API_URL = apiUrl('/api/admin/order-reviews');
const STAR_FILTERS = ['all', 5, 4, 3, 2, 1];

export default function AdminOrderReviews({ globalSearchQuery = '' }) {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    totalOrderReviews: 0,
    avgOrderRating: '0.0',
    avgProductRating: '0.0',
    productRatingsCount: 0,
    combinedAvgRating: '0.0',
    totalCombinedCount: 0,
    starBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [starFilter, setStarFilter] = useState('all');
  const [deletingId, setDeletingId] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const showToast = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4000);
  };

  const fetchOrderReviews = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await fetch(API_URL, buildAdminRequestInit({ method: 'GET' }));
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setReviews(data.reviews || []);
        if (data.summary) setSummary(data.summary);
      } else {
        showToast('error', data.message || 'Failed to load customer reviews.');
      }
    } catch {
      showToast('error', 'Network error while loading customer reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrderReviews(false);
  }, [fetchOrderReviews]);

  const handleDeleteReview = async (rev) => {
    const label =
      rev.source === 'site'
        ? `website review by "${rev.customerName}"`
        : `customer review on Order #${rev.orderNumber}`;
    if (!window.confirm(`Remove ${label}?`)) return;
    try {
      setDeletingId(rev._id);
      const srcParam = rev.source === 'site' ? '?source=site' : '?source=order';
      const res = await fetch(
        `${API_URL}/${rev._id}${srcParam}`,
        buildAdminRequestInit({ method: 'DELETE' })
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to remove review');
      }
      showToast('success', data.message || 'Customer review removed.');
      await fetchOrderReviews(true);
    } catch (err) {
      showToast('error', err.message || 'Unable to delete review.');
    } finally {
      setDeletingId('');
    }
  };

  const filteredReviews = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      if (starFilter !== 'all' && Number(r.stars) !== Number(starFilter)) return false;
      if (!q) return true;
      return (
        String(r.customerName || '').toLowerCase().includes(q) ||
        String(r.customerEmail || '').toLowerCase().includes(q) ||
        String(r.orderNumber || '').toLowerCase().includes(q) ||
        String(r.feedback || '').toLowerCase().includes(q) ||
        String(r.customerCity || '').toLowerCase().includes(q)
      );
    });
  }, [reviews, starFilter, globalSearchQuery]);

  // Build seamless left-to-right marquee half-track (minimum 4 cards per half so loop has zero blank gaps)
  const marqueeHalfItems = useMemo(() => {
    if (filteredReviews.length === 0) return [];
    const repeatTimes = Math.max(1, Math.ceil(4 / filteredReviews.length));
    const expanded = [];
    for (let rep = 0; rep < repeatTimes; rep++) {
      for (const item of filteredReviews) {
        expanded.push({ ...item, _loopKey: `${item._id}-r${rep}` });
      }
    }
    return expanded;
  }, [filteredReviews]);

  const marqueeDurationSec = Math.max(18, marqueeHalfItems.length * 6.5);

  const renderReviewCard = (rev, keySuffix = '') => {
    const formattedDate = rev.ratedAt
      ? new Date(rev.ratedAt).toLocaleString('en-PK', {
          dateStyle: 'medium',
          timeStyle: 'short'
        })
      : '';

    return (
      <article key={`${rev._loopKey || rev._id}${keySuffix}`} className="aor-card aor-marquee-card">
        <div className="aor-card-top">
          <div className="aor-author-block">
            <div className="aor-avatar">
              {String(rev.customerName || 'C').trim().charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="aor-author-name">{rev.customerName}</h3>
              <div className="aor-author-meta">
                <span className="aor-order-badge">
                  {rev.source === 'site' ? 'Website Review' : `Order #${rev.orderNumber}`}
                </span>
                {rev.customerCity && (
                  <span className="aor-meta-item">
                    <MapPin size={12} /> {rev.customerCity}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="aor-card-right">
            <div className="aor-stars" aria-label={`${rev.stars} out of 5 stars`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={15}
                  fill={n <= rev.stars ? '#B45C58' : 'none'}
                  stroke={n <= rev.stars ? '#B45C58' : '#D5C2BC'}
                />
              ))}
              <span className="aor-score-num">{Number(rev.stars).toFixed(1)}</span>
            </div>

            <button
              type="button"
              className="aor-delete-btn"
              title="Delete review"
              disabled={deletingId === rev._id}
              onClick={() => handleDeleteReview(rev)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        <p className={`aor-quote ${!rev.feedback ? 'is-muted' : ''}`}>
          {rev.feedback ? `"${rev.feedback}"` : 'Customer submitted a star rating without a written comment.'}
        </p>

        <div className="aor-card-footer">
          <div className="aor-order-summary">
            <ShoppingBag size={13} />
            {rev.source === 'site' ? (
              <span>Submitted from storefront ({rev.pagePath || '/'})</span>
            ) : (
              <span>
                {rev.itemCount} {rev.itemCount === 1 ? 'item' : 'items'} &bull;{' '}
                <strong>PKR {Number(rev.totalAmount || 0).toLocaleString('en-PK')}</strong>
                {rev.itemsPreview?.[0]?.title ? ` • ${rev.itemsPreview[0].title}` : ''}
              </span>
            )}
          </div>
          {formattedDate && (
            <span className="aor-date">
              <Calendar size={12} /> {formattedDate}
            </span>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="aor-page">
      {feedback.text && (
        <div className={`aor-alert ${feedback.type}`}>{feedback.text}</div>
      )}

      {/* Row 1: 4 KPI Cards (Customer Reviews + Combined Store Avg Rating) */}
      <section className="aor-kpi-grid">
        <div className="aor-kpi-card" style={{ backgroundImage: `url("${adminCard1Bg}")` }}>
          <p className="aor-kpi-label">Customer Reviews</p>
          <div className="aor-kpi-val">
            {loading ? <span className="aor-skel" style={{ width: 48, height: 30 }} /> : summary.totalOrderReviews}
          </div>
          <p className="aor-kpi-sub">Checkout &amp; Website feedback</p>
        </div>

        <div className="aor-kpi-card" style={{ backgroundImage: `url("${adminCard2Bg}")` }}>
          <p className="aor-kpi-label">Customer Avg Rating</p>
          <div className="aor-kpi-val">
            {loading ? <span className="aor-skel" style={{ width: 64, height: 30 }} /> : `${summary.avgOrderRating} ★`}
          </div>
          <p className="aor-kpi-sub">From checkout &amp; storefront</p>
        </div>

        <div className="aor-kpi-card">
          <p className="aor-kpi-label">Product Avg Rating</p>
          <div className="aor-kpi-val">
            {loading ? <span className="aor-skel" style={{ width: 64, height: 30 }} /> : `${summary.avgProductRating} ★`}
          </div>
          <p className="aor-kpi-sub">From {summary.productRatingsCount} product rating(s)</p>
        </div>

        <div className="aor-kpi-card" style={{ backgroundImage: `url("${adminCard2Bg}")` }}>
          <p className="aor-kpi-label">Avg Rating</p>
          <div className="aor-kpi-val">
            {loading ? <span className="aor-skel" style={{ width: 64, height: 30 }} /> : `${summary.combinedAvgRating} ★`}
          </div>
          <p className="aor-kpi-sub">Combined Product &amp; Reviews</p>
        </div>
      </section>

      {/* Filter Toolbar */}
      <div className="aor-toolbar">
        <div className="aor-pills">
          {STAR_FILTERS.map((val) => {
            const label = val === 'all' ? `All (${reviews.length})` : `${val} ★ (${summary.starBreakdown?.[val] || 0})`;
            return (
              <button
                key={String(val)}
                type="button"
                className={`aor-pill ${starFilter === val ? 'active' : ''}`}
                onClick={() => setStarFilter(val)}
              >
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="aor-refresh-btn"
          onClick={() => fetchOrderReviews(false)}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'anot-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Order Reviews Feed */}
      {loading ? (
        <div className="aor-empty">Loading customer reviews...</div>
      ) : filteredReviews.length === 0 ? (
        <div className="aor-empty">
          <MessageSquare size={32} color="#B76E69" strokeWidth={1.6} />
          <h4>No Customer Order Reviews Yet</h4>
          <p>
            When customers submit a rating after placing an order, their review will appear here
            automatically and combine with Product Rating to compute the store&apos;s Avg Rating.
          </p>
        </div>
      ) : (
        <div
          className="aor-marquee-shell"
          style={{ '--aor-duration': `${marqueeDurationSec}s` }}
        >
          <div className="aor-marquee-track">
            <div className="aor-marquee-group">
              {marqueeHalfItems.map((rev) => renderReviewCard(rev, '-a'))}
            </div>
            <div className="aor-marquee-group" aria-hidden="true">
              {marqueeHalfItems.map((rev) => renderReviewCard(rev, '-b'))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
