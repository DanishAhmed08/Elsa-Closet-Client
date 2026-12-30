import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './TermsAndConditions.css';

const SHIPPING_SECTIONS = [
  {
    number: '01',
    title: 'Shipping Coverage',
    points: [
      'We offer nationwide delivery across Pakistan.',
      'All orders are delivered through our courier service partners.',
      'Customers must provide an accurate delivery address and an active contact number to ensure successful delivery.'
    ]
  },
  {
    number: '02',
    title: 'Shipping Charges',
    points: [
      'A standard delivery charge of PKR 250 applies nationwide across Pakistan.',
      'Customers are not required to pay delivery charges in advance.',
      'For Cash on Delivery (COD) orders, both the product amount and PKR 250 delivery charges are collected together upon delivery.',
      'Customers may also choose to pay the full order amount online in advance.',
      <>
        For details on accepted payment methods and cancellation rules, please see our{' '}
        <Link to="/terms-and-conditions" className="tc-inline-link">
          Terms &amp; Conditions
        </Link>{' '}
        and{' '}
        <Link to="/exchange-policy" className="tc-inline-link">
          Exchange Policy
        </Link>
        .
      </>
    ]
  },
  {
    number: '03',
    title: 'Delivery Timeframe & Order Tracking',
    points: [
      'Orders are expected to be delivered within 7 days.',
      'Once an order is confirmed, a tracking number will be provided through email so customers can monitor their shipment.',
      'Deliveries may take place throughout the week, including Sundays, subject to courier availability.',
      'Delivery may be delayed due to public holidays, weather conditions, courier delays, or unforeseen circumstances.',
      "If a delay occurs due to an issue on Elsa Closet's end, the customer will receive a discount coupon as compensation."
    ]
  },
  {
    number: '04',
    title: 'Failed Deliveries & Re-Delivery Charges',
    points: [
      'Customers are responsible for providing accurate shipping information and ensuring their availability to receive orders.',
      'If a parcel is returned due to customer unavailability, incorrect delivery information, or refusal to receive the order, an additional delivery charge of PKR 250 applies for re-delivery.',
      <>
        For reporting damaged, defective, or incorrect parcels delivered due to an error on Elsa
        Closet&apos;s end under our 7-Day Exchange Policy, please refer to our{' '}
        <Link to="/exchange-policy" className="tc-inline-link">
          Exchange Policy
        </Link>
        .
      </>
    ]
  },
  {
    number: '05',
    title: 'Order Updates & Customer Support',
    points: [
      'Customers will receive order confirmations, tracking information, and relevant delivery updates.',
      'For shipping inquiries, delivery delays, or other order-related concerns, customers may contact our support team through WhatsApp or email.',
      'Our customer support team is available 24/7 to assist customers.'
    ]
  }
];

export default function ShippingDeliveryPolicy() {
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
          Shipping &amp; Delivery <em>Policy</em>
        </h1>

        <p className="tc-intro">
          At Elsa Closet, we are committed to providing a smooth, secure, and reliable delivery
          experience. Please review our shipping and delivery policy before placing an order.
        </p>

        {SHIPPING_SECTIONS.map((sec) => (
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
            We appreciate your trust in Elsa Closet and strive to ensure every order reaches you
            safely and efficiently.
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
