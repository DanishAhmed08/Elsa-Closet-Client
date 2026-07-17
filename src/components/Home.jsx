import React, { useState, useEffect } from 'react'
import './Home.css'
import Navbar from './Navbar'
import Footer from './Footer'
import img1 from '../assets/img1.PNG'
import img2 from '../assets/img2.PNG'
import img3 from '../assets/img3.PNG'
import img4 from '../assets/img4.PNG'
import img5 from '../assets/img5.PNG'
import img6 from '../assets/img6.jpeg'
import img7 from '../assets/img7.PNG'
import img8 from '../assets/img8.PNG'
import img9 from '../assets/img9.PNG'
import img10 from '../assets/img10.PNG'
import img11 from '../assets/img11.PNG'
import img12 from '../assets/img12.PNG'
import img13 from '../assets/img13.jpeg'
import img14 from '../assets/img14.PNG'
import img15 from '../assets/img15.PNG'
import img16 from '../assets/img16.PNG'
import img17 from '../assets/img17.PNG'

function Home() {
  const [activeSlide, setActiveSlide] = useState(0)

  // Array of 3 luxury boutique background images and texts
  const slides = [
    {
      image: img1,
      badge: 'New Season',
      title: ['Elegance Is Not', "A Style — It's", 'A Feeling.'],
      subtitle: 'Crafted for the woman who moves through life with grace.'
    },
    {
      image: img2,
      badge: 'Exclusive Couture',
      title: ['Crafted to', 'Define Your', 'Sophistication.'],
      subtitle: 'Experience contemporary luxury tailored to your personal aesthetic.'
    },
    {
      image: img3,
      badge: 'Timeless Luxury',
      title: ['Unveiling the', 'Art of Modern', 'Heritage.'],
      subtitle: 'Indulge in couture pieces that speak of elegance and refinement.'
    }
  ]

  const [isScrolled, setIsScrolled] = useState(false)
  const [activeCollection, setActiveCollection] = useState(0)
  const [activeTestimonial, setActiveTestimonial] = useState(0)

  const testimonialsData = [
    {
      id: 0,
      name: 'Ayesha Khan',
      handle: '@ayesha_style',
      city: 'Lahore',
      rating: 5,
      reviewText: 'The fleece maxi I ordered is absolutely stunning. So warm, so elegant — I wore it to a family dinner and got compliments all night. Glamgirls never disappoints!',
      productName: 'Fleece Maxi',
      image: img7
    },
    {
      id: 1,
      name: 'Fatima Ahmed',
      handle: '@fatima_ahmed',
      city: 'Karachi',
      rating: 5,
      reviewText: 'The Chikankari suit has such intricate details. The fabric is super breathable and perfect for summer dinners. Absolutely in love with the design!',
      productName: 'Chikankari Suit',
      image: img8
    },
    {
      id: 2,
      name: 'Zara Malik',
      handle: '@zara_style',
      city: 'Islamabad',
      rating: 5,
      reviewText: "I've been wearing the trench coat all winter and it still looks brand new. The fit is tailored beautifully, and it goes with everything.",
      productName: 'Long Coat',
      image: img9
    },
    {
      id: 3,
      name: 'Hira Siddiqui',
      handle: '@hira_sid',
      city: 'Multan',
      rating: 5,
      reviewText: 'Co-ord sets are usually hit or miss, but this one fits like a glove. The material is premium linen and feels very luxurious.',
      productName: 'Co-ord Set',
      image: img10
    },
    {
      id: 4,
      name: 'Sana Raza',
      handle: '@sana_wear',
      city: 'Faisalabad',
      rating: 5,
      reviewText: 'Their casual wear is my daily go-to. Highly recommended for working women who want to stay comfortable and chic.',
      productName: 'Everyday Wear',
      image: img7
    }
  ]

  const collectionsData = [
    {
      id: '01',
      category: 'Winter Luxe',
      title: 'Fleece Maxis & Cozy Fits',
      tags: ['Fleece Maxis', 'Velvet Wraps', 'Cozy Kurtis', 'Warm Shawls'],
      imageText: 'For the woman who refuses to choose between warmth and elegance.',
      metrics: {
        styles: '200+',
        rating: '4.9',
        delivery: '48hr',
        satisfaction: '100%'
      }
    },
    {
      id: '02',
      category: 'Elegant Layers',
      title: 'Long Coats & Statement Pieces',
      tags: ['Trench Coats', 'Capes', 'Woolen Blazers'],
      imageText: 'Timeless outer garments tailored for modern sophistication.',
      metrics: {
        styles: '120+',
        rating: '4.8',
        delivery: '48hr',
        satisfaction: '100%'
      }
    },
    {
      id: '03',
      category: 'Graceful Embroidery',
      title: 'Chikankari & Artisan Wear',
      tags: ['Anarkalis', 'Chikankari Kurtas', 'Handwoven Dupattas'],
      imageText: 'Traditional heritage craftsmanship revived in contemporary cuts.',
      metrics: {
        styles: '150+',
        rating: '4.9',
        delivery: '72hr',
        satisfaction: '100%'
      }
    },
    {
      id: '04',
      category: 'Everyday Glam',
      title: 'Casual & Semi-Formal Wear',
      tags: ['Linen Sets', 'Cotton Prints', 'Tunic Tops'],
      imageText: 'Easy silhouettes designed for everyday luxury.',
      metrics: {
        styles: '250+',
        rating: '4.7',
        delivery: '48hr',
        satisfaction: '100%'
      }
    }
  ]

  // Slideshow auto-rotation every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length)
    }, 5000)

    return () => clearInterval(timer)
  }, [slides.length])

  // Track scroll depth to toggle header styling
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="app-wrapper">
      {/* Header and Navigation Bar */}
      <Navbar isScrolled={isScrolled} />

      <div className="home-container">
        {/* Background Slideshow */}
        <div className="slideshow-container">
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`slide ${index === activeSlide ? 'active' : ''}`}
              style={{ backgroundImage: `url(${slide.image})` }}
            />
          ))}
          <div className="slideshow-overlay"></div>
        </div>

        {/* Main Hero Section */}
        <main className="main-content">
          {/* Left Side Content */}
          <div className="hero-left">
            <div className="badge">
              <span className="dot-primary">•</span> {slides[activeSlide].badge}
            </div>

            <h1 className="hero-title">
              {slides[activeSlide].title.map((line, idx) => (
                <span key={idx}>{line}</span>
              ))}
            </h1>

            <p className="hero-subtitle">
              {slides[activeSlide].subtitle}
            </p>

            <div className="hero-buttons">
              <a href="https://wa.me/#" target="_blank" rel="noopener noreferrer" className="btn-primary">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path>
                </svg>
                Shop via WhatsApp
              </a>
              <a href="#collections" className="btn-secondary">
                Explore Collections
              </a>
            </div>

            {/* Slideshow Indicators */}
            <div className="slide-indicators">
              {slides.map((_, index) => (
                <span
                  key={index}
                  className={`dot ${index === activeSlide ? 'active' : ''}`}
                  onClick={() => setActiveSlide(index)}
                />
              ))}
            </div>
          </div>
        </main>

        {/* Footer Section */}
        <footer className="footer">
          {/* Scroll Indicator */}
          <div className="scroll-indicator">
            <span className="scroll-text">Scroll</span>
            <div className="scroll-line"></div>
          </div>

          {/* Right Stack containing Metrics and Talk button */}
          <div className="footer-right-stack">
            {/* Glassmorphism Metrics */}
            <div className="metrics-container">
              <div className="metric-card">
                <div className="metric-num">10k+</div>
                <div className="metric-label">Happy Customers</div>
              </div>

              <div className="metric-card">
                <div className="metric-num">500+</div>
                <div className="metric-label">Styles Available</div>
              </div>

              <div className="metric-card">
                <div className="metric-num">
                  4.9 <span className="star">★</span>
                </div>
                <div className="metric-label">Average Rating</div>
              </div>
            </div>

            {/* Chat / Talk with us Button */}
            <button className={`talk-btn ${isScrolled ? 'floating' : ''}`}>
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
              Talk with Us
            </button>
          </div>
        </footer>
      </div>


      {/* Lower Page Content Wrapper */}
      <div className="philosophy-wrapper">
        <div
          style={{
            width: "90%",
            maxWidth: "1400px",
            height: "2px",
            margin: "60px auto 40px",
            borderRadius: "24px",
          }}
        ></div>

        {/* Ticker Banner */}
        <div className="ticker-container">
          <div className="ticker-wrap">
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            {/* Duplicate for infinite loop scroll */}
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
            <div className="ticker-item">Designed for Real Women <span className="ticker-dot">•</span></div>
          </div>
        </div>

        {/* Philosophy Section */}
        <section className="philosophy-section" id="about">
          <div className="philosophy-grid">
            {/* Left Column */}
            <div className="philosophy-left">
              <span className="philosophy-badge">Our Philosophy</span>
              <h2 className="philosophy-title">
                Fashion <em>for</em> Real Life.
              </h2>
              <p className="philosophy-text">
                Glamgirls Boutique was built on one belief — that every woman deserves to feel beautiful in her everyday moments. Whether it's university, a family dinner, or a quiet evening out, we dress you for it all.
              </p>
              <a href="https://wa.me/#" target="_blank" rel="noopener noreferrer" className="philosophy-btn">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1.2em" width="1.2em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path>
                </svg>
                Shop via WhatsApp
              </a>
            </div>

            {/* Middle Column - Images */}
            <div className="philosophy-images">
              <img src={img4} alt="Breathable Fabric Detail" className="philosophy-img philosophy-img-top" />
              <img src={img5} alt="Elegant Beige Blazer Look" className="philosophy-img philosophy-img-bottom" />
            </div>

            {/* Right Column - Cards */}
            <div className="philosophy-right">
              <div className="philosophy-card">
                <div className="card-icon-container">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                    <path d="M12 2v20"></path>
                  </svg>
                </div>
                <h3 className="card-title">Breathable Fabrics</h3>
                <p className="card-desc">
                  Every piece is chosen for how it feels against your skin — soft, light, and made to move with you.
                </p>
              </div>

              <div className="philosophy-card">
                <div className="card-icon-container">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 3h12l4 6-10 13L2 9z"></path>
                    <path d="M11 3 8 9l4 13 4-13-3-6"></path>
                    <path d="M2 9h20"></path>
                  </svg>
                </div>
                <h3 className="card-title">Affordable Luxury</h3>
                <p className="card-desc">
                  Premium quality shouldn't cost a fortune. We make sure elegance is within reach for every woman.
                </p>
              </div>

              <div className="philosophy-card">
                <div className="card-icon-container">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                </div>
                <h3 className="card-title">Timeless Trends</h3>
                <p className="card-desc">
                  We blend what's current with what lasts — so your wardrobe stays fresh season after season.
                </p>
              </div>

              <div className="philosophy-card">
                <div className="card-icon-container">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <rect x="1" y="3" width="15" height="13"></rect>
                    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                    <circle cx="5.5" cy="18.5" r="2.5"></circle>
                    <circle cx="18.5" cy="18.5" r="2.5"></circle>
                  </svg>
                </div>
                <h3 className="card-title">Delivered Nationwide</h3>
                <p className="card-desc">
                  From Karachi to Peshawar, Lahore to Quetta — your order arrives safely at your door.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Collections Section */}
      <section className="collections-section" id="collections">
        <div className="collections-header">
          <div className="collections-header-left">
            <span className="collections-badge">Collections</span>
            <h2 className="collections-title">
              Your Style, <em>Your Story.</em>
            </h2>
          </div>
          <button className="view-all-btn">
            View All Collections &rarr;
          </button>
        </div>

        <div className="collections-grid">
          {/* Left Column - Tabs */}
          <div className="collections-tabs">
            {collectionsData.map((col, index) => (
              <div
                key={col.id}
                className={`collection-tab ${index === activeCollection ? 'active' : ''}`}
                onClick={() => setActiveCollection(index)}
              >
                <div className="tab-num">{col.id} &mdash; {col.category}</div>
                <h3 className="tab-title">{col.title}</h3>
                {index === activeCollection && (
                  <div className="tab-tags">
                    {col.tags.map((tag, tIdx) => (
                      <span key={tIdx} className="tab-tag">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Middle Column - Main Image */}
          <div className="collection-image-container">
            <img src={img6} alt={collectionsData[activeCollection].title} className="collection-main-img" />
            <span className="collection-img-badge">New Season</span>
            <div className="collection-img-overlay">
              {collectionsData[activeCollection].imageText}
            </div>
          </div>

          {/* Right Column - Status & Metrics */}
          <div className="collections-right">
            <div className="currently-viewing-card">
              <span className="currently-badge">Currently Viewing</span>
              <h3 className="currently-title">{collectionsData[activeCollection].title}</h3>
              <button className="discover-btn">
                Discover Style &rarr;
              </button>
            </div>

            <div className="metrics-mini-grid">
              <div className="metric-mini-card">
                <div className="metric-mini-num">{collectionsData[activeCollection].metrics.styles}</div>
                <div className="metric-mini-label">Styles in this collection</div>
              </div>

              <div className="metric-mini-card">
                <div className="metric-mini-num">
                  {collectionsData[activeCollection].metrics.rating}
                  <span className="star-color"> ★</span>
                </div>
                <div className="metric-mini-label">Customer rating</div>
              </div>

              <div className="metric-mini-card">
                <div className="metric-mini-num">{collectionsData[activeCollection].metrics.delivery}</div>
                <div className="metric-mini-label">Avg. delivery time</div>
              </div>

              <div className="metric-mini-card">
                <div className="metric-mini-num">{collectionsData[activeCollection].metrics.satisfaction}</div>
                <div className="metric-mini-label">Satisfaction guaranteed</div>
              </div>
            </div>

            {/* WhatsApp Promo Card */}
            <a href="https://wa.me/#" target="_blank" rel="noopener noreferrer" className="whatsapp-promo-card">
              <div className="whatsapp-promo-left">
                <div className="promo-title">Order via WhatsApp</div>
                <div className="promo-desc">Fast response - Secure delivery</div>
              </div>
              <div className="whatsapp-promo-icon">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path>
                </svg>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Social Proof (Testimonials) Section */}
      <section className="testimonials-section" id="testimonials">
        <div className="testimonials-header">
          <div className="testimonials-header-left">
            <span className="testimonials-badge">Social Proof</span>
            <h2 className="testimonials-title">
              10,000+ Women <br />
              <em>Can't Be Wrong.</em>
            </h2>
          </div>
          
          <div className="testimonials-header-right">
            <div className="stat-item">
              <span className="stat-number">10K+</span>
              <span className="stat-label">Happy Customers</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">4.9</span>
              <span className="stat-label">Average Rating</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">98%</span>
              <span className="stat-label">Repeat Buyers</span>
            </div>
          </div>
        </div>

        <div className="testimonials-grid">
          {/* Left Column: Active Testimonial Card */}
          <div className="active-testimonial-card">
            <div className="star-rating">
              {"★".repeat(testimonialsData[activeTestimonial].rating)}
            </div>
            <p className="testimonial-text">
              "{testimonialsData[activeTestimonial].reviewText}"
            </p>
            <div className="testimonial-footer">
              <div className="testimonial-user-info">
                <div className="user-avatar-initials">
                  {testimonialsData[activeTestimonial].name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h4 className="user-name">{testimonialsData[activeTestimonial].name}</h4>
                  <span className="user-handle">
                    {testimonialsData[activeTestimonial].handle} &bull; {testimonialsData[activeTestimonial].city}
                  </span>
                </div>
              </div>
              <span className="product-badge-pink">
                {testimonialsData[activeTestimonial].productName}
              </span>
            </div>
          </div>

          {/* Middle Column: Active Product Image */}
          <div className="testimonial-image-container">
            <img 
              src={testimonialsData[activeTestimonial].image} 
              alt={testimonialsData[activeTestimonial].productName} 
              className="testimonial-main-img" 
            />
          </div>

          {/* Right Column: Tab List */}
          <div className="testimonials-tabs">
            {testimonialsData.map((test, index) => (
              <div
                key={test.id}
                className={`testimonial-tab ${index === activeTestimonial ? 'active' : ''}`}
                onClick={() => setActiveTestimonial(index)}
              >
                <div className="tab-avatar-initials">
                  {test.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="tab-info">
                  <span className="tab-name">{test.name}</span>
                  <span className="tab-product">{test.productName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Separator line */}
        <hr className="section-divider" />

        {/* As Seen On Section */}
        <div className="as-seen-on-container">
          <span className="as-seen-on-badge">As Seen On</span>
          <div className="influencers-grid">
            <div className="influencer-card" style={{ backgroundImage: `url(${img8})` }}>
              <div className="influencer-overlay"></div>
              <span className="featured-badge">Featured</span>
              <div className="influencer-info">
                <h4 className="influencer-name">Noor Fatima</h4>
                <span className="influencer-handle">@noorfatima_pk &bull; 125K followers</span>
              </div>
            </div>

            <div className="influencer-card" style={{ backgroundImage: `url(${img9})` }}>
              <div className="influencer-overlay"></div>
              <span className="featured-badge">Featured</span>
              <div className="influencer-info">
                <h4 className="influencer-name">Mahnoor Ali</h4>
                <span className="influencer-handle">@mahnoor.style &bull; 89K followers</span>
              </div>
            </div>

            <div className="influencer-card" style={{ backgroundImage: `url(${img10})` }}>
              <div className="influencer-overlay"></div>
              <span className="featured-badge">Featured</span>
              <div className="influencer-info">
                <h4 className="influencer-name">Rida Baig</h4>
                <span className="influencer-handle">@ridabaig_official &bull; 210K followers</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Glam Moment Section */}
      <section className="glam-moment-section">
        <div className="glam-moment-container">
          {/* Left Column - Image */}
          <div className="glam-moment-image-wrapper">
            <img src={img11} alt="Glamour Outfit" className="glam-moment-img" />
          </div>

          {/* Right Column - Text Details */}
          <div className="glam-moment-content">
            <div className="glam-watermark">G</div>
            
            <span className="glam-moment-badge">THE GLAM MOMENT</span>
            
            <h2 className="glam-moment-title">
              You Don't <br />
              Just Dress Up. <br />
              <span className="pink-text">You Show Up.</span>
            </h2>

            <p className="glam-moment-desc">
              When you wear Glamgirls, something shifts. It's not just fabric — it's the way you carry yourself. The way you walk into a room. The way you catch your own reflection and smile.
            </p>

            <ul className="glam-moment-list">
              <li>
                <div className="list-icon-wrapper">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                  </svg>
                </div>
                <span className="list-text">Designed to make you feel beautiful from the inside out</span>
              </li>
              <li>
                <div className="list-icon-wrapper">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364-.707.707M6.343 17.657l-.707.707m0-12.728.707.707m11.314 11.314.707.707M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"></path>
                  </svg>
                </div>
                <span className="list-text">Every piece chosen to elevate your everyday moments</span>
              </li>
              <li>
                <div className="list-icon-wrapper">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                    <line x1="9" y1="9" x2="9.01" y2="9"></line>
                    <line x1="15" y1="9" x2="15.01" y2="9"></line>
                  </svg>
                </div>
                <span className="list-text">Fashion that celebrates who you already are</span>
              </li>
            </ul>

            <div className="glam-moment-actions">
              <a href="https://wa.me/#" target="_blank" rel="noopener noreferrer" className="btn-glam-primary">
                Find Your Glam Look &rarr;
              </a>
              <a href="https://instagram.com/#" target="_blank" rel="noopener noreferrer" className="btn-glam-secondary">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.1em" width="1.1em" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
                See Looks
              </a>
            </div>

            <p className="glam-moment-quote">
              "Confidence isn't about perfection — it's about feeling beautiful in your own skin, every single day."
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section" id="how-it-works">
        <div className="how-it-works-header">
          <div className="how-it-works-header-left">
            <span className="how-it-works-badge">HOW IT WORKS</span>
            <h2 className="how-it-works-title">
              Ordering Is <br />
              <em>Effortlessly Simple.</em>
            </h2>
          </div>
          <div className="how-it-works-header-right">
            <p className="how-it-works-desc">
              No complicated checkout. No waiting in queues. Just a quick message and your favourite outfit is on its way to you.
            </p>
          </div>
        </div>

        {/* Steps Grid */}
        <div className="steps-container">
          {/* Step 1 */}
          <div className="step-card card-step-1">
            <div className="step-badge-top">
              <span className="step-number-text">01</span>
              <div className="step-icon-badge">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </div>
            </div>
            <h3 className="step-title">Browse & Discover</h3>
            <p className="step-desc">
              Explore our curated collections on Instagram or our website. Save the pieces that speak to your style.
            </p>
          </div>

          <div className="step-arrow-container">
            <div className="step-arrow-circle">
              &rarr;
            </div>
          </div>

          {/* Step 2 */}
          <div className="step-card card-step-2 active-step">
            <div className="step-badge-top">
              <span className="step-number-text">02</span>
              <div className="step-icon-badge">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path>
                </svg>
              </div>
            </div>
            <h3 className="step-title">Screenshot & Send</h3>
            <p className="step-desc">
              Screenshot your favourite look and send it directly to us on WhatsApp or Instagram DM.
            </p>
          </div>

          <div className="step-arrow-container">
            <div className="step-arrow-circle">
              &rarr;
            </div>
          </div>

          {/* Step 3 */}
          <div className="step-card card-step-3">
            <div className="step-badge-top">
              <span className="step-number-text">03</span>
              <div className="step-icon-badge">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
            </div>
            <h3 className="step-title">Confirm Your Order</h3>
            <p className="step-desc">
              Share your size, colour preference, and delivery address. We confirm everything with you personally.
            </p>
          </div>

          <div className="step-arrow-container">
            <div className="step-arrow-circle">
              &rarr;
            </div>
          </div>

          {/* Step 4 */}
          <div className="step-card card-step-4">
            <div className="step-badge-top">
              <span className="step-number-text">04</span>
              <div className="step-icon-badge">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <rect x="1" y="3" width="15" height="13"></rect>
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                  <circle cx="5.5" cy="18.5" r="2.5"></circle>
                  <circle cx="18.5" cy="18.5" r="2.5"></circle>
                </svg>
              </div>
            </div>
            <h3 className="step-title">Delivered to Your Door</h3>
            <p className="step-desc">
              Sit back and relax. Your order is packed with care and delivered nationwide across Pakistan.
            </p>
          </div>
        </div>

        {/* Call to Action Banner */}
        <div className="cta-banner-container">
          <div className="cta-banner-card">
            <div className="cta-banner-left">
              <h3 className="cta-banner-title">Ready to place your order?</h3>
              <p className="cta-banner-subtitle">We respond within minutes. Fast, friendly, and reliable.</p>
            </div>
            
            <div className="cta-banner-middle">
              <div className="cta-tag">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>Fast Response</span>
              </div>
              <div className="cta-tag">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                  <line x1="12" y1="22.08" x2="12" y2="12"></line>
                </svg>
                <span>Secure Packaging</span>
              </div>
              <div className="cta-tag">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <span>Pakistan-Wide</span>
              </div>
            </div>

            <div className="cta-banner-right">
              <a href="https://wa.me/#" target="_blank" rel="noopener noreferrer" className="cta-whatsapp-btn">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1.1em" width="1.1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path>
                </svg>
                Order on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Our Community Section */}
      <section className="community-section" id="community">
        <div className="community-container">
          {/* Left Column - Text */}
          <div className="community-left">
            <span className="community-badge">OUR COMMUNITY</span>
            <h2 className="community-title">
              Join the <br />
              <em>Glam</em> <br />
              Movement.
            </h2>
            <p className="community-desc">
              Over 50,000 women across Pakistan follow Glamgirls Boutique for daily style inspiration, new drops, and exclusive offers. Be part of a community that celebrates confidence, elegance, and real fashion.
            </p>

            <ul className="community-perks">
              <li>
                <div className="perk-icon">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="12" y1="8" x2="12" y2="16"></line>
                    <line x1="8" y1="12" x2="16" y2="12"></line>
                  </svg>
                </div>
                <span>First access to new arrivals & limited drops</span>
              </li>
              <li>
                <div className="perk-icon">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                    <line x1="1" y1="10" x2="23" y2="10"></line>
                  </svg>
                </div>
                <span>Exclusive discounts for our community members</span>
              </li>
              <li>
                <div className="perk-icon">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </div>
                <span>Get featured on our Instagram page</span>
              </li>
              <li>
                <div className="perk-icon">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                  </svg>
                </div>
                <span>Daily style tips & fashion inspiration</span>
              </li>
            </ul>

            <div className="community-actions">
              <a href="https://instagram.com/glamgirlsboutique" target="_blank" rel="noopener noreferrer" className="btn-community-primary">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.1em" width="1.1em" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
                Follow @glamgirlsboutique
              </a>
              <a href="https://wa.me/#" target="_blank" rel="noopener noreferrer" className="btn-community-secondary">
                <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 448 512" height="1.1em" width="1.1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path>
                </svg>
                Message on WhatsApp
              </a>
            </div>

            <div className="community-social-proof">
              <div className="avatar-stack">
                <div className="avatar-circle a1">A</div>
                <div className="avatar-circle a2">S</div>
                <div className="avatar-circle a3">F</div>
                <div className="avatar-circle a4">H</div>
              </div>
              <span className="community-joined-text"><strong>50,000+</strong> women already joined</span>
            </div>
          </div>

          {/* Right Column - Instagram Grid */}
          <div className="community-right">
            <div className="instagram-header">
              <div className="instagram-handle">
                <div className="ig-icon-circle">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.1em" width="1.1em" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </div>
                <span className="ig-handle-text">@glamgirlsboutique</span>
              </div>
              <a href="https://instagram.com/glamgirlsboutique" target="_blank" rel="noopener noreferrer" className="ig-view-profile">
                View Profile &rarr;
              </a>
            </div>

            <div className="instagram-grid">
              <div className="ig-img-wrapper">
                <img src={img12} alt="Style 1" className="ig-img" />
                <div className="ig-img-stats">
                  <span className="ig-stat">♥ 1.2K</span>
                  <span className="ig-stat">💬 48</span>
                </div>
              </div>
              <div className="ig-img-wrapper">
                <img src={img13} alt="Style 2" className="ig-img" />
                <div className="ig-img-stats">
                  <span className="ig-stat">♥ 876</span>
                  <span className="ig-stat">💬 31</span>
                </div>
              </div>
              <div className="ig-img-wrapper">
                <img src={img14} alt="Style 3" className="ig-img" />
                <div className="ig-img-stats">
                  <span className="ig-stat">♥ 943</span>
                  <span className="ig-stat">💬 27</span>
                </div>
              </div>
              <div className="ig-img-wrapper">
                <img src={img15} alt="Style 4" className="ig-img" />
                <div className="ig-img-stats">
                  <span className="ig-stat">♥ 1.5K</span>
                  <span className="ig-stat">💬 62</span>
                </div>
              </div>
              <div className="ig-img-wrapper">
                <img src={img16} alt="Style 5" className="ig-img" />
                <div className="ig-img-stats">
                  <span className="ig-stat">♥ 712</span>
                  <span className="ig-stat">💬 19</span>
                </div>
              </div>
              <div className="ig-img-wrapper">
                <img src={img17} alt="Style 6" className="ig-img" />
                <div className="ig-img-stats">
                  <span className="ig-stat">♥ 1.1K</span>
                  <span className="ig-stat">💬 54</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  )
}

export default Home