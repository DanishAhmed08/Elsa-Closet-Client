import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import logo from '../assets/Logo Without BG.png'
import { makeLogoTransparent, getCachedTransparentLogo } from '../utils/imageHelper'
import { fastFetchJson, getCachedJson } from '../utils/fastCache'
import { prefetchRoute } from '../utils/routePrefetch'
import { LIMITS, clampText, validateEmail } from '../utils/validation'
import './Footer.css'
import { apiUrl } from '../config/api';

const DEFAULT_SHOP_PAGES = [
  { name: 'All Products', slug: 'all-products', path: '/shop/all-products' },
  { name: 'UnStitched', slug: 'unstitched', path: '/unstitched' },
  { name: 'Soft Prints', slug: 'soft-prints', path: '/shop/soft-prints' },
]

function Footer() {
  const [cleanLogo, setCleanLogo] = useState(() => getCachedTransparentLogo(logo))
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterMsg, setNewsletterMsg] = useState('')

  const handleNewsletterSubmit = (e) => {
    e.preventDefault()
    const err = validateEmail(newsletterEmail, { required: true })
    if (err) {
      setNewsletterMsg(err)
      return
    }
    setNewsletterMsg('Thank you for subscribing to Elsa Closet updates!')
    setNewsletterEmail('')
    setTimeout(() => setNewsletterMsg(''), 4000)
  }
  const [shopPages, setShopPages] = useState(() => {
    const cached = getCachedJson(apiUrl('/api/shop-pages'))
    return cached?.success && Array.isArray(cached.pages)
      ? cached.pages
      : DEFAULT_SHOP_PAGES
  })

  useEffect(() => {
    makeLogoTransparent(logo, (transparentUrl) => {
      setCleanLogo(transparentUrl)
    })
  }, [])

  useEffect(() => {
    let active = true
    const loadShopPages = (force = false) => {
      fastFetchJson(apiUrl('/api/shop-pages'), { ttlMs: 20000, force })
        .then((data) => {
          if (active && data?.success && Array.isArray(data.pages)) {
            setShopPages(data.pages)
          }
        })
        .catch(() => {})
    }

    const onUpdated = () => loadShopPages(true)
    loadShopPages(false)
    window.addEventListener('shop-pages-updated', onUpdated)
    return () => {
      active = false
      window.removeEventListener('shop-pages-updated', onUpdated)
    }
  }, [])

  return (
    <footer className="site-footer">
      {/* Top Delivery Banner */}
      <div className="footer-delivery-banner">
        <div className="delivery-banner-left">
          <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" xmlns="http://www.w3.org/2000/svg">
            <rect x="1" y="3" width="15" height="13"></rect>
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
            <circle cx="5.5" cy="18.5" r="2.5"></circle>
            <circle cx="18.5" cy="18.5" r="2.5"></circle>
          </svg>
          <span>Standard nationwide delivery PKR 250 across Pakistan — Cash on Delivery available!</span>
        </div>
        <Link to="/shop/all-products" className="delivery-order-btn" onMouseEnter={() => prefetchRoute('shop')}>
          Order Now
        </Link>
      </div>

      {/* Footer Main Content */}
      <div className="footer-content">
        {/* Column 1: Brand */}
        <div className="footer-brand-col">
          <img src={cleanLogo} alt="ElsaCloset Logo" className="footer-brand-logo" />
          <p className="footer-brand-desc">
            Bringing everyday elegance to the modern Pakistani woman. Fashion that's wearable, flattering, and made for real life — delivered to your door.
          </p>

          <div className="footer-newsletter">
            <h4 className="newsletter-title">Get style updates in your inbox</h4>
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit} noValidate>
              <input
                type="email"
                placeholder="Your email address"
                className="newsletter-input"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterMsg('')
                  setNewsletterEmail(clampText(e.target.value, LIMITS.EMAIL_MAX))
                }}
                maxLength={LIMITS.EMAIL_MAX}
              />
              <button type="submit" className="newsletter-btn">Subscribe</button>
            </form>
            {newsletterMsg && (
              <p style={{ margin: '6px 0 0', fontSize: '0.76rem', color: '#8B4346' }}>{newsletterMsg}</p>
            )}
          </div>

          <div className="footer-socials">
            <a
              href="https://www.instagram.com/elsaclosetpk?avpt=aWJ2bnZwbzBzMDk5"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-circle"
              aria-label="Instagram"
            >
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
            </a>
            <a href="#" className="social-icon-circle" aria-label="Facebook">
              <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 320 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                <path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z"></path>
              </svg>
            </a>
            <a href="#" className="social-icon-circle" aria-label="TikTok">
              <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                <path d="M448,209.91a210.06,210.06,0,0,1-122.77-39.25V349.38A162.55,162.55,0,1,1,185,188.31V278.2a74.62,74.62,0,1,0,52.23,71.18V0l88,0a121.18,121.18,0,0,0,1.86,22.17h0A122.18,122.18,0,0,0,381,102.39a121.43,121.43,0,0,0,67,20.14Z"></path>
              </svg>
            </a>
          </div>
        </div>

        {/* Column 2: Shop Links */}
        <div className="footer-links-col">
          <h4 className="footer-col-title">SHOP</h4>
          <ul className="footer-links">
            {shopPages.slice(0, 6).map((pg) => (
              <li key={pg._id || pg.slug}>
                <Link to={pg.path} onMouseEnter={() => prefetchRoute(pg.path)}>{pg.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Help Links */}
        <div className="footer-links-col">
          <h4 className="footer-col-title">HELP</h4>
          <ul className="footer-links">
            <li><Link to="/terms-and-conditions" onMouseEnter={() => prefetchRoute('terms')}>Terms and Conditions</Link></li>
            <li><Link to="/privacy-policy" onMouseEnter={() => prefetchRoute('privacy')}>Privacy Policy</Link></li>
            <li><Link to="/exchange-policy" onMouseEnter={() => prefetchRoute('exchange')}>Exchange Policy</Link></li>
            <li><Link to="/shipping-delivery-policy" onMouseEnter={() => prefetchRoute('shipping')}>Shipping &amp; Delivery Policy</Link></li>
            <li><Link to="/faqs" onMouseEnter={() => prefetchRoute('faqs')}>FAQs</Link></li>
            <li><Link to="/contact" onMouseEnter={() => prefetchRoute('contact')}>Contact Us</Link></li>
          </ul>
        </div>

        {/* Column 4: Get In Touch */}
        <div className="footer-contact-col">
          <h4 className="footer-col-title">GET IN TOUCH</h4>
          <div className="contact-cards-container">
            <a
              href="tel:+923482496283"
              className="contact-card"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="contact-icon-circle">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
              </div>
              <div className="contact-info">
                <span className="contact-title">Contact No</span>
                <span className="contact-detail">0348 2496283 · Fast response</span>
              </div>
            </a>

            <a
              href="https://www.instagram.com/elsaclosetpk?avpt=aWJ2bnZwbzBzMDk5"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-card"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="contact-icon-circle">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </div>
              <div className="contact-info">
                <span className="contact-title">Instagram DM</span>
                <span className="contact-detail">@elsaclosetpk</span>
              </div>
            </a>

            <div className="contact-card">
              <div className="contact-icon-circle">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </div>
              <div className="contact-info">
                <span className="contact-title">Nationwide Delivery</span>
                <span className="contact-detail">Karachi · Lahore · Islamabad · All Pakistan</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
