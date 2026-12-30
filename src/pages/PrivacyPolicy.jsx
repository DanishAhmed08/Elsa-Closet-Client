import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './TermsAndConditions.css';

const PRIVACY_SECTIONS = [
  {
    number: '01',
    title: 'Information We Collect',
    lead: 'We may collect the following information:',
    points: [
      'Full name, email address, and phone number.',
      'Delivery address and location information.',
      'Profile picture, where provided by registered customers.',
      'Order history and payment transaction information.',
      'Account information and preferences.',
      'Website visits, browsing activity, product interactions, and shopping behavior.'
    ]
  },
  {
    number: '02',
    title: 'How We Use Your Information',
    lead: 'Your information may be used for the following purposes:',
    points: [
      'Processing orders and arranging deliveries.',
      'Providing customer support and assistance.',
      'Sending order confirmations and delivery updates.',
      'Providing promotional offers, discounts, and announcements.',
      'Improving website functionality and customer experience.',
      'Analyzing website performance and customer preferences.',
      'Preventing fraudulent activities and unauthorized access.'
    ]
  },
  {
    number: '03',
    title: 'Information Sharing',
    lead: 'Elsa Closet does not sell or rent customer information to third parties. Information may only be shared when necessary with:',
    points: [
      'Courier services for order delivery.',
      'Secure third-party payment service providers for payment processing.',
      'Google Analytics for website performance and visitor analytics.',
      'Authorized legal authorities when disclosure is required by applicable law.'
    ],
    note: 'Third-party service providers process information according to their respective privacy policies.'
  },
  {
    number: '04',
    title: 'Data Security',
    lead: 'We implement reasonable security measures to protect customer information against unauthorized access, misuse, and disclosure:',
    points: [
      'Our website uses HTTPS encryption.',
      'Customer passwords are securely hashed.',
      'Account registration requires email verification through OTP.',
      'Internal access to personal information is restricted to authorized administrators.',
      "We do not store debit or credit card numbers, CVV codes, or other sensitive card details in Elsa Closet's database."
    ],
    note: 'While we strive to protect your information, no online system can guarantee absolute security.'
  },
  {
    number: '05',
    title: 'Cookies & Tracking',
    lead: 'Elsa Closet uses cookies, browser storage, and similar technologies to improve website functionality and customer experience:',
    points: [
      'Login sessions remain active for up to 24 hours unless the customer logs out earlier.',
      'Shopping cart information may be saved for future visits.',
      'Google Analytics measures website activity for both registered and non-registered visitors.',
      'Analytics services may collect browser information, device information, approximate location, and browsing activity.',
      'We do not use visitor information for personalized advertising or remarketing.',
      'Customers may manage cookies through their browser settings; disabling certain technologies may affect website functionality.'
    ],
    externalLink: {
      label: "Learn more about Google's data practices at:",
      href: 'https://policies.google.com/technologies/partner-sites',
      text: 'https://policies.google.com/technologies/partner-sites'
    }
  },
  {
    number: '06',
    title: 'Customer Rights & Contact',
    points: [
      'Customers can update their personal information through their account settings.',
      'Customers may unsubscribe from promotional communications at any time.',
      'Permanent account deletion is currently not available through the customer dashboard; customers may contact our support team regarding personal information and account-related requests.',
      'Personal information and order records may be retained for legitimate business, security, and legal purposes.',
      <>
        Account use and general website conditions are also subject to our{' '}
        <Link to="/terms-and-conditions" className="tc-inline-link">
          Terms &amp; Conditions
        </Link>
        .
      </>,
      'Elsa Closet reserves the right to update this Privacy Policy when necessary.',
      'Our customer support team is available 24/7 through WhatsApp and email.'
    ],
    note: (
      <>
        For any privacy-related questions, concerns, or assistance, please contact us through our{' '}
        <Link to="/contact" className="tc-inline-link">
          Contact Us page
        </Link>
        .
      </>
    )
  }
];

export default function PrivacyPolicy() {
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
          Privacy <em>Policy</em>
        </h1>

        <p className="tc-intro">
          At Elsa Closet, we value your privacy and are committed to protecting your personal
          information. This Privacy Policy explains how we collect, use, store, and protect your
          information when you visit our website, create an account, or place an order.
        </p>

        {PRIVACY_SECTIONS.map((sec) => (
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

            {sec.note && <p className="tc-section-note">{sec.note}</p>}

            {sec.externalLink && (
              <p className="tc-section-note">
                {sec.externalLink.label}{' '}
                <a
                  href={sec.externalLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tc-inline-link"
                >
                  {sec.externalLink.text}
                </a>
              </p>
            )}
          </section>
        ))}

        <div className="tc-closing">
          <p className="tc-closing-line">
            Your privacy, trust, and security remain our priority.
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
