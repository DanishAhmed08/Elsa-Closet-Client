import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Check,
  ExternalLink,
  Layers,
  ArrowUp,
  ArrowDown,
  Upload,
  RotateCcw,
  Image as ImageIcon,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react';
import defaultHeroBg from '../../assets/About Bg.PNG';
import defaultDiscountBg from '../../assets/bg1.PNG';
import defaultBottomBg from '../../assets/About Bg 2.PNG';
import './AdminEditPages.css';
import { LIMITS, clampText } from '../../utils/validation';
import { API_BASE_URL } from '../../config/api';

const API_BASE = API_BASE_URL;

const ALL_SORT_CHOICES = [
  'Featured',
  'Top Rated',
  'Newest First',
  'Price: Low to High',
  'Price: High to Low'
];

const DEFAULT_FILTER_CONFIG = {
  showTopCategoryPills: true,
  showCategories: true,
  categories: [
    'Formal Wear',
    'Casual Wear',
    'Eastern Wear',
    'Western Wear',
    'Bridal Wear',
    'Unstitched'
  ],
  showPriceRange: true,
  priceMin: 0,
  priceMax: 50000,
  priceStep: 1000,
  showSizes: true,
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  showColors: true,
  colors: [
    { id: 'cream', name: 'Soft Ivory', hex: '#EAD9C9' },
    { id: 'peach', name: 'Warm Blush', hex: '#E6BFA9' },
    { id: 'rose', name: 'Dusty Rose', hex: '#B76E69' },
    { id: 'berry', name: 'Terracotta', hex: '#A15C55' },
    { id: 'brown', name: 'Chestnut', hex: '#69443A' },
    { id: 'black', name: 'Deep Espresso', hex: '#281F1D' }
  ],
  showSortBy: true,
  sortOptions: [...ALL_SORT_CHOICES],
  defaultSort: 'Featured'
};

const cloneFilterConfig = (fc) => {
  const src = fc && typeof fc === 'object' ? fc : {};
  return {
    showTopCategoryPills: src.showTopCategoryPills !== false,
    showCategories: src.showCategories !== false,
    categories: Array.isArray(src.categories) ? [...src.categories] : [...DEFAULT_FILTER_CONFIG.categories],
    showPriceRange: src.showPriceRange !== false,
    priceMin: Number(src.priceMin ?? 0),
    priceMax: Number(src.priceMax ?? 50000),
    priceStep: Number(src.priceStep ?? 1000),
    showSizes: src.showSizes !== false,
    sizes: Array.isArray(src.sizes) ? [...src.sizes] : [...DEFAULT_FILTER_CONFIG.sizes],
    showColors: src.showColors !== false,
    colors: Array.isArray(src.colors)
      ? src.colors.map((c) => ({ ...c }))
      : DEFAULT_FILTER_CONFIG.colors.map((c) => ({ ...c })),
    showSortBy: src.showSortBy !== false,
    sortOptions: Array.isArray(src.sortOptions) && src.sortOptions.length > 0
      ? [...src.sortOptions]
      : [...DEFAULT_FILTER_CONFIG.sortOptions],
    defaultSort: src.defaultSort || 'Featured'
  };
};

const previewSlug = (name = '') =>
  String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-') || 'new-collection';

const notifyNavbarRefresh = () => {
  window.dispatchEvent(new Event('shop-pages-updated'));
};

const emptyImageDraft = () => ({
  heroFile: null,
  heroPreview: '',
  clearHero: false,
  discountFile: null,
  discountPreview: '',
  clearDiscount: false,
  bottomFile: null,
  bottomPreview: '',
  clearBottom: false
});

const AdminEditPages = () => {
  const [pages, setPages] = useState([]);
  const [edits, setEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [expandedFilterIds, setExpandedFilterIds] = useState({});

  // Temporary inline add inputs per pageId
  const [catInputs, setCatInputs] = useState({});
  const [sizeInputs, setSizeInputs] = useState({});
  const [colorInputs, setColorInputs] = useState({}); // { [id]: { name, hex } }

  // New Page Form state
  const [newName, setNewName] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newBanners, setNewBanners] = useState({
    heroFile: null,
    heroPreview: '',
    discountFile: null,
    discountPreview: '',
    bottomFile: null,
    bottomPreview: ''
  });
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const syncEditsState = (list) => {
    const map = {};
    list.forEach((p) => {
      map[p._id] = {
        name: p.name,
        subtitle: p.subtitle || '',
        filterConfig: cloneFilterConfig(p.filterConfig),
        ...emptyImageDraft()
      };
    });
    setEdits(map);
  };

  const fetchPages = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/api/admin/shop-pages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPages(data.pages || []);
        syncEditsState(data.pages || []);
      }
    } catch (err) {
      console.error('Failed to load shop pages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4000);
  };

  // Helper to mutate filterConfig for a page
  const updateFilterConfig = (pageId, updater) => {
    setEdits((prev) => {
      const cur = prev[pageId];
      if (!cur) return prev;
      const nextFc = updater(cloneFilterConfig(cur.filterConfig));
      return {
        ...prev,
        [pageId]: {
          ...cur,
          filterConfig: nextFc
        }
      };
    });
  };

  const handleSelectPageImage = (pageId, fieldPrefix, file) => {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setEdits((prev) => {
      const cur = prev[pageId] || {};
      const capKey = fieldPrefix.charAt(0).toUpperCase() + fieldPrefix.slice(1);
      return {
        ...prev,
        [pageId]: {
          ...cur,
          [`${fieldPrefix}File`]: file,
          [`${fieldPrefix}Preview`]: previewUrl,
          [`clear${capKey}`]: false
        }
      };
    });
  };

  const handleResetPageImage = (pageId, fieldPrefix) => {
    const capKey = fieldPrefix.charAt(0).toUpperCase() + fieldPrefix.slice(1);
    setEdits((prev) => {
      const cur = prev[pageId] || {};
      return {
        ...prev,
        [pageId]: {
          ...cur,
          [`${fieldPrefix}File`]: null,
          [`${fieldPrefix}Preview`]: '',
          [`clear${capKey}`]: true
        }
      };
    });
  };

  // Save page name, subtitle, banner images, & filterConfig
  const handleSavePage = async (page) => {
    const draft = edits[page._id];
    if (!draft || !draft.name.trim()) {
      showToast('error', 'Page name cannot be empty.');
      return;
    }

    try {
      setSavingId(page._id);
      const token = localStorage.getItem('token');
      const fd = new FormData();
      fd.append('name', draft.name.trim());
      fd.append('subtitle', draft.subtitle.trim());
      fd.append('filterConfig', JSON.stringify(draft.filterConfig));

      if (draft.heroFile) fd.append('heroImage', draft.heroFile);
      if (draft.clearHero) fd.append('clearHeroImage', 'true');

      if (draft.discountFile) fd.append('discountImage', draft.discountFile);
      if (draft.clearDiscount) fd.append('clearDiscountImage', 'true');

      if (draft.bottomFile) fd.append('bottomBannerImage', draft.bottomFile);
      if (draft.clearBottom) fd.append('clearBottomBannerImage', 'true');

      const res = await fetch(`${API_BASE}/api/admin/shop-pages/${page._id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update page');
      }
      setPages(data.pages || []);
      syncEditsState(data.pages || []);
      notifyNavbarRefresh();
      showToast('success', `Saved changes for "${draft.name.trim()}"!`);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= pages.length) return;

    const current = pages[index];
    const target = pages[targetIdx];
    const token = localStorage.getItem('token');

    try {
      await Promise.all([
        fetch(`${API_BASE}/api/admin/shop-pages/${current._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ order: target.order ?? targetIdx })
        }),
        fetch(`${API_BASE}/api/admin/shop-pages/${target._id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ order: current.order ?? index })
        })
      ]);
      await fetchPages();
      notifyNavbarRefresh();
    } catch {
      showToast('error', 'Failed to reorder pages');
    }
  };

  const handleAddPage = async (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      showToast('error', 'Please enter a Shop dropdown page name.');
      return;
    }

    try {
      setAdding(true);
      const token = localStorage.getItem('token');
      const fd = new FormData();
      fd.append('name', newName.trim());
      fd.append('subtitle', newSubtitle.trim());
      if (newBanners.heroFile) fd.append('heroImage', newBanners.heroFile);
      if (newBanners.discountFile) fd.append('discountImage', newBanners.discountFile);
      if (newBanners.bottomFile) fd.append('bottomBannerImage', newBanners.bottomFile);

      const res = await fetch(`${API_BASE}/api/admin/shop-pages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to add page');
      }
      setPages(data.pages || []);
      syncEditsState(data.pages || []);
      setNewName('');
      setNewSubtitle('');
      setNewBanners({
        heroFile: null,
        heroPreview: '',
        discountFile: null,
        discountPreview: '',
        bottomFile: null,
        bottomPreview: ''
      });
      notifyNavbarRefresh();
      showToast('success', data.message || 'New page added to Shop dropdown!');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleDeletePage = async (page) => {
    if (pages.length <= 1) {
      showToast('error', 'At least one page must remain in the Shop dropdown.');
      return;
    }
    if (!window.confirm(`Delete "${page.name}" completely? This will remove the page from the database, disable its URL, and unlink it from products.`)) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/api/admin/shop-pages/${page._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to remove page');
      }
      setPages(data.pages || []);
      syncEditsState(data.pages || []);
      notifyNavbarRefresh();
      showToast('success', data.message || 'Page removed from Shop dropdown.');
    } catch (err) {
      showToast('error', err.message);
    }
  };

  return (
    <div className="adm-ep-wrapper">
      {feedback.text && (
        <div className={`adm-ep-alert ${feedback.type}`}>{feedback.text}</div>
      )}

      <div className="adm-ep-layout">
        {/* Left: Manage Existing Shop Dropdown Pages, Banners & Filters */}
        <div className="adm-ep-card">
          <div className="adm-ep-header">
            <div>
              <p className="adm-ep-tag">PRODUCT &amp; COLLECTION PAGES</p>
              <h2 className="adm-ep-title">
                Shop Dropdown <span className="adm-ep-title-italic">Pages</span>
              </h2>
              <p className="adm-ep-sub">
                Rename pages, customize banners, and configure Category, Price Range, Size, Color &amp; Sort filters per page.
              </p>
            </div>
            <Layers size={20} color="#B76E69" />
          </div>

          <div className="adm-ep-preview-bar">
            <span className="adm-ep-preview-label">Navbar Shop ▾</span>
            {loading ? (
              [92, 86, 88].map((w, idx) => (
                <span key={`ep-pill-skel-${idx}`} className="adm-ep-skel-bone" style={{ width: w, height: 26, borderRadius: 9999 }} />
              ))
            ) : (
              pages.map((p) => (
                <Link key={p._id} to={p.path} className="adm-ep-preview-pill">
                  {edits[p._id]?.name || p.name}
                </Link>
              ))
            )}
          </div>

          {loading ? (
            <div className="adm-ep-list">
              {[1, 2, 3].map((idx) => (
                <div key={`ep-card-skel-${idx}`} className="adm-ep-item">
                  <div className="adm-ep-item-top">
                    <span className="adm-ep-skel-bone" style={{ flex: 1, height: 38, borderRadius: 10 }} />
                    <div className="adm-ep-actions">
                      {[1, 2, 3, 4].map((b) => (
                        <span key={b} className="adm-ep-skel-bone" style={{ width: 30, height: 30, borderRadius: 8 }} />
                      ))}
                    </div>
                  </div>
                  <span className="adm-ep-skel-bone" style={{ width: '100%', height: 34, borderRadius: 10, marginTop: 10 }} />
                  <div className="adm-ep-banners-grid" style={{ marginTop: 14 }}>
                    {[1, 2, 3].map((b) => (
                      <span key={b} className="adm-ep-skel-bone" style={{ width: '100%', height: 96, borderRadius: 12 }} />
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
                    <span className="adm-ep-skel-bone" style={{ width: 128, height: 32, borderRadius: 9999 }} />
                    <span className="adm-ep-skel-bone" style={{ width: 112, height: 32, borderRadius: 9999 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="adm-ep-list">
              {pages.map((page, idx) => {
                const draft = edits[page._id] || {
                  name: page.name,
                  subtitle: page.subtitle || '',
                  filterConfig: cloneFilterConfig(page.filterConfig),
                  ...emptyImageDraft()
                };

                const fc = draft.filterConfig;
                const isFilterExpanded = Boolean(expandedFilterIds[page._id]);

                const hasTextChange =
                  draft.name.trim() !== page.name ||
                  draft.subtitle.trim() !== (page.subtitle || '');

                const hasImageChange =
                  Boolean(draft.heroFile) ||
                  draft.clearHero ||
                  Boolean(draft.discountFile) ||
                  draft.clearDiscount ||
                  Boolean(draft.bottomFile) ||
                  draft.clearBottom;

                const hasFilterChange =
                  JSON.stringify(fc) !== JSON.stringify(cloneFilterConfig(page.filterConfig));

                const hasChanges = hasTextChange || hasImageChange || hasFilterChange;

                const effectiveHeroSrc = draft.clearHero
                  ? defaultHeroBg
                  : draft.heroPreview || page.heroImage || defaultHeroBg;
                const effectiveDiscountSrc = draft.clearDiscount
                  ? defaultDiscountBg
                  : draft.discountPreview || page.discountImage || defaultDiscountBg;
                const effectiveBottomSrc = draft.clearBottom
                  ? defaultBottomBg
                  : draft.bottomPreview || page.bottomBannerImage || defaultBottomBg;

                const isHeroCustom = !draft.clearHero && Boolean(draft.heroPreview || page.heroImage);
                const isDiscountCustom = !draft.clearDiscount && Boolean(draft.discountPreview || page.discountImage);
                const isBottomCustom = !draft.clearBottom && Boolean(draft.bottomPreview || page.bottomBannerImage);

                const newCatVal = catInputs[page._id] || '';
                const newSizeVal = sizeInputs[page._id] || '';
                const newColorDraft = colorInputs[page._id] || { name: '', hex: '#B76E69' };

                return (
                  <div key={page._id} className="adm-ep-item">
                    <div className="adm-ep-item-top">
                      <input
                        type="text"
                        className="adm-ep-name-input"
                        value={draft.name}
                        placeholder="Dropdown Page Name"
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [page._id]: { ...draft, name: clampText(e.target.value, LIMITS.SHOP_PAGE_NAME_MAX) }
                          }))
                        }
                        maxLength={LIMITS.SHOP_PAGE_NAME_MAX}
                      />

                      <div className="adm-ep-actions">
                        <button
                          type="button"
                          className="adm-ep-icon-btn"
                          onClick={() => handleMoveOrder(idx, -1)}
                          disabled={idx === 0}
                          title="Move Up"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="adm-ep-icon-btn"
                          onClick={() => handleMoveOrder(idx, 1)}
                          disabled={idx === pages.length - 1}
                          title="Move Down"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <Link
                          to={page.path}
                          className="adm-ep-icon-btn"
                          title="Open Page"
                        >
                          <ExternalLink size={13} />
                        </Link>
                        <button
                          type="button"
                          className="adm-ep-icon-btn danger"
                          onClick={() => handleDeletePage(page)}
                          disabled={pages.length <= 1}
                          title="Remove from Shop Dropdown"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      className="adm-ep-subtitle-input"
                      value={draft.subtitle}
                      placeholder="Collection subtitle shown on banner..."
                      onChange={(e) =>
                        setEdits((prev) => ({
                          ...prev,
                          [page._id]: { ...draft, subtitle: clampText(e.target.value, LIMITS.SHOP_PAGE_SUBTITLE_MAX) }
                        }))
                      }
                      maxLength={LIMITS.SHOP_PAGE_SUBTITLE_MAX}
                    />

                    {/* 3 Page Banner Images Editor */}
                    <div className="adm-ep-banners-grid">
                      <div className="adm-ep-banner-box">
                        <div className="adm-ep-banner-thumb-wrap">
                          <img src={effectiveHeroSrc} alt="Hero Banner" />
                          <span className={`adm-ep-banner-tag ${isHeroCustom ? 'custom' : ''}`}>
                            {isHeroCustom ? 'Custom' : 'Default'}
                          </span>
                        </div>
                        <span className="adm-ep-banner-name">Hero Image</span>
                        <div className="adm-ep-banner-btns">
                          <label className="adm-ep-upload-mini">
                            <Upload size={11} />
                            <span>Change</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                handleSelectPageImage(page._id, 'hero', e.target.files?.[0]);
                                e.target.value = '';
                              }}
                              style={{ display: 'none' }}
                            />
                          </label>
                          {isHeroCustom && (
                            <button
                              type="button"
                              className="adm-ep-reset-mini"
                              onClick={() => handleResetPageImage(page._id, 'hero')}
                              title="Reset to default hero image"
                            >
                              <RotateCcw size={11} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="adm-ep-banner-box">
                        <div className="adm-ep-banner-thumb-wrap">
                          <img src={effectiveDiscountSrc} alt="Discount Card" />
                          <span className={`adm-ep-banner-tag ${isDiscountCustom ? 'custom' : ''}`}>
                            {isDiscountCustom ? 'Custom' : 'Default'}
                          </span>
                        </div>
                        <span className="adm-ep-banner-name">Discount Card</span>
                        <div className="adm-ep-banner-btns">
                          <label className="adm-ep-upload-mini">
                            <Upload size={11} />
                            <span>Change</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                handleSelectPageImage(page._id, 'discount', e.target.files?.[0]);
                                e.target.value = '';
                              }}
                              style={{ display: 'none' }}
                            />
                          </label>
                          {isDiscountCustom && (
                            <button
                              type="button"
                              className="adm-ep-reset-mini"
                              onClick={() => handleResetPageImage(page._id, 'discount')}
                              title="Reset to default discount image"
                            >
                              <RotateCcw size={11} />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="adm-ep-banner-box">
                        <div className="adm-ep-banner-thumb-wrap">
                          <img src={effectiveBottomSrc} alt="Elevate Your Wardrobe" />
                          <span className={`adm-ep-banner-tag ${isBottomCustom ? 'custom' : ''}`}>
                            {isBottomCustom ? 'Custom' : 'Default'}
                          </span>
                        </div>
                        <span className="adm-ep-banner-name">Elevate Wardrobe</span>
                        <div className="adm-ep-banner-btns">
                          <label className="adm-ep-upload-mini">
                            <Upload size={11} />
                            <span>Change</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                handleSelectPageImage(page._id, 'bottom', e.target.files?.[0]);
                                e.target.value = '';
                              }}
                              style={{ display: 'none' }}
                            />
                          </label>
                          {isBottomCustom && (
                            <button
                              type="button"
                              className="adm-ep-reset-mini"
                              onClick={() => handleResetPageImage(page._id, 'bottom')}
                              title="Reset to default wardrobe banner"
                            >
                              <RotateCcw size={11} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Per-Page Filteration & Sort By Toggle Row */}
                    <div className="adm-ep-item-bottom">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="adm-ep-route-pill">{page.path}</span>
                        <button
                          type="button"
                          className={`adm-ep-filter-toggle-btn ${isFilterExpanded ? 'open' : ''}`}
                          onClick={() =>
                            setExpandedFilterIds((prev) => ({
                              ...prev,
                              [page._id]: !prev[page._id]
                            }))
                          }
                        >
                          <SlidersHorizontal size={12} />
                          <span>Filters &amp; Sort</span>
                          {isFilterExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                      </div>

                      {hasChanges && (
                        <button
                          type="button"
                          className="adm-ep-save-row-btn"
                          onClick={() => handleSavePage(page)}
                          disabled={savingId === page._id}
                        >
                          <Check size={13} />
                          <span>{savingId === page._id ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                      )}
                    </div>

                    {/* Expanded Per-Page Filteration Editor */}
                    {isFilterExpanded && (
                      <div className="adm-ep-filter-panel">
                        {/* 1. Categories Filter Config */}
                        <div className="adm-ep-fsection">
                          <div className="adm-ep-fsection-head">
                            <label className="adm-ep-fcheck">
                              <input
                                type="checkbox"
                                checked={fc.showCategories}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    showCategories: e.target.checked
                                  }))
                                }
                              />
                              <span>Categories Filter</span>
                            </label>

                            <label className="adm-ep-fcheck sub">
                              <input
                                type="checkbox"
                                checked={fc.showTopCategoryPills}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    showTopCategoryPills: e.target.checked
                                  }))
                                }
                              />
                              <span>Show Top Pills Bar</span>
                            </label>
                          </div>

                          <div className="adm-ep-chips-wrap">
                            {fc.categories.map((cat, cIdx) => (
                              <span key={`${cat}-${cIdx}`} className="adm-ep-chip">
                                <span>{cat}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateFilterConfig(page._id, (c) => ({
                                      ...c,
                                      categories: c.categories.filter((_, i) => i !== cIdx)
                                    }))
                                  }
                                  title="Remove category"
                                >
                                  <X size={11} />
                                </button>
                              </span>
                            ))}
                          </div>

                          <div className="adm-ep-inline-add">
                            <input
                              type="text"
                              placeholder="Add category (e.g. Festive Wear)..."
                              value={newCatVal}
                              onChange={(e) =>
                                setCatInputs((prev) => ({
                                  ...prev,
                                  [page._id]: clampText(e.target.value, LIMITS.PRODUCT_CATEGORY_MAX)
                                }))
                              }
                              maxLength={LIMITS.PRODUCT_CATEGORY_MAX}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const val = newCatVal.trim();
                                if (!val) return;
                                updateFilterConfig(page._id, (c) => ({
                                  ...c,
                                  categories: c.categories.includes(val)
                                    ? c.categories
                                    : [...c.categories, val]
                                }));
                                setCatInputs((prev) => ({ ...prev, [page._id]: '' }));
                              }}
                            >
                              <Plus size={12} /> Add
                            </button>
                          </div>
                        </div>

                        {/* 2. Price Range Filter Config */}
                        <div className="adm-ep-fsection">
                          <div className="adm-ep-fsection-head">
                            <label className="adm-ep-fcheck">
                              <input
                                type="checkbox"
                                checked={fc.showPriceRange}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    showPriceRange: e.target.checked
                                  }))
                                }
                              />
                              <span>Price Range Slider</span>
                            </label>
                          </div>

                          <div className="adm-ep-price-grid">
                            <div className="adm-ep-mini-field">
                              <label>Min (PKR)</label>
                              <input
                                type="number"
                                min="0"
                                max={LIMITS.PRODUCT_PRICE_MAX}
                                value={fc.priceMin}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    priceMin: Math.min(LIMITS.PRODUCT_PRICE_MAX, Math.max(0, Number(e.target.value) || 0))
                                  }))
                                }
                              />
                            </div>
                            <div className="adm-ep-mini-field">
                              <label>Max (PKR)</label>
                              <input
                                type="number"
                                min="1000"
                                max={LIMITS.PRODUCT_PRICE_MAX}
                                step="500"
                                value={fc.priceMax}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    priceMax: Math.min(LIMITS.PRODUCT_PRICE_MAX, Math.max(100, Number(e.target.value) || 50000))
                                  }))
                                }
                              />
                            </div>
                            <div className="adm-ep-mini-field">
                              <label>Step (PKR)</label>
                              <input
                                type="number"
                                min="100"
                                max="100000"
                                step="100"
                                value={fc.priceStep}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    priceStep: Math.min(100000, Math.max(100, Number(e.target.value) || 1000))
                                  }))
                                }
                              />
                            </div>
                          </div>
                        </div>

                        {/* 3. Size Filter Config */}
                        <div className="adm-ep-fsection">
                          <div className="adm-ep-fsection-head">
                            <label className="adm-ep-fcheck">
                              <input
                                type="checkbox"
                                checked={fc.showSizes}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    showSizes: e.target.checked
                                  }))
                                }
                              />
                              <span>Size Filter</span>
                            </label>
                          </div>

                          <div className="adm-ep-chips-wrap">
                            {fc.sizes.map((sz, sIdx) => (
                              <span key={`${sz}-${sIdx}`} className="adm-ep-chip">
                                <span>{sz}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateFilterConfig(page._id, (c) => ({
                                      ...c,
                                      sizes: c.sizes.filter((_, i) => i !== sIdx)
                                    }))
                                  }
                                  title="Remove size"
                                >
                                  <X size={11} />
                                </button>
                              </span>
                            ))}
                          </div>

                          <div className="adm-ep-inline-add">
                            <input
                              type="text"
                              placeholder="Add size (e.g. XXL or Free Size)..."
                              value={newSizeVal}
                              onChange={(e) =>
                                setSizeInputs((prev) => ({
                                  ...prev,
                                  [page._id]: clampText(e.target.value, LIMITS.PRODUCT_SIZE_LABEL_MAX)
                                }))
                              }
                              maxLength={LIMITS.PRODUCT_SIZE_LABEL_MAX}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const val = newSizeVal.trim();
                                if (!val) return;
                                updateFilterConfig(page._id, (c) => ({
                                  ...c,
                                  sizes: c.sizes.includes(val) ? c.sizes : [...c.sizes, val]
                                }));
                                setSizeInputs((prev) => ({ ...prev, [page._id]: '' }));
                              }}
                            >
                              <Plus size={12} /> Add
                            </button>
                          </div>
                        </div>

                        {/* 4. Color Filter Config */}
                        <div className="adm-ep-fsection">
                          <div className="adm-ep-fsection-head">
                            <label className="adm-ep-fcheck">
                              <input
                                type="checkbox"
                                checked={fc.showColors}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    showColors: e.target.checked
                                  }))
                                }
                              />
                              <span>Color Filter</span>
                            </label>
                          </div>

                          <div className="adm-ep-chips-wrap">
                            {fc.colors.map((col, colIdx) => (
                              <span key={`${col.id}-${colIdx}`} className="adm-ep-chip">
                                <span
                                  className="adm-ep-chip-swatch"
                                  style={{ backgroundColor: col.hex }}
                                />
                                <span>{col.name}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateFilterConfig(page._id, (c) => ({
                                      ...c,
                                      colors: c.colors.filter((_, i) => i !== colIdx)
                                    }))
                                  }
                                  title="Remove color"
                                >
                                  <X size={11} />
                                </button>
                              </span>
                            ))}
                          </div>

                          <div className="adm-ep-inline-add">
                            <input
                              type="color"
                              className="adm-ep-color-picker"
                              value={newColorDraft.hex}
                              onChange={(e) =>
                                setColorInputs((prev) => ({
                                  ...prev,
                                  [page._id]: { ...newColorDraft, hex: e.target.value }
                                }))
                              }
                            />
                            <input
                              type="text"
                              placeholder="Color name (e.g. Emerald)..."
                              value={newColorDraft.name}
                              onChange={(e) =>
                                setColorInputs((prev) => ({
                                  ...prev,
                                  [page._id]: {
                                    ...newColorDraft,
                                    name: clampText(e.target.value, LIMITS.PRODUCT_COLOR_NAME_MAX)
                                  }
                                }))
                              }
                              maxLength={LIMITS.PRODUCT_COLOR_NAME_MAX}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const cName = newColorDraft.name.trim();
                                if (!cName) return;
                                const cId = previewSlug(cName);
                                updateFilterConfig(page._id, (c) => ({
                                  ...c,
                                  colors: c.colors.some((x) => x.id === cId)
                                    ? c.colors
                                    : [...c.colors, { id: cId, name: cName, hex: newColorDraft.hex }]
                                }));
                                setColorInputs((prev) => ({
                                  ...prev,
                                  [page._id]: { name: '', hex: '#B76E69' }
                                }));
                              }}
                            >
                              <Plus size={12} /> Add
                            </button>
                          </div>
                        </div>

                        {/* 5. Sort By Config */}
                        <div className="adm-ep-fsection">
                          <div className="adm-ep-fsection-head">
                            <label className="adm-ep-fcheck">
                              <input
                                type="checkbox"
                                checked={fc.showSortBy}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    showSortBy: e.target.checked
                                  }))
                                }
                              />
                              <span>Sort By Dropdown</span>
                            </label>
                          </div>

                          <div className="adm-ep-sort-grid">
                            <div className="adm-ep-sort-checks">
                              {ALL_SORT_CHOICES.map((opt) => {
                                const checked = fc.sortOptions.includes(opt);
                                return (
                                  <label key={opt} className="adm-ep-fcheck sub">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) =>
                                        updateFilterConfig(page._id, (c) => {
                                          let nextOpts = e.target.checked
                                            ? [...c.sortOptions, opt]
                                            : c.sortOptions.filter((x) => x !== opt);
                                          if (nextOpts.length === 0) nextOpts = ['Featured'];
                                          return {
                                            ...c,
                                            sortOptions: nextOpts,
                                            defaultSort: nextOpts.includes(c.defaultSort)
                                              ? c.defaultSort
                                              : nextOpts[0]
                                          };
                                        })
                                      }
                                    />
                                    <span>{opt}</span>
                                  </label>
                                );
                              })}
                            </div>

                            <div className="adm-ep-mini-field">
                              <label>Default Sort</label>
                              <select
                                value={fc.defaultSort}
                                onChange={(e) =>
                                  updateFilterConfig(page._id, (c) => ({
                                    ...c,
                                    defaultSort: e.target.value
                                  }))
                                }
                              >
                                {fc.sortOptions.map((opt) => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Add New Shop Dropdown Page */}
        <div className="adm-ep-card">
          <div className="adm-ep-header">
            <div>
              <p className="adm-ep-tag">CREATE COLLECTION</p>
              <h2 className="adm-ep-title">
                Add New <span className="adm-ep-title-italic">Shop Page</span>
              </h2>
              <p className="adm-ep-sub">
                Creates a new dropdown item under &ldquo;Shop&rdquo; with customizable banner pictures &amp; filters.
              </p>
            </div>
          </div>

          <form className="adm-ep-form" onSubmit={handleAddPage}>
            <div className="adm-ep-field">
              <label>Page Name (Dropdown Label) *</label>
              <input
                type="text"
                className="adm-ep-input"
                placeholder="e.g. Festive Couture or Winter Velvet"
                value={newName}
                onChange={(e) => setNewName(clampText(e.target.value, LIMITS.SHOP_PAGE_NAME_MAX))}
                maxLength={LIMITS.SHOP_PAGE_NAME_MAX}
                required
              />
              {newName.trim() && (
                <span className="adm-ep-url-hint">
                  Page URL: <code>/shop/{previewSlug(newName)}</code>
                </span>
              )}
            </div>

            <div className="adm-ep-field">
              <label>Banner Subtitle (Optional)</label>
              <input
                type="text"
                className="adm-ep-input"
                placeholder="Discover timeless elegance in every stitch."
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(clampText(e.target.value, LIMITS.SHOP_PAGE_SUBTITLE_MAX))}
                maxLength={LIMITS.SHOP_PAGE_SUBTITLE_MAX}
              />
            </div>

            <div className="adm-ep-field">
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ImageIcon size={13} color="#B76E69" />
                <span>Custom Banner Images (Optional — uses default if blank)</span>
              </label>
              <div className="adm-ep-new-banners-grid">
                {[
                  { key: 'hero', label: 'Hero Image' },
                  { key: 'discount', label: 'Discount Img' },
                  { key: 'bottom', label: 'Wardrobe Img' }
                ].map((slot) => {
                  const preview = newBanners[`${slot.key}Preview`];
                  return (
                    <label key={slot.key} className="adm-ep-new-upload-box">
                      {preview ? (
                        <img src={preview} alt={slot.label} className="adm-ep-new-preview" />
                      ) : (
                        <Upload size={15} color="#B76E69" />
                      )}
                      <span>{preview ? 'Change' : slot.label}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setNewBanners((prev) => ({
                            ...prev,
                            [`${slot.key}File`]: file,
                            [`${slot.key}Preview`]: URL.createObjectURL(file)
                          }));
                          e.target.value = '';
                        }}
                        style={{ display: 'none' }}
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="adm-ep-add-btn"
              disabled={adding}
            >
              <Plus size={16} />
              <span>{adding ? 'Adding Page...' : 'Add Page to Shop Dropdown'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminEditPages;
