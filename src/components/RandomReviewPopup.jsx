import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Star, X, CheckCircle2 } from 'lucide-react';
import { LIMITS, clampText } from '../utils/validation';
import { apiUrl } from '../config/api';
import './RandomReviewPopup.css';

const SUBMITTED_STORAGE_KEY = 'ec_site_review_submitted_at';
const DISMISSED_SESSION_KEY = 'ec_site_review_dismissed';
const SUBMIT_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Loved It!'];

const ALLOWED_STOREFRONT_PREFIXES = [
  '/shop',
  '/unstitched',
  '/product',
  '/about',
  '/contact',
  '/faqs',
  '/track-order'
];

const isExcludedPath = (pathname = '/') => {
  if (pathname === '/') return false;
  return !ALLOWED_STOREFRONT_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
};

export default function RandomReviewPopup() {
  const location = useLocation();
  const { user, token } = useSelector((state) => state.auth);
  const isAdminUser = user?.role === 'admin';

  const [isOpen, setIsOpen] = useState(false);
  const [stars, setStars] = useState(0);
  const [hoverStars, setHoverStars] = useState(0);
  const [name, setName] = useState('');
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const scheduledRef = useRef(false);
  const currentPathRef = useRef(location.pathname);

  useEffect(() => {
    currentPathRef.current = location.pathname;
    if (isExcludedPath(location.pathname) && isOpen && !submitting) {
      setIsOpen(false);
    }
  }, [location.pathname, isOpen, submitting]);

  useEffect(() => {
    if (user?.fullName && !name) {
      setName(user.fullName);
    }
  }, [user, name]);

  // Schedule a single random non-intrusive popup per browsing session (22s–55s)
  useEffect(() => {
    if (isAdminUser || scheduledRef.current) return undefined;

    try {
      if (sessionStorage.getItem(DISMISSED_SESSION_KEY) === '1') return undefined;
      const lastSubmitted = Number(localStorage.getItem(SUBMITTED_STORAGE_KEY) || 0);
      if (lastSubmitted && Date.now() - lastSubmitted < SUBMIT_COOLDOWN_MS) return undefined;
    } catch {
      // ignore storage errors
    }

    scheduledRef.current = true;
    const randomDelayMs = 22000 + Math.floor(Math.random() * 33000); // 22s to 55s

    const timer = setTimeout(() => {
      try {
        if (sessionStorage.getItem(DISMISSED_SESSION_KEY) === '1') return;
        const latestSubmit = Number(localStorage.getItem(SUBMITTED_STORAGE_KEY) || 0);
        if (latestSubmit && Date.now() - latestSubmit < SUBMIT_COOLDOWN_MS) return;
      } catch {
        // ignore
      }

      if (!isExcludedPath(currentPathRef.current)) {
        setIsOpen(true);
      }
    }, randomDelayMs);

    return () => clearTimeout(timer);
  }, [isAdminUser]);

  const handleDismiss = () => {
    if (submitting) return;
    try {
      sessionStorage.setItem(DISMISSED_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setIsOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (stars < 1 || stars > 5) {
      setError('Please tap a star to select your rating.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(apiUrl('/api/site-reviews'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: name.trim(),
          stars,
          feedback: feedback.trim(),
          pagePath: currentPathRef.current || '/'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        try {
          localStorage.setItem(SUBMITTED_STORAGE_KEY, String(Date.now()));
          sessionStorage.setItem(DISMISSED_SESSION_KEY, '1');
        } catch {
          // ignore
        }
        setSubmitted(true);
        setTimeout(() => {
          setIsOpen(false);
        }, 1600);
      } else {
        setError(data.message || 'Unable to submit review. Please try again.');
      }
    } catch {
      setError('Network error while saving your review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen || isAdminUser) return null;

  return (
    <div
      className="rrp-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rrp-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
    >
      <div className="rrp-modal">
        <button
          type="button"
          className="rrp-close"
          aria-label="Close review popup"
          disabled={submitting}
          onClick={handleDismiss}
        >
          <X size={17} />
        </button>

        {submitted ? (
          <div className="rrp-thanks">
            <div className="rrp-thanks-icon">
              <CheckCircle2 size={28} strokeWidth={1.8} />
            </div>
            <h2 id="rrp-heading" className="rrp-title">
              Thank <span className="rrp-italic">You!</span>
            </h2>
            <p className="rrp-sub">
              Your {stars}-star review helps us make Elsa Closet even better.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rrp-form">
            <span className="rrp-eyebrow">Your Feedback Matters</span>
            <h2 id="rrp-heading" className="rrp-title">
              Enjoying <span className="rrp-italic">Elsa Closet?</span>
            </h2>
            <p className="rrp-sub">
              Take a quick moment to rate your browsing experience with us.
            </p>

            <div
              className="rrp-stars"
              role="radiogroup"
              aria-label="Star rating"
              onMouseLeave={() => setHoverStars(0)}
            >
              {[1, 2, 3, 4, 5].map((starVal) => {
                const active = starVal <= (hoverStars || stars);
                return (
                  <button
                    key={starVal}
                    type="button"
                    role="radio"
                    aria-checked={stars === starVal}
                    aria-label={`${starVal} ${starVal === 1 ? 'star' : 'stars'}`}
                    className={`rrp-star-btn ${active ? 'is-active' : ''}`}
                    onMouseEnter={() => setHoverStars(starVal)}
                    onClick={() => {
                      setStars(starVal);
                      setError('');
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

            <div className="rrp-label-text">
              {RATING_LABELS[hoverStars || stars] || 'Tap a star to rate'}
            </div>

            {!user?.fullName && (
              <div className="rrp-field">
                <input
                  type="text"
                  className="rrp-input"
                  placeholder="Your name (optional)"
                  value={name}
                  onChange={(e) => setName(clampText(e.target.value, LIMITS.FULL_NAME_MAX))}
                  maxLength={LIMITS.FULL_NAME_MAX}
                />
              </div>
            )}

            <div className="rrp-field">
              <textarea
                className="rrp-textarea"
                rows={3}
                placeholder="Share a quick thought about our collection or website (optional)..."
                value={feedback}
                onChange={(e) => setFeedback(clampText(e.target.value, 300))}
                maxLength={300}
              />
              <span className="rrp-charcount">{feedback.length}/300</span>
            </div>

            {error && (
              <p className="rrp-error" role="alert">
                {error}
              </p>
            )}

            <div className="rrp-actions">
              <button type="submit" className="rrp-submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
              <button
                type="button"
                className="rrp-later"
                disabled={submitting}
                onClick={handleDismiss}
              >
                Maybe Later
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
