import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fastFetchJson, getCachedJson } from '../utils/fastCache';
import { Users, Star, ShieldCheck, Diamond, Pencil, Heart, Leaf } from 'lucide-react';
import './About.css';

// Import exact assets matching the design
import aboutMain from '../assets/About Main.png';
import about2 from '../assets/About 2.png';
import img4 from '../assets/img4.PNG';
import img10 from '../assets/img10.PNG';
import { apiUrl } from '../config/api';

export default function About() {
  const [navScrolled, setNavScrolled] = useState(true);
  const [storeRating, setStoreRating] = useState(() => {
    const cached = getCachedJson(apiUrl('/api/home-content'));
    return cached?.success && cached?.liveStats?.effectiveStoreRating
      ? cached.liveStats.effectiveStoreRating
      : '4.9';
  });

  useEffect(() => {
    setNavScrolled(true);
  }, []);

  useEffect(() => {
    let active = true;
    const loadStoreRating = (force = false) => {
      fastFetchJson(apiUrl('/api/home-content'), { ttlMs: 20000, force })
        .then((data) => {
          if (active && data?.success && data?.liveStats?.effectiveStoreRating) {
            setStoreRating(data.liveStats.effectiveStoreRating);
          }
        })
        .catch(() => {});
    };

    const onUpdated = () => loadStoreRating(true);
    loadStoreRating(false);
    window.addEventListener('home-content-updated', onUpdated);
    window.addEventListener('products-updated', onUpdated);
    return () => {
      active = false;
      window.removeEventListener('home-content-updated', onUpdated);
      window.removeEventListener('products-updated', onUpdated);
    };
  }, []);

  const scrollToStory = () => {
    const el = document.getElementById('our-story');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="about-page-container">
      {/* Retain site navbar as requested */}
      <Navbar isScrolled={navScrolled} />

      {/* ── Section 1: Hero ── */}
      <section className="about-hero-section">
        {/* Left Column: Heading, Subtext & CTA */}
        <div className="about-hero-content">
          <span className="about-tag">ABOUT US</span>
          <h1 className="about-serif-title about-hero-heading">
            Timeless Fashion.<br />
            <span className="about-serif-italic">Thoughtfully Crafted.</span><br />
            For You.
          </h1>
          <p className="about-body-text" style={{ maxWidth: '440px', marginBottom: '32px' }}>
            We believe fashion is more than what you wear—it's how you express yourself to the world.
          </p>
          <div className="about-hero-buttons">
            <button onClick={scrollToStory} className="btn-rose-pill">
              Our Story
            </button>
            <Link to="/shop/all-products" className="btn-black-pill">
              Explore Collection &rarr;
            </Link>
          </div>
        </div>

        {/* Right Column: Arch Model Image & Overlapping Frosted Stats Pill */}
        <div className="about-hero-image-wrap">
          <div className="about-hero-img-container">
            <img 
              src={aboutMain} 
              alt="Timeless Fashion - Elsa Closet" 
              className="about-hero-img" 
            />

            {/* Overlapping Glassmorphic Stats Pill */}
            <div className="about-floating-stats">
              <div className="about-float-stat-item">
                <div className="about-float-icon-wrap">
                  <Users size={22} strokeWidth={1.8} />
                </div>
                <div>
                  <div className="about-float-value">10,000+</div>
                  <div className="about-float-label">Happy Customers</div>
                </div>
              </div>

              <div className="about-float-stat-item">
                <div className="about-float-icon-wrap">
                  <Star size={22} strokeWidth={1.8} />
                </div>
                <div>
                  <div className="about-float-value">{storeRating}/5</div>
                  <div className="about-float-label">Average Rating</div>
                </div>
              </div>

              <div className="about-float-stat-item">
                <div className="about-float-icon-wrap">
                  <ShieldCheck size={22} strokeWidth={1.8} />
                </div>
                <div>
                  <div className="about-float-value">Premium</div>
                  <div className="about-float-label">Quality</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 2: Our Story ── */}
      <section id="our-story" className="about-story-section">
        {/* Left: Dual Images (Arch embroidery + Rounded portrait) */}
        <div className="about-story-images-wrap">
          <img 
            src={img4} 
            alt="Artisan Craftsmanship" 
            className="about-story-img-arch" 
          />
          <img 
            src={img10} 
            alt="Grace & Elegance" 
            className="about-story-img-rect" 
          />
        </div>

        {/* Right: Story Details */}
        <div className="about-story-content">
          <span className="about-tag">OUR STORY</span>
          <h2 className="about-serif-title about-story-heading">
            Designed with Passion,<br />
            <span className="about-serif-italic">Made for Confidence.</span>
          </h2>
          <p className="about-body-text" style={{ marginBottom: '18px' }}>
            Elsa Closet was born from a simple idea — to create elegant, high-quality fashion that makes every woman feel beautiful, confident, and empowered.
          </p>
          <p className="about-body-text" style={{ marginBottom: '32px' }}>
            From selecting the finest fabrics to perfecting every detail, we put our heart into everything we do.
          </p>
          <Link to="/shop/all-products" className="btn-black-pill">
            Read Our Full Story &rarr;
          </Link>
        </div>
      </section>

      {/* ── Section 3: Our Values ── */}
      <section className="about-values-section">
        <span className="about-tag">OUR VALUES</span>
        <h2 className="about-serif-title about-values-heading">
          What <span className="about-serif-italic">We Stand For</span>
        </h2>

        <div className="about-values-grid">
          {/* Card 1 */}
          <div className="about-value-card">
            <div className="about-value-icon-circle">
              <Diamond size={21} strokeWidth={1.8} />
            </div>
            <h4 className="about-value-title">Quality First</h4>
            <p className="about-value-desc">
              We never compromise on the quality of fabric and craftsmanship.
            </p>
          </div>

          {/* Card 2 */}
          <div className="about-value-card">
            <div className="about-value-icon-circle">
              <Pencil size={21} strokeWidth={1.8} />
            </div>
            <h4 className="about-value-title">Timeless Design</h4>
            <p className="about-value-desc">
              Our designs are made to stay elegant, season after season.
            </p>
          </div>

          {/* Card 3 */}
          <div className="about-value-card">
            <div className="about-value-icon-circle">
              <Heart size={21} strokeWidth={1.8} />
            </div>
            <h4 className="about-value-title">Customer Love</h4>
            <p className="about-value-desc">
              You are at the heart of everything we create and do.
            </p>
          </div>

          {/* Card 4 */}
          <div className="about-value-card">
            <div className="about-value-icon-circle">
              <Leaf size={21} strokeWidth={1.8} />
            </div>
            <h4 className="about-value-title">Sustainable Choice</h4>
            <p className="about-value-desc">
              We choose sustainable materials and ethical production.
            </p>
          </div>
        </div>
      </section>

      {/* ── Section 4: Our Mission ── */}
      <section className="about-mission-section">
        {/* Left: Mission Statement */}
        <div className="about-mission-content">
          <span className="about-tag">OUR MISSION</span>
          <h2 className="about-serif-title about-mission-heading">
            Empowering Confidence<br />
            Through Elegance
          </h2>
          <p className="about-body-text" style={{ marginBottom: '18px' }}>
            Our mission is to empower women by offering fashion that blends elegance, comfort, and authenticity.
          </p>
          <p className="about-body-text" style={{ marginBottom: '32px' }}>
            We envision a world where every woman feels beautiful in her own skin, wearing pieces that reflect her unique personality.
          </p>
          <Link to="/shop/all-products" className="btn-black-pill">
            Our Vision &rarr;
          </Link>
        </div>

        {/* Right: Landscape Rounded Mission Image */}
        <div className="about-mission-image-wrap">
          <img 
            src={about2} 
            alt="Empowering Confidence Through Elegance" 
            className="about-mission-img" 
          />
        </div>
      </section>

      {/* ── Section 5: Bottom Stats Banner ── */}
      <section className="about-stats-banner-wrap">
        <div className="about-stats-banner">
          <div className="about-stat-item">
            <div className="about-stat-num">10,000+</div>
            <p className="about-stat-label">Happy Customers</p>
          </div>

          <div className="about-stat-divider" />

          <div className="about-stat-item">
            <div className="about-stat-num">50+</div>
            <p className="about-stat-label">Premium Collections</p>
          </div>

          <div className="about-stat-divider" />

          <div className="about-stat-item">
            <div className="about-stat-num">{storeRating}/5</div>
            <p className="about-stat-label">Average Rating</p>
          </div>

          <div className="about-stat-divider" />

          <div className="about-stat-item">
            <div className="about-stat-num">Worldwide</div>
            <p className="about-stat-label">Shipping</p>
          </div>
        </div>
      </section>

      {/* ── Section 6: Final Editorial CTA ── */}
      <section className="about-final-cta-section">
        <div className="about-final-cta-content">
          <h2 className="about-serif-title about-final-cta-heading">
            Be a Part of <span className="about-serif-italic">Our Story</span>
          </h2>
          <p className="about-body-text about-final-cta-text">
            Discover pieces designed to make you feel confident, elegant, and uniquely you.
          </p>
          <Link to="/shop/all-products" className="btn-black-pill">
            Shop Now &rarr;
          </Link>
        </div>
      </section>

      {/* Common Boutique Footer */}
      <Footer />
    </div>
  );
}