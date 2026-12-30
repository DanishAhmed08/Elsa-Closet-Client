import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { toggleWishlistItem } from '../store/wishlistSlice';
import { Star, Check, X, MessageSquarePlus, Heart } from 'lucide-react';
import gsap from 'gsap';

// Use site's existing Navbar & Footer (untouched)
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { LIMITS, clampText, validateRequiredText } from '../utils/validation';
import ProductHoverImage from '../components/ProductHoverImage';
import {
  optimizeCloudinaryUrl,
  isImageDecoded,
  preloadDecodedImage
} from '../utils/imageHelper';
import NotFound404 from './NotFound404';
import '../components/Home.css';

import './ProductDetails.css';
import { API_BASE_URL } from '../config/api';

const API_BASE = API_BASE_URL;

const formatPKR = (amount) => `Rs. ${Number(amount || 0).toLocaleString('en-PK')}.00 PKR`;

const DEFAULT_SIZE_COLUMNS = [
  'Size',
  'Chest',
  'Arm hole',
  'Sleeve length',
  'Shoulders',
  'Shirt length',
  'Waist',
  'Trouser length',
];

const DEFAULT_SIZE_ROWS = [
  ['Small', '19.5', '8.5', '20', '15', '39', '18', '37'],
  ['Medium', '21', '9', '20', '16.5', '39', '18', '37'],
  ['Large', '23.5', '9.5', '20', '17.5', '39', '18', '38'],
];

const SIZE_LABEL_MAP = {
  XS: 'XS',
  S: 'Small',
  M: 'Medium',
  L: 'Large',
  XL: 'XL',
};

const COLOR_META_MAP = {
  cream: { id: 'cream', name: 'Soft Ivory', hex: '#EAD9C9' },
  peach: { id: 'peach', name: 'Warm Blush', hex: '#E6BFA9' },
  rose: { id: 'rose', name: 'Dusty Rose', hex: '#B76E69' },
  berry: { id: 'berry', name: 'Terracotta', hex: '#A15C55' },
  brown: { id: 'brown', name: 'Chestnut', hex: '#69443A' },
  black: { id: 'black', name: 'Deep Espresso', hex: '#281F1D' },
};

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);
  const wishlistIds = useSelector((state) => state.wishlist?.ids || []);
  const isAdminUser = user?.role === 'admin';

  // Scroll navbar styling
  const [navScrolled, setNavScrolled] = useState(true);

  // Active product & selection states
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [productNotFound, setProductNotFound] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [activeImage, setActiveImage] = useState(null);
  const [mainImageReady, setMainImageReady] = useState(false);
  const [activeThumbIndex, setActiveThumbIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('Small');
  const [selectedColor, setSelectedColor] = useState('rose');
  const [quantity, setQuantity] = useState(1);
  const [addedMain, setAddedMain] = useState(false);
  const [addedRelated, setAddedRelated] = useState([]);

  // Keep main gallery image 100% decoded before showing (skeleton shimmer while loading)
  const resolvedMainSrc = optimizeCloudinaryUrl(activeImage || product?.images?.[0] || product?.image || '', { width: 1200 });

  useEffect(() => {
    let active = true;
    if (!resolvedMainSrc) {
      setMainImageReady(false);
      return undefined;
    }
    if (isImageDecoded(resolvedMainSrc)) {
      setMainImageReady(true);
    } else {
      setMainImageReady(false);
      preloadDecodedImage(resolvedMainSrc).then((ok) => {
        if (active && ok) setMainImageReady(true);
      });
    }

    // Background-preload sibling gallery photos so clicking thumbnails is instant
    const allImgs = Array.isArray(product?.images) ? product.images : [];
    allImgs.forEach((raw) => {
      const opt = optimizeCloudinaryUrl(raw, { width: 1200 });
      if (opt && opt !== resolvedMainSrc && !isImageDecoded(opt)) {
        preloadDecodedImage(opt);
      }
    });

    return () => {
      active = false;
    };
  }, [resolvedMainSrc, product]);

  // Local customer reviews fallback (when viewing static items)
  const [localCustomerReviews, setLocalCustomerReviews] = useState([]);

  // Write Review Modal states (Text-only for customers; only Admin can add images from Dashboard)
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({ name: '', rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState({ type: '', text: '' });

  // Refs for horizontal reviews carousel & GSAP tween
  const reviewsWrapperRef = useRef(null);
  const reviewsTrackRef = useRef(null);
  const tweenRef = useRef(null);

  // Keep navbar solid on interior pages
  useEffect(() => {
    setNavScrolled(true);
    const onScroll = () => setNavScrolled(true);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Load product exclusively from backend MongoDB API (no static products)
  useEffect(() => {
    let active = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setQuantity(1);
    setLocalCustomerReviews([]);
    setProductNotFound(false);

    const isObjectId = /^[a-f\d]{24}$/i.test(id || '');

    if (!isObjectId) {
      setProduct(null);
      setRelatedProducts([]);
      setProductNotFound(true);
      setLoadingProduct(false);
      return () => {
        active = false;
      };
    }

    setLoadingProduct(true);
    Promise.all([
      fetch(`${API_BASE}/api/products/${id}`).then((res) => res.json()),
      fetch(`${API_BASE}/api/products`).then((res) => res.json()).catch(() => null),
    ])
      .then(([data, allData]) => {
        if (!active) return;
        if (data?.success && data.product) {
          setProduct(data.product);
          setActiveImage(data.product.images?.[0] || data.product.image);
          setActiveThumbIndex(0);
          const firstSz = data.product.sizes?.[0];
          setSelectedSize(SIZE_LABEL_MAP[firstSz] || firstSz || 'Small');
          setSelectedColor(data.product.colors?.[0] || data.product.color || 'rose');
          setProductNotFound(false);

          if (allData?.success && Array.isArray(allData.products)) {
            setRelatedProducts(
              allData.products
                .filter((p) => String(p._id || p.id) !== String(data.product._id || data.product.id))
                .slice(0, 4)
            );
          } else {
            setRelatedProducts([]);
          }
        } else {
          setProduct(null);
          setRelatedProducts([]);
          setProductNotFound(true);
        }
      })
      .catch(() => {
        if (active) {
          setProduct(null);
          setRelatedProducts([]);
          setProductNotFound(true);
        }
      })
      .finally(() => {
        if (active) setLoadingProduct(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  // Build 100% dynamic reviews list (real customer reviews + admin-added reviews; zero static reviews)
  const activeReviews = React.useMemo(() => {
    if (!product) return [];

    const realCustomerRevs = [
      ...localCustomerReviews,
      ...(Array.isArray(product.customerReviews) ? product.customerReviews : []),
    ];

    const adminCustomRevs = Array.isArray(product.customReviews) ? product.customReviews : [];

    return [...realCustomerRevs, ...adminCustomRevs];
  }, [product, localCustomerReviews]);

  const hasReviews = activeReviews.length >= 1;
  const useSeamlessLoop = activeReviews.length >= 4;

  // GSAP Automatic Left-to-Right Motion (activates even with 1 review!)
  useEffect(() => {
    if (!reviewsTrackRef.current || !hasReviews) return undefined;

    let ctx = null;
    const setupMotion = () => {
      if (ctx) ctx.revert();
      const trackEl = reviewsTrackRef.current;
      const wrapperEl = reviewsWrapperRef.current;
      if (!trackEl || !wrapperEl) return;

      ctx = gsap.context(() => {
        if (useSeamlessLoop) {
          tweenRef.current = gsap.fromTo(
            trackEl,
            { xPercent: -50, x: 0 },
            {
              xPercent: 0,
              x: 0,
              ease: 'none',
              duration: Math.max(20, activeReviews.length * 5),
              repeat: -1
            }
          );
        } else {
          const wrapperW = wrapperEl.clientWidth || window.innerWidth || 1000;
          const trackW = trackEl.scrollWidth || activeReviews.length * 370;
          const travelPx = wrapperW + trackW;
          const durationSec = Math.max(12, travelPx / 75);

          tweenRef.current = gsap.fromTo(
            trackEl,
            { xPercent: 0, x: -trackW },
            {
              xPercent: 0,
              x: wrapperW,
              ease: 'none',
              duration: durationSec,
              repeat: -1
            }
          );
          // Start visibly on-screen gliding smoothly from left to right
          tweenRef.current.progress(0.28);
        }
      }, reviewsTrackRef);
    };

    setupMotion();
    window.addEventListener('resize', setupMotion);

    return () => {
      window.removeEventListener('resize', setupMotion);
      if (ctx) ctx.revert();
      tweenRef.current = null;
    };
  }, [product, activeReviews.length, hasReviews, useSeamlessLoop]);

  const handleReviewsMouseEnter = () => {
    if (tweenRef.current) tweenRef.current.pause();
  };

  const handleReviewsMouseLeave = () => {
    if (tweenRef.current) tweenRef.current.play();
  };

  if (loadingProduct) {
    return (
      <div className="pd-page-wrapper">
        <Navbar isScrolled={true} />
        <main className="pd-main-container">
          <section className="pd-showcase-section">
            <div className="pd-gallery-column">
              <div className="pd-vertical-thumbs">
                {[1, 2, 3, 4].map((idx) => (
                  <div key={`pd-thumb-skel-${idx}`} className="pd-skel-bone pd-skel-thumb" />
                ))}
              </div>
              <div className="pd-main-img-group">
                <div className="pd-skel-bone pd-skel-main-img" />
                <div className="pd-bottom-thumbs-row">
                  {[1, 2, 3].map((idx) => (
                    <div key={`pd-bthumb-skel-${idx}`} className="pd-skel-bone pd-skel-bottom-thumb" />
                  ))}
                </div>
              </div>
            </div>

            <div className="pd-details-column" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="pd-skel-bone" style={{ width: 140, height: 14 }} />
              <div className="pd-skel-bone" style={{ width: '78%', height: 36 }} />
              <div className="pd-skel-bone" style={{ width: 170, height: 18 }} />
              <div className="pd-skel-bone" style={{ width: 210, height: 28 }} />
              <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
                {[1, 2, 3].map((idx) => (
                  <div key={`pd-sz-skel-${idx}`} className="pd-skel-bone" style={{ width: 82, height: 38, borderRadius: 9999 }} />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 14, marginTop: 6 }}>
                <div className="pd-skel-bone" style={{ width: 115, height: 46, borderRadius: 9999 }} />
                <div className="pd-skel-bone" style={{ flex: 1, height: 46, borderRadius: 9999 }} />
              </div>
              <div className="pd-skel-bone" style={{ width: '100%', height: 150, marginTop: 10, borderRadius: 16 }} />
            </div>
          </section>

          <div className="pd-skel-bone" style={{ width: '100%', height: 210, marginTop: 34, borderRadius: 18 }} />
          <div className="pd-skel-bone" style={{ width: '100%', height: 180, marginTop: 28, borderRadius: 18 }} />
        </main>
        <Footer />
      </div>
    );
  }

  if (productNotFound || !product) {
    return <NotFound404 showChrome={true} />;
  }

  // Gallery images: dynamic product's up to 5 uploaded pictures
  const galleryThumbs =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images.slice(0, 5)
      : product.image
        ? [product.image]
        : [];

  // Bottom horizontal thumbnails (up to 3)
  const bottomThumbs = galleryThumbs.slice(0, 3);

  // Sizes options
  const sizePills =
    product.isDynamic && Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes.map((s) => SIZE_LABEL_MAP[s] || s)
      : ['Small', 'Medium', 'Large'];

  // Color swatches resolved cleanly from product data or built-in map
  const productColors = (() => {
    if (Array.isArray(product.colorSwatches) && product.colorSwatches.length > 0) {
      return product.colorSwatches;
    }
    if (Array.isArray(product.colorDetails) && product.colorDetails.length > 0) {
      return product.colorDetails;
    }
    const rawList = Array.isArray(product.colors) && product.colors.length > 0
      ? product.colors
      : [product.color || 'rose'];
    return rawList.map((cid, idx) => {
      if (COLOR_META_MAP[cid]) return COLOR_META_MAP[cid];
      const fallbackHex = product.colorHexes?.[idx] || (String(cid).startsWith('#') ? cid : '#B76E69');
      const label = String(cid)
        .split('-')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      return { id: cid, name: label || 'Rose', hex: fallbackHex };
    });
  })();
  const activeColorObj =
    productColors.find((c) => c.id === selectedColor) || productColors[0];

  // Product Details 3 blocks
  const detailsInfo = product.productDetails || {
    setTitle: '2PC Stitched Set',
    setDescription: 'Sublimation Printed Shirt & Trouser',
    fabricTitle: 'Fabric',
    fabricDescription: 'Graceful organza fabric, soft and comfortable for summers.',
    careTitle: 'Care',
    careDescription: 'Dry clean recommended to maintain the embroidery and fabric quality.',
  };

  // Size Guide dynamic columns & rows
  const sizeGuideColumns =
    Array.isArray(product.sizeGuideColumns) && product.sizeGuideColumns.length > 0
      ? product.sizeGuideColumns
      : DEFAULT_SIZE_COLUMNS;

  const sizeGuideRows = (() => {
    if (Array.isArray(product.sizeGuideRows) && product.sizeGuideRows.length > 0) {
      return product.sizeGuideRows;
    }
    if (Array.isArray(product.sizeGuide) && product.sizeGuide.length > 0) {
      return product.sizeGuide.map((r) => [
        r.size || '',
        r.chest || '',
        r.armHole || '',
        r.sleeveLength || '',
        r.shoulders || '',
        r.shirtLength || '',
        r.waist || '',
        r.trouserLength || '',
      ]);
    }
    return DEFAULT_SIZE_ROWS;
  })();

  // Overall Rating calculation:
  // Uses Admin customRating if ratingMode === 'custom', otherwise computes average from dynamic reviews
  const displayRating = (() => {
    if (product.ratingMode === 'custom' && product.customRating) {
      return Number(product.customRating).toFixed(1);
    }
    if (activeReviews.length > 0) {
      const avg =
        activeReviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) /
        activeReviews.length;
      return avg.toFixed(1);
    }
    return product.rating ? Number(product.rating).toFixed(1) : '0.0';
  })();

  const hasSale = Boolean(product.originalPrice && product.originalPrice > product.price);
  const maxStock = product.isDynamic ? Number(product.quantity ?? 0) : 99;

  // Add to cart action (blocked for admin storefront preview)
  const handleMainAddToCart = () => {
    if (isAdminUser || maxStock <= 0) return;
    dispatch(
      addToCart({
        product,
        size: selectedSize,
        color: activeColorObj,
        quantity,
        openDrawer: true
      })
    );
    setAddedMain(true);
    setTimeout(() => setAddedMain(false), 1800);
  };

  const handleBuyNow = () => {
    if (isAdminUser || maxStock <= 0) return;
    dispatch(
      addToCart({
        product,
        size: selectedSize,
        color: activeColorObj,
        quantity,
        openDrawer: false
      })
    );
    navigate('/checkout');
  };

  const handleRelatedAddToCart = (rel, e) => {
    e.preventDefault();
    if (isAdminUser) return;
    const relStock = Number(rel?.quantity ?? 0);
    if (relStock <= 0) return;
    dispatch(
      addToCart({
        product: rel,
        size: rel.sizes?.[0] || 'Standard',
        color: rel.colorSwatches?.[0] || null,
        quantity: 1,
        openDrawer: true
      })
    );
    const relId = rel.id || rel._id;
    setAddedRelated((prev) => [...prev, relId]);
    setTimeout(() => {
      setAddedRelated((prev) => prev.filter((item) => item !== relId));
    }, 1800);
  };

  // Submit Customer Review (Text-only for customers/guests; blocked for admin)
  const handleSubmitCustomerReview = async (e) => {
    e.preventDefault();
    if (isAdminUser) return;
    if (reviewForm.name.trim() && reviewForm.name.trim().length < LIMITS.REVIEW_NAME_MIN) {
      setReviewFeedback({
        type: 'error',
        text: `Name must be at least ${LIMITS.REVIEW_NAME_MIN} characters (or leave blank).`
      });
      return;
    }
    const commentErr = validateRequiredText(reviewForm.comment, 'Review comment', {
      min: LIMITS.REVIEW_COMMENT_MIN,
      max: LIMITS.REVIEW_COMMENT_MAX
    });
    if (commentErr) {
      setReviewFeedback({ type: 'error', text: commentErr });
      return;
    }

    if (product.isDynamic && product._id) {
      try {
        setSubmittingReview(true);
        const headers = { 'Content-Type': 'application/json' };
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const res = await fetch(`${API_BASE}/api/products/${product._id}/reviews`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            name: reviewForm.name.trim() || 'Verified Customer',
            rating: reviewForm.rating,
            comment: reviewForm.comment.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Could not submit review');
        }
        setProduct(data.product);
        setReviewForm({ name: '', rating: 5, comment: '' });
        setReviewModalOpen(false);
        setReviewFeedback({ type: 'success', text: 'Your review has been added!' });
        setTimeout(() => setReviewFeedback({ type: '', text: '' }), 3500);
      } catch (err) {
        setReviewFeedback({ type: 'error', text: err.message });
      } finally {
        setSubmittingReview(false);
      }
    } else {
      // Static catalog preview fallback
      const now = new Date();
      const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}/${now.getFullYear()}`;
      setLocalCustomerReviews((prev) => [
        {
          id: `cust-${Date.now()}`,
          name: reviewForm.name.trim() || 'Verified Customer',
          rating: reviewForm.rating,
          comment: reviewForm.comment.trim(),
          date: dateStr,
        },
        ...prev,
      ]);
      setReviewForm({ name: '', rating: 5, comment: '' });
      setReviewModalOpen(false);
      setReviewFeedback({ type: 'success', text: 'Thank you! Your review has been added.' });
      setTimeout(() => setReviewFeedback({ type: '', text: '' }), 3500);
    }
  };

  return (
    <div className="pd-page-wrapper">
      {/* ── 1. Site's Existing Navbar (Untouched) ── */}
      <Navbar isScrolled={navScrolled} />

      <main className="pd-main-container">
        {/* ── 2. Top Showcase Section (Gallery Left + Details Right) ── */}
        <section className="pd-showcase-section">
          {/* ════════ LEFT: GALLERY (Max 5 Thumbnails) ════════ */}
          <div className="pd-gallery-column">
            <div className="pd-vertical-thumbs">
              {galleryThumbs.map((thumb, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`pd-thumb-btn ${activeThumbIndex === idx ? 'active' : ''}`}
                  onClick={() => {
                    setActiveImage(thumb);
                    setActiveThumbIndex(idx);
                  }}
                  aria-label={`View angle ${idx + 1}`}
                >
                  <img src={optimizeCloudinaryUrl(thumb, { width: 240 })} alt="" className="pd-thumb-img" />
                </button>
              ))}
            </div>

            <div className="pd-main-img-group">
              <div className="pd-main-img-wrap" style={{ position: 'relative', backgroundColor: '#EFE5DD' }}>
                {!mainImageReady && <div className="phi-skeleton" aria-hidden="true" />}
                {mainImageReady && (
                  <img
                    src={resolvedMainSrc}
                    alt={product.name}
                    className="pd-main-img"
                    decoding="async"
                  />
                )}
                {!isAdminUser && (
                  <button
                    type="button"
                    onClick={() => dispatch(toggleWishlistItem(product._id || product.id))}
                    aria-label={
                      wishlistIds.includes(String(product._id || product.id))
                        ? 'Remove from Wishlist'
                        : 'Save to Wishlist'
                    }
                    title={
                      wishlistIds.includes(String(product._id || product.id))
                        ? 'Saved in Wishlist'
                        : 'Save to Wishlist'
                    }
                    style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.94)',
                      border: '1px solid rgba(191, 114, 111, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 6px 18px rgba(31, 22, 22, 0.12)',
                      color: wishlistIds.includes(String(product._id || product.id)) ? '#B76E69' : '#4A3C3A',
                      zIndex: 4
                    }}
                  >
                    <Heart
                      size={19}
                      fill={wishlistIds.includes(String(product._id || product.id)) ? '#B76E69' : 'none'}
                      stroke={wishlistIds.includes(String(product._id || product.id)) ? '#B76E69' : 'currentColor'}
                      strokeWidth={2}
                    />
                  </button>
                )}
              </div>

              {bottomThumbs.length > 1 && (
                <div className="pd-bottom-thumbs-row">
                  {bottomThumbs.map((bThumb, bIdx) => (
                    <div
                      key={bIdx}
                      className="pd-bottom-thumb-card"
                      onClick={() => {
                        setActiveImage(bThumb);
                        setActiveThumbIndex(bIdx);
                      }}
                    >
                      <img src={bThumb} alt="" className="pd-bottom-thumb-img" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ════════ RIGHT: DETAILS & PURCHASING (NO BRAND NAME) ════════ */}
          <div className="pd-details-column">
            {/* Product Title (Brand tag removed as requested) */}
            <h1 className="pd-serif pd-product-title">
              {product.name}
            </h1>

            {/* Pricing Block */}
            <div className="pd-pricing-block">
              {hasSale && (
                <p className="pd-original-price">
                  {formatPKR(product.originalPrice)}
                </p>
              )}
              <div className="pd-current-price-row">
                <span className="pd-current-price">
                  {formatPKR(product.price)}
                </span>
                {hasSale && (
                  <span className="pd-sale-badge">
                    {product.originalPrice > product.price
                      ? `Sale • ${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% Off`
                      : 'Sale'}
                  </span>
                )}
              </div>
            </div>

            {/* Description Paragraph */}
            <p className="pd-description-text">
              {product.description ||
                'A refined embroidered organza suit, intricately detailed for a timeless, graceful look — perfect for festive gatherings and special occasions.'}
            </p>

            {/* Size Option Row */}
            <div className="pd-spec-row">
              <span className="pd-spec-label">Size</span>
              <div className="pd-pill-options-group">
                {sizePills.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`pd-size-pill ${selectedSize === sz ? 'active' : ''}`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Option Row */}
            {productColors.length > 0 && (
              <div className="pd-spec-row">
                <span className="pd-spec-label">Color</span>
                <div className="pd-color-options-wrap">
                  <div className="pd-color-swatches-group">
                    {productColors.map((col) => {
                      const isActive = (activeColorObj?.id || '') === col.id;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => setSelectedColor(col.id)}
                          className={`pd-color-swatch-btn ${isActive ? 'active' : ''}`}
                          style={{ backgroundColor: col.hex }}
                          title={col.name}
                          aria-label={`Select color ${col.name}`}
                        />
                      );
                    })}
                  </div>
                  {activeColorObj?.name && (
                    <span className="pd-selected-color-name">{activeColorObj.name}</span>
                  )}
                </div>
              </div>
            )}

            {/* Fabric Option Row */}
            <div className="pd-spec-row">
              <span className="pd-spec-label">Fabric</span>
              <div className="pd-pill-options-group">
                <span className="pd-fabric-pill">
                  {product.fabric || 'Organza'}
                </span>
              </div>
            </div>

            {/* Quantity Option Row */}
            <div className="pd-spec-row">
              <span className="pd-spec-label">Quantity</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div className="pd-quantity-pill-box">
                  <button
                    type="button"
                    className="pd-qty-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    &minus;
                  </button>
                  <span className="pd-qty-number">{quantity}</span>
                  <button
                    type="button"
                    className="pd-qty-btn"
                    onClick={() => setQuantity((q) => (maxStock > 0 ? Math.min(maxStock, q + 1) : 1))}
                    disabled={maxStock <= 0 || quantity >= maxStock}
                    aria-label="Increase quantity"
                  >
                    &#43;
                  </button>
                </div>
                <span className={`pd-stock-pill ${maxStock === 0 ? 'out' : maxStock <= 5 ? 'low' : 'in'}`}>
                  <span className="pd-stock-pill-dot" />
                  {maxStock === 0
                    ? 'Out of stock'
                    : maxStock <= 5
                      ? `Only ${maxStock} left!`
                      : `${maxStock} in stock`}
                </span>
              </div>
            </div>

            {/* Low-Stock Urgency Banner when quantity is low (1–5 left) */}
            {maxStock > 0 && maxStock <= 5 && (
              <div className="pd-low-stock-alert">
                <div className="pd-low-stock-top">
                  <span className="pd-low-stock-pulse" />
                  <span>
                    Hurry! Only <strong>{maxStock} piece{maxStock === 1 ? '' : 's'}</strong> left in stock — order before it sells out.
                  </span>
                </div>
                <div className="pd-low-stock-meter">
                  <div
                    className="pd-low-stock-meter-fill"
                    style={{ width: `${Math.min(100, Math.max(12, Math.round((maxStock / 10) * 100)))}%` }}
                  />
                </div>
              </div>
            )}

            {/* Action Buttons (Read-only for Admin; interactive for customers) */}
            <div className="pd-actions-group">
              <button
                type="button"
                className={`pd-btn-add-cart ${addedMain ? 'added' : ''}`}
                onClick={handleMainAddToCart}
                disabled={isAdminUser || maxStock <= 0}
                title={isAdminUser ? 'Manage products from Admin Dashboard' : undefined}
              >
                {addedMain ? (
                  <>
                    <Check size={18} /> Added to Cart
                  </>
                ) : maxStock <= 0 ? (
                  'Out of Stock'
                ) : (
                  'Add to Cart'
                )}
              </button>

              <button
                type="button"
                className="pd-btn-buy-now"
                onClick={handleBuyNow}
                disabled={isAdminUser || maxStock <= 0}
                title={isAdminUser ? 'Manage products from Admin Dashboard' : undefined}
              >
                {maxStock <= 0 ? 'Out of Stock' : 'Buy it now'}
              </button>
            </div>

            {/* Reassurance Line */}
            <div className="pd-delivery-reassurance">
              <span>Delivery within 7 days</span>
              <span>|</span>
              <span>
                <Link to="/exchange-policy" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '2px' }}>
                  7-Day Exchange Policy
                </Link>{' '}
                (Elsa Closet Errors Only)
              </span>
            </div>
          </div>
        </section>

        {/* ── 3. Row 1: Product Details & Size Guide (Side by Side) ── */}
        <section className="pd-details-row">
          {/* Card 1: Product Details */}
          <div className="pd-card">
            <h3 className="pd-card-title">Product Details</h3>

            <div className="pd-info-block">
              <h4 className="pd-info-heading">{detailsInfo.setTitle || '2PC Stitched Set'}</h4>
              <p className="pd-info-desc">
                {detailsInfo.setDescription || 'Sublimation Printed Shirt & Trouser'}
              </p>
            </div>

            <div className="pd-info-block">
              <h4 className="pd-info-heading">{detailsInfo.fabricTitle || 'Fabric'}</h4>
              <p className="pd-info-desc">
                {detailsInfo.fabricDescription || 'Graceful organza fabric, soft and comfortable for summers.'}
              </p>
            </div>

            <div className="pd-info-block">
              <h4 className="pd-info-heading">{detailsInfo.careTitle || 'Care'}</h4>
              <p className="pd-info-desc">
                {detailsInfo.careDescription || 'Dry clean recommended to maintain the embroidery and fabric quality.'}
              </p>
            </div>
          </div>

          {/* Card 2: Size Guide Table */}
          <div className="pd-card">
            <h3 className="pd-card-title">Size Guide</h3>

            <div className="pd-size-table-wrap">
              <table className="pd-size-table">
                <thead>
                  <tr>
                    {sizeGuideColumns.map((colHeading, cIdx) => (
                      <th key={cIdx}>{colHeading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sizeGuideRows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {sizeGuideColumns.map((_, cIdx) => (
                        <td key={cIdx}>{row[cIdx] || '-'}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p
              style={{
                margin: '14px 0 0',
                padding: '10px 12px',
                borderRadius: '10px',
                backgroundColor: '#FAF4F2',
                border: '1px solid #EFE0DC',
                fontSize: '0.79rem',
                lineHeight: 1.55,
                color: '#5A4B49'
              }}
            >
              <strong style={{ color: '#8B4346' }}>Please check before ordering:</strong> Review your
              selected size, color, design, and product carefully. Exchanges are only accepted within
              7 days when the mistake is made by Elsa Closet — customer selection mistakes are not
              eligible for exchange.{' '}
              <Link
                to="/exchange-policy"
                style={{ color: '#8B4346', fontWeight: 600, textDecoration: 'underline' }}
              >
                Exchange Policy
              </Link>
            </p>
          </div>
        </section>

        {/* ── 4. Row 2: Customer Reviews (GSAP Auto-Move + Write a Review) ── */}
        <section className="pd-reviews-section">
          <div className="pd-reviews-header">
            <div>
              <h3 className="pd-reviews-title pd-serif pd-serif-italic">Reviews</h3>
              <div className="pd-reviews-overall-rating">
                <div className="pd-stars-wrap">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={15}
                      fill={s <= Math.round(Number(displayRating)) ? '#B76E69' : 'none'}
                      color="#B76E69"
                    />
                  ))}
                </div>
                <span className="pd-rating-text">
                  {Number(displayRating) > 0
                    ? `${displayRating}  |  ${activeReviews.length} Verified Customer Review${activeReviews.length === 1 ? '' : 's'}`
                    : 'No ratings yet  |  Verified Customer Reviews'}
                </span>
              </div>
            </div>

            {!isAdminUser && (
              <button
                type="button"
                className="pd-write-review-btn"
                onClick={() => {
                  setReviewFeedback({ type: '', text: '' });
                  setReviewModalOpen(true);
                }}
              >
                <MessageSquarePlus size={15} />
                <span>Write a Review</span>
              </button>
            )}
          </div>

          {reviewFeedback.text && (
            <div className={`pd-review-toast ${reviewFeedback.type}`}>
              {reviewFeedback.text}
            </div>
          )}

          {/* Dynamic Reviews Display: Empty State or Left-to-Right Animated Motion (1+ reviews) */}
          {activeReviews.length === 0 ? (
            <div className="pd-reviews-empty">
              <p className="pd-reviews-empty-title">No Reviews Yet</p>
              <p className="pd-reviews-empty-sub">
                Be the first to share your experience with this product.
              </p>
            </div>
          ) : (
            <div
              ref={reviewsWrapperRef}
              className="pd-reviews-marquee-wrapper"
              onMouseEnter={handleReviewsMouseEnter}
              onMouseLeave={handleReviewsMouseLeave}
            >
              <div ref={reviewsTrackRef} className="pd-reviews-track-inner">
                {(useSeamlessLoop ? [...activeReviews, ...activeReviews] : activeReviews).map((rev, index) => (
                  <div key={`${rev._id || rev.id || index}-${index}`} className="pd-review-card-item">
                    <div className="pd-review-card-top">
                      <div className="pd-stars-wrap">
                        {[...Array(Math.min(5, Math.max(1, Number(rev.rating) || 5)))].map((_, i) => (
                          <Star key={i} size={14} fill="#B76E69" color="#B76E69" />
                        ))}
                      </div>
                      <span className="pd-review-date">{rev.date}</span>
                    </div>

                    <div className={`pd-review-body ${rev.image && rev.comment ? 'has-both' : ''}`}>
                      {rev.image && (
                        <div className="pd-review-photo-wrap">
                          <img src={rev.image} alt={`Review by ${rev.name}`} className="pd-review-photo" />
                        </div>
                      )}

                      {rev.comment && (
                        <p className="pd-review-quote">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="pd-review-author-wrap">
                      <div className="pd-review-avatar">
                        {(rev.name || 'C').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="pd-reviewer-name">{rev.name || 'Verified Customer'}</h4>
                        <span className="pd-reviewer-verified">Verified Buyer</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ── 5. "You May Also Like" Related Products (Dynamic from Backend) ── */}
        {relatedProducts.length > 0 && (
        <section className="pd-related-section">
          <h2 className="pd-serif pd-related-title">
            You May Also <span className="pd-serif-italic">Like</span>
          </h2>

          <div className="pd-related-grid">
            {relatedProducts.map((rel) => {
              const isRelAdded = addedRelated.includes(rel.id);
              return (
                <div key={rel.id} className="pd-related-card">
                  <div className="pd-related-img-wrap">
                    <Link to={`/product/${rel.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
                      <ProductHoverImage
                        images={rel.images}
                        fallbackImage={rel.image}
                        alt={rel.name}
                        className="pd-related-img"
                        indicatorBottom={10}
                      />
                    </Link>
                    {rel.originalPrice && rel.originalPrice > rel.price && (
                      <span className="pd-related-sale-pill">
                        {Math.round(((rel.originalPrice - rel.price) / rel.originalPrice) * 100)}% Off
                      </span>
                    )}
                  </div>

                  <Link to={`/product/${rel.id}`} className="pd-related-name">
                    {rel.name}
                  </Link>

                  <div className="pd-related-price-row">
                    {rel.originalPrice && rel.originalPrice > rel.price && (
                      <span className="pd-related-original">
                        {formatPKR(rel.originalPrice)}
                      </span>
                    )}
                    <span className="pd-related-current">
                      {formatPKR(rel.price)}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={`pd-related-add-btn ${isRelAdded ? 'added' : ''}`}
                    onClick={(e) => handleRelatedAddToCart(rel, e)}
                    disabled={isAdminUser || Number(rel.quantity ?? 0) <= 0}
                  >
                    {Number(rel.quantity ?? 0) <= 0 ? (
                      'Out of stock'
                    ) : isRelAdded ? (
                      <>
                        <Check size={14} /> Added to Cart
                      </>
                    ) : (
                      'Add to Cart'
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
        )}
      </main>

      {/* Customer Write Review Modal (Never opens when logged in as Admin) */}
      {!isAdminUser && reviewModalOpen && (
        <div className="pd-review-modal-backdrop" onClick={() => !submittingReview && setReviewModalOpen(false)}>
          <div className="pd-review-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pd-review-modal-header">
              <h3 className="pd-serif pd-review-modal-title">Share Your Review</h3>
              <button
                type="button"
                className="pd-review-modal-close"
                onClick={() => setReviewModalOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form className="pd-review-modal-form" onSubmit={handleSubmitCustomerReview} noValidate>
              <div className="pd-rm-field">
                <label>Your Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ayesha Khan"
                  value={reviewForm.name}
                  onChange={(e) =>
                    setReviewForm({
                      ...reviewForm,
                      name: clampText(e.target.value, LIMITS.REVIEW_NAME_MAX)
                    })
                  }
                  maxLength={LIMITS.REVIEW_NAME_MAX}
                />
              </div>

              <div className="pd-rm-field">
                <label>Your Rating</label>
                <div className="pd-rm-stars">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="pd-rm-star-btn"
                      onClick={() => setReviewForm({ ...reviewForm, rating: s })}
                    >
                      <Star
                        size={22}
                        fill={s <= reviewForm.rating ? '#B76E69' : 'none'}
                        color="#B76E69"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pd-rm-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label>Your Written Review *</label>
                  <span style={{ fontSize: '0.72rem', color: '#8A7674' }}>
                    {reviewForm.comment.length} / {LIMITS.REVIEW_COMMENT_MAX}
                  </span>
                </div>
                <textarea
                  rows={3}
                  placeholder="Tell others what you loved about the fabric, embroidery, or fit..."
                  value={reviewForm.comment}
                  onChange={(e) =>
                    setReviewForm({
                      ...reviewForm,
                      comment: clampText(e.target.value, LIMITS.REVIEW_COMMENT_MAX)
                    })
                  }
                  maxLength={LIMITS.REVIEW_COMMENT_MAX}
                  required
                />
              </div>

              {reviewFeedback.text && reviewFeedback.type === 'error' && (
                <p className="pd-rm-error">{reviewFeedback.text}</p>
              )}

              <div className="pd-rm-actions">
                <button
                  type="button"
                  className="pd-rm-cancel"
                  onClick={() => setReviewModalOpen(false)}
                  disabled={submittingReview}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="pd-rm-submit"
                  disabled={submittingReview}
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── 6. Site's Existing Footer (Untouched) ── */}
      <Footer />
    </div>
  );
}
