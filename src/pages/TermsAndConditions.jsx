import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './TermsAndConditions.css';

const TERMS_SECTIONS = [
  {
    number: '01',
    title: 'General Terms & Product Information',
    points: [
      'Elsa Closet offers both stitched and unstitched clothing.',
      'Actual product colors may vary slightly due to photography, lighting, or screen settings.',
      'Customers are strongly advised to carefully review the size chart, selected size, color, design, and product details before placing an order, as customer selection mistakes are not eligible for exchange.',
      'Product prices and availability are subject to change without prior notice for future orders.',
      'All prices are listed in Pakistani Rupees (PKR).'
    ]
  },
  {
    number: '02',
    title: 'Orders & Payments',
    points: [
      'Cash on Delivery (COD) is available across Pakistan.',
      'We accept online payments through JazzCash, Easypaisa, and bank transfer for customers who choose to pay the full order amount online in advance.',
      'Standard delivery charges are PKR 250 nationwide and do not need to be paid in advance.',
      'For COD orders, both the product amount and PKR 250 delivery charges are collected together upon delivery.',
      'All orders are subject to confirmation and product availability.',
      'Elsa Closet reserves the right to cancel fraudulent, suspicious, or unavailable orders.'
    ]
  },
  {
    number: '03',
    title: 'Shipping & Delivery',
    points: [
      'We deliver nationwide across Pakistan through our courier service partners, and customers must provide accurate delivery addresses and active contact information.',
      <>
        Full details regarding delivery charges, the 7-day expected delivery timeframe, order
        tracking, delay compensation, and failed deliveries are outlined in our{' '}
        <Link to="/shipping-delivery-policy" className="tc-inline-link">
          Shipping &amp; Delivery Policy
        </Link>
        .
      </>
    ]
  },
  {
    number: '04',
    title: 'Exchange Policy (No Returns or Monetary Refunds)',
    points: [
      'Elsa Closet operates under an Exchange Only policy. Product returns and monetary refunds are not accepted, except where required by applicable law.',
      'Exchanges are permitted only when the mistake is made by Elsa Closet (such as a damaged, defective, incorrect item, or a different size delivered than ordered). Customer selection errors, personal preferences, or change of mind are not eligible for exchange, even with additional delivery payment.',
      <>
        All rules regarding our 7-Day Exchange Policy, eligibility, product condition requirements,
        and request procedures are governed by our{' '}
        <Link to="/exchange-policy" className="tc-inline-link">
          Exchange Policy
        </Link>
        .
      </>
    ]
  },
  {
    number: '05',
    title: 'Order Cancellation',
    points: [
      'Customers may request order cancellation before or after dispatch.',
      'No advance payment is required for Cash on Delivery (COD) orders.',
      'If Elsa Closet cancels a prepaid order, the customer will receive a full refund, including delivery charges.',
      <>
        Applicable refunds for orders cancelled by Elsa Closet are processed within 3 days in
        accordance with our{' '}
        <Link to="/exchange-policy" className="tc-inline-link">
          Exchange Policy
        </Link>
        .
      </>
    ]
  },
  {
    number: '06',
    title: 'Privacy, Intellectual Property & Legal Terms',
    points: [
      <>
        Personal information is collected, used, shared, and safeguarded in accordance with our{' '}
        <Link to="/privacy-policy" className="tc-inline-link">
          Privacy Policy
        </Link>
        .
      </>,
      "Unauthorized copying, reproduction, or commercial use of Elsa Closet's original logos, product images, designs, and website content is prohibited.",
      'Elsa Closet reserves the right to restrict or suspend customer accounts when necessary for security, fraud prevention, or policy compliance.',
      'Elsa Closet reserves the right to update these Terms & Conditions when necessary.',
      'These terms are governed by the applicable laws of Pakistan and do not override statutory consumer rights.',
      'Our customer support team is available 24/7 through WhatsApp and email.'
    ]
  }
];

export default function TermsAndConditions() {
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
          Terms &amp; <em>Conditions</em>
        </h1>

        <p className="tc-intro">
          Welcome to Elsa Closet. By accessing our website or placing an order, you agree to the
          following Terms &amp; Conditions. We encourage all customers to read these terms carefully
          before making a purchase.
        </p>

        {TERMS_SECTIONS.map((sec) => (
          <section key={sec.number} className="tc-section">
            <h2 className="tc-heading">
              <span className="tc-heading-num">{sec.number}.</span> {sec.title}
            </h2>
            <ul className="tc-list">
              {sec.points.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </section>
        ))}

        <div className="tc-closing">
          <p className="tc-closing-line">
            Thank you for choosing <strong>Elsa Closet</strong>. We are committed to providing
            quality products, reliable service, and a seamless shopping experience.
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
