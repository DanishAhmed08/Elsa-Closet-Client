import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './TermsAndConditions.css';

const EXCHANGE_SECTIONS = [
  {
    number: '01',
    title: 'No Return, No Refund — Exchange Only (Elsa Closet Errors)',
    points: [
      'Elsa Closet operates under a strict No Return, No Refund — Exchange Only policy. Product returns and monetary refunds are not accepted, except where required by applicable law.',
      'Exchanges are only permitted when the mistake is made by Elsa Closet, such as delivering a damaged, defective, or incorrect product, or a different size than the one ordered.',
      'Eligible exchange requests must be submitted within 7 days of receiving the order.',
      'Products must be unused, unwashed, and in their original packaging with original tags intact.',
      'For eligible exchanges, customers may receive the correct ordered item or request another available product of the same price by contacting customer support.',
      'Sale and discounted products are eligible for exchange under the same conditions when the mistake is on Elsa Closet’s end.'
    ]
  },
  {
    number: '02',
    title: 'Non-Eligible Exchange Requests (Customer Selections)',
    points: [
      'Customers are strongly advised to carefully review their selected product, size chart measurements, color, and design before placing an order.',
      'If a customer selects the wrong size, color, design, or product while placing an order, the product is not eligible for exchange.',
      'Exchanges due to incorrect customer selections, personal preferences, or a change of mind are not accepted.',
      'Paying additional delivery charges does not make customer-related mistakes eligible for exchange.'
    ]
  },
  {
    number: '03',
    title: 'Exchange Delivery Coverage & Timeframe',
    points: [
      "When an exchange is approved due to a mistake on Elsa Closet's end, all applicable exchange delivery charges will be covered by Elsa Closet, and the customer will receive a discount coupon.",
      'Approved exchange products are expected to be delivered within 7 days after exchange confirmation.'
    ]
  },
  {
    number: '04',
    title: 'Order Cancellations & Statutory Consumer Rights',
    points: [
      <>
        Order cancellation rules (before or after dispatch) are outlined in our{' '}
        <Link to="/terms-and-conditions" className="tc-inline-link">
          Terms &amp; Conditions
        </Link>
        .
      </>,
      'If Elsa Closet cancels a prepaid order, a full refund—including the PKR 250 delivery charges—will be issued via online payment transfer within 3 days.',
      'Nothing in this policy limits your applicable statutory consumer rights under the laws of Pakistan.'
    ]
  },
  {
    number: '05',
    title: 'How to Request an Eligible Exchange',
    lead: 'All exchange requests must be submitted through our customer support team via WhatsApp or email within 7 days of receiving your order, along with:',
    points: [
      'Order number.',
      'Customer name and contact number.',
      'Clear description of the error (damaged, defective, incorrect item, or wrong size delivered compared to your order).',
      'Relevant product photographs (and an unboxing video for damaged product complaints), where applicable.'
    ],
    notes: [
      'Our customer support team is available 24/7 to assist you with eligible exchange requests.',
      <>
        For details on nationwide shipping, delivery timelines, and failed-delivery re-delivery
        charges, please review our{' '}
        <Link to="/shipping-delivery-policy" className="tc-inline-link">
          Shipping &amp; Delivery Policy
        </Link>
        .
      </>
    ]
  }
];

export default function ExchangePolicy() {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="tc-page">
      <article className="tc-doc">
        <button type="button" className="tc-back-btn" onClick={handleBack}>
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <h1 className="tc-title">
          Exchange <em>Policy</em>
        </h1>

        <p className="tc-intro">
          At Elsa Closet, we take great care with every order. We operate under a{' '}
          <strong>7-Day Exchange Policy (Exchange Only — No Returns or Monetary Refunds</strong>,
          except where required by applicable law), under which exchanges are permitted only when
          the mistake is made by Elsa Closet. Please review your selected product, size, color, and
          design carefully before placing an order.
        </p>

        {EXCHANGE_SECTIONS.map((sec) => (
          <section key={sec.number} className="tc-section">
            <h2 className="tc-heading">
              <span className="tc-heading-num">{sec.number}.</span> {sec.title}
            </h2>

            {sec.lead && <p className="tc-section-lead">{sec.lead}</p>}

            <ul className="tc-list">
              {sec.points.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>

            {Array.isArray(sec.notes) &&
              sec.notes.map((n, idx) => (
                <p key={idx} className="tc-section-note">
                  {n}
                </p>
              ))}
          </section>
        ))}

        <div className="tc-closing">
          <p className="tc-closing-line">
            Thank you for choosing Elsa Closet. Your satisfaction and trust are important to us.
          </p>
          <p className="tc-closing-sign">
            <strong>Elsa Closet</strong> &bull;{' '}
            <a
              href="https://www.elsacloset.com"
              target="_blank"
              rel="noopener noreferrer"
              className="tc-inline-link"
            >
              www.elsacloset.com
            </a>
          </p>
        </div>
      </article>
    </div>
  );
}
