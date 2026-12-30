import React, { useState, useEffect } from 'react';
import {
  House,
  ImagePlus,
  RotateCcw,
  Plus,
  Trash2,
  Check,
  Sparkles,
  MessageSquare,
  Crop,
  Layers,
  Lock,
  Star,
  ShoppingBag,
  Quote,
  Link2,
  RefreshCw
} from 'lucide-react';
import { API_BASE_URL } from '../../config/api';

const InstagramIcon = ({ size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);
import img1 from '../../assets/img1.PNG';
import img2 from '../../assets/img2.PNG';
import img3 from '../../assets/img3.PNG';
import img6 from '../../assets/img6.jpeg';
import img7 from '../../assets/img7.PNG';
import img8 from '../../assets/img8.PNG';
import img9 from '../../assets/img9.PNG';
import img10 from '../../assets/img10.PNG';
import img12 from '../../assets/img12.PNG';
import img13 from '../../assets/img13.jpeg';
import img14 from '../../assets/img14.PNG';
import img15 from '../../assets/img15.PNG';
import img16 from '../../assets/img16.PNG';
import img17 from '../../assets/img17.PNG';
import HeroImageCropModal from './HeroImageCropModal';
import './AdminEditHomePage.css';
import { LIMITS, clampText } from '../../utils/validation';

const API_BASE = API_BASE_URL;
const DEFAULT_SLIDE_IMAGES = [img1, img2, img3];
const DEFAULT_TESTIMONIAL_IMAGES = [img7, img8, img9, img10];
const DEFAULT_INSTAGRAM_IMAGES = [img12, img13, img14, img15, img16, img17];

const getInitials = (name = '') =>
  String(name || 'VC')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'VC';

const DEFAULT_HERO = {
  slides: [
    {
      badge: 'New Season',
      titleLines: ['Elegance Is Not', "A Style — It's", 'A Feeling.'],
      subtitle: 'Crafted for the woman who moves through life with grace.',
      image: '',
      defaultImageIndex: 0
    },
    {
      badge: 'Exclusive Couture',
      titleLines: ['Crafted to', 'Define Your', 'Sophistication.'],
      subtitle: 'Experience contemporary luxury tailored to your personal aesthetic.',
      image: '',
      defaultImageIndex: 1
    },
    {
      badge: 'Timeless Luxury',
      titleLines: ['Unveiling the', 'Art of Modern', 'Heritage.'],
      subtitle: 'Indulge in couture pieces that speak of elegance and refinement.',
      image: '',
      defaultImageIndex: 2
    }
  ],
  primaryBtnText: 'View Our Collection',
  secondaryBtnText: 'Explore Collections',
  metrics: [
    { value: '10k+', label: 'Happy Customers', showStar: false },
    { value: '500+', label: 'Styles Available', showStar: false },
    { value: '4.9', label: 'Average Rating', showStar: true }
  ]
};

const DEFAULT_COLLECTIONS = {
  badge: 'Collections',
  titleMain: 'Your Style,',
  titleItalic: 'Your Story.',
  viewAllBtnText: 'View All Collections',
  currentlyViewingLabel: 'Currently Viewing',
  discoverBtnText: 'Discover Style',
  promoTitle: 'View Our Collection',
  promoDesc: 'Explore our latest arrivals',
  ratingMode: 'auto',
  customRating: 4.8,
  items: [
    {
      category: 'Winter Luxe',
      title: 'Fleece Maxis & Cozy Fits',
      tags: ['Fleece Maxis', 'Velvet Wraps', 'Cozy Kurtis', 'Warm Shawls'],
      image: '',
      imageBadge: 'New Season',
      imageText: 'For the woman who refuses to choose between warmth and elegance.'
    },
    {
      category: 'Elegant Layers',
      title: 'Long Coats & Statement Pieces',
      tags: ['Trench Coats', 'Capes', 'Woolen Blazers'],
      image: '',
      imageBadge: 'New Season',
      imageText: 'Timeless outer garments tailored for modern sophistication.'
    },
    {
      category: 'Graceful Embroidery',
      title: 'Chikankari & Artisan Wear',
      tags: ['Anarkalis', 'Chikankari Kurtas', 'Handwoven Dupattas'],
      image: '',
      imageBadge: 'New Season',
      imageText: 'Traditional heritage craftsmanship revived in contemporary cuts.'
    },
    {
      category: 'Everyday Elegance',
      title: 'Casual & Semi-Formal Wear',
      tags: ['Linen Sets', 'Cotton Prints', 'Tunic Tops'],
      image: '',
      imageBadge: 'New Season',
      imageText: 'Easy silhouettes designed for everyday luxury.'
    }
  ]
};

const DEFAULT_TESTIMONIALS = {
  badge: 'Social Proof',
  titleMain: '10,000+ Women',
  titleItalic: "Can't Be Wrong.",
  stats: [
    { value: '10K+', label: 'Happy Customers' },
    { value: '4.9', label: 'Average Rating' },
    { value: '98%', label: 'Repeat Buyers' }
  ],
  items: [
    {
      name: 'Ayesha Khan',
      handle: '@ayesha_style',
      city: 'Lahore',
      rating: 5,
      reviewText:
        'The fleece maxi I ordered is absolutely stunning. So warm, so elegant — I wore it to a family dinner and got compliments all night. Elsa Closet never disappoints!',
      productName: 'Fleece Maxi',
      image: '',
      defaultImageIndex: 0
    },
    {
      name: 'Fatima Ahmed',
      handle: '@fatima_ahmed',
      city: 'Karachi',
      rating: 5,
      reviewText:
        'The Chikankari suit has such intricate details. The fabric is super breathable and perfect for summer dinners. Absolutely in love with the design!',
      productName: 'Chikankari Suit',
      image: '',
      defaultImageIndex: 1
    },
    {
      name: 'Zara Malik',
      handle: '@zara_style',
      city: 'Islamabad',
      rating: 5,
      reviewText:
        "I've been wearing the trench coat all winter and it still looks brand new. The fit is tailored beautifully, and it goes with everything.",
      productName: 'Long Coat',
      image: '',
      defaultImageIndex: 2
    },
    {
      name: 'Hira Siddiqui',
      handle: '@hira_sid',
      city: 'Multan',
      rating: 5,
      reviewText:
        'Co-ord sets are usually hit or miss, but this one fits like a glove. The material is premium linen and feels very luxurious.',
      productName: 'Co-ord Set',
      image: '',
      defaultImageIndex: 3
    },
    {
      name: 'Sana Raza',
      handle: '@sana_wear',
      city: 'Faisalabad',
      rating: 5,
      reviewText:
        'Their casual wear is my daily go-to. Highly recommended for working women who want to stay comfortable and chic.',
      productName: 'Everyday Wear',
      image: '',
      defaultImageIndex: 0
    }
  ]
};

const hydrateTestimonialsForForm = (rawItems) => {
  const list =
    Array.isArray(rawItems) && rawItems.length > 0 ? rawItems : DEFAULT_TESTIMONIALS.items;
  return list.map((item, idx) => ({
    name: item.name || 'Verified Customer',
    handle: item.handle || '@customer',
    city: item.city || 'Lahore',
    rating: Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5))),
    reviewText: item.reviewText || '',
    productName: item.productName || 'Signature Piece',
    image: item.image || '',
    defaultImageIndex: Number.isInteger(Number(item.defaultImageIndex))
      ? Number(item.defaultImageIndex) % 4
      : idx % 4,
    newFile: null,
    previewUrl: '',
    rawSourceUrl: '',
    removeImage: false
  }));
};

const buildHeroSnapshot = (slidesArr, btns, metricsArr) =>
  JSON.stringify({
    slides: (slidesArr || []).map((s) => ({
      badge: s.badge || '',
      titleText: s.titleText || '',
      subtitle: s.subtitle || '',
      image: s.image || '',
      defaultImageIndex: Number(s.defaultImageIndex) || 0,
      hasNewFile: Boolean(s.newFile),
      previewLen: s.previewUrl ? s.previewUrl.length : 0,
      removeImage: Boolean(s.removeImage)
    })),
    primaryBtnText: btns?.primaryBtnText || '',
    secondaryBtnText: btns?.secondaryBtnText || '',
    metrics: (metricsArr || []).slice(0, 2).map((m) => ({
      value: m?.value || '',
      label: m?.label || ''
    }))
  });

const buildCollectionsSnapshot = (itemsArr, meta) =>
  JSON.stringify({
    badge: meta?.badge || '',
    titleMain: meta?.titleMain || '',
    titleItalic: meta?.titleItalic || '',
    viewAllBtnText: meta?.viewAllBtnText || '',
    currentlyViewingLabel: meta?.currentlyViewingLabel || '',
    discoverBtnText: meta?.discoverBtnText || '',
    promoTitle: meta?.promoTitle || '',
    promoDesc: meta?.promoDesc || '',
    items: (itemsArr || []).map((item) => ({
      category: item.category || '',
      title: item.title || '',
      tagsText: item.tagsText || '',
      image: item.image || '',
      imageBadge: item.imageBadge || '',
      imageText: item.imageText || '',
      hasNewFile: Boolean(item.newFile),
      previewLen: item.previewUrl ? item.previewUrl.length : 0,
      removeImage: Boolean(item.removeImage)
    }))
  });

const buildTestimonialsSnapshot = (itemsArr, meta) =>
  JSON.stringify({
    badge: meta?.badge || '',
    titleMain: meta?.titleMain || '',
    titleItalic: meta?.titleItalic || '',
    stats: (meta?.stats || []).map((st, idx) =>
      idx === 1 ? { synced: true } : { value: st?.value || '', label: st?.label || '' }
    ),
    items: (itemsArr || []).map((item) => ({
      name: item.name || '',
      handle: item.handle || '',
      city: item.city || '',
      rating: Number(item.rating) || 5,
      reviewText: item.reviewText || '',
      productName: item.productName || '',
      image: item.image || '',
      defaultImageIndex: Number(item.defaultImageIndex) || 0,
      hasNewFile: Boolean(item.newFile),
      previewLen: item.previewUrl ? item.previewUrl.length : 0,
      removeImage: Boolean(item.removeImage)
    }))
  });

const DEFAULT_INSTAGRAM = {
  handle: '@elsaclosetpk',
  profileUrl: 'https://www.instagram.com/elsaclosetpk?avpt=aWJ2bnZwbzBzMDk5',
  posts: [
    { image: '', postUrl: '', likes: '1.2K', comments: '48', caption: 'Style 1', defaultImageIndex: 0 },
    { image: '', postUrl: '', likes: '876', comments: '31', caption: 'Style 2', defaultImageIndex: 1 },
    { image: '', postUrl: '', likes: '943', comments: '27', caption: 'Style 3', defaultImageIndex: 2 },
    { image: '', postUrl: '', likes: '1.5K', comments: '62', caption: 'Style 4', defaultImageIndex: 3 },
    { image: '', postUrl: '', likes: '712', comments: '19', caption: 'Style 5', defaultImageIndex: 4 },
    { image: '', postUrl: '', likes: '1.1K', comments: '54', caption: 'Style 6', defaultImageIndex: 5 }
  ]
};

const hydrateInstagramForForm = (rawPosts) => {
  const list = Array.isArray(rawPosts) && rawPosts.length > 0 ? rawPosts : DEFAULT_INSTAGRAM.posts;
  return Array.from({ length: 6 }, (_, idx) => {
    const p = list[idx] || DEFAULT_INSTAGRAM.posts[idx];
    const hasLikes = p.likes !== undefined && p.likes !== null && String(p.likes).trim() !== '';
    const hasComments = p.comments !== undefined && p.comments !== null && String(p.comments).trim() !== '';
    return {
      image: p.image || '',
      isCustomImage: Boolean(p.isCustomImage),
      postUrl: p.postUrl || '',
      likes: hasLikes ? String(p.likes) : DEFAULT_INSTAGRAM.posts[idx].likes,
      comments: hasComments ? String(p.comments) : DEFAULT_INSTAGRAM.posts[idx].comments,
      caption: p.caption || `Style ${idx + 1}`,
      defaultImageIndex: idx,
      newFile: null,
      previewUrl: '',
      rawSourceUrl: '',
      removeImage: false
    };
  });
};

const buildInstagramSnapshot = (postsArr, meta) =>
  JSON.stringify({
    handle: meta?.handle || '',
    profileUrl: meta?.profileUrl || '',
    posts: (postsArr || []).map((p) => ({
      image: p.image || '',
      postUrl: p.postUrl || '',
      caption: p.caption || '',
      hasNewFile: Boolean(p.newFile),
      previewLen: p.previewUrl ? p.previewUrl.length : 0,
      removeImage: Boolean(p.removeImage)
    }))
  });

const buildRatingSnapshot = (sr) =>
  JSON.stringify({
    mode: sr?.mode === 'custom' ? 'custom' : 'auto',
    customValue: String(sr?.customValue ?? '')
  });

const hydrateSlidesForForm = (rawSlides) => {
  const list = Array.isArray(rawSlides) && rawSlides.length > 0 ? rawSlides : DEFAULT_HERO.slides;
  return list.map((s, idx) => ({
    badge: s.badge || 'New Season',
    titleText: Array.isArray(s.titleLines) && s.titleLines.length > 0
      ? s.titleLines.join('\n')
      : "Elegance Is Not\nA Style — It's\nA Feeling.",
    subtitle: s.subtitle || '',
    image: s.image || '',
    defaultImageIndex: Number.isInteger(Number(s.defaultImageIndex))
      ? Number(s.defaultImageIndex) % 3
      : idx % 3,
    newFile: null,
    previewUrl: '',
    rawSourceUrl: '',
    removeImage: false
  }));
};

const hydrateCollectionsForForm = (rawItems) => {
  const list =
    Array.isArray(rawItems) && rawItems.length > 0 ? rawItems : DEFAULT_COLLECTIONS.items;
  return list.map((item, idx) => ({
    category: item.category || `Collection ${idx + 1}`,
    title: item.title || 'Signature Collection',
    tagsText: Array.isArray(item.tags) ? item.tags.join(', ') : '',
    image: item.image || '',
    imageBadge: item.imageBadge || 'New Season',
    imageText: item.imageText || '',
    newFile: null,
    previewUrl: '',
    rawSourceUrl: '',
    removeImage: false
  }));
};

const AdminEditHomePage = () => {
  const [activeSection, setActiveSection] = useState('hero');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Hero Section State
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [slides, setSlides] = useState(() => hydrateSlidesForForm(DEFAULT_HERO.slides));
  const [buttonsForm, setButtonsForm] = useState({
    primaryBtnText: DEFAULT_HERO.primaryBtnText,
    secondaryBtnText: DEFAULT_HERO.secondaryBtnText
  });
  const [metrics, setMetrics] = useState(DEFAULT_HERO.metrics);

  // Collections Showcase Section State
  const [activeColIdx, setActiveColIdx] = useState(0);
  const [colItems, setColItems] = useState(() =>
    hydrateCollectionsForForm(DEFAULT_COLLECTIONS.items)
  );
  const [colMeta, setColMeta] = useState({
    badge: DEFAULT_COLLECTIONS.badge,
    titleMain: DEFAULT_COLLECTIONS.titleMain,
    titleItalic: DEFAULT_COLLECTIONS.titleItalic,
    viewAllBtnText: DEFAULT_COLLECTIONS.viewAllBtnText,
    currentlyViewingLabel: DEFAULT_COLLECTIONS.currentlyViewingLabel,
    discoverBtnText: DEFAULT_COLLECTIONS.discoverBtnText,
    promoTitle: DEFAULT_COLLECTIONS.promoTitle,
    promoDesc: DEFAULT_COLLECTIONS.promoDesc,
    ratingMode: DEFAULT_COLLECTIONS.ratingMode,
    customRating: DEFAULT_COLLECTIONS.customRating
  });

  // Testimonials / Social Proof Section State
  const [activeTestIdx, setActiveTestIdx] = useState(0);
  const [testItems, setTestItems] = useState(() =>
    hydrateTestimonialsForForm(DEFAULT_TESTIMONIALS.items)
  );
  const [testMeta, setTestMeta] = useState({
    badge: DEFAULT_TESTIMONIALS.badge,
    titleMain: DEFAULT_TESTIMONIALS.titleMain,
    titleItalic: DEFAULT_TESTIMONIALS.titleItalic,
    stats: DEFAULT_TESTIMONIALS.stats
  });

  // Instagram Posts Section State (6 slots)
  const [activeIgIdx, setActiveIgIdx] = useState(0);
  const [igPosts, setIgPosts] = useState(() =>
    hydrateInstagramForForm(DEFAULT_INSTAGRAM.posts)
  );
  const [igMeta, setIgMeta] = useState({
    handle: DEFAULT_INSTAGRAM.handle,
    profileUrl: DEFAULT_INSTAGRAM.profileUrl
  });
  const [igSyncInfo, setIgSyncInfo] = useState({
    graphConfigured: false,
    syncedCount: 0,
    syncing: false
  });

  // Unified Site-Wide Store Rating (synced across Hero, Collections, Testimonials & About)
  const [storeRating, setStoreRating] = useState({
    mode: 'auto',
    customValue: 4.9
  });

  // Live Store Stats (auto-synced from MongoDB Products & Reviews)
  const [liveStats, setLiveStats] = useState({
    totalProducts: 0,
    autoAverageRating: 0,
    totalReviewCount: 0,
    effectiveStoreRating: '0.0'
  });

  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [cropConfig, setCropConfig] = useState(null); // { target: 'hero' | 'collection' | 'testimonial', src: string }
  const [savedSnapshots, setSavedSnapshots] = useState({
    hero: '',
    collections: '',
    testimonials: '',
    instagram: '',
    storeRating: ''
  });

  const showToast = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4200);
  };

  useEffect(() => {
    const fetchHomeContent = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/api/admin/home-content`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok && data.success) {
          let loadedSlides = hydrateSlidesForForm(DEFAULT_HERO.slides);
          let loadedBtns = {
            primaryBtnText: DEFAULT_HERO.primaryBtnText,
            secondaryBtnText: DEFAULT_HERO.secondaryBtnText
          };
          let loadedMetrics = DEFAULT_HERO.metrics;

          const h = data.content?.hero;
          if (h) {
            loadedSlides = hydrateSlidesForForm(h.slides);
            loadedBtns = {
              primaryBtnText: h.primaryBtnText || DEFAULT_HERO.primaryBtnText,
              secondaryBtnText: h.secondaryBtnText || DEFAULT_HERO.secondaryBtnText
            };
            if (Array.isArray(h.metrics) && h.metrics.length > 0) {
              loadedMetrics = h.metrics.slice(0, 3);
            }
            setSlides(loadedSlides);
            setButtonsForm(loadedBtns);
            setMetrics(loadedMetrics);
          }

          let loadedColItems = hydrateCollectionsForForm(DEFAULT_COLLECTIONS.items);
          let loadedColMeta = {
            badge: DEFAULT_COLLECTIONS.badge,
            titleMain: DEFAULT_COLLECTIONS.titleMain,
            titleItalic: DEFAULT_COLLECTIONS.titleItalic,
            viewAllBtnText: DEFAULT_COLLECTIONS.viewAllBtnText,
            currentlyViewingLabel: DEFAULT_COLLECTIONS.currentlyViewingLabel,
            discoverBtnText: DEFAULT_COLLECTIONS.discoverBtnText,
            promoTitle: DEFAULT_COLLECTIONS.promoTitle,
            promoDesc: DEFAULT_COLLECTIONS.promoDesc,
            ratingMode: DEFAULT_COLLECTIONS.ratingMode,
            customRating: DEFAULT_COLLECTIONS.customRating
          };

          const cs = data.content?.collectionsSection;
          if (cs) {
            loadedColItems = hydrateCollectionsForForm(cs.items);
            loadedColMeta = {
              badge: cs.badge || DEFAULT_COLLECTIONS.badge,
              titleMain: cs.titleMain || DEFAULT_COLLECTIONS.titleMain,
              titleItalic: cs.titleItalic || DEFAULT_COLLECTIONS.titleItalic,
              viewAllBtnText: cs.viewAllBtnText || DEFAULT_COLLECTIONS.viewAllBtnText,
              currentlyViewingLabel:
                cs.currentlyViewingLabel || DEFAULT_COLLECTIONS.currentlyViewingLabel,
              discoverBtnText: cs.discoverBtnText || DEFAULT_COLLECTIONS.discoverBtnText,
              promoTitle: cs.promoTitle || DEFAULT_COLLECTIONS.promoTitle,
              promoDesc: cs.promoDesc || DEFAULT_COLLECTIONS.promoDesc,
              ratingMode: cs.ratingMode === 'custom' ? 'custom' : 'auto',
              customRating: Number(cs.customRating) || 4.8
            };
            setColItems(loadedColItems);
            setColMeta(loadedColMeta);
          }

          let loadedTestItems = hydrateTestimonialsForForm(DEFAULT_TESTIMONIALS.items);
          let loadedTestMeta = {
            badge: DEFAULT_TESTIMONIALS.badge,
            titleMain: DEFAULT_TESTIMONIALS.titleMain,
            titleItalic: DEFAULT_TESTIMONIALS.titleItalic,
            stats: DEFAULT_TESTIMONIALS.stats
          };

          const ts = data.content?.testimonialsSection;
          if (ts) {
            loadedTestItems = hydrateTestimonialsForForm(ts.items);
            loadedTestMeta = {
              badge: ts.badge || DEFAULT_TESTIMONIALS.badge,
              titleMain: ts.titleMain || DEFAULT_TESTIMONIALS.titleMain,
              titleItalic: ts.titleItalic || DEFAULT_TESTIMONIALS.titleItalic,
              stats:
                Array.isArray(ts.stats) && ts.stats.length > 0
                  ? ts.stats.slice(0, 3)
                  : DEFAULT_TESTIMONIALS.stats
            };
            setTestItems(loadedTestItems);
            setTestMeta(loadedTestMeta);
          }

          let loadedIgPosts = hydrateInstagramForForm(DEFAULT_INSTAGRAM.posts);
          let loadedIgMeta = {
            handle: DEFAULT_INSTAGRAM.handle,
            profileUrl: DEFAULT_INSTAGRAM.profileUrl
          };
          const igSec = data.content?.instagramSection;
          if (igSec) {
            loadedIgPosts = hydrateInstagramForForm(igSec.posts);
            loadedIgMeta = {
              handle: igSec.handle || DEFAULT_INSTAGRAM.handle,
              profileUrl: igSec.profileUrl || DEFAULT_INSTAGRAM.profileUrl
            };
            setIgPosts(loadedIgPosts);
            setIgMeta(loadedIgMeta);
          }

          let loadedRating = { mode: 'auto', customValue: 4.9 };
          const sr = data.content?.storeRating;
          if (sr) {
            loadedRating = {
              mode: sr.mode === 'custom' ? 'custom' : 'auto',
              customValue: Number(sr.customValue) || 4.9
            };
          } else if (cs) {
            loadedRating = {
              mode: cs.ratingMode === 'custom' ? 'custom' : 'auto',
              customValue: Number(cs.customRating) || 4.9
            };
          }
          setStoreRating(loadedRating);

          setSavedSnapshots({
            hero: buildHeroSnapshot(loadedSlides, loadedBtns, loadedMetrics),
            collections: buildCollectionsSnapshot(loadedColItems, loadedColMeta),
            testimonials: buildTestimonialsSnapshot(loadedTestItems, loadedTestMeta),
            instagram: buildInstagramSnapshot(loadedIgPosts, loadedIgMeta),
            storeRating: buildRatingSnapshot(loadedRating)
          });

          if (data.instagramSync) {
            setIgSyncInfo((prev) => ({
              ...prev,
              graphConfigured: Boolean(data.instagramSync.graphConfigured),
              syncedCount: Number(data.instagramSync.syncedCount) || 0
            }));
          }

          if (data.liveStats) {
            setLiveStats({
              totalProducts: Number(data.liveStats.totalProducts) || 0,
              autoAverageRating: Number(data.liveStats.autoAverageRating) || 0,
              totalReviewCount: Number(data.liveStats.totalReviewCount) || 0,
              effectiveStoreRating: data.liveStats.effectiveStoreRating || '0.0'
            });
          }
        }
      } catch (err) {
        console.error('Failed to load home page content:', err);
        showToast('error', 'Failed to load Home page data.');
      } finally {
        setLoading(false);
      }
    };
    fetchHomeContent();
  }, []);

  // ── Hero Helpers ──
  const safeIdx = Math.min(activeSlideIdx, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIdx] || slides[0];

  const updateCurrentSlide = (patch) => {
    setSlides((prev) =>
      prev.map((s, idx) => (idx === safeIdx ? { ...s, ...patch } : s))
    );
  };

  const handleSlideImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      updateCurrentSlide({ rawSourceUrl: dataUrl });
      setCropConfig({ target: 'hero', src: dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleOpenHeroRecrop = () => {
    const src =
      currentSlide.rawSourceUrl ||
      currentSlide.previewUrl ||
      (!currentSlide.removeImage && currentSlide.image) ||
      DEFAULT_SLIDE_IMAGES[currentSlide.defaultImageIndex % 3] ||
      img1;
    if (src) setCropConfig({ target: 'hero', src });
  };

  const handleAddSlide = () => {
    if (slides.length >= 6) {
      showToast('error', 'Maximum 6 hero slides are allowed.');
      return;
    }
    const nextIdx = slides.length;
    setSlides((prev) => [
      ...prev,
      {
        badge: 'New Arrival',
        titleText: 'Timeless Grace\nCrafted For\nEvery Moment.',
        subtitle: 'Discover signature Elsa Closet silhouettes tailored for modern elegance.',
        image: '',
        defaultImageIndex: nextIdx % 3,
        newFile: null,
        previewUrl: '',
        rawSourceUrl: '',
        removeImage: false
      }
    ]);
    setActiveSlideIdx(nextIdx);
  };

  const handleRemoveSlide = (idxToRemove) => {
    if (slides.length <= 1) {
      showToast('error', 'At least 1 hero slide is required.');
      return;
    }
    setSlides((prev) => prev.filter((_, i) => i !== idxToRemove));
    setActiveSlideIdx((prev) => Math.max(0, Math.min(prev, slides.length - 2)));
  };

  const handleMetricChange = (index, field, val) => {
    setMetrics((prev) =>
      prev.map((m, i) => (i === index ? { ...m, [field]: val } : m))
    );
  };

  // ── Collections Helpers ──
  const safeColIdx = Math.min(activeColIdx, Math.max(0, colItems.length - 1));
  const currentCol = colItems[safeColIdx] || colItems[0];

  const updateCurrentCol = (patch) => {
    setColItems((prev) =>
      prev.map((item, idx) => (idx === safeColIdx ? { ...item, ...patch } : item))
    );
  };

  const handleColImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      updateCurrentCol({ rawSourceUrl: dataUrl });
      setCropConfig({ target: 'collection', src: dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleOpenColRecrop = () => {
    const src =
      currentCol.rawSourceUrl ||
      currentCol.previewUrl ||
      (!currentCol.removeImage && currentCol.image) ||
      img6;
    if (src) setCropConfig({ target: 'collection', src });
  };

  const handleAddCollection = () => {
    if (colItems.length >= 6) {
      showToast('error', 'Maximum 6 collections are allowed.');
      return;
    }
    const nextIdx = colItems.length;
    setColItems((prev) => [
      ...prev,
      {
        category: 'New Collection',
        title: 'Signature Elsa Closet Picks',
        tagsText: 'Stitched Sets, Embroidered, Luxury',
        image: '',
        imageBadge: 'New Season',
        imageText: 'Curated silhouettes crafted for effortless elegance.',
        newFile: null,
        previewUrl: '',
        rawSourceUrl: '',
        removeImage: false
      }
    ]);
    setActiveColIdx(nextIdx);
  };

  const handleRemoveCollection = (idxToRemove) => {
    if (colItems.length <= 1) {
      showToast('error', 'At least 1 collection item is required.');
      return;
    }
    setColItems((prev) => prev.filter((_, i) => i !== idxToRemove));
    setActiveColIdx((prev) => Math.max(0, Math.min(prev, colItems.length - 2)));
  };

  // ── Testimonials Helpers ──
  const safeTestIdx = Math.min(activeTestIdx, Math.max(0, testItems.length - 1));
  const currentTest = testItems[safeTestIdx] || testItems[0];

  const updateCurrentTest = (patch) => {
    setTestItems((prev) =>
      prev.map((item, idx) => (idx === safeTestIdx ? { ...item, ...patch } : item))
    );
  };

  const handleTestImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      updateCurrentTest({ rawSourceUrl: dataUrl });
      setCropConfig({ target: 'testimonial', src: dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleOpenTestRecrop = () => {
    const src =
      currentTest.rawSourceUrl ||
      currentTest.previewUrl ||
      (!currentTest.removeImage && currentTest.image) ||
      DEFAULT_TESTIMONIAL_IMAGES[currentTest.defaultImageIndex % 4] ||
      img7;
    if (src) setCropConfig({ target: 'testimonial', src });
  };

  const handleAddTestimonial = () => {
    if (testItems.length >= 8) {
      showToast('error', 'Maximum 8 testimonials are allowed.');
      return;
    }
    const nextIdx = testItems.length;
    setTestItems((prev) => [
      ...prev,
      {
        name: 'Maham Tariq',
        handle: '@maham_style',
        city: 'Lahore',
        rating: 5,
        reviewText:
          'Absolutely loved the stitching and fabric quality. Arrived on time and looked even prettier in person!',
        productName: 'Festive Suit',
        image: '',
        defaultImageIndex: nextIdx % 4,
        newFile: null,
        previewUrl: '',
        rawSourceUrl: '',
        removeImage: false
      }
    ]);
    setActiveTestIdx(nextIdx);
  };

  const handleRemoveTestimonial = (idxToRemove) => {
    if (testItems.length <= 1) {
      showToast('error', 'At least 1 testimonial is required.');
      return;
    }
    setTestItems((prev) => prev.filter((_, i) => i !== idxToRemove));
    setActiveTestIdx((prev) => Math.max(0, Math.min(prev, testItems.length - 2)));
  };

  const handleTestStatChange = (index, field, val) => {
    setTestMeta((prev) => ({
      ...prev,
      stats: prev.stats.map((st, i) => (i === index ? { ...st, [field]: val } : st))
    }));
  };

  // ── Instagram Posts Helpers ──
  const safeIgIdx = Math.min(activeIgIdx, Math.max(0, igPosts.length - 1));
  const currentIg = igPosts[safeIgIdx] || igPosts[0];

  const updateCurrentIg = (patch) => {
    setIgPosts((prev) =>
      prev.map((item, idx) => (idx === safeIgIdx ? { ...item, ...patch } : item))
    );
  };

  const handleIgImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      updateCurrentIg({ rawSourceUrl: dataUrl });
      setCropConfig({ target: 'instagram', src: dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleOpenIgRecrop = () => {
    const src =
      currentIg.rawSourceUrl ||
      currentIg.previewUrl ||
      (!currentIg.removeImage && currentIg.image) ||
      DEFAULT_INSTAGRAM_IMAGES[safeIgIdx % 6] ||
      img12;
    if (src) setCropConfig({ target: 'instagram', src });
  };

  const handleApplyCrop = ({ file, previewUrl }) => {
    if (cropConfig?.target === 'collection') {
      updateCurrentCol({ newFile: file, previewUrl, removeImage: false });
    } else if (cropConfig?.target === 'testimonial') {
      updateCurrentTest({ newFile: file, previewUrl, removeImage: false });
    } else if (cropConfig?.target === 'instagram') {
      updateCurrentIg({ newFile: file, previewUrl, isCustomImage: true, removeImage: false });
    } else {
      updateCurrentSlide({ newFile: file, previewUrl, removeImage: false });
    }
    setCropConfig(null);
  };

  // ── Save Handlers ──
  const handleSaveHero = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const fd = new FormData();

      const serializedSlides = slides.map((s, idx) => {
        if (s.newFile) fd.append(`slideImage_${idx}`, s.newFile);
        return {
          badge: s.badge,
          titleLines: String(s.titleText || '')
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          subtitle: s.subtitle,
          image: s.image,
          defaultImageIndex: s.defaultImageIndex,
          removeImage: Boolean(s.removeImage)
        };
      });

      fd.append(
        'hero',
        JSON.stringify({
          slides: serializedSlides,
          ...buttonsForm,
          metrics,
          storeRating: {
            mode: storeRating.mode,
            customValue: Number(storeRating.customValue) || 4.9
          }
        })
      );

      const res = await fetch(`${API_BASE}/api/admin/home-content/hero`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save Hero section.');
      }

      const h = data.content?.hero;
      let nextSlidesState = slides;
      let nextBtnsState = buttonsForm;
      let nextMetricsState = metrics;
      if (h) {
        nextSlidesState = hydrateSlidesForForm(h.slides);
        nextBtnsState = {
          primaryBtnText: h.primaryBtnText || DEFAULT_HERO.primaryBtnText,
          secondaryBtnText: h.secondaryBtnText || DEFAULT_HERO.secondaryBtnText
        };
        if (Array.isArray(h.metrics) && h.metrics.length > 0) {
          nextMetricsState = h.metrics.slice(0, 3);
        }
        setSlides(nextSlidesState);
        setButtonsForm(nextBtnsState);
        setMetrics(nextMetricsState);
      }
      let nextRatingState = storeRating;
      if (data.content?.storeRating) {
        nextRatingState = {
          mode: data.content.storeRating.mode === 'custom' ? 'custom' : 'auto',
          customValue: Number(data.content.storeRating.customValue) || 4.9
        };
        setStoreRating(nextRatingState);
      }
      setSavedSnapshots((prev) => ({
        ...prev,
        hero: buildHeroSnapshot(nextSlidesState, nextBtnsState, nextMetricsState),
        storeRating: buildRatingSnapshot(nextRatingState)
      }));
      if (data.liveStats) {
        setLiveStats({
          totalProducts: Number(data.liveStats.totalProducts) || 0,
          autoAverageRating: Number(data.liveStats.autoAverageRating) || 0,
          totalReviewCount: Number(data.liveStats.totalReviewCount) || 0,
          effectiveStoreRating: data.liveStats.effectiveStoreRating || '0.0'
        });
      }

      window.dispatchEvent(new Event('home-content-updated'));
      showToast('success', data.message || 'Home Hero section updated live!');
    } catch (err) {
      showToast('error', err.message || 'Could not save hero changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCollections = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const fd = new FormData();

      const serializedItems = colItems.map((item, idx) => {
        if (item.newFile) fd.append(`collectionImage_${idx}`, item.newFile);
        return {
          category: item.category,
          title: item.title,
          tags: String(item.tagsText || '')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          image: item.image,
          imageBadge: item.imageBadge,
          imageText: item.imageText,
          removeImage: Boolean(item.removeImage)
        };
      });

      fd.append(
        'collectionsSection',
        JSON.stringify({
          ...colMeta,
          ratingMode: storeRating.mode,
          customRating: Number(storeRating.customValue) || 4.9,
          items: serializedItems
        })
      );

      const res = await fetch(`${API_BASE}/api/admin/home-content/collections`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save Collections section.');
      }

      const cs = data.content?.collectionsSection;
      let nextColItemsState = colItems;
      let nextColMetaState = colMeta;
      if (cs) {
        nextColItemsState = hydrateCollectionsForForm(cs.items);
        nextColMetaState = {
          badge: cs.badge || DEFAULT_COLLECTIONS.badge,
          titleMain: cs.titleMain || DEFAULT_COLLECTIONS.titleMain,
          titleItalic: cs.titleItalic || DEFAULT_COLLECTIONS.titleItalic,
          viewAllBtnText: cs.viewAllBtnText || DEFAULT_COLLECTIONS.viewAllBtnText,
          currentlyViewingLabel:
            cs.currentlyViewingLabel || DEFAULT_COLLECTIONS.currentlyViewingLabel,
          discoverBtnText: cs.discoverBtnText || DEFAULT_COLLECTIONS.discoverBtnText,
          promoTitle: cs.promoTitle || DEFAULT_COLLECTIONS.promoTitle,
          promoDesc: cs.promoDesc || DEFAULT_COLLECTIONS.promoDesc,
          ratingMode: cs.ratingMode === 'custom' ? 'custom' : 'auto',
          customRating: Number(cs.customRating) || 4.9
        };
        setColItems(nextColItemsState);
        setColMeta(nextColMetaState);
      }
      let nextRatingState = storeRating;
      if (data.content?.storeRating) {
        nextRatingState = {
          mode: data.content.storeRating.mode === 'custom' ? 'custom' : 'auto',
          customValue: Number(data.content.storeRating.customValue) || 4.9
        };
        setStoreRating(nextRatingState);
      }
      setSavedSnapshots((prev) => ({
        ...prev,
        collections: buildCollectionsSnapshot(nextColItemsState, nextColMetaState),
        storeRating: buildRatingSnapshot(nextRatingState)
      }));
      if (data.liveStats) {
        setLiveStats({
          totalProducts: Number(data.liveStats.totalProducts) || 0,
          autoAverageRating: Number(data.liveStats.autoAverageRating) || 0,
          totalReviewCount: Number(data.liveStats.totalReviewCount) || 0,
          effectiveStoreRating: data.liveStats.effectiveStoreRating || '0.0'
        });
      }

      window.dispatchEvent(new Event('home-content-updated'));
      showToast('success', data.message || 'Home Collections section updated live!');
    } catch (err) {
      showToast('error', err.message || 'Could not save collections changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTestimonials = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const fd = new FormData();

      const serializedItems = testItems.map((item, idx) => {
        if (item.newFile) fd.append(`testimonialImage_${idx}`, item.newFile);
        return {
          name: item.name,
          handle: item.handle,
          city: item.city,
          rating: item.rating,
          reviewText: item.reviewText,
          productName: item.productName,
          image: item.image,
          defaultImageIndex: item.defaultImageIndex,
          removeImage: Boolean(item.removeImage)
        };
      });

      fd.append(
        'testimonialsSection',
        JSON.stringify({
          badge: testMeta.badge,
          titleMain: testMeta.titleMain,
          titleItalic: testMeta.titleItalic,
          stats: testMeta.stats,
          items: serializedItems,
          storeRating: {
            mode: storeRating.mode,
            customValue: Number(storeRating.customValue) || 4.9
          }
        })
      );

      const res = await fetch(`${API_BASE}/api/admin/home-content/testimonials`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save Testimonials section.');
      }

      const ts = data.content?.testimonialsSection;
      let nextTestItemsState = testItems;
      let nextTestMetaState = testMeta;
      if (ts) {
        nextTestItemsState = hydrateTestimonialsForForm(ts.items);
        nextTestMetaState = {
          badge: ts.badge || DEFAULT_TESTIMONIALS.badge,
          titleMain: ts.titleMain || DEFAULT_TESTIMONIALS.titleMain,
          titleItalic: ts.titleItalic || DEFAULT_TESTIMONIALS.titleItalic,
          stats:
            Array.isArray(ts.stats) && ts.stats.length > 0
              ? ts.stats.slice(0, 3)
              : DEFAULT_TESTIMONIALS.stats
        };
        setTestItems(nextTestItemsState);
        setTestMeta(nextTestMetaState);
      }
      let nextRatingState = storeRating;
      if (data.content?.storeRating) {
        nextRatingState = {
          mode: data.content.storeRating.mode === 'custom' ? 'custom' : 'auto',
          customValue: Number(data.content.storeRating.customValue) || 4.9
        };
        setStoreRating(nextRatingState);
      }
      setSavedSnapshots((prev) => ({
        ...prev,
        testimonials: buildTestimonialsSnapshot(nextTestItemsState, nextTestMetaState),
        storeRating: buildRatingSnapshot(nextRatingState)
      }));
      if (data.liveStats) {
        setLiveStats({
          totalProducts: Number(data.liveStats.totalProducts) || 0,
          autoAverageRating: Number(data.liveStats.autoAverageRating) || 0,
          totalReviewCount: Number(data.liveStats.totalReviewCount) || 0,
          effectiveStoreRating: data.liveStats.effectiveStoreRating || '0.0'
        });
      }

      window.dispatchEvent(new Event('home-content-updated'));
      showToast('success', data.message || 'Home Testimonials section updated live!');
    } catch (err) {
      showToast('error', err.message || 'Could not save testimonials changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveInstagram = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const fd = new FormData();

      const serializedPosts = igPosts.map((p, idx) => {
        if (p.newFile) fd.append(`instagramImage_${idx}`, p.newFile);
        return {
          image: p.image,
          isCustomImage: Boolean(p.isCustomImage),
          postUrl: p.postUrl,
          caption: p.caption,
          defaultImageIndex: idx,
          removeImage: Boolean(p.removeImage)
        };
      });

      fd.append(
        'instagramSection',
        JSON.stringify({
          handle: igMeta.handle,
          profileUrl: igMeta.profileUrl,
          posts: serializedPosts
        })
      );

      const res = await fetch(`${API_BASE}/api/admin/home-content/instagram`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save Instagram posts.');
      }

      const igSec = data.content?.instagramSection;
      let nextPostsState = igPosts;
      let nextMetaState = igMeta;
      if (igSec) {
        nextPostsState = hydrateInstagramForForm(igSec.posts);
        nextMetaState = {
          handle: igSec.handle || DEFAULT_INSTAGRAM.handle,
          profileUrl: igSec.profileUrl || DEFAULT_INSTAGRAM.profileUrl
        };
        setIgPosts(nextPostsState);
        setIgMeta(nextMetaState);
      }

      if (data.instagramSync) {
        setIgSyncInfo((prev) => ({
          ...prev,
          graphConfigured: Boolean(data.instagramSync.graphConfigured),
          syncedCount: Number(data.instagramSync.syncedCount) || 0
        }));
      }

      setSavedSnapshots((prev) => ({
        ...prev,
        instagram: buildInstagramSnapshot(nextPostsState, nextMetaState)
      }));

      window.dispatchEvent(new Event('home-content-updated'));
      showToast('success', data.message || 'Home Instagram posts updated live!');
    } catch (err) {
      showToast('error', err.message || 'Could not save Instagram posts.');
    } finally {
      setSaving(false);
    }
  };

  const handleSyncInstagramLive = async () => {
    try {
      setIgSyncInfo((prev) => ({ ...prev, syncing: true }));
      const token = localStorage.getItem('token');

      // Send current unsaved files, URLs, handle & profileUrl via FormData so custom photos are saved & preserved
      const fd = new FormData();
      const serializedPosts = igPosts.map((p, idx) => {
        if (p.newFile) fd.append(`instagramImage_${idx}`, p.newFile);
        return {
          image: p.image || '',
          isCustomImage: Boolean(p.isCustomImage),
          postUrl: p.postUrl || '',
          caption: p.caption || `Style ${idx + 1}`,
          defaultImageIndex: idx,
          removeImage: Boolean(p.removeImage)
        };
      });

      fd.append(
        'instagramSection',
        JSON.stringify({
          handle: igMeta.handle,
          profileUrl: igMeta.profileUrl,
          posts: serializedPosts
        })
      );

      const res = await fetch(`${API_BASE}/api/admin/home-content/instagram/sync`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Could not sync Instagram counts.');
      }

      const igSec = data.content?.instagramSection;
      if (igSec?.posts) {
        const nextPostsState = hydrateInstagramForForm(igSec.posts);
        const nextMetaState = {
          handle: igSec.handle || igMeta.handle || DEFAULT_INSTAGRAM.handle,
          profileUrl: igSec.profileUrl || igMeta.profileUrl || DEFAULT_INSTAGRAM.profileUrl
        };
        setIgPosts(nextPostsState);
        setIgMeta(nextMetaState);
        setSavedSnapshots((prev) => ({
          ...prev,
          instagram: buildInstagramSnapshot(nextPostsState, nextMetaState)
        }));
      }
      if (data.instagramSync) {
        setIgSyncInfo((prev) => ({
          ...prev,
          graphConfigured: Boolean(data.instagramSync.graphConfigured),
          syncedCount: Number(data.instagramSync.syncedCount) || 0
        }));
      }
      window.dispatchEvent(new Event('home-content-updated'));
      showToast('success', data.message || 'Instagram photo, likes & comments synced!');
    } catch (err) {
      showToast('error', err.message || 'Failed to refresh Instagram counts.');
    } finally {
      setIgSyncInfo((prev) => ({ ...prev, syncing: false }));
    }
  };

  if (loading) {
    return <AdminEditHomePageSkeleton />;
  }

  // Computed Preview Values
  const previewBg =
    currentSlide.previewUrl ||
    (!currentSlide.removeImage && currentSlide.image) ||
    DEFAULT_SLIDE_IMAGES[currentSlide.defaultImageIndex % 3] ||
    img1;

  const previewTitleLines = String(currentSlide.titleText || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const previewColImg =
    currentCol.previewUrl ||
    (!currentCol.removeImage && currentCol.image) ||
    img6;

  const previewColTags = String(currentCol.tagsText || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const totalProductsDisplay =
    liveStats.totalProducts > 0 ? `${liveStats.totalProducts}+` : '0';

  const displayedRatingValue =
    storeRating.mode === 'custom'
      ? Number(storeRating.customValue || 4.9).toFixed(1)
      : Number(liveStats.autoAverageRating || 0).toFixed(1);

  const renderGlobalRatingControl = (title = 'Store-Wide Average Rating') => (
    <div className="aehp-rating-box">
      <div className="aehp-rating-box-head">
        <span className="aehp-rating-title">
          <Star size={15} />
          <span>{title}</span>
        </span>
        <div className="aehp-mode-pills">
          <button
            type="button"
            className={`aehp-mode-pill ${storeRating.mode === 'auto' ? 'active' : ''}`}
            onClick={() => setStoreRating((p) => ({ ...p, mode: 'auto' }))}
          >
            Auto (Customer Avg)
          </button>
          <button
            type="button"
            className={`aehp-mode-pill ${storeRating.mode === 'custom' ? 'active' : ''}`}
            onClick={() => setStoreRating((p) => ({ ...p, mode: 'custom' }))}
          >
            Custom Rating
          </button>
        </div>
      </div>

      {storeRating.mode === 'auto' ? (
        <p className="aehp-rating-info">
          Synced everywhere (Hero, Collections, Testimonials &amp; About). Showing live customer avg:{' '}
          <strong>{Number(liveStats.autoAverageRating || 0).toFixed(1)} ★</strong> (
          {liveStats.totalReviewCount}{' '}
          {liveStats.totalReviewCount === 1 ? 'review' : 'reviews'}).
        </p>
      ) : (
        <div className="aehp-custom-rating-row">
          <div className="aehp-field" style={{ maxWidth: 180 }}>
            <label className="aehp-label">Custom Rating (1.0 – 5.0)</label>
            <input
              type="number"
              min="1"
              max="5"
              step="0.1"
              className="aehp-input"
              value={storeRating.customValue}
              onChange={(e) =>
                setStoreRating((p) => ({ ...p, customValue: e.target.value }))
              }
            />
          </div>
          <p className="aehp-rating-info">
            Synced everywhere on the website (Hero, Collections, Testimonials &amp; About):{' '}
            <strong>{displayedRatingValue} ★</strong>
          </p>
        </div>
      )}
    </div>
  );

  const previewTestImg =
    currentTest.previewUrl ||
    (!currentTest.removeImage && currentTest.image) ||
    DEFAULT_TESTIMONIAL_IMAGES[currentTest.defaultImageIndex % 4] ||
    img7;

  const hasRatingChanges =
    savedSnapshots.storeRating !== '' &&
    buildRatingSnapshot(storeRating) !== savedSnapshots.storeRating;

  const hasHeroChanges =
    savedSnapshots.hero !== '' &&
    (buildHeroSnapshot(slides, buttonsForm, metrics) !== savedSnapshots.hero || hasRatingChanges);

  const hasColChanges =
    savedSnapshots.collections !== '' &&
    (buildCollectionsSnapshot(colItems, colMeta) !== savedSnapshots.collections || hasRatingChanges);

  const hasTestChanges =
    savedSnapshots.testimonials !== '' &&
    (buildTestimonialsSnapshot(testItems, testMeta) !== savedSnapshots.testimonials ||
      hasRatingChanges);

  const previewIgImg =
    currentIg.previewUrl ||
    (!currentIg.removeImage && currentIg.image) ||
    DEFAULT_INSTAGRAM_IMAGES[safeIgIdx % 6] ||
    img12;

  const hasIgChanges =
    savedSnapshots.instagram !== '' &&
    buildInstagramSnapshot(igPosts, igMeta) !== savedSnapshots.instagram;

  const showSaveButton =
    saving ||
    (activeSection === 'hero'
      ? hasHeroChanges
      : activeSection === 'collections'
        ? hasColChanges
        : activeSection === 'testimonials'
          ? hasTestChanges
          : hasIgChanges);

  return (
    <form
      className="aehp-page"
      onSubmit={
        activeSection === 'hero'
          ? handleSaveHero
          : activeSection === 'collections'
            ? handleSaveCollections
            : activeSection === 'testimonials'
              ? handleSaveTestimonials
              : handleSaveInstagram
      }
    >
      {feedback.text && (
        <div className={`aehp-toast ${feedback.type}`}>
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Top Header Card */}
      <div className="aehp-header-card">
        <div className="aehp-header-left">
          <span className="aehp-header-icon">
            <House size={20} />
          </span>
          <div>
            <h2 className="aehp-title">
              Edit <span className="aehp-title-italic">Home Page</span>
            </h2>
            <p className="aehp-subtitle">
              {activeSection === 'hero'
                ? 'Update your Hero section background images, headlines, buttons, and stats cards live.'
                : activeSection === 'collections'
                  ? 'Customize your Collections showcase cards, portrait images, headings, and customer rating mode.'
                  : activeSection === 'testimonials'
                    ? 'Edit Social Proof headings, highlight stats, customer testimonials, ratings, and showcase photos.'
                    : 'Add your Instagram post photos & links — clicking any picture redirects customers straight to that Instagram post.'}
            </p>
          </div>
        </div>

        {showSaveButton && (
          <div className="aehp-header-actions">
            <button type="submit" className="aehp-save-btn" disabled={saving}>
              <Check size={15} />
              <span>
                {saving
                  ? 'Saving...'
                  : activeSection === 'hero'
                    ? 'Save Hero Section'
                    : activeSection === 'collections'
                      ? 'Save Collections Section'
                      : activeSection === 'testimonials'
                        ? 'Save Testimonials Section'
                        : 'Save Instagram Posts'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Section Switcher Bar */}
      <div className="aehp-section-switcher" role="tablist" aria-label="Home Page Sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'hero'}
          className={`aehp-sec-tab ${activeSection === 'hero' ? 'active' : ''}`}
          onClick={() => setActiveSection('hero')}
        >
          <Sparkles size={15} />
          <span>Hero Section</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'collections'}
          className={`aehp-sec-tab ${activeSection === 'collections' ? 'active' : ''}`}
          onClick={() => setActiveSection('collections')}
        >
          <Layers size={15} />
          <span>Collections Showcase</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'testimonials'}
          className={`aehp-sec-tab ${activeSection === 'testimonials' ? 'active' : ''}`}
          onClick={() => setActiveSection('testimonials')}
        >
          <Quote size={15} />
          <span>Testimonials</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'instagram'}
          className={`aehp-sec-tab ${activeSection === 'instagram' ? 'active' : ''}`}
          onClick={() => setActiveSection('instagram')}
        >
          <InstagramIcon size={15} />
          <span>Instagram Posts</span>
        </button>
      </div>

      {/* ================================================================
          SECTION 1: HERO SECTION EDITOR
         ================================================================ */}
      {activeSection === 'hero' && (
        <>
          {/* Live Mini Hero Preview */}
          <div className="aehp-preview-card">
            <div className="aehp-preview-topbar">
              <span className="aehp-section-pill">
                <Sparkles size={13} />
                <span>
                  LIVE HERO PREVIEW — SLIDE {safeIdx + 1} OF {slides.length}
                </span>
              </span>
              <div className="aehp-preview-dots">
                {slides.map((_, idx) => (
                  <button
                    key={`pv-${idx}`}
                    type="button"
                    className={`aehp-pv-dot ${idx === safeIdx ? 'active' : ''}`}
                    onClick={() => setActiveSlideIdx(idx)}
                    aria-label={`Preview Slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            <div
              className="aehp-hero-preview"
              style={{ backgroundImage: `url("${previewBg}")` }}
            >
              <div className="aehp-hero-preview-overlay" />
              <div className="aehp-hero-preview-left">
                <span className="aehp-pv-badge">
                  <span className="aehp-pv-badge-dot">•</span>{' '}
                  {currentSlide.badge || 'New Season'}
                </span>
                <h3 className="aehp-pv-title">
                  {(previewTitleLines.length > 0 ? previewTitleLines : ['Hero Headline']).map(
                    (line, i) => (
                      <span key={i}>{line}</span>
                    )
                  )}
                </h3>
                <p className="aehp-pv-sub">{currentSlide.subtitle}</p>
                <div className="aehp-pv-btns">
                  <span className="aehp-pv-btn primary">
                    {buttonsForm.primaryBtnText || 'View Our Collection'}
                  </span>
                  <span className="aehp-pv-btn secondary">
                    {buttonsForm.secondaryBtnText || 'Explore Collections'}
                  </span>
                </div>
              </div>

              <div className="aehp-hero-preview-right">
                <div className="aehp-pv-metrics">
                  {metrics.map((m, idx) => (
                    <div key={idx} className="aehp-pv-metric">
                      <strong>
                        {idx === 2 || m.showStar ? displayedRatingValue : m.value}
                        {m.showStar ? ' ★' : ''}
                      </strong>
                      <span>{m.label}</span>
                    </div>
                  ))}
                </div>
                <span className="aehp-pv-talk">
                  <MessageSquare size={12} />
                  <span>Talk with Us</span>
                </span>
              </div>
            </div>
          </div>

          {/* Main Hero Editor Grid */}
          <div className="aehp-editor-grid">
            {/* Left: Slide Images & Texts */}
            <div className="aehp-card">
              <div className="aehp-card-top">
                <div>
                  <h3 className="aehp-card-title">Hero Slides ({slides.length})</h3>
                  <p className="aehp-card-sub">
                    Edit each slide&apos;s background photo, badge, title, and subtitle.
                  </p>
                </div>
                <button
                  type="button"
                  className="aehp-add-slide-btn"
                  onClick={handleAddSlide}
                  disabled={slides.length >= 6}
                >
                  <Plus size={14} />
                  <span>Add Slide</span>
                </button>
              </div>

              {/* Slide Selector Tabs */}
              <div className="aehp-slide-tabs">
                {slides.map((_, idx) => (
                  <div
                    key={`tab-${idx}`}
                    className={`aehp-slide-tab ${idx === safeIdx ? 'active' : ''}`}
                    onClick={() => setActiveSlideIdx(idx)}
                  >
                    <span>Slide {idx + 1}</span>
                    {slides.length > 1 && (
                      <button
                        type="button"
                        className="aehp-slide-del"
                        title={`Remove Slide ${idx + 1}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveSlide(idx);
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Background Image Picker for Active Slide */}
              <div className="aehp-field">
                <label className="aehp-label">
                  Slide {safeIdx + 1} Background Image{' '}
                  <small>(16:9 Hero Frame • 1920 × 1080 px)</small>
                </label>
                <div className="aehp-img-upload-row">
                  <img
                    src={previewBg}
                    alt={`Slide ${safeIdx + 1}`}
                    className="aehp-img-thumb"
                  />
                  <div className="aehp-img-btn-col">
                    <div className="aehp-img-btn-row">
                      <label className="aehp-upload-btn">
                        <ImagePlus size={15} />
                        <span>
                          {currentSlide.newFile ? 'Change Image' : 'Upload & Crop Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleSlideImagePick}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <button
                        type="button"
                        className="aehp-recrop-btn"
                        onClick={handleOpenHeroRecrop}
                      >
                        <Crop size={14} />
                        <span>Adjust Crop</span>
                      </button>
                    </div>
                    {(currentSlide.previewUrl ||
                      (currentSlide.image && !currentSlide.removeImage)) && (
                      <button
                        type="button"
                        className="aehp-reset-btn"
                        onClick={() =>
                          updateCurrentSlide({
                            newFile: null,
                            previewUrl: '',
                            rawSourceUrl: '',
                            removeImage: true
                          })
                        }
                      >
                        <RotateCcw size={13} />
                        <span>Reset to Default</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Slide Text Fields */}
              <div className="aehp-field">
                <label className="aehp-label">Top Badge Text</label>
                <input
                  type="text"
                  className="aehp-input"
                  placeholder="e.g. New Season"
                  value={currentSlide.badge}
                  onChange={(e) =>
                    updateCurrentSlide({ badge: clampText(e.target.value, LIMITS.HOME_BADGE_MAX) })
                  }
                  maxLength={LIMITS.HOME_BADGE_MAX}
                />
              </div>

              <div className="aehp-field">
                <label className="aehp-label">
                  Hero Headline <small>(Press Enter for next line)</small>
                </label>
                <textarea
                  rows={3}
                  className="aehp-textarea"
                  placeholder={"Elegance Is Not\nA Style — It's\nA Feeling."}
                  value={currentSlide.titleText}
                  onChange={(e) => updateCurrentSlide({ titleText: clampText(e.target.value, 180) })}
                  maxLength={180}
                />
              </div>

              <div className="aehp-field">
                <label className="aehp-label">Subtitle Text</label>
                <input
                  type="text"
                  className="aehp-input"
                  placeholder="Crafted for the woman who moves through life with grace."
                  value={currentSlide.subtitle}
                  onChange={(e) =>
                    updateCurrentSlide({ subtitle: clampText(e.target.value, LIMITS.HOME_SUBTITLE_MAX) })
                  }
                  maxLength={LIMITS.HOME_SUBTITLE_MAX}
                />
              </div>
            </div>

            {/* Right: Hero Buttons + Bottom Metrics */}
            <div className="aehp-right-stack">
              <div className="aehp-card">
                <div className="aehp-card-top">
                  <div>
                    <h3 className="aehp-card-title">Hero Buttons &amp; CTA</h3>
                    <p className="aehp-card-sub">Edit button labels shown on all Hero slides.</p>
                  </div>
                </div>

                <div className="aehp-two-col">
                  <div className="aehp-field">
                    <label className="aehp-label">Primary Button Text</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={buttonsForm.primaryBtnText}
                      onChange={(e) =>
                        setButtonsForm((p) => ({
                          ...p,
                          primaryBtnText: clampText(e.target.value, LIMITS.HOME_BTN_TEXT_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_BTN_TEXT_MAX}
                    />
                  </div>

                  <div className="aehp-field">
                    <label className="aehp-label">Secondary Button Text</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={buttonsForm.secondaryBtnText}
                      onChange={(e) =>
                        setButtonsForm((p) => ({
                          ...p,
                          secondaryBtnText: clampText(e.target.value, LIMITS.HOME_BTN_TEXT_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_BTN_TEXT_MAX}
                    />
                  </div>
                </div>
              </div>

              <div className="aehp-card">
                <div className="aehp-card-top">
                  <div>
                    <h3 className="aehp-card-title">Hero Highlight Stats (3 Cards)</h3>
                    <p className="aehp-card-sub">
                      Edit the 3 glass stat boxes at the bottom-right of the Hero.
                    </p>
                  </div>
                </div>

                <div className="aehp-metrics-list">
                  {metrics.slice(0, 2).map((m, idx) => (
                    <div key={idx} className="aehp-metric-row">
                      <div className="aehp-field">
                        <label className="aehp-label">Card {idx + 1} Value</label>
                        <input
                          type="text"
                          className="aehp-input"
                          value={m.value}
                          onChange={(e) =>
                            handleMetricChange(idx, 'value', clampText(e.target.value, LIMITS.HOME_METRIC_VALUE_MAX))
                          }
                          maxLength={LIMITS.HOME_METRIC_VALUE_MAX}
                        />
                      </div>
                      <div className="aehp-field">
                        <label className="aehp-label">Card {idx + 1} Label</label>
                        <input
                          type="text"
                          className="aehp-input"
                          value={m.label}
                          onChange={(e) =>
                            handleMetricChange(idx, 'label', clampText(e.target.value, LIMITS.HOME_METRIC_LABEL_MAX))
                          }
                          maxLength={LIMITS.HOME_METRIC_LABEL_MAX}
                        />
                      </div>
                    </div>
                  ))}
                  {renderGlobalRatingControl('Card 3 — Store Average Rating (Synced Site-Wide)')}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ================================================================
          SECTION 2: COLLECTIONS SHOWCASE EDITOR
         ================================================================ */}
      {activeSection === 'collections' && (
        <>
          {/* Live Interactive Collections Preview */}
          <div className="aehp-preview-card">
            <div className="aehp-preview-topbar">
              <span className="aehp-section-pill">
                <Layers size={13} />
                <span>
                  LIVE COLLECTIONS PREVIEW — {String(safeColIdx + 1).padStart(2, '0')} OF{' '}
                  {String(colItems.length).padStart(2, '0')}
                </span>
              </span>
              <span className="aehp-live-pill-note">
                Click any left card below to preview
              </span>
            </div>

            <div className="aehp-col-preview-shell">
              <div className="aehp-col-pv-header">
                <div>
                  <span className="aehp-col-pv-badge">{colMeta.badge || 'Collections'}</span>
                  <h4 className="aehp-col-pv-heading">
                    {colMeta.titleMain} <em>{colMeta.titleItalic}</em>
                  </h4>
                </div>
                <span className="aehp-col-pv-viewall">
                  {colMeta.viewAllBtnText || 'View All Collections'} →
                </span>
              </div>

              <div className="aehp-col-pv-grid">
                {/* Left Column Tabs */}
                <div className="aehp-col-pv-tabs">
                  {colItems.map((item, idx) => {
                    const isAct = idx === safeColIdx;
                    const itemTags = String(item.tagsText || '')
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean);
                    return (
                      <div
                        key={`pv-col-${idx}`}
                        className={`aehp-col-pv-tab ${isAct ? 'active' : ''}`}
                        onClick={() => setActiveColIdx(idx)}
                      >
                        <div className="aehp-col-pv-num">
                          {String(idx + 1).padStart(2, '0')} — {item.category}
                        </div>
                        <div className="aehp-col-pv-title">{item.title}</div>
                        {isAct && itemTags.length > 0 && (
                          <div className="aehp-col-pv-tags">
                            {itemTags.map((tg, tIdx) => (
                              <span key={tIdx}>{tg}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Middle Portrait Image */}
                <div className="aehp-col-pv-photo">
                  <img src={previewColImg} alt={currentCol.title} />
                  <span className="aehp-col-pv-imgbadge">
                    {currentCol.imageBadge || 'New Season'}
                  </span>
                  <div className="aehp-col-pv-caption">{currentCol.imageText}</div>
                </div>

                {/* Right Viewing Card + 4 Stats + Promo */}
                <div className="aehp-col-pv-right">
                  <div className="aehp-col-pv-viewing">
                    <span className="aehp-col-pv-vlabel">
                      {colMeta.currentlyViewingLabel || 'Currently Viewing'}
                    </span>
                    <h5>{currentCol.title}</h5>
                    <span className="aehp-col-pv-discover">
                      {colMeta.discoverBtnText || 'Discover Style'} →
                    </span>
                  </div>

                  <div className="aehp-col-pv-stats">
                    <div className="aehp-col-pv-stat">
                      <strong>{totalProductsDisplay}</strong>
                      <span>Products</span>
                    </div>
                    <div className="aehp-col-pv-stat">
                      <strong>
                        {displayedRatingValue} <em className="aehp-star">★</em>
                      </strong>
                      <span>Customer rating</span>
                    </div>
                    <div className="aehp-col-pv-stat">
                      <strong>7 Days</strong>
                      <span>Delivery within 7 days</span>
                    </div>
                    <div className="aehp-col-pv-stat">
                      <strong>100%</strong>
                      <span>Satisfaction guaranteed</span>
                    </div>
                  </div>

                  <div className="aehp-col-pv-promo">
                    <div>
                      <strong>{colMeta.promoTitle || 'View Our Collection'}</strong>
                      <span>{colMeta.promoDesc || 'Explore our latest arrivals'}</span>
                    </div>
                    <span className="aehp-col-pv-promo-ico">
                      <ShoppingBag size={14} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Collections Editor Grid */}
          <div className="aehp-editor-grid">
            {/* Left: Individual Collection Cards Editor */}
            <div className="aehp-card">
              <div className="aehp-card-top">
                <div>
                  <h3 className="aehp-card-title">
                    Collection Cards ({colItems.length})
                  </h3>
                  <p className="aehp-card-sub">
                    Edit each collection&apos;s title, tags, portrait photo, badge, and caption.
                  </p>
                </div>
                <button
                  type="button"
                  className="aehp-add-slide-btn"
                  onClick={handleAddCollection}
                  disabled={colItems.length >= 6}
                >
                  <Plus size={14} />
                  <span>Add Collection</span>
                </button>
              </div>

              {/* Collection Item Tabs */}
              <div className="aehp-slide-tabs">
                {colItems.map((item, idx) => (
                  <div
                    key={`ctab-${idx}`}
                    className={`aehp-slide-tab ${idx === safeColIdx ? 'active' : ''}`}
                    onClick={() => setActiveColIdx(idx)}
                  >
                    <span>
                      {String(idx + 1).padStart(2, '0')} • {item.category?.slice(0, 14) || 'Item'}
                    </span>
                    {colItems.length > 1 && (
                      <button
                        type="button"
                        className="aehp-slide-del"
                        title={`Remove Collection ${idx + 1}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveCollection(idx);
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Portrait Image Picker + Cropper */}
              <div className="aehp-field">
                <label className="aehp-label">
                  Collection {String(safeColIdx + 1).padStart(2, '0')} Portrait Image{' '}
                  <small>(4:5 Frame • 960 × 1200 px)</small>
                </label>
                <div className="aehp-img-upload-row">
                  <img
                    src={previewColImg}
                    alt={currentCol.title}
                    className="aehp-img-thumb portrait"
                  />
                  <div className="aehp-img-btn-col">
                    <div className="aehp-img-btn-row">
                      <label className="aehp-upload-btn">
                        <ImagePlus size={15} />
                        <span>
                          {currentCol.newFile ? 'Change Image' : 'Upload & Crop Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleColImagePick}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <button
                        type="button"
                        className="aehp-recrop-btn"
                        onClick={handleOpenColRecrop}
                      >
                        <Crop size={14} />
                        <span>Adjust Crop</span>
                      </button>
                    </div>
                    {(currentCol.previewUrl ||
                      (currentCol.image && !currentCol.removeImage)) && (
                      <button
                        type="button"
                        className="aehp-reset-btn"
                        onClick={() =>
                          updateCurrentCol({
                            newFile: null,
                            previewUrl: '',
                            rawSourceUrl: '',
                            removeImage: true
                          })
                        }
                      >
                        <RotateCcw size={13} />
                        <span>Reset to Default</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="aehp-two-col">
                <div className="aehp-field">
                  <label className="aehp-label">Category Label</label>
                  <input
                    type="text"
                    className="aehp-input"
                    placeholder="e.g. Winter Luxe"
                    value={currentCol.category}
                    onChange={(e) =>
                      updateCurrentCol({
                        category: clampText(e.target.value, LIMITS.HOME_COLLECTION_CATEGORY_MAX)
                      })
                    }
                    maxLength={LIMITS.HOME_COLLECTION_CATEGORY_MAX}
                  />
                </div>
                <div className="aehp-field">
                  <label className="aehp-label">Image Top-Left Badge</label>
                  <input
                    type="text"
                    className="aehp-input"
                    placeholder="e.g. New Season"
                    value={currentCol.imageBadge}
                    onChange={(e) =>
                      updateCurrentCol({ imageBadge: clampText(e.target.value, LIMITS.HOME_BADGE_MAX) })
                    }
                    maxLength={LIMITS.HOME_BADGE_MAX}
                  />
                </div>
              </div>

              <div className="aehp-field">
                <label className="aehp-label">Collection Title</label>
                <input
                  type="text"
                  className="aehp-input"
                  placeholder="e.g. Fleece Maxis & Cozy Fits"
                  value={currentCol.title}
                  onChange={(e) =>
                    updateCurrentCol({ title: clampText(e.target.value, LIMITS.HOME_COLLECTION_TITLE_MAX) })
                  }
                  maxLength={LIMITS.HOME_COLLECTION_TITLE_MAX}
                />
              </div>

              <div className="aehp-field">
                <label className="aehp-label">
                  Style Tags <small>(Separate with commas)</small>
                </label>
                <input
                  type="text"
                  className="aehp-input"
                  placeholder="Fleece Maxis, Velvet Wraps, Cozy Kurtis, Warm Shawls"
                  value={currentCol.tagsText}
                  onChange={(e) => updateCurrentCol({ tagsText: clampText(e.target.value, 240) })}
                  maxLength={240}
                />
                {previewColTags.length > 0 && (
                  <div className="aehp-tag-preview-row">
                    {previewColTags.map((t, i) => (
                      <span key={i} className="aehp-tag-chip">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="aehp-field">
                <label className="aehp-label">Image Bottom Caption Text</label>
                <textarea
                  rows={2}
                  className="aehp-textarea"
                  placeholder="For the woman who refuses to choose between warmth and elegance."
                  value={currentCol.imageText}
                  onChange={(e) =>
                    updateCurrentCol({
                      imageText: clampText(e.target.value, LIMITS.HOME_COLLECTION_TEXT_MAX)
                    })
                  }
                  maxLength={LIMITS.HOME_COLLECTION_TEXT_MAX}
                />
              </div>
            </div>

            {/* Right Stack: Headings + Rating Mode + Locked Stats */}
            <div className="aehp-right-stack">
              <div className="aehp-card">
                <div className="aehp-card-top">
                  <div>
                    <h3 className="aehp-card-title">Section Headings &amp; Labels</h3>
                    <p className="aehp-card-sub">
                      Edit the main Collections heading, buttons, and bottom promo card text.
                    </p>
                  </div>
                </div>

                <div className="aehp-two-col">
                  <div className="aehp-field">
                    <label className="aehp-label">Top Eyebrow Badge</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={colMeta.badge}
                      onChange={(e) =>
                        setColMeta((p) => ({ ...p, badge: clampText(e.target.value, LIMITS.HOME_BADGE_MAX) }))
                      }
                      maxLength={LIMITS.HOME_BADGE_MAX}
                    />
                  </div>
                  <div className="aehp-field">
                    <label className="aehp-label">Top-Right Button Text</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={colMeta.viewAllBtnText}
                      onChange={(e) =>
                        setColMeta((p) => ({
                          ...p,
                          viewAllBtnText: clampText(e.target.value, LIMITS.HOME_BTN_TEXT_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_BTN_TEXT_MAX}
                    />
                  </div>
                  <div className="aehp-field">
                    <label className="aehp-label">Heading (Regular)</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={colMeta.titleMain}
                      onChange={(e) =>
                        setColMeta((p) => ({
                          ...p,
                          titleMain: clampText(e.target.value, LIMITS.HOME_TITLE_LINE_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_TITLE_LINE_MAX}
                    />
                  </div>
                  <div className="aehp-field">
                    <label className="aehp-label">Heading (Italic Accent)</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={colMeta.titleItalic}
                      onChange={(e) =>
                        setColMeta((p) => ({
                          ...p,
                          titleItalic: clampText(e.target.value, LIMITS.HOME_TITLE_LINE_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_TITLE_LINE_MAX}
                    />
                  </div>
                  <div className="aehp-field">
                    <label className="aehp-label">Viewing Card Badge</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={colMeta.currentlyViewingLabel}
                      onChange={(e) =>
                        setColMeta((p) => ({
                          ...p,
                          currentlyViewingLabel: clampText(e.target.value, LIMITS.HOME_BADGE_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_BADGE_MAX}
                    />
                  </div>
                  <div className="aehp-field">
                    <label className="aehp-label">Discover Button Text</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={colMeta.discoverBtnText}
                      onChange={(e) =>
                        setColMeta((p) => ({
                          ...p,
                          discoverBtnText: clampText(e.target.value, LIMITS.HOME_BTN_TEXT_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_BTN_TEXT_MAX}
                    />
                  </div>
                  <div className="aehp-field">
                    <label className="aehp-label">Bottom Promo Title</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={colMeta.promoTitle}
                      onChange={(e) =>
                        setColMeta((p) => ({
                          ...p,
                          promoTitle: clampText(e.target.value, LIMITS.HOME_COLLECTION_TITLE_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_COLLECTION_TITLE_MAX}
                    />
                  </div>
                  <div className="aehp-field">
                    <label className="aehp-label">Bottom Promo Subtitle</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={colMeta.promoDesc}
                      onChange={(e) =>
                        setColMeta((p) => ({
                          ...p,
                          promoDesc: clampText(e.target.value, LIMITS.HOME_COLLECTION_TEXT_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_COLLECTION_TEXT_MAX}
                    />
                  </div>
                </div>
              </div>

              {/* Stats Cards Control Card */}
              <div className="aehp-card">
                <div className="aehp-card-top">
                  <div>
                    <h3 className="aehp-card-title">Collection Stats Cards</h3>
                    <p className="aehp-card-sub">
                      Products count, delivery time, and satisfaction are auto/fixed. You can
                      choose auto customer average or custom rating below.
                    </p>
                  </div>
                </div>

                {/* Editable Customer Rating Mode (Synced Site-Wide) */}
                {renderGlobalRatingControl('Customer Rating Card (Synced Site-Wide)')}

                {/* Locked / Auto Read-Only Stat Cards */}
                <div className="aehp-locked-stats-grid">
                  <div className="aehp-locked-stat">
                    <div className="aehp-locked-top">
                      <Lock size={12} />
                      <span>AUTO FROM PRODUCTS</span>
                    </div>
                    <strong>{totalProductsDisplay}</strong>
                    <small>Products (Live count)</small>
                  </div>

                  <div className="aehp-locked-stat">
                    <div className="aehp-locked-top">
                      <Lock size={12} />
                      <span>LOCKED</span>
                    </div>
                    <strong>7 Days</strong>
                    <small>Delivery within 7 days</small>
                  </div>

                  <div className="aehp-locked-stat">
                    <div className="aehp-locked-top">
                      <Lock size={12} />
                      <span>LOCKED</span>
                    </div>
                    <strong>100%</strong>
                    <small>Satisfaction guaranteed</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ================================================================
          SECTION 3: TESTIMONIALS / SOCIAL PROOF EDITOR
         ================================================================ */}
      {activeSection === 'testimonials' && (
        <>
          {/* Live Interactive Testimonials Preview */}
          <div className="aehp-preview-card">
            <div className="aehp-preview-topbar">
              <span className="aehp-section-pill">
                <Quote size={13} />
                <span>
                  LIVE TESTIMONIALS PREVIEW — {safeTestIdx + 1} OF {testItems.length}
                </span>
              </span>
              <span className="aehp-live-pill-note">
                Click any customer on the right to preview &amp; edit
              </span>
            </div>

            <div className="aehp-col-preview-shell">
              <div className="aehp-test-pv-header">
                <div>
                  <span className="aehp-col-pv-badge">{testMeta.badge || 'Social Proof'}</span>
                  <h4 className="aehp-col-pv-heading">
                    {testMeta.titleMain} <br />
                    <em>{testMeta.titleItalic}</em>
                  </h4>
                </div>
                <div className="aehp-test-pv-stats">
                  {testMeta.stats.map((st, idx) => (
                    <div key={idx} className="aehp-test-pv-stat">
                      <strong>{idx === 1 ? displayedRatingValue : st.value}</strong>
                      <span>{st.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="aehp-test-pv-grid">
                {/* Left Active Quote Card */}
                <div className="aehp-test-pv-card">
                  <div className="aehp-test-pv-stars">
                    {'★'.repeat(currentTest.rating || 5)}
                  </div>
                  <p className="aehp-test-pv-quote">&ldquo;{currentTest.reviewText}&rdquo;</p>
                  <div className="aehp-test-pv-footer">
                    <div className="aehp-test-pv-user">
                      <span className="aehp-test-pv-avatar">
                        {getInitials(currentTest.name)}
                      </span>
                      <div>
                        <strong>{currentTest.name}</strong>
                        <span>
                          {currentTest.handle} • {currentTest.city}
                        </span>
                      </div>
                    </div>
                    <span className="aehp-test-pv-pill">{currentTest.productName}</span>
                  </div>
                </div>

                {/* Middle Showcase Image */}
                <div className="aehp-test-pv-photo">
                  <img src={previewTestImg} alt={currentTest.productName} />
                </div>

                {/* Right Customer List */}
                <div className="aehp-test-pv-list">
                  {testItems.map((item, idx) => (
                    <div
                      key={`pv-test-${idx}`}
                      className={`aehp-test-pv-item ${idx === safeTestIdx ? 'active' : ''}`}
                      onClick={() => setActiveTestIdx(idx)}
                    >
                      <span className="aehp-test-pv-item-av">{getInitials(item.name)}</span>
                      <div className="aehp-test-pv-item-info">
                        <strong>{item.name}</strong>
                        <span>{item.productName}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Testimonials Editor Grid */}
          <div className="aehp-editor-grid">
            {/* Left: Individual Testimonial Editor */}
            <div className="aehp-card">
              <div className="aehp-card-top">
                <div>
                  <h3 className="aehp-card-title">
                    Customer Testimonials ({testItems.length})
                  </h3>
                  <p className="aehp-card-sub">
                    Edit each customer review, rating stars, handle, city, product tag, and outfit photo.
                  </p>
                </div>
                <button
                  type="button"
                  className="aehp-add-slide-btn"
                  onClick={handleAddTestimonial}
                  disabled={testItems.length >= 8}
                >
                  <Plus size={14} />
                  <span>Add Review</span>
                </button>
              </div>

              {/* Testimonial Selector Tabs */}
              <div className="aehp-slide-tabs">
                {testItems.map((item, idx) => (
                  <div
                    key={`ttab-${idx}`}
                    className={`aehp-slide-tab ${idx === safeTestIdx ? 'active' : ''}`}
                    onClick={() => setActiveTestIdx(idx)}
                  >
                    <span>{item.name?.split(' ')[0] || `Review ${idx + 1}`}</span>
                    {testItems.length > 1 && (
                      <button
                        type="button"
                        className="aehp-slide-del"
                        title={`Remove ${item.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveTestimonial(idx);
                        }}
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Showcase Photo Upload + Cropper */}
              <div className="aehp-field">
                <label className="aehp-label">
                  Outfit Showcase Image <small>(4:5 Portrait • 960 × 1200 px)</small>
                </label>
                <div className="aehp-img-upload-row">
                  <img
                    src={previewTestImg}
                    alt={currentTest.productName}
                    className="aehp-img-thumb portrait"
                  />
                  <div className="aehp-img-btn-col">
                    <div className="aehp-img-btn-row">
                      <label className="aehp-upload-btn">
                        <ImagePlus size={15} />
                        <span>
                          {currentTest.newFile ? 'Change Image' : 'Upload & Crop Image'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleTestImagePick}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <button
                        type="button"
                        className="aehp-recrop-btn"
                        onClick={handleOpenTestRecrop}
                      >
                        <Crop size={14} />
                        <span>Adjust Crop</span>
                      </button>
                    </div>
                    {(currentTest.previewUrl ||
                      (currentTest.image && !currentTest.removeImage)) && (
                      <button
                        type="button"
                        className="aehp-reset-btn"
                        onClick={() =>
                          updateCurrentTest({
                            newFile: null,
                            previewUrl: '',
                            rawSourceUrl: '',
                            removeImage: true
                          })
                        }
                      >
                        <RotateCcw size={13} />
                        <span>Reset to Default</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="aehp-two-col">
                <div className="aehp-field">
                  <label className="aehp-label">Customer Name</label>
                  <input
                    type="text"
                    className="aehp-input"
                    placeholder="e.g. Ayesha Khan"
                    value={currentTest.name}
                    onChange={(e) =>
                      updateCurrentTest({ name: clampText(e.target.value, LIMITS.FULL_NAME_MAX) })
                    }
                    maxLength={LIMITS.FULL_NAME_MAX}
                  />
                </div>
                <div className="aehp-field">
                  <label className="aehp-label">Product Name Tag</label>
                  <input
                    type="text"
                    className="aehp-input"
                    placeholder="e.g. Fleece Maxi"
                    value={currentTest.productName}
                    onChange={(e) =>
                      updateCurrentTest({
                        productName: clampText(e.target.value, LIMITS.HOME_TESTIMONIAL_PRODUCT_MAX)
                      })
                    }
                    maxLength={LIMITS.HOME_TESTIMONIAL_PRODUCT_MAX}
                  />
                </div>
                <div className="aehp-field">
                  <label className="aehp-label">Handle / Username</label>
                  <input
                    type="text"
                    className="aehp-input"
                    placeholder="e.g. @ayesha_style"
                    value={currentTest.handle}
                    onChange={(e) =>
                      updateCurrentTest({
                        handle: clampText(e.target.value, LIMITS.HOME_TESTIMONIAL_HANDLE_MAX)
                      })
                    }
                    maxLength={LIMITS.HOME_TESTIMONIAL_HANDLE_MAX}
                  />
                </div>
                <div className="aehp-field">
                  <label className="aehp-label">City</label>
                  <input
                    type="text"
                    className="aehp-input"
                    placeholder="e.g. Lahore"
                    value={currentTest.city}
                    onChange={(e) =>
                      updateCurrentTest({ city: clampText(e.target.value, LIMITS.CITY_MAX) })
                    }
                    maxLength={LIMITS.CITY_MAX}
                  />
                </div>
              </div>

              {/* Star Rating Picker */}
              <div className="aehp-field">
                <label className="aehp-label">Star Rating</label>
                <div className="aehp-star-picker">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      className={`aehp-star-btn ${starVal <= (currentTest.rating || 5) ? 'active' : ''}`}
                      onClick={() => updateCurrentTest({ rating: starVal })}
                      aria-label={`${starVal} stars`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="aehp-star-label">{currentTest.rating || 5} / 5</span>
                </div>
              </div>

              <div className="aehp-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="aehp-label">Review Quote</label>
                  <span style={{ fontSize: '0.72rem', color: '#8A7674' }}>
                    {(currentTest.reviewText || '').length} / {LIMITS.HOME_TESTIMONIAL_REVIEW_MAX}
                  </span>
                </div>
                <textarea
                  rows={3}
                  className="aehp-textarea"
                  placeholder="Write the customer testimonial..."
                  value={currentTest.reviewText}
                  onChange={(e) =>
                    updateCurrentTest({
                      reviewText: clampText(e.target.value, LIMITS.HOME_TESTIMONIAL_REVIEW_MAX)
                    })
                  }
                  maxLength={LIMITS.HOME_TESTIMONIAL_REVIEW_MAX}
                />
              </div>
            </div>

            {/* Right Stack: Headings + Top-Right 3 Stats */}
            <div className="aehp-right-stack">
              <div className="aehp-card">
                <div className="aehp-card-top">
                  <div>
                    <h3 className="aehp-card-title">Section Heading</h3>
                    <p className="aehp-card-sub">
                      Edit the Social Proof eyebrow label and two-line heading.
                    </p>
                  </div>
                </div>

                <div className="aehp-field">
                  <label className="aehp-label">Eyebrow Badge</label>
                  <input
                    type="text"
                    className="aehp-input"
                    value={testMeta.badge}
                    onChange={(e) =>
                      setTestMeta((p) => ({ ...p, badge: clampText(e.target.value, LIMITS.HOME_BADGE_MAX) }))
                    }
                    maxLength={LIMITS.HOME_BADGE_MAX}
                  />
                </div>

                <div className="aehp-two-col">
                  <div className="aehp-field">
                    <label className="aehp-label">Heading Line 1 (Regular)</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={testMeta.titleMain}
                      onChange={(e) =>
                        setTestMeta((p) => ({
                          ...p,
                          titleMain: clampText(e.target.value, LIMITS.HOME_TITLE_LINE_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_TITLE_LINE_MAX}
                    />
                  </div>
                  <div className="aehp-field">
                    <label className="aehp-label">Heading Line 2 (Italic Rose)</label>
                    <input
                      type="text"
                      className="aehp-input"
                      value={testMeta.titleItalic}
                      onChange={(e) =>
                        setTestMeta((p) => ({
                          ...p,
                          titleItalic: clampText(e.target.value, LIMITS.HOME_TITLE_LINE_MAX)
                        }))
                      }
                      maxLength={LIMITS.HOME_TITLE_LINE_MAX}
                    />
                  </div>
                </div>
              </div>

              <div className="aehp-card">
                <div className="aehp-card-top">
                  <div>
                    <h3 className="aehp-card-title">Top-Right Highlight Stats (3 Items)</h3>
                    <p className="aehp-card-sub">
                      Edit the 3 metric numbers &amp; labels shown beside the heading.
                    </p>
                  </div>
                </div>

                <div className="aehp-metrics-list">
                  {testMeta.stats.map((st, idx) =>
                    idx === 1 ? (
                      <React.Fragment key={idx}>
                        {renderGlobalRatingControl('Stat 2 — Average Rating (Synced Site-Wide)')}
                      </React.Fragment>
                    ) : (
                      <div key={idx} className="aehp-metric-row">
                        <div className="aehp-field">
                          <label className="aehp-label">Stat {idx + 1} Value</label>
                          <input
                            type="text"
                            className="aehp-input"
                            value={st.value}
                            onChange={(e) =>
                              handleTestStatChange(
                                idx,
                                'value',
                                clampText(e.target.value, LIMITS.HOME_METRIC_VALUE_MAX)
                              )
                            }
                            maxLength={LIMITS.HOME_METRIC_VALUE_MAX}
                          />
                        </div>
                        <div className="aehp-field">
                          <label className="aehp-label">Stat {idx + 1} Label</label>
                          <input
                            type="text"
                            className="aehp-input"
                            value={st.label}
                            onChange={(e) =>
                              handleTestStatChange(
                                idx,
                                'label',
                                clampText(e.target.value, LIMITS.HOME_METRIC_LABEL_MAX)
                              )
                            }
                            maxLength={LIMITS.HOME_METRIC_LABEL_MAX}
                          />
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ================================================================
          SECTION 4: INSTAGRAM POSTS GRID EDITOR (6 POST SLOTS)
         ================================================================ */}
      {activeSection === 'instagram' && (
        <>
          {/* Live Interactive 3x2 Instagram Grid Preview */}
          <div className="aehp-preview-card">
            <div className="aehp-preview-topbar">
              <span className="aehp-section-pill">
                <InstagramIcon size={13} />
                <span>LIVE INSTAGRAM GRID — EDITING POST {safeIgIdx + 1} OF 6</span>
              </span>
              <span className="aehp-live-pill-note">
                Click any tile below to edit its photo &amp; Instagram post link
              </span>
            </div>

            <div className="aehp-col-preview-shell">
              <div className="aehp-ig-pv-bar">
                <div className="aehp-ig-pv-handle">
                  <span className="aehp-ig-pv-ico">
                    <InstagramIcon size={13} />
                  </span>
                  <strong>{igMeta.handle || '@elsaclosetpk'}</strong>
                </div>
                <span className="aehp-ig-pv-profile">View Profile →</span>
              </div>

              <div className="aehp-ig-pv-grid">
                {igPosts.map((post, idx) => {
                  const thumbSrc =
                    post.previewUrl ||
                    (!post.removeImage && post.image) ||
                    DEFAULT_INSTAGRAM_IMAGES[idx % 6] ||
                    img12;
                  const hasCustomLink = Boolean(String(post.postUrl || '').trim());
                  return (
                    <div
                      key={`ig-pv-${idx}`}
                      className={`aehp-ig-pv-tile ${idx === safeIgIdx ? 'active' : ''}`}
                      onClick={() => setActiveIgIdx(idx)}
                    >
                      <img src={thumbSrc} alt={post.caption || `Post ${idx + 1}`} />
                      <span className="aehp-ig-pv-num">#{idx + 1}</span>
                      {hasCustomLink && (
                        <span className="aehp-ig-pv-linked" title="Instagram post URL linked">
                          <Link2 size={11} />
                          <span>Linked</span>
                        </span>
                      )}
                      <div className="aehp-ig-pv-stats">
                        <span>♥ {post.likes}</span>
                        <span>💬 {post.comments}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Instagram Editor Grid */}
          <div className="aehp-editor-grid">
            {/* Left: Selected Post Slot Editor */}
            <div className="aehp-card">
              <div className="aehp-card-top">
                <div>
                  <h3 className="aehp-card-title">Instagram Post {safeIgIdx + 1}</h3>
                  <p className="aehp-card-sub">
                    Upload your Instagram post photo and paste its Instagram link so clicking opens that exact post.
                  </p>
                </div>
              </div>

              {/* 6 Slot Selector Tabs */}
              <div className="aehp-slide-tabs">
                {igPosts.map((post, idx) => (
                  <div
                    key={`ig-tab-${idx}`}
                    className={`aehp-slide-tab ${idx === safeIgIdx ? 'active' : ''}`}
                    onClick={() => setActiveIgIdx(idx)}
                  >
                    <span>Post {idx + 1}</span>
                    {Boolean(String(post.postUrl || '').trim()) && (
                      <Link2 size={12} />
                    )}
                  </div>
                ))}
              </div>

              {/* Post Photo Picker + 4:5 Cropper */}
              <div className="aehp-field">
                <label className="aehp-label">
                  Post {safeIgIdx + 1} Photo{' '}
                  <small>(Auto-fetched from Instagram 1st pic • 4:5 Instagram Ratio 1080 × 1350 px)</small>
                </label>
                <div className="aehp-img-upload-row">
                  <img
                    src={previewIgImg}
                    alt={currentIg.caption || `Post ${safeIgIdx + 1}`}
                    className="aehp-img-thumb portrait"
                  />
                  <div className="aehp-img-btn-col">
                    <div className="aehp-img-btn-row">
                      <label className="aehp-upload-btn">
                        <ImagePlus size={15} />
                        <span>
                          {currentIg.newFile ? 'Change Photo' : 'Upload & Crop Photo'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleIgImagePick}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <button
                        type="button"
                        className="aehp-recrop-btn"
                        onClick={handleOpenIgRecrop}
                      >
                        <Crop size={14} />
                        <span>Adjust Crop</span>
                      </button>
                    </div>
                    {(currentIg.previewUrl ||
                      (currentIg.image && !currentIg.removeImage)) && (
                      <button
                        type="button"
                        className="aehp-reset-btn"
                        onClick={() =>
                          updateCurrentIg({
                            newFile: null,
                            previewUrl: '',
                            rawSourceUrl: '',
                            isCustomImage: false,
                            removeImage: true
                          })
                        }
                      >
                        <RotateCcw size={13} />
                        <span>Reset to Default</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Direct Instagram Post URL */}
              <div className="aehp-field">
                <label className="aehp-label">
                  Instagram Post URL <small>(Users redirect here on click)</small>
                </label>
                <input
                  type="url"
                  className="aehp-input"
                  placeholder="https://www.instagram.com/p/XXXXXXXXX/"
                  value={currentIg.postUrl}
                  onChange={(e) =>
                    updateCurrentIg({ postUrl: clampText(e.target.value, LIMITS.HOME_INSTA_URL_MAX) })
                  }
                  maxLength={LIMITS.HOME_INSTA_URL_MAX}
                />
              </div>

              {/* Auto-Synced Live Likes & Comments (Read-Only) */}
              <div className="aehp-locked-stats-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                <div className="aehp-locked-stat">
                  <div className="aehp-locked-top">
                    <Lock size={12} />
                    <span>AUTO FROM INSTAGRAM</span>
                  </div>
                  <strong>♥ {currentIg.likes}</strong>
                  <small>Live Likes Count</small>
                </div>

                <div className="aehp-locked-stat">
                  <div className="aehp-locked-top">
                    <Lock size={12} />
                    <span>AUTO FROM INSTAGRAM</span>
                  </div>
                  <strong>💬 {currentIg.comments}</strong>
                  <small>Live Comments Count</small>
                </div>
              </div>

              <div className="aehp-field">
                <label className="aehp-label">Post Caption / Alt Label</label>
                <input
                  type="text"
                  className="aehp-input"
                  placeholder="e.g. Embroidered Festive Suit"
                  value={currentIg.caption}
                  onChange={(e) =>
                    updateCurrentIg({ caption: clampText(e.target.value, LIMITS.HOME_INSTA_CAPTION_MAX) })
                  }
                  maxLength={LIMITS.HOME_INSTA_CAPTION_MAX}
                />
              </div>
            </div>

            {/* Right: Instagram Account Handle & Profile Fallback */}
            <div className="aehp-right-stack">
              <div className="aehp-card">
                <div className="aehp-card-top">
                  <div>
                    <h3 className="aehp-card-title">Instagram Account</h3>
                    <p className="aehp-card-sub">
                      Updates your handle, Follow button, and default redirect when a post URL is blank.
                    </p>
                  </div>
                </div>

                <div className="aehp-field">
                  <label className="aehp-label">Instagram Handle</label>
                  <input
                    type="text"
                    className="aehp-input"
                    placeholder="@elsaclosetpk"
                    value={igMeta.handle}
                    onChange={(e) =>
                      setIgMeta((p) => ({
                        ...p,
                        handle: clampText(e.target.value, LIMITS.HOME_INSTA_HANDLE_MAX)
                      }))
                    }
                    maxLength={LIMITS.HOME_INSTA_HANDLE_MAX}
                  />
                </div>

                <div className="aehp-field">
                  <label className="aehp-label">Instagram Profile URL</label>
                  <input
                    type="url"
                    className="aehp-input"
                    placeholder="https://www.instagram.com/elsaclosetpk?avpt=aWJ2bnZwbzBzMDk5"
                    value={igMeta.profileUrl}
                    onChange={(e) =>
                      setIgMeta((p) => ({
                        ...p,
                        profileUrl: clampText(e.target.value, LIMITS.HOME_INSTA_URL_MAX)
                      }))
                    }
                    maxLength={LIMITS.HOME_INSTA_URL_MAX}
                  />
                </div>

                <div className="aehp-rating-box">
                  <div className="aehp-rating-box-head">
                    <span className="aehp-rating-title">
                      <RefreshCw size={14} />
                      <span>
                        {igSyncInfo.graphConfigured
                          ? 'Instagram Graph API Connected'
                          : 'Auto Live Count Sync'}
                      </span>
                    </span>
                    <button
                      type="button"
                      className="aehp-recrop-btn"
                      onClick={handleSyncInstagramLive}
                      disabled={igSyncInfo.syncing}
                      style={{ padding: '6px 12px', fontSize: '0.73rem' }}
                    >
                      <RefreshCw size={13} />
                      <span>{igSyncInfo.syncing ? 'Syncing...' : 'Sync Photo & Counts'}</span>
                    </button>
                  </div>
                  <p className="aehp-rating-info">
                    Paste any Instagram Post / Carousel / Reel URL and save — the post&apos;s{' '}
                    <strong>first picture</strong> (in exact <strong>4:5 Instagram ratio</strong>),
                    live <strong>likes</strong>, and live <strong>comments</strong> are fetched
                    automatically and stay updated. For 100% guaranteed real-time sync on your
                    Business/Creator account, add <code>INSTAGRAM_ACCESS_TOKEN</code> in{' '}
                    <code>Server/.env</code>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Crop Modal (16:9 for Hero, 4:5 Portrait for Collections, Testimonials & Instagram) */}
      {cropConfig?.src && (
        <HeroImageCropModal
          imageSrc={cropConfig.src}
          mode={
            cropConfig.target === 'collection'
              ? 'collection'
              : cropConfig.target === 'testimonial' || cropConfig.target === 'instagram'
                ? 'plain'
                : 'hero'
          }
          aspectRatio={cropConfig.target === 'hero' ? 16 / 9 : 4 / 5}
          outputWidth={
            cropConfig.target === 'hero'
              ? 1920
              : cropConfig.target === 'instagram'
                ? 1080
                : 960
          }
          outputHeight={
            cropConfig.target === 'hero'
              ? 1080
              : cropConfig.target === 'instagram'
                ? 1350
                : 1200
          }
          modalTitle={
            cropConfig.target === 'collection'
              ? 'Crop Collection Image'
              : cropConfig.target === 'testimonial'
                ? 'Crop Testimonial Outfit Image'
                : cropConfig.target === 'instagram'
                  ? `Crop Instagram Post ${safeIgIdx + 1}`
                  : 'Crop Hero Image'
          }
          sizeBadge={
            cropConfig.target === 'hero'
              ? '16:9 • 1920 × 1080 px'
              : cropConfig.target === 'instagram'
                ? '4:5 Instagram Post • 1080 × 1350 px'
                : '4:5 Portrait • 960 × 1200 px'
          }
          filePrefix={
            cropConfig.target === 'collection'
              ? 'home-collection'
              : cropConfig.target === 'testimonial'
                ? 'home-testimonial'
                : cropConfig.target === 'instagram'
                  ? 'home-instagram'
                  : 'hero-slide'
          }
          slideNumber={
            cropConfig.target === 'collection'
              ? safeColIdx + 1
              : cropConfig.target === 'testimonial'
                ? safeTestIdx + 1
                : cropConfig.target === 'instagram'
                  ? safeIgIdx + 1
                  : safeIdx + 1
          }
          slideBadge={currentSlide.badge}
          slideTitleLines={previewTitleLines}
          slideSubtitle={currentSlide.subtitle}
          primaryBtnText={buttonsForm.primaryBtnText}
          secondaryBtnText={buttonsForm.secondaryBtnText}
          metrics={metrics}
          collectionBadge={currentCol.imageBadge}
          collectionCaption={currentCol.imageText}
          onCancel={() => setCropConfig(null)}
          onApply={handleApplyCrop}
        />
      )}
    </form>
  );
};

export const AdminEditHomePageSkeleton = () => (
  <div className="aehp-page" aria-label="Loading Home Page editor...">
    <div className="aehp-header-card">
      <div className="aehp-header-left">
        <div className="aehp-skel-bone" style={{ width: 44, height: 44, borderRadius: 12 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <div className="aehp-skel-bone" style={{ width: 170, height: 24 }} />
          <div className="aehp-skel-bone" style={{ width: 310, height: 12 }} />
        </div>
      </div>
    </div>

    <div style={{ display: 'flex', gap: 10 }}>
      <div className="aehp-skel-bone aehp-skel-rose" style={{ width: 145, height: 40, borderRadius: 12 }} />
      <div className="aehp-skel-bone" style={{ width: 185, height: 40, borderRadius: 12 }} />
    </div>

    <div className="aehp-preview-card">
      <div className="aehp-skel-bone" style={{ width: '100%', height: 230, borderRadius: 16 }} />
    </div>

    <div className="aehp-editor-grid">
      <div className="aehp-card" style={{ gap: 14 }}>
        <div className="aehp-skel-bone" style={{ width: 140, height: 20 }} />
        <div className="aehp-skel-bone" style={{ width: '100%', height: 76, borderRadius: 12 }} />
        <div className="aehp-skel-bone" style={{ width: '100%', height: 42, borderRadius: 11 }} />
        <div className="aehp-skel-bone" style={{ width: '100%', height: 84, borderRadius: 11 }} />
      </div>
      <div className="aehp-card" style={{ gap: 14 }}>
        <div className="aehp-skel-bone" style={{ width: 160, height: 20 }} />
        <div className="aehp-skel-bone" style={{ width: '100%', height: 42, borderRadius: 11 }} />
        <div className="aehp-skel-bone" style={{ width: '100%', height: 42, borderRadius: 11 }} />
        <div className="aehp-skel-bone" style={{ width: '100%', height: 42, borderRadius: 11 }} />
      </div>
    </div>
  </div>
);

export default AdminEditHomePage;
