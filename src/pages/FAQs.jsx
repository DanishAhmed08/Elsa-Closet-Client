import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import './TermsAndConditions.css';
import './FAQs.css';

const FAQ_SECTIONS = [
  {
    number: '01',
    title: 'Orders & Payments',
    items: [
      {
        q: 'Do I need an account to place an order?',
        a: 'No, you can place an order through guest checkout without creating an account.'
      },
      {
        q: 'What payment methods do you accept?',
        a: 'We accept Cash on Delivery (COD), JazzCash, Easypaisa, bank transfers, and debit and credit cards.'
      },
      {
        q: 'Can I pay the full amount online in advance?',
        a: 'Yes, customers may choose to pay the full order amount online in advance, or pay upon delivery through Cash on Delivery (COD).'
      },
      {
        q: 'Do I need to pay delivery charges in advance?',
        a: 'No. Customers are not required to pay delivery charges in advance. For Cash on Delivery (COD) orders, both the product amount and PKR 250 delivery charges are collected upon delivery.'
      },
      {
        q: 'Can I modify my order after placing it?',
        a: 'No, orders cannot be modified once placed.'
      },
      {
        q: 'Can I use multiple discount codes on one order?',
        a: 'No, only one discount code can be applied per order.'
      },
      {
        q: 'How will I receive my order confirmation?',
        a: 'Your order confirmation will be sent to your provided email address.'
      },
      {
        q: 'Can I cancel my order?',
        a: (
          <>
            Yes. Please refer to our{' '}
            <Link to="/terms-and-conditions" className="tc-inline-link">
              Terms &amp; Conditions
            </Link>{' '}
            and{' '}
            <Link to="/exchange-policy" className="tc-inline-link">
              Exchange Policy
            </Link>{' '}
            for cancellation conditions.
          </>
        )
      }
    ]
  },
  {
    number: '02',
    title: 'Products & Sizing',
    items: [
      {
        q: 'Do you offer stitched and unstitched clothing?',
        a: 'Yes, Elsa Closet offers both stitched and unstitched clothing.'
      },
      {
        q: 'How do I select the correct size?',
        a: 'Please review the size chart, selected size, color, and design carefully on the product page before placing your order, as customer selection mistakes are not eligible for exchange.'
      },
      {
        q: 'Will sold-out products be restocked?',
        a: 'Selected products may be restocked depending on availability.'
      },
      {
        q: 'Can I receive restock notifications?',
        a: 'Yes, you can request a notification when a sold-out product becomes available again.'
      },
      {
        q: 'Do you offer custom stitching or customized products?',
        a: 'No, we currently do not offer custom stitching or product customization.'
      },
      {
        q: 'Where can I find fabric details and washing instructions?',
        a: 'Fabric details and washing instructions are available on the respective product pages.'
      },
      {
        q: 'Are the product photographs original?',
        a: 'Yes, we display original product photographs. However, slight color variations may occur due to lighting or screen settings.'
      },
      {
        q: 'Can I request additional product pictures or videos?',
        a: 'Additional photographs and videos may be provided upon request for bulk orders only.'
      }
    ]
  },
  {
    number: '03',
    title: 'Shipping & Delivery',
    items: [
      {
        q: 'Where do you deliver?',
        a: 'We deliver nationwide across Pakistan. International shipping is currently unavailable.'
      },
      {
        q: 'How long does delivery take?',
        a: (
          <>
            Orders are expected to arrive within 7 days. Please refer to our{' '}
            <Link to="/shipping-delivery-policy" className="tc-inline-link">
              Shipping &amp; Delivery Policy
            </Link>{' '}
            for further details.
          </>
        )
      },
      {
        q: 'How much does shipping cost?',
        a: 'Our standard delivery charge is PKR 250 nationwide across Pakistan. For COD orders, delivery charges are collected together with the product amount upon delivery.'
      },
      {
        q: 'How can I track my order?',
        a: 'Once your order is confirmed, you will receive a tracking number via email. You can also track your order directly through our website.'
      },
      {
        q: 'Do you offer express delivery?',
        a: 'Express delivery is not available as a standard service. However, you may contact our support team to discuss urgent delivery requests.'
      },
      {
        q: 'Can I change my delivery address after placing an order?',
        a: 'No, delivery addresses cannot be changed once an order has been placed.'
      },
      {
        q: 'Do you have a physical store or self-pickup option?',
        a: 'No, Elsa Closet currently operates exclusively online.'
      },
      {
        q: 'What happens if my order is delayed?',
        a: 'If the delay occurs on our end, you will receive a discount coupon as compensation.'
      }
    ]
  },
  {
    number: '04',
    title: '7-Day Exchange Policy (Exchange Only)',
    items: [
      {
        q: 'Do you accept product returns or offer monetary refunds?',
        a: 'No. Elsa Closet follows a No Return, No Refund — Exchange Only policy, except where a refund is required by applicable law or if Elsa Closet cancels your order.'
      },
      {
        q: 'When is a product eligible for exchange?',
        a: 'Exchanges are only permitted when the mistake is made by Elsa Closet—such as delivering a damaged, defective, or incorrect product, or a different size than the one you ordered. Eligible requests must be submitted through customer support within 7 days of receiving your order, with items unused, unwashed, and in original packaging with tags.'
      },
      {
        q: 'Can I exchange a product if I ordered the wrong size, color, or design?',
        a: 'No. If a customer selects the wrong size, color, design, or product—or wishes to exchange due to personal preference or change of mind—the item is not eligible for exchange, even if additional delivery charges are offered. Please review your size chart and selections carefully before ordering.'
      },
      {
        q: 'What should I do if I receive a damaged, defective, or incorrect product?',
        a: "Contact our support team within 7 days of delivery with your order details and relevant evidence. An unboxing video is required for damaged product complaints, subject to applicable consumer rights. When the mistake is on Elsa Closet's end, we cover all applicable exchange delivery charges and provide a discount coupon."
      },
      {
        q: 'Who covers the delivery charges for an eligible exchange?',
        a: "Because exchanges apply only to mistakes made by Elsa Closet, all applicable exchange delivery charges are covered by Elsa Closet once your exchange is approved. Customers should keep the item unused in its original packaging with tags."
      },
      {
        q: 'For an eligible exchange, can I choose another product of the same price?',
        a: "Yes. When your order qualifies for exchange due to a mistake on Elsa Closet's end, you may receive the correct item or request another available product of the same price through customer support within 7 days of delivery."
      },
      {
        q: 'Are sale and discounted products eligible for exchange?',
        a: "Yes, sale and discounted products are eligible for exchange within 7 days under the same conditions when the mistake is made by Elsa Closet."
      },
      {
        q: 'How long does an exchange take?',
        a: 'Approved exchange products are expected to be delivered within 7 days after exchange confirmation.'
      },
      {
        q: 'What if Elsa Closet cancels my order?',
        a: 'If Elsa Closet cancels a prepaid order, a full refund—including the PKR 250 delivery charges—is issued via online payment transfer within 3 days.'
      }
    ],
    note: (
      <>
        For complete eligibility conditions and statutory rights details, please refer to our{' '}
        <Link to="/exchange-policy" className="tc-inline-link">
          Exchange Policy
        </Link>
        .
      </>
    )
  },
  {
    number: '05',
    title: 'Account & Customer Support',
    items: [
      {
        q: 'What should I do if I forget my password?',
        a: 'You can reset your password using the Forgot Password option on the login page.'
      },
      {
        q: 'Can I change my registered email address?',
        a: 'No, registered email addresses cannot be changed.'
      },
      {
        q: 'Can I view my previous orders?',
        a: 'Yes, registered customers can view their order history through their account dashboard.'
      },
      {
        q: 'Can I save products to my wishlist?',
        a: 'Yes, you can save your favorite products to your wishlist for future purchases.'
      },
      {
        q: 'Can I leave product reviews and ratings?',
        a: 'Yes, customers can share product reviews and ratings.'
      },
      {
        q: 'Can I place a bulk order?',
        a: 'Yes, bulk orders are accepted. Please contact our customer support team for assistance.'
      },
      {
        q: 'Do you offer discounts on bulk orders?',
        a: 'Special bulk order discounts may occasionally be available. Contact our support team for further information.'
      },
      {
        q: 'How can I contact customer support?',
        a: 'Our customer support team is available 24/7 via email and our Contact Us page.'
      }
    ]
  }
];

export default function FAQs() {
  const navigate = useNavigate();
  // First question open by default; all others collapsed; only one open at a time
  const [openId, setOpenId] = useState('01-0');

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

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="tc-page">
      <article className="tc-doc">
        <button type="button" className="tc-back-btn" onClick={handleBack}>
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <h1 className="tc-title">
          Frequently Asked <em>Questions</em>
        </h1>

        <p className="tc-intro">
          Find answers to commonly asked questions about shopping, payments, deliveries, and more at
          Elsa Closet.
        </p>

        {FAQ_SECTIONS.map((sec) => (
          <section key={sec.number} className="faq-section">
            <h2 className="tc-heading">
              <span className="tc-heading-num">{sec.number}.</span> {sec.title}
            </h2>

            <div className="faq-accordion">
              {sec.items.map((item, idx) => {
                const itemId = `${sec.number}-${idx}`;
                const isOpen = openId === itemId;
                const buttonId = `faq-btn-${itemId}`;
                const panelId = `faq-panel-${itemId}`;

                return (
                  <div key={itemId} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      id={buttonId}
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(itemId)}
                    >
                      <span className="faq-question-text">{item.q}</span>
                      <span className="faq-chevron" aria-hidden="true">
                        <ChevronDown size={16} />
                      </span>
                    </button>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="faq-panel"
                    >
                      <div className="faq-panel-inner">
                        <p className="faq-answer">{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {sec.note && <p className="faq-section-note">{sec.note}</p>}
          </section>
        ))}

        <div className="tc-closing">
          <h3 className="faq-closing-heading">Still have questions?</h3>
          <p className="tc-closing-line">
            We&apos;re always here to help. Contact our customer support team for further assistance.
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
