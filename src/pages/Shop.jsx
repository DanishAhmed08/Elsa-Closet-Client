import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import { toggleWishlistItem } from '../store/wishlistSlice';
import {
  Heart,
  ShoppingBag,
  Check,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Star,
  SlidersHorizontal,
  ArrowRight,
  X
} from 'lucide-react';

// Use site's existing Navbar & Footer (untouched)
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProductHoverImage from '../components/ProductHoverImage';
import NotFound404 from './NotFound404';
import '../components/Home.css';

import './Shop.css';

// ── Exact Image Assets from Client/src/assets ──────────────────────────────
import aboutBg from '../assets/About Bg.PNG';
import aboutBg2 from '../assets/About Bg 2.PNG';
import bg1 from '../assets/bg1.PNG';
import { API_BASE_URL, apiUrl } from '../config/api';

// ── Categories & Filters ───────────────────────────────────────────────────
const TOP_CATEGORIES = [
  'All',
  'Formal Wear',
  'Casual Wear',
  'Eastern Wear',
  'Western Wear',
  'Bridal Wear',
  'Unstitched'
];

const SIDEBAR_CATEGORY_NAMES = [
  'Formal Wear',
  'Casual Wear',
  'Eastern Wear',
  'Western Wear',
  'Bridal Wear',
  'Unstitched'
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const COLOR_SWATCHES = [
  { id: 'cream',      name: 'Soft Ivory',   hex: '#EAD9C9' },
  { id: 'peach',      name: 'Warm Blush',   hex: '#E6BFA9' },
  { id: 'rose',       name: 'Dusty Rose',   hex: '#B76E69' },
  { id: 'berry',      name: 'Terracotta',   hex: '#A15C55' },
  { id: 'brown',      name: 'Chestnut',     hex: '#69443A' },
  { id: 'black',      name: 'Deep Espresso', hex: '#281F1D' },
];

const FALLBACK_PAGE_TITLES = {
  'all-products': 'All Collections',
  'unstitched': 'UnStitched Collection',
  'soft-prints': 'Soft Prints',
};

const formatSlugLabel = (slug = '') =>
  slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

// Lightweight client memory cache so revisiting Shop pages feels instant while refreshing fresh data
const SHOP_CACHE_TTL_MS = 12000;
let shopPagesMemCache = { data: null, at: 0 };
const shopProductsMemCache = new Map();

export default function Shop({ forcedSlug }) {
  const { pageSlug } = useParams();
  const activePageSlug = forcedSlug || pageSlug || 'all-products';
  const catalogRef = useRef(null);
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const isAdminUser = user?.role === 'admin';

  // Scroll navbar styling
  const [navScrolled, setNavScrolled] = useState(true);

  // Dynamic products & current Shop dropdown page info
  const [dbProducts, setDbProducts] = useState([]);
  const [currentPageMeta, setCurrentPageMeta] = useState(null);
  const [saleCampaign, setSaleCampaign] = useState({
    isActive: true,
    topText: 'Flat',
    highlightText: '20% Off',
    subtitle: 'On Selected Items',
    buttonText: 'Shop the Deal',
    bannerImage: '',
    discountPercent: 20
  });
  const [pagesLoaded, setPagesLoaded] = useState(false);
  const [pageNotFound, setPageNotFound] = useState(false);

  // Reset pagination & fetch matching products + page metadata whenever page changes
  useEffect(() => {
    let active = true;
    setCurrentPage(1);

    const now = Date.now();
    const cachedPagesValid =
      shopPagesMemCache.data && now - shopPagesMemCache.at < SHOP_CACHE_TTL_MS;
    const cachedProdsEntry = shopProductsMemCache.get(activePageSlug);
    const cachedProdsValid =
      cachedProdsEntry && now - cachedProdsEntry.at < SHOP_CACHE_TTL_MS;

    if (cachedPagesValid && cachedProdsValid) {
      const foundCached = shopPagesMemCache.data.find((p) => p.slug === activePageSlug);
      if (foundCached) {
        setCurrentPageMeta(foundCached);
        setDbProducts(cachedProdsEntry.data);
        setPageNotFound(false);
        setPagesLoaded(true);
      } else {
        setCurrentPageMeta(null);
        setDbProducts([]);
        setPageNotFound(true);
        setPagesLoaded(true);
      }
    } else {
      setPagesLoaded(false);
      setPageNotFound(false);
      setCurrentPageMeta(null);
    }

    const loadPageAndProducts = (bypassCache = false) => {
      if (bypassCache) {
        shopPagesMemCache = { data: null, at: 0 };
        shopProductsMemCache.clear();
      }
      Promise.all([
        fetch(apiUrl('/api/shop-pages')).then((r) => r.json()),
        fetch(`${API_BASE_URL}/api/products?pageSlug=${encodeURIComponent(activePageSlug)}`).then((r) => r.json()),
        fetch(apiUrl('/api/sale')).then((r) => r.json()).catch(() => null),
      ])
        .then(([pagesData, prodData, saleData]) => {
          if (!active) return;
          if (saleData?.success && saleData.sale) {
            setSaleCampaign(saleData.sale);
          }
          if (pagesData?.success && Array.isArray(pagesData.pages)) {
            shopPagesMemCache = { data: pagesData.pages, at: Date.now() };
            const foundPage = pagesData.pages.find((p) => p.slug === activePageSlug);
            if (!foundPage) {
              setCurrentPageMeta(null);
              setDbProducts([]);
              setPageNotFound(true);
              setPagesLoaded(true);
              return;
            }
            setCurrentPageMeta(foundPage);
            setPageNotFound(false);
          }
          if (prodData?.success && Array.isArray(prodData.products)) {
            shopProductsMemCache.set(activePageSlug, { data: prodData.products, at: Date.now() });
            setDbProducts(prodData.products);
          } else {
            setDbProducts([]);
          }
          setPagesLoaded(true);
        })
        .catch(() => {
          if (active) setPagesLoaded(true);
        });
    };

    loadPageAndProducts(false);
    const onPagesOrProductsUpdated = () => loadPageAndProducts(true);
    window.addEventListener('shop-pages-updated', onPagesOrProductsUpdated);
    window.addEventListener('products-updated', onPagesOrProductsUpdated);
    return () => {
      active = false;
      window.removeEventListener('shop-pages-updated', onPagesOrProductsUpdated);
      window.removeEventListener('products-updated', onPagesOrProductsUpdated);
    };
  }, [activePageSlug]);

  // 100% live backend products added by Admin (no static products)
  const allProducts = dbProducts;

  // Compute display title cleanly for Hero Banner
  const resolvedPageTitle = useMemo(() => {
    if (activePageSlug === 'all-products') {
      return currentPageMeta?.name && currentPageMeta.name !== 'All Products'
        ? currentPageMeta.name
        : 'All Collections';
    }
    return currentPageMeta?.name || FALLBACK_PAGE_TITLES[activePageSlug] || formatSlugLabel(activePageSlug);
  }, [activePageSlug, currentPageMeta]);

  const titleWords = resolvedPageTitle.trim().split(/\s+/);
  const titleMain = titleWords.length > 1 ? titleWords.slice(0, -1).join(' ') : titleWords[0];
  const titleItalic = titleWords.length > 1 ? titleWords.slice(-1)[0] : 'Collection';

  // Unified Filter Config per Shop page (set from Admin -> Edit Pages)
  const fc = useMemo(() => {
    const raw = currentPageMeta?.filterConfig || {};
    return {
      showTopCategoryPills: raw.showTopCategoryPills !== false,
      showCategories: raw.showCategories !== false,
      categories: Array.isArray(raw.categories) ? raw.categories : SIDEBAR_CATEGORY_NAMES,
      showPriceRange: raw.showPriceRange !== false,
      priceMin: Number(raw.priceMin ?? 0),
      priceMax: Number(raw.priceMax ?? 50000),
      priceStep: Number(raw.priceStep ?? 1000),
      showSizes: raw.showSizes !== false,
      sizes: Array.isArray(raw.sizes) ? raw.sizes : SIZES,
      showColors: raw.showColors !== false,
      colors: Array.isArray(raw.colors) && raw.colors.length > 0 ? raw.colors : COLOR_SWATCHES,
      showSortBy: raw.showSortBy !== false,
      sortOptions: Array.isArray(raw.sortOptions) && raw.sortOptions.length > 0
        ? raw.sortOptions
        : ['Featured', 'Top Rated', 'Newest First', 'Price: Low to High', 'Price: High to Low'],
      defaultSort: raw.defaultSort || 'Featured',
    };
  }, [currentPageMeta]);

  const topCategoryPills = useMemo(() => ['All', ...fc.categories], [fc.categories]);

  // Unified Filter State (shared cleanly between Top Pills & Sidebar Checkboxes)
  const [selectedCategories, setSelectedCategories] = useState([]); // [] = All
  const [maxPrice, setMaxPrice] = useState(50000);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [sortBy, setSortBy] = useState('Featured');
  const [currentPage, setCurrentPage] = useState(1);

  // Sync slider max & default sort whenever page or page filterConfig changes
  useEffect(() => {
    setSelectedCategories([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setOnlyDeals(false);
    setMaxPrice(fc.priceMax);
    setSortBy(fc.defaultSort);
    setCurrentPage(1);
  }, [activePageSlug, fc.priceMax, fc.defaultSort]);

  // Accordion collapse state in Sidebar
  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
    size: true,
    color: true,
  });

  // Mobile filter drawer toggle
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Interactive card states
  const wishlist = useSelector((state) => state.wishlist?.ids || []);
  const [addedItems, setAddedItems] = useState([]);
  const [hoveredProductId, setHoveredProductId] = useState(null);

  // Keep navbar solid on interior pages
  useEffect(() => {
    setNavScrolled(true);
    const onScroll = () => setNavScrolled(true);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Category counts computed dynamically across all live + static products
  const categoryCounts = useMemo(() => {
    const counts = {};
    fc.categories.forEach((name) => {
      counts[name] = allProducts.filter((p) => p.category === name).length;
    });
    return counts;
  }, [allProducts, fc.categories]);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Top bar single pill select (syncs directly with unified selectedCategories)
  const handleTopPillClick = (category) => {
    if (category === 'All') {
      setSelectedCategories([]);
    } else {
      setSelectedCategories([category]);
    }
    setCurrentPage(1);
  };

  // Sidebar multi-select checkbox toggle (syncs directly with unified selectedCategories)
  const handleSidebarCategoryToggle = (categoryName) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryName)
        ? prev.filter((c) => c !== categoryName)
        : [...prev, categoryName]
    );
    setCurrentPage(1);
  };

  // Size multi-select checkbox toggle
  const handleSizeToggle = (sz) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
    setCurrentPage(1);
  };

  // Color multi-select swatch toggle
  const handleColorToggle = (colorId) => {
    setSelectedColors((prev) =>
      prev.includes(colorId) ? prev.filter((c) => c !== colorId) : [...prev, colorId]
    );
    setCurrentPage(1);
  };

  // Clear all filters at once
  const handleClearFilters = () => {
    setSelectedCategories([]);
    setMaxPrice(fc.priceMax);
    setSelectedSizes([]);
    setSelectedColors([]);
    setOnlyDeals(false);
    setSortBy(fc.defaultSort);
    setCurrentPage(1);
  };

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    (fc.showPriceRange && maxPrice < fc.priceMax) ||
    selectedSizes.length > 0 ||
    selectedColors.length > 0 ||
    onlyDeals;

  const activeFilterCount =
    selectedCategories.length +
    selectedSizes.length +
    selectedColors.length +
    (fc.showPriceRange && maxPrice < fc.priceMax ? 1 : 0) +
    (onlyDeals ? 1 : 0);

  // Unified Filter & Sort Pipeline
  const filteredProducts = useMemo(() => {
    let list = [...allProducts];

    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category));
    }

    if (fc.showPriceRange) {
      if (fc.priceMin > 0) {
        list = list.filter((p) => p.price >= fc.priceMin);
      }
      if (maxPrice < fc.priceMax) {
        list = list.filter((p) => p.price <= maxPrice);
      }
    }

    if (selectedSizes.length > 0) {
      list = list.filter((p) =>
        selectedSizes.some((sz) => (p.sizes ? p.sizes.includes(sz) : p.size === sz))
      );
    }

    if (selectedColors.length > 0) {
      list = list.filter((p) =>
        selectedColors.some((col) =>
          p.colors ? p.colors.includes(col) : p.color === col
        )
      );
    }

    if (onlyDeals) {
      list = list.filter((p) => Boolean(p.onCampaignSale || p.originalPrice));
    }

    if (sortBy === 'Price: Low to High') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'Price: High to Low') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'Top Rated') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'Newest First') {
      list.sort((a, b) => (b.isDynamic ? 1 : 0) - (a.isDynamic ? 1 : 0) || Number(b.id || 0) - Number(a.id || 0));
    } else {
      // Keep newly added dynamic items visible at top, then featured order
      list.sort((a, b) => (b.isDynamic ? 1 : 0) - (a.isDynamic ? 1 : 0) || (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
    }

    return list;
  }, [allProducts, selectedCategories, maxPrice, fc.showPriceRange, fc.priceMin, fc.priceMax, selectedSizes, selectedColors, onlyDeals, sortBy]);

  const perPage = 12;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * perPage,
    safePage * perPage
  );

  // Wishlist toggle (persistent via Redux + localStorage/MongoDB; disabled for admin preview)
  const toggleWishlist = (productId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAdminUser) return;
    dispatch(toggleWishlistItem(productId));
  };

  // Add to Cart action (disabled for admin storefront preview or out-of-stock items)
  const handleAddToCart = (product, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isAdminUser) return;
    const stock = Number(product?.quantity ?? 0);
    if (stock <= 0) return;

    dispatch(
      addToCart({
        product,
        size: product.sizes?.[0] || 'Standard',
        color: product.colorSwatches?.[0] || null,
        quantity: 1,
        openDrawer: true
      })
    );

    const pid = product.id || product._id;
    setAddedItems((prev) => [...prev, pid]);
    setTimeout(() => {
      setAddedItems((prev) => prev.filter((id) => id !== pid));
    }, 1800);
  };

  const scrollToCatalog = () => {
    if (catalogRef.current) {
      catalogRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const startIdx = filteredProducts.length === 0 ? 0 : (safePage - 1) * perPage + 1;
  const endIdx = Math.min(safePage * perPage, filteredProducts.length);

  if (!pagesLoaded) {
    return (
      <div className="shop-page-wrapper">
        <Navbar isScrolled={navScrolled} />
        <main className="shop-main-content">
          {/* Hero Banner Skeleton (exact .shop-hero-banner box) */}
          <section className="shop-hero-banner shop-skel-hero">
            <div className="shop-hero-text-wrap">
              <div className="shop-skel-bone" style={{ width: 96, height: 12, marginBottom: 14 }} />
              <div className="shop-skel-bone" style={{ width: 320, maxWidth: '72%', height: 48, marginBottom: 14, borderRadius: 12 }} />
              <div className="shop-skel-bone" style={{ width: 360, maxWidth: '85%', height: 15, marginBottom: 24 }} />
              <div className="shop-skel-bone shop-skel-pill" style={{ width: 192, height: 42 }} />
            </div>
          </section>

          {/* Top Category Pills & Sort Bar Skeleton (exact .shop-filters-bar) */}
          <div className="shop-filters-bar">
            <div className="shop-category-pills">
              {[56, 108, 104, 112, 110, 100, 94].map((w, i) => (
                <div key={i} className="shop-skel-bone shop-skel-pill" style={{ width: w }} />
              ))}
            </div>
            <div className="shop-top-right-controls">
              <div className="shop-skel-bone shop-skel-pill" style={{ width: 170, height: 36 }} />
            </div>
          </div>

          {/* Left Sidebar + Right Product Grid Skeleton (exact .shop-body-layout & .shop-products-column) */}
          <div className="shop-body-layout">
            <aside className="shop-sidebar">
              <div className="shop-filter-card">
                <div className="shop-skel-bone" style={{ width: 78, height: 22, marginBottom: 20 }} />
                <div className="shop-skel-bone" style={{ width: 96, height: 14, marginBottom: 14 }} />
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={`cat-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div className="shop-skel-bone" style={{ width: '68%', height: 13 }} />
                    <div className="shop-skel-bone" style={{ width: 22, height: 13 }} />
                  </div>
                ))}
                <div className="shop-filter-divider" />
                <div className="shop-skel-bone" style={{ width: 102, height: 14, marginBottom: 14 }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div className="shop-skel-bone" style={{ width: 46, height: 12 }} />
                  <div className="shop-skel-bone" style={{ width: 64, height: 12 }} />
                </div>
                <div className="shop-skel-bone" style={{ width: '100%', height: 6, marginBottom: 6 }} />
                <div className="shop-filter-divider" />
                <div className="shop-skel-bone" style={{ width: 44, height: 14, marginBottom: 14 }} />
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={`sz-${i}`} className="shop-skel-bone" style={{ width: '40%', height: 13, marginBottom: 10 }} />
                ))}
                <div className="shop-filter-divider" />
                <div className="shop-skel-bone" style={{ width: 48, height: 14, marginBottom: 12 }} />
                <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={`col-${i}`} className="shop-skel-bone" style={{ width: 24, height: 24, borderRadius: '50%' }} />
                  ))}
                </div>
                <div className="shop-skel-bone shop-skel-pill" style={{ width: '100%', height: 38 }} />
              </div>

              <div className="shop-sidebar-deal-card shop-skel-deal">
                <div className="shop-skel-bone" style={{ width: 72, height: 22, marginBottom: 8 }} />
                <div className="shop-skel-bone" style={{ width: 128, height: 30, marginBottom: 8 }} />
                <div className="shop-skel-bone" style={{ width: 112, height: 13, marginBottom: 16 }} />
                <div className="shop-skel-bone shop-skel-pill" style={{ width: 132, height: 36 }} />
              </div>
            </aside>

            <section className="shop-products-column">
              <div className="shop-results-header">
                <div className="shop-skel-bone" style={{ width: 195, height: 14 }} />
              </div>

              <div className="shop-products-grid">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
                  <div key={`prod-skel-${i}`} className="shop-product-card">
                    <div className="shop-product-image-box shop-skel-bone" />
                    <div className="shop-product-info" style={{ padding: '12px 6px 6px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div className="shop-skel-bone" style={{ width: '82%', height: 15 }} />
                      <div className="shop-skel-bone" style={{ width: '58%', height: 13 }} />
                      <div className="shop-skel-bone" style={{ width: '38%', height: 12 }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Bottom Promo Banner Skeleton (exact .shop-bottom-banner) */}
          <section className="shop-bottom-banner shop-skel-hero" style={{ marginTop: 42 }}>
            <div className="shop-bottom-banner-content">
              <div className="shop-skel-bone" style={{ width: 280, maxWidth: '75%', height: 42, marginBottom: 14, borderRadius: 12 }} />
              <div className="shop-skel-bone" style={{ width: 260, maxWidth: '80%', height: 14, marginBottom: 20 }} />
              <div className="shop-skel-bone shop-skel-pill" style={{ width: 150, height: 40 }} />
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  if (pageNotFound) {
    return <NotFound404 showChrome={true} />;
  }

  return (
    <div className="shop-page-wrapper">
      {/* ── 1. Existing Navbar Component (Untouched) ── */}
      <Navbar isScrolled={navScrolled} />

      <main className="shop-main-content">
        {/* ── 2. Hero Banner: All Collections (supports Admin custom Hero Image) ── */}
        <section
          className="shop-hero-banner"
          style={{ backgroundImage: `url("${currentPageMeta?.heroImage || aboutBg}")` }}
        >
          <div className="shop-hero-overlay" />

          <div className="shop-hero-text-wrap">
            <div className="shop-breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>{activePageSlug === 'all-products' ? 'Shop' : resolvedPageTitle}</span>
            </div>

            <h1 className="shop-serif shop-hero-title">
              {titleMain} <span className="shop-serif-italic">{titleItalic}</span>
            </h1>

            <p className="shop-hero-subtitle">
              {currentPageMeta?.subtitle || 'Discover timeless elegance in every stitch.'}
            </p>

            <button
              type="button"
              onClick={scrollToCatalog}
              className="shop-hero-cta-btn"
            >
              <span>Shop the Collection</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </section>

        {/* ── 3. Top Quick Category Pills & Sort Dropdown (Controlled by Admin Edit Pages) ── */}
        {(fc.showTopCategoryPills || fc.showSortBy) && (
        <div ref={catalogRef} id="shop-catalog" className="shop-filters-bar">
          <div className="shop-category-pills">
            {fc.showTopCategoryPills && fc.showCategories && topCategoryPills.map((category) => {
              const isAll = category === 'All';
              const isActive = isAll
                ? selectedCategories.length === 0
                : selectedCategories.includes(category);

              return (
                <button
                  key={category}
                  type="button"
                  className={`shop-pill-btn ${isActive ? 'active' : ''}`}
                  onClick={() => handleTopPillClick(category)}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="shop-top-right-controls">
            {/* Mobile Filter Trigger */}
            {(fc.showCategories || fc.showPriceRange || fc.showSizes || fc.showColors) && (
              <button
                type="button"
                className="shop-mobile-filter-toggle"
                onClick={() => setMobileFiltersOpen((v) => !v)}
              >
                <SlidersHorizontal size={15} />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>
            )}

            {fc.showSortBy && (
              <div className="shop-sort-wrap">
                <span className="shop-sort-label">Sort By:</span>
                <div className="shop-sort-select-wrap">
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="shop-sort-select"
                    aria-label="Sort products"
                  >
                    {fc.sortOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="shop-sort-chevron" />
                </div>
              </div>
            )}
          </div>
        </div>
        )}

        {/* ── 4. Unified Left Sidebar Filter Panel + Right Products Grid ── */}
        <div className="shop-body-layout">
          {/* Unified Left Filter Sidebar */}
          <aside className={`shop-sidebar ${mobileFiltersOpen ? 'mobile-open' : ''}`}>
            {(fc.showCategories || fc.showPriceRange || fc.showSizes || fc.showColors) && (
            <div className="shop-filter-card">
              <div className="shop-filter-header-row">
                <div>
                  <h3 className="shop-serif shop-filter-main-title">Filter</h3>
                  <div className="shop-filter-title-line" />
                </div>
                <div className="shop-filter-header-actions">
                  <SlidersHorizontal size={16} className="shop-filter-header-icon" />
                  <button
                    type="button"
                    className="shop-mobile-close-btn"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label="Close filters"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Categories Accordion */}
              {fc.showCategories && fc.categories.length > 0 && (
              <>
              <div className="shop-filter-section">
                <button
                  type="button"
                  className="shop-filter-section-trigger"
                  onClick={() => toggleSection('categories')}
                >
                  <span className="shop-filter-heading">Categories</span>
                  {openSections.categories ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                {openSections.categories && (
                  <div className="shop-filter-list">
                    {fc.categories.map((catName) => {
                      const isChecked = selectedCategories.includes(catName);
                      return (
                        <div
                          key={catName}
                          role="checkbox"
                          aria-checked={isChecked}
                          tabIndex={0}
                          className={`shop-filter-check-row ${isChecked ? 'active' : ''}`}
                          onClick={() => handleSidebarCategoryToggle(catName)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSidebarCategoryToggle(catName);
                            }
                          }}
                        >
                          <div className="shop-check-left">
                            <span className={`shop-checkbox-box ${isChecked ? 'checked' : ''}`}>
                              {isChecked && <Check size={10} strokeWidth={3} />}
                            </span>
                            <span>{catName}</span>
                          </div>
                          <span className="shop-filter-count">({categoryCounts[catName] || 0})</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              {(fc.showPriceRange || fc.showSizes || fc.showColors) && <div className="shop-filter-divider" />}
              </>
              )}

              {/* Price Range Accordion */}
              {fc.showPriceRange && (
              <>
              <div className="shop-filter-section">
                <button
                  type="button"
                  className="shop-filter-section-trigger"
                  onClick={() => toggleSection('price')}
                >
                  <span className="shop-filter-heading">Price Range</span>
                  {openSections.price ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                {openSections.price && (
                  <div className="shop-price-block">
                    <div className="shop-price-labels">
                      <span>PKR {fc.priceMin.toLocaleString()}</span>
                      <span>
                        PKR {maxPrice >= fc.priceMax ? `${fc.priceMax.toLocaleString()}+` : maxPrice.toLocaleString()}
                      </span>
                    </div>
                    <div className="shop-price-slider-track">
                      {(() => {
                        const span = Math.max(1, fc.priceMax - fc.priceMin);
                        const pct = Math.min(100, Math.max(0, ((maxPrice - fc.priceMin) / span) * 100));
                        return (
                          <>
                            <div
                              className="shop-price-slider-filled"
                              style={{ width: `${pct}%` }}
                            />
                            <input
                              type="range"
                              min={fc.priceMin}
                              max={fc.priceMax}
                              step={fc.priceStep}
                              value={Math.min(fc.priceMax, Math.max(fc.priceMin, maxPrice))}
                              onChange={(e) => {
                                setMaxPrice(Number(e.target.value));
                                setCurrentPage(1);
                              }}
                              className="shop-price-range-input"
                              aria-label="Maximum price filter"
                            />
                            <div
                              className="shop-slider-handle"
                              style={{ left: `${pct}%` }}
                            />
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
              {(fc.showSizes || fc.showColors) && <div className="shop-filter-divider" />}
              </>
              )}

              {/* Size Accordion */}
              {fc.showSizes && fc.sizes.length > 0 && (
              <>
              <div className="shop-filter-section">
                <button
                  type="button"
                  className="shop-filter-section-trigger"
                  onClick={() => toggleSection('size')}
                >
                  <span className="shop-filter-heading">Size</span>
                  {openSections.size ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                {openSections.size && (
                  <div className="shop-filter-list">
                    {fc.sizes.map((sz) => {
                      const isChecked = selectedSizes.includes(sz);
                      return (
                        <div
                          key={sz}
                          role="checkbox"
                          aria-checked={isChecked}
                          tabIndex={0}
                          className={`shop-filter-check-row ${isChecked ? 'active' : ''}`}
                          onClick={() => handleSizeToggle(sz)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSizeToggle(sz);
                            }
                          }}
                        >
                          <div className="shop-check-left">
                            <span className={`shop-checkbox-box ${isChecked ? 'checked' : ''}`}>
                              {isChecked && <Check size={10} strokeWidth={3} />}
                            </span>
                            <span>{sz}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              {fc.showColors && <div className="shop-filter-divider" />}
              </>
              )}

              {/* Color Accordion */}
              {fc.showColors && fc.colors.length > 0 && (
              <div className="shop-filter-section" style={{ marginBottom: '18px' }}>
                <button
                  type="button"
                  className="shop-filter-section-trigger"
                  onClick={() => toggleSection('color')}
                >
                  <span className="shop-filter-heading">Color</span>
                  {openSections.color ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                {openSections.color && (
                  <div className="shop-color-swatches">
                    {fc.colors.map((col) => {
                      const isActive = selectedColors.includes(col.id);
                      return (
                        <button
                          key={col.id}
                          type="button"
                          title={col.name}
                          aria-label={col.name}
                          onClick={() => handleColorToggle(col.id)}
                          className={`shop-color-circle ${isActive ? 'active' : ''}`}
                          style={{ backgroundColor: col.hex }}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
              )}

              {/* Clear Filters Button */}
              <button
                type="button"
                onClick={handleClearFilters}
                className="shop-clear-btn"
              >
                Clear Filters
              </button>
            </div>
            )}

            {/* Sidebar Promo Deal Card (Dynamically managed from Admin -> Coupons & Sale) */}
            {saleCampaign?.isActive !== false && (
              <div
                className="shop-sidebar-deal-card"
                style={{
                  backgroundImage: `url("${saleCampaign?.bannerImage || currentPageMeta?.discountImage || bg1}")`
                }}
              >
                <div className="shop-deal-overlay" />
                <div className="shop-deal-content">
                  <h4 className="shop-serif shop-deal-title">
                    {saleCampaign?.topText || 'Flat'} <br />
                    <span className="shop-deal-percent">
                      {saleCampaign?.highlightText || `${saleCampaign?.discountPercent ?? 20}% Off`}
                    </span>
                  </h4>
                  <p className="shop-deal-sub">{saleCampaign?.subtitle || 'On Selected Items'}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setOnlyDeals(true);
                      setCurrentPage(1);
                      scrollToCatalog();
                    }}
                    className="shop-deal-pill-btn"
                  >
                    <span>{saleCampaign?.buttonText || 'Shop the Deal'}</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )}
          </aside>

          {/* ── Right Products Column ── */}
          <div className="shop-products-column">
            {/* Top Status Row + Active Filter Chips */}
            <div className="shop-results-header">
              <p className="shop-showing-results-text">
                Showing {startIdx}–{endIdx} of {filteredProducts.length} Products
              </p>

              {hasActiveFilters && (
                <div className="shop-active-chips">
                  {selectedCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className="shop-active-chip"
                      onClick={() => handleSidebarCategoryToggle(cat)}
                    >
                      <span>{cat}</span>
                      <X size={11} />
                    </button>
                  ))}
                  {selectedSizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className="shop-active-chip"
                      onClick={() => handleSizeToggle(sz)}
                    >
                      <span>Size: {sz}</span>
                      <X size={11} />
                    </button>
                  ))}
                  {selectedColors.map((colId) => {
                    const colObj = fc.colors.find((c) => c.id === colId) || COLOR_SWATCHES.find((c) => c.id === colId);
                    return (
                      <button
                        key={colId}
                        type="button"
                        className="shop-active-chip"
                        onClick={() => handleColorToggle(colId)}
                      >
                        <span
                          className="shop-chip-dot"
                          style={{ backgroundColor: colObj?.hex }}
                        />
                        <span>{colObj?.name || colId}</span>
                        <X size={11} />
                      </button>
                    );
                  })}
                  {fc.showPriceRange && maxPrice < fc.priceMax && (
                    <button
                      type="button"
                      className="shop-active-chip"
                      onClick={() => setMaxPrice(fc.priceMax)}
                    >
                      <span>Under PKR {maxPrice.toLocaleString()}</span>
                      <X size={11} />
                    </button>
                  )}
                  {onlyDeals && (
                    <button
                      type="button"
                      className="shop-active-chip"
                      onClick={() => setOnlyDeals(false)}
                    >
                      <span>{saleCampaign?.highlightText || `${saleCampaign?.discountPercent ?? 20}% Off`} Deals</span>
                      <X size={11} />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 3-Column Product Grid */}
            {allProducts.length === 0 ? (
              <div className="shop-empty-state">
                <ShoppingBag size={36} color="#B76E69" strokeWidth={1.6} className="shop-empty-icon" />
                <h3 className="shop-serif shop-empty-heading">
                  No Products Available
                </h3>
                <p className="shop-empty-sub">
                  There are currently no products in this collection. New pieces will appear here once added.
                </p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="shop-empty-state">
                <p>No products match your selected filters.</p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="shop-pill-btn active"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="shop-products-grid">
                {paginatedProducts.map((product) => {
                  const isWishlisted = wishlist.includes(product.id);
                  const isAdded = addedItems.includes(product.id);
                  const stockQty = Number(product.quantity ?? 0);
                  const isOutOfStock = stockQty <= 0;
                  const isLowStock = stockQty > 0 && stockQty <= 5;
                  const lowStockPct = Math.min(100, Math.max(12, Math.round((stockQty / 10) * 100)));

                  return (
                    <div
                      key={product.id}
                      className="shop-product-card"
                      onMouseEnter={() => setHoveredProductId(product.id)}
                      onMouseLeave={() =>
                        setHoveredProductId((prev) => (prev === product.id ? null : prev))
                      }
                    >
                      {/* Image Box */}
                      <div className="shop-product-image-box">
                        <Link
                          to={`/product/${product.id}`}
                          className="shop-product-img-link"
                        >
                          <ProductHoverImage
                            images={product.images}
                            fallbackImage={product.image}
                            alt={product.name}
                            className="shop-product-img"
                            hovered={hoveredProductId === product.id}
                            indicatorBottom={isAdminUser ? 10 : 44}
                          />
                        </Link>

                        {/* Top-Left Product Quantity / Stock Badge */}
                        <span className={`shop-stock-img-badge ${isOutOfStock ? 'out' : isLowStock ? 'low' : 'in'}`}>
                          <span className={`shop-stock-badge-dot ${isLowStock ? 'pulse' : ''}`} />
                          {isOutOfStock
                            ? 'Out of Stock'
                            : isLowStock
                              ? `Only ${stockQty} left!`
                              : `${stockQty} in stock`}
                        </span>

                        {/* Top-Right Heart Wishlist Button */}
                        <button
                          type="button"
                          className={`shop-wishlist-btn ${isWishlisted ? 'wishlisted' : ''}`}
                          aria-label="Add to Wishlist"
                          onClick={(e) => toggleWishlist(product.id, e)}
                          disabled={isAdminUser}
                          title={isAdminUser ? 'Admin preview mode' : 'Add to Wishlist'}
                        >
                          <Heart
                            size={15}
                            fill={isWishlisted ? '#B76E69' : 'none'}
                            stroke={isWishlisted ? '#B76E69' : 'currentColor'}
                            strokeWidth={2}
                          />
                        </button>

                        {/* Add to Cart Overlay on Hover (Hidden for Admin preview) */}
                        {!isAdminUser && (
                          <button
                            type="button"
                            className={`shop-product-quick-add ${isAdded ? 'added' : ''} ${isOutOfStock ? 'out' : ''}`}
                            onClick={(e) => handleAddToCart(product, e)}
                            disabled={isOutOfStock}
                          >
                            {isOutOfStock ? (
                              'OUT OF STOCK'
                            ) : isAdded ? (
                              <>
                                <Check size={14} /> ADDED TO CART
                              </>
                            ) : (
                              <>
                                <ShoppingBag size={14} /> ADD TO CART
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Card Details */}
                      <div className="shop-product-info">
                        <Link
                          to={`/product/${product.id}`}
                          className="shop-product-name"
                        >
                          {product.name}
                        </Link>

                        <div className="shop-product-price-row">
                          <span className="shop-current-price">
                            PKR {product.price.toLocaleString()}
                          </span>
                          {product.originalPrice && product.originalPrice > product.price && (
                            <>
                              <span className="shop-original-price">
                                PKR {product.originalPrice.toLocaleString()}
                              </span>
                              <span className="shop-discount-pct-pill">
                                {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% Off
                              </span>
                            </>
                          )}
                        </div>

                        {/* Rating Row */}
                        <div className="shop-product-rating-row">
                          <Star size={12} fill={Number(product.rating) > 0 ? '#E5A93C' : 'none'} stroke="#E5A93C" />
                          <span className="shop-rating-score">
                            {Number(product.rating) > 0 ? Number(product.rating).toFixed(1) : '0.0'}
                          </span>
                          <span className="shop-rating-count">({product.reviews ?? 0})</span>
                        </div>

                        {/* Low-Stock Scarcity Bar (only when quantity is critically low: 1-5 left) */}
                        {isLowStock && (
                          <div className="shop-stock-meter" style={{ marginTop: 6 }}>
                            <div className="shop-stock-meter-fill" style={{ width: `${lowStockPct}%` }} />
                          </div>
                        )}

                        {/* Mobile Add to Cart Button (Hidden for Admin preview) */}
                        {!isAdminUser && (
                          <button
                            type="button"
                            className={`shop-add-to-cart-btn ${isAdded ? 'added' : ''}`}
                            onClick={(e) => handleAddToCart(product, e)}
                            disabled={isOutOfStock}
                          >
                            {isOutOfStock ? (
                              'OUT OF STOCK'
                            ) : isAdded ? (
                              <>
                                <Check size={14} /> ADDED TO CART
                              </>
                            ) : (
                              <>
                                <ShoppingBag size={14} /> ADD TO CART
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
            )}
          </div>
        </div>

        {/* Pagination Controls placed outside body layout so sidebar aligns flush with last product card */}
        {filteredProducts.length > 0 && (
          <div className="shop-pagination-wrap">
            <button
              type="button"
              className="shop-page-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              aria-label="Previous Page"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`shop-page-btn ${safePage === pageNum ? 'active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              className="shop-page-btn"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Next Page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}

        {/* ── 5. Full-Width Bottom Editorial Banner ("Elevate Your Wardrobe") ── */}
        <section
          className="shop-bottom-banner"
          style={{ backgroundImage: `url("${currentPageMeta?.bottomBannerImage || aboutBg2}")` }}
        >
          <div className="shop-bottom-banner-overlay" />

          <div className="shop-bottom-banner-content">
            <h2 className="shop-serif shop-bottom-banner-title">
              Elevate Your <br />
              <span className="shop-serif-italic">Wardrobe</span>
            </h2>

            <p className="shop-bottom-banner-sub">
              Timeless fashion. Endless elegance.
            </p>

            <Link to="/shop/all-products" className="shop-bottom-explore-btn">
              <span>Explore More</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </main>

      {/* ── 6. Existing Footer Component (Untouched) ── */}
      <Footer />
    </div>
  );
}
