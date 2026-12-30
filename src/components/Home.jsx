import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Home.css'
import Navbar from './Navbar'
import Footer from './Footer'
import { fastFetchJson } from '../utils/fastCache'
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
import aboutEditorialImg from '../assets/About 2.png'
import { apiUrl } from '../config/api';

const DEFAULT_HERO_IMAGES = [img1, img2, img3]
const DEFAULT_TESTIMONIAL_IMAGES = [img7, img8, img9, img10]
const DEFAULT_INSTAGRAM_IMAGES = [img12, img13, img14, img15, img16, img17]

const DEFAULT_INSTAGRAM_SECTION = {
  handle: '@elsaclosetpk',
  profileUrl: 'https://www.instagram.com/elsaclosetpk?avpt=aWJ2bnZwbzBzMDk5',
  posts: [
    { image: img12, postUrl: '', likes: '1.2K', comments: '48', caption: 'Style 1' },
    { image: img13, postUrl: '', likes: '876', comments: '31', caption: 'Style 2' },
    { image: img14, postUrl: '', likes: '943', comments: '27', caption: 'Style 3' },
    { image: img15, postUrl: '', likes: '1.5K', comments: '62', caption: 'Style 4' },
    { image: img16, postUrl: '', likes: '712', comments: '19', caption: 'Style 5' },
    { image: img17, postUrl: '', likes: '1.1K', comments: '54', caption: 'Style 6' }
  ]
}

const renderWrappedTitle = (text = '') => {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length <= 3) return text;
  return (
    <>
      {words.slice(0, 3).join(' ')}
      <br />
      {words.slice(3).join(' ')}
    </>
  );
};

const getPersonInitials = (name = '') =>
  String(name || 'VC')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('') || 'VC'

const DEFAULT_HERO_SLIDES = [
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

const DEFAULT_HERO_META = {
  primaryBtnText: 'View Our Collection',
  primaryBtnLink: '/shop/all-products',
  secondaryBtnText: 'Explore Collections',
  secondaryBtnLink: '#collections',
  talkBtnText: 'Talk with Us',
  metrics: [
    { value: '10k+', label: 'Happy Customers', showStar: false },
    { value: '500+', label: 'Styles Available', showStar: false },
    { value: '4.9', label: 'Average Rating', showStar: true }
  ]
}

const DEFAULT_COLLECTIONS_META = {
  badge: 'Collections',
  titleMain: 'Your Style,',
  titleItalic: 'Your Story.',
  viewAllBtnText: 'View All Collections',
  currentlyViewingLabel: 'Currently Viewing',
  discoverBtnText: 'Discover Style',
  promoTitle: 'View Our Collection',
  promoDesc: 'Explore our latest arrivals',
  ratingMode: 'auto',
  customRating: 4.8
}

const DEFAULT_COLLECTIONS_ITEMS = [
  {
    id: '01',
    category: 'Winter Luxe',
    title: 'Fleece Maxis & Cozy Fits',
    tags: ['Fleece Maxis', 'Velvet Wraps', 'Cozy Kurtis', 'Warm Shawls'],
    image: img6,
    imageBadge: 'New Season',
    imageText: 'For the woman who refuses to choose between warmth and elegance.'
  },
  {
    id: '02',
    category: 'Elegant Layers',
    title: 'Long Coats & Statement Pieces',
    tags: ['Trench Coats', 'Capes', 'Woolen Blazers'],
    image: img6,
    imageBadge: 'New Season',
    imageText: 'Timeless outer garments tailored for modern sophistication.'
  },
  {
    id: '03',
    category: 'Graceful Embroidery',
    title: 'Chikankari & Artisan Wear',
    tags: ['Anarkalis', 'Chikankari Kurtas', 'Handwoven Dupattas'],
    image: img6,
    imageBadge: 'New Season',
    imageText: 'Traditional heritage craftsmanship revived in contemporary cuts.'
  },
  {
    id: '04',
    category: 'Everyday Elegance',
    title: 'Casual & Semi-Formal Wear',
    tags: ['Linen Sets', 'Cotton Prints', 'Tunic Tops'],
    image: img6,
    imageBadge: 'New Season',
    imageText: 'Easy silhouettes designed for everyday luxury.'
  }
]

const DEFAULT_TESTIMONIALS_META = {
  badge: 'Social Proof',
  titleMain: '10,000+ Women',
  titleItalic: "Can't Be Wrong.",
  stats: [
    { value: '10K+', label: 'Happy Customers' },
    { value: '4.9', label: 'Average Rating' },
    { value: '98%', label: 'Repeat Buyers' }
  ]
}

const DEFAULT_TESTIMONIALS_ITEMS = [
  {
    id: 0,
    name: 'Ayesha Khan',
    handle: '@ayesha_style',
    city: 'Lahore',
    rating: 5,
    reviewText: 'The fleece maxi I ordered is absolutely stunning. So warm, so elegant — I wore it to a family dinner and got compliments all night. Elsa Closet never disappoints!',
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

function Home() {
  const [activeSlide, setActiveSlide] = useState(0)
  const [slides, setSlides] = useState(DEFAULT_HERO_SLIDES)
  const [heroMeta, setHeroMeta] = useState(DEFAULT_HERO_META)
  const [collectionsMeta, setCollectionsMeta] = useState(DEFAULT_COLLECTIONS_META)
  const [collectionsData, setCollectionsData] = useState(DEFAULT_COLLECTIONS_ITEMS)
  const [testimonialsMeta, setTestimonialsMeta] = useState(DEFAULT_TESTIMONIALS_META)
  const [testimonialsData, setTestimonialsData] = useState(DEFAULT_TESTIMONIALS_ITEMS)
  const [instagramData, setInstagramData] = useState(DEFAULT_INSTAGRAM_SECTION)
  const [liveStats, setLiveStats] = useState({
    totalProducts: 0,
    autoAverageRating: 0,
    totalReviewCount: 0,
    effectiveStoreRating: '0.0'
  })

  // Fetch live Home Hero & Collections configuration saved from Admin -> Edit Home Page
  useEffect(() => {
    let active = true
    const loadHomeContent = (force = false) => {
      fastFetchJson(apiUrl('/api/home-content'), { ttlMs: 20000, force })
        .then((data) => {
          if (!active || !data?.success) return
          const hero = data?.content?.hero
          if (hero) {
            if (Array.isArray(hero.slides) && hero.slides.length > 0) {
              const hydrated = hero.slides.map((s, idx) => ({
                image: s.image || DEFAULT_HERO_IMAGES[(Number(s.defaultImageIndex ?? idx) || 0) % 3] || img1,
                badge: s.badge || 'New Season',
                title: Array.isArray(s.titleLines) && s.titleLines.length > 0
                  ? s.titleLines
                  : ['Elegance Is Not', "A Style — It's", 'A Feeling.'],
                subtitle: s.subtitle || ''
              }))
              setSlides(hydrated)
              setActiveSlide((prev) => (prev >= hydrated.length ? 0 : prev))
            }

            setHeroMeta({
              primaryBtnText: hero.primaryBtnText || DEFAULT_HERO_META.primaryBtnText,
              primaryBtnLink: DEFAULT_HERO_META.primaryBtnLink,
              secondaryBtnText: hero.secondaryBtnText || DEFAULT_HERO_META.secondaryBtnText,
              secondaryBtnLink: DEFAULT_HERO_META.secondaryBtnLink,
              talkBtnText: DEFAULT_HERO_META.talkBtnText,
              metrics: Array.isArray(hero.metrics) && hero.metrics.length > 0
                ? hero.metrics.slice(0, 3)
                : DEFAULT_HERO_META.metrics
            })
          }

          const cs = data?.content?.collectionsSection
          if (cs) {
            setCollectionsMeta({
              badge: cs.badge || DEFAULT_COLLECTIONS_META.badge,
              titleMain: cs.titleMain || DEFAULT_COLLECTIONS_META.titleMain,
              titleItalic: cs.titleItalic || DEFAULT_COLLECTIONS_META.titleItalic,
              viewAllBtnText: cs.viewAllBtnText || DEFAULT_COLLECTIONS_META.viewAllBtnText,
              currentlyViewingLabel: cs.currentlyViewingLabel || DEFAULT_COLLECTIONS_META.currentlyViewingLabel,
              discoverBtnText: cs.discoverBtnText || DEFAULT_COLLECTIONS_META.discoverBtnText,
              promoTitle: cs.promoTitle || DEFAULT_COLLECTIONS_META.promoTitle,
              promoDesc: cs.promoDesc || DEFAULT_COLLECTIONS_META.promoDesc,
              ratingMode: cs.ratingMode === 'custom' ? 'custom' : 'auto',
              customRating: Number(cs.customRating) || 4.8
            })

            if (Array.isArray(cs.items) && cs.items.length > 0) {
              const hydratedCols = cs.items.map((item, idx) => ({
                id: String(idx + 1).padStart(2, '0'),
                category: item.category || `Collection ${idx + 1}`,
                title: item.title || 'Signature Collection',
                tags: Array.isArray(item.tags) ? item.tags : [],
                image: item.image || img6,
                imageBadge: item.imageBadge || 'New Season',
                imageText: item.imageText || ''
              }))
              setCollectionsData(hydratedCols)
              setActiveCollection((prev) => (prev >= hydratedCols.length ? 0 : prev))
            }
          }

          const ts = data?.content?.testimonialsSection
          if (ts) {
            setTestimonialsMeta({
              badge: ts.badge || DEFAULT_TESTIMONIALS_META.badge,
              titleMain: ts.titleMain || DEFAULT_TESTIMONIALS_META.titleMain,
              titleItalic: ts.titleItalic || DEFAULT_TESTIMONIALS_META.titleItalic,
              stats: Array.isArray(ts.stats) && ts.stats.length > 0
                ? ts.stats.slice(0, 3)
                : DEFAULT_TESTIMONIALS_META.stats
            })

            if (Array.isArray(ts.items) && ts.items.length > 0) {
              const hydratedTests = ts.items.map((item, idx) => ({
                id: idx,
                name: item.name || 'Verified Customer',
                handle: item.handle || '@customer',
                city: item.city || 'Lahore',
                rating: Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5))),
                reviewText: item.reviewText || '',
                productName: item.productName || 'Signature Piece',
                image:
                  item.image ||
                  DEFAULT_TESTIMONIAL_IMAGES[(Number(item.defaultImageIndex ?? idx) || 0) % 4] ||
                  img7
              }))
              setTestimonialsData(hydratedTests)
              setActiveTestimonial((prev) => (prev >= hydratedTests.length ? 0 : prev))
            }
          }

          const igSec = data?.content?.instagramSection
          if (igSec) {
            const rawPosts = Array.isArray(igSec.posts) ? igSec.posts : []
            setInstagramData({
              handle: igSec.handle || DEFAULT_INSTAGRAM_SECTION.handle,
              profileUrl: igSec.profileUrl || DEFAULT_INSTAGRAM_SECTION.profileUrl,
              posts: Array.from({ length: 6 }, (_, idx) => {
                const p = rawPosts[idx] || DEFAULT_INSTAGRAM_SECTION.posts[idx]
                return {
                  image: p?.image || DEFAULT_INSTAGRAM_IMAGES[idx % 6] || img12,
                  postUrl: p?.postUrl || '',
                  likes: p?.likes || DEFAULT_INSTAGRAM_SECTION.posts[idx].likes,
                  comments: p?.comments || DEFAULT_INSTAGRAM_SECTION.posts[idx].comments,
                  caption: p?.caption || `Style ${idx + 1}`
                }
              })
            })
          }

          if (data?.liveStats) {
            setLiveStats({
              totalProducts: Number(data.liveStats.totalProducts) || 0,
              autoAverageRating: Number(data.liveStats.autoAverageRating) || 0,
              totalReviewCount: Number(data.liveStats.totalReviewCount) || 0,
              effectiveStoreRating:
                data.liveStats.effectiveStoreRating ||
                (data?.content?.storeRating?.mode === 'custom'
                  ? Number(data.content.storeRating.customValue || 4.9).toFixed(1)
                  : Number(data.liveStats.autoAverageRating || 0).toFixed(1))
            })
          }
        })
        .catch(() => {})
    }

    const onUpdated = () => loadHomeContent(true)
    loadHomeContent(false)
    window.addEventListener('home-content-updated', onUpdated)
    window.addEventListener('products-updated', onUpdated)
    return () => {
      active = false
      window.removeEventListener('home-content-updated', onUpdated)
      window.removeEventListener('products-updated', onUpdated)
    }
  }, [])

  const [isScrolled, setIsScrolled] = useState(false)
  const [activeCollection, setActiveCollection] = useState(0)
  const [activeTestimonial, setActiveTestimonial] = useState(0)

  const currentTestimonialItem = testimonialsData[activeTestimonial] || testimonialsData[0]
  const currentCollectionItem = collectionsData[activeCollection] || collectionsData[0]
  const totalProductsLabel = liveStats.totalProducts > 0 ? `${liveStats.totalProducts}+` : '0'
  const displayedStoreRating =
    liveStats.effectiveStoreRating ||
    (collectionsMeta.ratingMode === 'custom'
      ? Number(collectionsMeta.customRating || 4.9).toFixed(1)
      : Number(liveStats.autoAverageRating || 0).toFixed(1))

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
              <span className="dot-primary">•</span> {(slides[activeSlide] || slides[0]).badge}
            </div>

            <h1 key={`hero-title-${activeSlide}`} className="hero-title">
              {(slides[activeSlide] || slides[0]).title.map((line, idx) => (
                <span key={idx}>{line}</span>
              ))}
            </h1>

            <p key={`hero-sub-${activeSlide}`} className="hero-subtitle">
              {(slides[activeSlide] || slides[0]).subtitle}
            </p>

            <div className="hero-buttons">
              <Link to="/shop/all-products" className="btn-primary">
                {heroMeta.primaryBtnText}
              </Link>
              <a href={heroMeta.secondaryBtnLink} className="btn-secondary">
                {heroMeta.secondaryBtnText}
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
          

          {/* Right Stack containing Metrics and Talk button */}
          <div className="footer-right-stack">
            {/* Glassmorphism Metrics */}
            <div className="metrics-container">
              {heroMeta.metrics.map((m, idx) => (
                <div key={idx} className="metric-card">
                  <div className="metric-num">
                    {idx === 2 || m.showStar ? displayedStoreRating : m.value}
                    {m.showStar && (
                      <>
                        {' '}
                        <span className="star">★</span>
                      </>
                    )}
                  </div>
                  <div className="metric-label">{m.label}</div>
                </div>
              ))}
            </div>

            {/* Floating Manual Support Chat Button (WhatsApp Logo) */}
            <a
              href="https://wa.me/923482496283?text=Assalamualaikum!%20I%20have%20a%20question%20about%20Elsa%20Closet."
              target="_blank"
              rel="noopener noreferrer"
              className={`talk-btn talk-btn--whatsapp ${isScrolled ? 'floating' : ''}`}
              aria-label="Chat with Elsa Closet on WhatsApp"
              title="Chat with us on WhatsApp (0348 2496283)"
            >
              <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className="talk-btn-wa-icon">
                <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.353.616 4.651 1.787 6.675L2.667 29.333l6.835-1.792A13.28 13.28 0 0 0 16.004 29.333c7.363 0 13.329-5.973 13.329-13.333S23.367 2.667 16.004 2.667zm0 24.415a11.05 11.05 0 0 1-5.636-1.54l-.404-.24-4.055 1.064 1.083-3.952-.264-.42A11.036 11.036 0 0 1 4.92 16c0-6.112 4.972-11.084 11.084-11.084 2.961 0 5.744 1.153 7.836 3.247A11.014 11.014 0 0 1 27.087 16c0 6.112-4.972 11.082-11.083 11.082zm6.08-8.301c-.333-.167-1.972-.973-2.277-1.084-.306-.111-.528-.167-.75.167-.222.333-.861 1.084-1.056 1.306-.194.222-.389.25-.722.083-.333-.167-1.407-.519-2.681-1.654-.991-.884-1.66-1.976-1.855-2.309-.194-.333-.021-.514.146-.68.15-.15.333-.389.5-.583.167-.194.222-.333.333-.556.111-.222.056-.417-.028-.583-.083-.167-.75-1.806-1.028-2.473-.27-.65-.546-.562-.75-.573l-.639-.011c-.222 0-.583.083-.889.417-.306.333-1.167 1.14-1.167 2.779s1.195 3.223 1.361 3.445c.167.222 2.351 3.59 5.696 5.034.796.344 1.417.549 1.901.703.799.254 1.526.218 2.101.132.641-.096 1.972-.806 2.25-1.584.278-.778.278-1.445.194-1.584-.083-.139-.305-.222-.638-.389z" />
              </svg>
            </a>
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
              <div className="philosophy-left-top">
                <span className="philosophy-badge">Our Philosophy</span>
                <h2 className="philosophy-title">
                  Fashion <em>for</em> Real Life.
                </h2>
                <p className="philosophy-text">
                  Elsa Closet was built on one belief — that every woman deserves to feel beautiful in her everyday moments. Whether it's university, a family dinner, or a quiet evening out, we dress you for it all.
                </p>
                <Link to="/shop/all-products" className="philosophy-btn">
                  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.2em" width="1.2em" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <path d="M16 10a4 4 0 0 1-8 0"></path>
                  </svg>
                  View Our Collection
                </Link>
              </div>

              <div className="philosophy-left-visual">
                <img
                  src={aboutEditorialImg}
                  alt="Elsa Closet Signature Everyday Elegance"
                  className="philosophy-left-img"
                />
                <span className="philosophy-visual-tag">Signature Edit</span>
                <div className="philosophy-visual-caption">
                  <span className="philosophy-visual-eyebrow">Elsa Closet Studio</span>
                  <p className="philosophy-visual-line">
                    Crafted for quiet confidence, from morning to evening.
                  </p>
                </div>
              </div>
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
            <span className="collections-badge">{collectionsMeta.badge}</span>
            <h2 className="collections-title">
              {collectionsMeta.titleMain} <em>{collectionsMeta.titleItalic}</em>
            </h2>
          </div>
          <Link to="/shop/all-products" className="view-all-btn">
            {collectionsMeta.viewAllBtnText} &rarr;
          </Link>
        </div>

        <div className="collections-grid">
          {/* Left Column - Tabs */}
          <div className="collections-tabs">
            {collectionsData.map((col, index) => (
              <div
                key={`${col.id}-${index}`}
                className={`collection-tab ${index === activeCollection ? 'active' : ''}`}
                onClick={() => setActiveCollection(index)}
              >
                <div className="tab-num">{col.id} &mdash; {col.category}</div>
                <h3 className="tab-title">{renderWrappedTitle(col.title)}</h3>
                {index === activeCollection && Array.isArray(col.tags) && col.tags.length > 0 && (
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
            <img
              src={currentCollectionItem.image || img6}
              alt={currentCollectionItem.title}
              className="collection-main-img"
            />
            <span className="collection-img-badge">
              {currentCollectionItem.imageBadge || 'New Season'}
            </span>
            <div className="collection-img-overlay">
              {currentCollectionItem.imageText}
            </div>
          </div>

          {/* Right Column - Status & Metrics */}
          <div className="collections-right">
            <div className="currently-viewing-card">
              <span className="currently-badge">{collectionsMeta.currentlyViewingLabel}</span>
              <h3 className="currently-title">{renderWrappedTitle(currentCollectionItem.title)}</h3>
              <Link to="/shop/all-products" className="discover-btn">
                {collectionsMeta.discoverBtnText} &rarr;
              </Link>
            </div>

            <div className="metrics-mini-grid">
              <div className="metric-mini-card">
                <div className="metric-mini-num">{totalProductsLabel}</div>
                <div className="metric-mini-label">Products</div>
              </div>

              <div className="metric-mini-card">
                <div className="metric-mini-num">
                  {displayedStoreRating}
                  <span className="star-color"> ★</span>
                </div>
                <div className="metric-mini-label">Customer rating</div>
              </div>

              <div className="metric-mini-card">
                <div className="metric-mini-num">7 Days</div>
                <div className="metric-mini-label">Delivery within 7 days</div>
              </div>

              <div className="metric-mini-card">
                <div className="metric-mini-num">100%</div>
                <div className="metric-mini-label">Satisfaction guaranteed</div>
              </div>
            </div>

            {/* Bottom Promo Card */}
            <Link to="/shop/all-products" className="collection-promo-card">
              <div className="collection-promo-left">
                <div className="promo-title">{collectionsMeta.promoTitle}</div>
                <div className="promo-desc">{collectionsMeta.promoDesc}</div>
              </div>
              <div className="collection-promo-icon">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Social Proof (Testimonials) Section */}
      <section className="testimonials-section" id="testimonials">
        <div className="testimonials-header">
          <div className="testimonials-header-left">
            <span className="testimonials-badge">{testimonialsMeta.badge}</span>
            <h2 className="testimonials-title">
              {testimonialsMeta.titleMain} <br />
              <em>{testimonialsMeta.titleItalic}</em>
            </h2>
          </div>
          
          <div className="testimonials-header-right">
            {testimonialsMeta.stats.map((st, idx) => (
              <div key={idx} className="stat-item">
                <span className="stat-number">
                  {idx === 1 ? displayedStoreRating : st.value}
                </span>
                <span className="stat-label">{st.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="testimonials-grid">
          {/* Left Column: Active Testimonial Card */}
          <div className="active-testimonial-card">
            <div className="star-rating">
              {"★".repeat(currentTestimonialItem.rating || 5)}
            </div>
            <p className="testimonial-text">
              "{currentTestimonialItem.reviewText}"
            </p>
            <div className="testimonial-footer">
              <div className="testimonial-user-info">
                <div className="user-avatar-initials">
                  {getPersonInitials(currentTestimonialItem.name)}
                </div>
                <div>
                  <h4 className="user-name">{currentTestimonialItem.name}</h4>
                  <span className="user-handle">
                    {currentTestimonialItem.handle} &bull; {currentTestimonialItem.city}
                  </span>
                </div>
              </div>
              <span className="product-badge-pink">
                {currentTestimonialItem.productName}
              </span>
            </div>
          </div>

          {/* Middle Column: Active Product Image */}
          <div className="testimonial-image-container">
            <img 
              src={currentTestimonialItem.image} 
              alt={currentTestimonialItem.productName} 
              className="testimonial-main-img" 
            />
          </div>

          {/* Right Column: Tab List */}
          <div className="testimonials-tabs">
            {testimonialsData.map((test, index) => (
              <div
                key={`${test.id}-${index}`}
                className={`testimonial-tab ${index === activeTestimonial ? 'active' : ''}`}
                onClick={() => setActiveTestimonial(index)}
              >
                <div className="tab-avatar-initials">
                  {getPersonInitials(test.name)}
                </div>
                <div className="tab-info">
                  <span className="tab-name">{test.name}</span>
                  <span className="tab-product">{test.productName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Glam Moment Section */}
      <section className="glam-moment-section">
        <div className="glam-moment-container">
          {/* Left Column - Image */}
          <div className="glam-moment-image-wrapper">
            <img src={img11} alt="Elsa Closet Signature Outfit" className="glam-moment-img" />
          </div>

          {/* Right Column - Text Details */}
          <div className="glam-moment-content">
            <div className="glam-watermark">E</div>
            
            <span className="glam-moment-badge">THE ELSA MOMENT</span>
            
            <h2 className="glam-moment-title">
              You Don't <br />
              Just Dress Up. <br />
              <span className="pink-text">You Show Up.</span>
            </h2>

            <p className="glam-moment-desc">
              When you wear Elsa Closet, something shifts. It's not just fabric — it's the way you carry yourself. The way you walk into a room. The way you catch your own reflection and smile.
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
              <Link to="/shop/all-products" className="btn-glam-primary">
                Find Your Signature Look &rarr;
              </Link>
              <a href="https://www.instagram.com/elsaclosetpk?avpt=aWJ2bnZwbzBzMDk5" target="_blank" rel="noopener noreferrer" className="btn-glam-secondary">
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
                <svg stroke="currentColor" fill="none" strokeWidth="2.5" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="9" cy="21" r="1"></circle>
                  <circle cx="20" cy="21" r="1"></circle>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
              </div>
            </div>
            <h3 className="step-title">Add to Cart</h3>
            <p className="step-desc">
              Select your preferred size, colour, and quantity, then add your favourite items to your shopping cart.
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
            <h3 className="step-title">Secure Checkout</h3>
            <p className="step-desc">
              Enter your shipping details, choose your payment method, and place your order securely in just a few clicks.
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
              Sit back and relax. We'll carefully pack your order and deliver it safely to your doorstep anywhere in Pakistan.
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
              <Link to="/shop/all-products" className="cta-shop-btn">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.1em" width="1.1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                View Our Collection
              </Link>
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
              <em>Style</em> <br />
              Movement.
            </h2>
            <p className="community-desc">
              Over 50,000 women across Pakistan follow Elsa Closet for daily style inspiration, new drops, and exclusive offers. Be part of a community that celebrates confidence, elegance, and real fashion.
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
              <a
                href={instagramData.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-community-primary"
              >
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.1em" width="1.1em" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
                Follow {instagramData.handle}
              </a>
              <Link to="/shop/all-products" className="btn-community-secondary">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="1.1em" width="1.1em" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                View Our Collection
              </Link>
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
                <span className="ig-handle-text">{instagramData.handle}</span>
              </div>
              <a
                href={instagramData.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ig-view-profile"
              >
                View Profile &rarr;
              </a>
            </div>

            <div className="instagram-grid">
              {instagramData.posts.map((post, idx) => (
                <a
                  key={`ig-post-${idx}`}
                  href={post.postUrl || instagramData.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ig-img-wrapper"
                  aria-label={`View ${post.caption || `Instagram post ${idx + 1}`} on Instagram`}
                >
                  <img
                    src={post.image || DEFAULT_INSTAGRAM_IMAGES[idx % 6]}
                    alt={post.caption || `Style ${idx + 1}`}
                    className="ig-img"
                  />
                  <div className="ig-img-stats">
                    <span className="ig-stat">♥ {post.likes}</span>
                    <span className="ig-stat">💬 {post.comments}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  )
}

export default Home