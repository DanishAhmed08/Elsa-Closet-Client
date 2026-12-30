import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Mail,
  Clock,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  LIMITS,
  clampText,
  validateRequiredText,
  validateEmail
} from '../utils/validation';
import './Contact.css';
import { apiUrl } from '../config/api';

export default function Contact() {
  const { user } = useSelector((state) => state.auth || {});

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [question, setQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Conveniently pre-fill name & email if customer is logged in (still editable)
  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.fullName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedQuestion = question.trim();

    const nameErr = validateRequiredText(trimmedName, 'Full name', {
      min: LIMITS.FULL_NAME_MIN,
      max: LIMITS.FULL_NAME_MAX
    });
    if (nameErr) {
      setStatus({ type: 'error', text: nameErr });
      return;
    }

    const emailErr = validateEmail(trimmedEmail, { required: true });
    if (emailErr) {
      setStatus({ type: 'error', text: emailErr });
      return;
    }

    const msgErr = validateRequiredText(trimmedQuestion, 'Your question', {
      min: LIMITS.CONTACT_MESSAGE_MIN,
      max: LIMITS.CONTACT_MESSAGE_MAX
    });
    if (msgErr) {
      setStatus({ type: 'error', text: msgErr });
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(apiUrl('/api/contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          question: trimmedQuestion
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        setStatus({
          type: 'success',
          text: data.message || 'Thank you! Your message has been sent to Elsa Closet.'
        });
        setQuestion('');
        if (!user) {
          setName('');
          setEmail('');
        }
      } else {
        setStatus({
          type: 'error',
          text: data.message || 'Could not send your message. Please try again.'
        });
      }
    } catch {
      setStatus({
        type: 'error',
        text: 'Unable to reach our server right now. Please try again shortly.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ct-page">
      <Navbar isScrolled={true} />

      <main className="ct-main">
        <div className="ct-grid">
          {/* Left Column: Boutique Contact Details */}
          <div className="ct-info-col">
            <span className="ct-eyebrow">Contact Us</span>
            <h1 className="ct-title">
              We&apos;d Love to <em>Hear from You</em>
            </h1>
            <p className="ct-subtitle">
              Have a question about an order, sizing, fabric care, or bulk orders? Send us a message
              and our Elsa Closet team will get back to you promptly.
            </p>

            <div className="ct-highlights">
              <div className="ct-highlight-card">
                <div className="ct-highlight-icon">
                  <Clock size={19} />
                </div>
                <div className="ct-highlight-body">
                  <h3>24/7 Customer Support</h3>
                  <p>Available around the clock via email and our support form for all order inquiries.</p>
                </div>
              </div>

              <div className="ct-highlight-card">
                <div className="ct-highlight-icon">
                  <Mail size={19} />
                </div>
                <div className="ct-highlight-body">
                  <h3>Direct Inbox Response</h3>
                  <p>Your inquiry goes straight to our admin team so we can reply to your email.</p>
                </div>
              </div>

              <div className="ct-highlight-card">
                <div className="ct-highlight-icon">
                  <MapPin size={19} />
                </div>
                <div className="ct-highlight-body">
                  <h3>Nationwide Online Store</h3>
                  <p>Delivering across Karachi, Lahore, Islamabad &amp; all cities in Pakistan.</p>
                </div>
              </div>
            </div>

            <p className="ct-faq-callout">
              Looking for quick answers about delivery, exchanges, or payments? Visit our{' '}
              <Link to="/faqs" className="ct-faq-link">
                Frequently Asked Questions
              </Link>
              .
            </p>
          </div>

          {/* Right Column: 3-Field Contact Form */}
          <section className="ct-form-card" aria-label="Contact Elsa Closet Form">
            <div className="ct-form-header">
              <h2 className="ct-form-heading">Send Us a Message</h2>
              <p className="ct-form-note">
                Fill in your details below and we&apos;ll respond as soon as possible.
              </p>
            </div>

            <form className="ct-form" onSubmit={handleSubmit} noValidate>
              <div className="ct-field">
                <label htmlFor="ct-name" className="ct-label">
                  Full Name
                </label>
                <input
                  id="ct-name"
                  type="text"
                  className="ct-input"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(clampText(e.target.value, LIMITS.FULL_NAME_MAX))}
                  maxLength={LIMITS.FULL_NAME_MAX}
                  required
                />
              </div>

              <div className="ct-field">
                <label htmlFor="ct-email" className="ct-label">
                  Email Address
                </label>
                <input
                  id="ct-email"
                  type="email"
                  className="ct-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(clampText(e.target.value, LIMITS.EMAIL_MAX))}
                  maxLength={LIMITS.EMAIL_MAX}
                  required
                />
              </div>

              <div className="ct-field">
                <label htmlFor="ct-question" className="ct-label">
                  Your Question
                </label>
                <textarea
                  id="ct-question"
                  className="ct-textarea"
                  placeholder="Write your question, order inquiry, or message here..."
                  value={question}
                  onChange={(e) => setQuestion(clampText(e.target.value, LIMITS.CONTACT_MESSAGE_MAX))}
                  maxLength={LIMITS.CONTACT_MESSAGE_MAX}
                  required
                />
                <div className="ct-char-row">
                  <span>{question.length} / {LIMITS.CONTACT_MESSAGE_MAX}</span>
                </div>
              </div>

              {status.text && (
                <div
                  className={`ct-feedback ${
                    status.type === 'success' ? 'is-success' : 'is-error'
                  }`}
                  role="status"
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <AlertCircle size={18} />
                  )}
                  <span>{status.text}</span>
                </div>
              )}

              <button type="submit" className="ct-submit-btn" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 size={16} className="ct-spinner" />
                    <span>Sending Message...</span>
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
