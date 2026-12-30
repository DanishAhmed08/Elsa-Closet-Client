import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Tag,
  Sparkles,
  Calendar,
  Users,
  Package,
  Pencil,
  Trash2,
  Copy,
  Check,
  ArrowLeft,
  Search,
  PauseCircle,
  PlayCircle,
  Globe,
  ImagePlus,
  ArrowRight,
  RotateCcw,
  Percent
} from 'lucide-react';
import adminCard1Bg from '../../assets/Admin Assets/Admin Card 1.PNG';
import adminCard2Bg from '../../assets/Admin Assets/Admin Card 2,4.PNG';
import defaultDealBg from '../../assets/bg1.png';
import './AdminCoupons.css';
import { LIMITS, clampText, sanitizeCouponInput } from '../../utils/validation';
import { API_BASE_URL } from '../../config/api';

const API_BASE = API_BASE_URL;

const toLocalDatetimeInput = (dateVal) => {
  const d = dateVal ? new Date(dateVal) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const addDaysToNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 0, 0);
  return toLocalDatetimeInput(d);
};

const getInitialFormState = () => ({
  code: '',
  description: '',
  discountType: 'percentage',
  discountValue: '15',
  minOrderAmount: '',
  maxDiscountAmount: '',
  appliesTo: 'all', // 'all' | 'selected'
  selectedProducts: [],
  validFrom: toLocalDatetimeInput(new Date()),
  expiresAt: addDaysToNow(15),
  usageLimit: '50',
  isUnlimited: false,
  isActive: true
});

const formatExpiryDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getExpiryCountdown = (iso) => {
  const diffMs = new Date(iso).getTime() - Date.now();
  if (diffMs <= 0) return { text: 'Expired', expired: true };
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return { text: `${days}d ${hours}h left`, expired: false };
  const mins = Math.max(1, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
  return { text: `${hours}h ${mins}m left`, expired: false };
};

const AdminCoupons = ({ globalSearchQuery = '' }) => {
  const [activeSubTab, setActiveSubTab] = useState('coupons'); // 'coupons' | 'sale'
  const [coupons, setCoupons] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(getInitialFormState());
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'paused' | 'expired'
  const [productSearch, setProductSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Shop Sale Banner & Store Discount Campaign State
  const [saleForm, setSaleForm] = useState({
    isActive: true,
    topText: 'Flat',
    discountPercent: 20,
    highlightText: '20% Off',
    subtitle: 'On Selected Items',
    buttonText: 'Shop the Deal',
    bannerImage: '',
    appliesTo: 'selected',
    selectedProducts: []
  });
  const [saleBannerFile, setSaleBannerFile] = useState(null);
  const [saleBannerPreview, setSaleBannerPreview] = useState('');
  const [removeSaleImage, setRemoveSaleImage] = useState(false);
  const [saleProductSearch, setSaleProductSearch] = useState('');
  const [savingSale, setSavingSale] = useState(false);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4200);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [cpnRes, prodRes, saleRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/coupons`, { headers }),
        fetch(`${API_BASE}/api/admin/products`, { headers }),
        fetch(`${API_BASE}/api/admin/sale`, { headers })
      ]);

      const [cpnData, prodData, saleData] = await Promise.all([
        cpnRes.json(),
        prodRes.json(),
        saleRes.json()
      ]);

      if (cpnRes.ok && cpnData.success) {
        setCoupons(cpnData.coupons || []);
      }
      if (prodRes.ok && prodData.success) {
        setProducts(prodData.products || []);
      }
      if (saleRes.ok && saleData.success && saleData.sale) {
        const s = saleData.sale;
        setSaleForm({
          isActive: Boolean(s.isActive),
          topText: s.topText || 'Flat',
          discountPercent: Number(s.discountPercent ?? 20),
          highlightText: s.highlightText || `${s.discountPercent ?? 20}% Off`,
          subtitle: s.subtitle || 'On Selected Items',
          buttonText: s.buttonText || 'Shop the Deal',
          bannerImage: s.bannerImage || '',
          appliesTo: s.appliesTo === 'all' ? 'all' : 'selected',
          selectedProducts: Array.isArray(s.selectedProducts) ? s.selectedProducts.map(String) : []
        });
        setSaleBannerFile(null);
        setSaleBannerPreview('');
        setRemoveSaleImage(false);
      }
    } catch (err) {
      console.error('Failed to load coupons:', err);
      showToast('error', 'Failed to load coupons & sale data from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const summary = useMemo(() => {
    const active = coupons.filter((c) => c.computedStatus === 'active').length;
    const expiredOrFull = coupons.filter(
      (c) => c.computedStatus === 'expired' || c.computedStatus === 'limit_reached'
    ).length;
    const totalRedemptions = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);
    return { total: coupons.length, active, expiredOrFull, totalRedemptions };
  }, [coupons]);

  const filteredCoupons = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    return coupons.filter((c) => {
      if (statusFilter === 'active' && c.computedStatus !== 'active') return false;
      if (statusFilter === 'paused' && c.computedStatus !== 'paused' && c.computedStatus !== 'scheduled') return false;
      if (statusFilter === 'expired' && c.computedStatus !== 'expired' && c.computedStatus !== 'limit_reached') return false;

      if (!q) return true;
      return (
        c.code?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        (c.selectedProducts || []).some((p) => p.title?.toLowerCase().includes(q))
      );
    });
  }, [coupons, statusFilter, globalSearchQuery]);

  const filteredPickerProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.fabric?.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormState(getInitialFormState());
    setProductSearch('');
    setViewMode('form');
  };

  const handleOpenEdit = (coupon) => {
    setEditingId(coupon._id);
    setFormState({
      code: coupon.code || '',
      description: coupon.description || '',
      discountType: coupon.discountType || 'percentage',
      discountValue: String(coupon.discountValue ?? ''),
      minOrderAmount: coupon.minOrderAmount ? String(coupon.minOrderAmount) : '',
      maxDiscountAmount: coupon.maxDiscountAmount ? String(coupon.maxDiscountAmount) : '',
      appliesTo: coupon.appliesTo === 'selected' ? 'selected' : 'all',
      selectedProducts: coupon.selectedProductIds || [],
      validFrom: toLocalDatetimeInput(coupon.validFrom || new Date()),
      expiresAt: toLocalDatetimeInput(coupon.expiresAt),
      usageLimit: coupon.usageLimit ? String(coupon.usageLimit) : '50',
      isUnlimited: coupon.usageLimit === null || coupon.usageLimit === undefined,
      isActive: coupon.isActive !== false
    });
    setProductSearch('');
    setViewMode('form');
  };

  const handleGenerateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rand = '';
    for (let i = 0; i < 4; i++) {
      rand += chars[Math.floor(Math.random() * chars.length)];
    }
    setFormState((prev) => ({ ...prev, code: `ELSA${rand}` }));
  };

  const handleToggleProductSelect = (productId) => {
    setFormState((prev) => {
      const exists = prev.selectedProducts.includes(productId);
      return {
        ...prev,
        selectedProducts: exists
          ? prev.selectedProducts.filter((id) => id !== productId)
          : [...prev.selectedProducts, productId]
      };
    });
  };

  const handleCopyCode = (coupon) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(coupon.code).catch(() => {});
    }
    setCopiedId(coupon._id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = formState.code.toUpperCase().replace(/\s+/g, '').trim();
    if (!cleanCode || cleanCode.length < 2) {
      showToast('error', 'Please enter a valid coupon code (min 2 characters).');
      return;
    }
    if (!formState.discountValue || Number(formState.discountValue) <= 0) {
      showToast('error', 'Please enter a valid discount value.');
      return;
    }
    if (formState.discountType === 'percentage' && Number(formState.discountValue) > 100) {
      showToast('error', 'Percentage discount cannot exceed 100%.');
      return;
    }
    if (formState.appliesTo === 'selected' && formState.selectedProducts.length === 0) {
      showToast('error', 'Please select at least 1 product for this coupon.');
      return;
    }
    if (!formState.expiresAt) {
      showToast('error', 'Please set an expiry date & time.');
      return;
    }
    if (!formState.isUnlimited && (!formState.usageLimit || Number(formState.usageLimit) < 1)) {
      showToast('error', 'Usage limit must be at least 1 person (or select Unlimited).');
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const url = editingId
        ? `${API_BASE}/api/admin/coupons/${editingId}`
        : `${API_BASE}/api/admin/coupons`;
      const method = editingId ? 'PUT' : 'POST';

      const payload = {
        code: cleanCode,
        description: formState.description.trim(),
        discountType: formState.discountType,
        discountValue: Number(formState.discountValue),
        minOrderAmount: formState.minOrderAmount !== '' ? Number(formState.minOrderAmount) : 0,
        maxDiscountAmount: formState.maxDiscountAmount !== '' ? Number(formState.maxDiscountAmount) : null,
        appliesTo: formState.appliesTo,
        selectedProducts: formState.appliesTo === 'selected' ? formState.selectedProducts : [],
        validFrom: formState.validFrom ? new Date(formState.validFrom).toISOString() : new Date().toISOString(),
        expiresAt: new Date(formState.expiresAt).toISOString(),
        isUnlimited: formState.isUnlimited,
        usageLimit: formState.isUnlimited ? null : Number(formState.usageLimit),
        isActive: formState.isActive
      };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save coupon');
      }

      if (editingId) {
        setCoupons((prev) => prev.map((c) => (c._id === editingId ? data.coupon : c)));
      } else {
        setCoupons((prev) => [data.coupon, ...prev]);
      }

      showToast('success', data.message || 'Coupon saved successfully!');
      setViewMode('list');
      setEditingId(null);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (coupon) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/api/admin/coupons/${coupon._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !coupon.isActive })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update status');
      }
      setCoupons((prev) => prev.map((c) => (c._id === coupon._id ? data.coupon : c)));
      showToast('success', `Coupon "${coupon.code}" ${data.coupon.isActive ? 'activated' : 'paused'}.`);
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDeleteCoupon = async (coupon) => {
    if (!window.confirm(`Remove coupon "${coupon.code}" permanently from database?`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/api/admin/coupons/${coupon._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to delete coupon');
      }
      setCoupons((prev) => prev.filter((c) => c._id !== coupon._id));
      showToast('success', data.message || `Coupon "${coupon.code}" deleted.`);
    } catch (err) {
      showToast('error', err.message);
    }
  };

  // Only available (in-stock) products can be included in the live Shop Sale Campaign
  const availableProducts = useMemo(
    () => products.filter((p) => Number(p.quantity || 0) > 0),
    [products]
  );

  const filteredSaleProducts = useMemo(() => {
    const q = saleProductSearch.trim().toLowerCase();
    if (!q) return availableProducts;
    return availableProducts.filter(
      (p) =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
    );
  }, [availableProducts, saleProductSearch]);

  const handleToggleSaleProduct = (prodId) => {
    const idStr = String(prodId);
    setSaleForm((prev) => {
      const exists = prev.selectedProducts.includes(idStr);
      return {
        ...prev,
        selectedProducts: exists
          ? prev.selectedProducts.filter((id) => id !== idStr)
          : [...prev.selectedProducts, idStr]
      };
    });
  };

  const handleSaleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('error', 'Please select a valid image file (JPG, PNG, WebP).');
      return;
    }
    setSaleBannerFile(file);
    setRemoveSaleImage(false);
    const reader = new FileReader();
    reader.onload = () => setSaleBannerPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveSaleCampaign = async (e) => {
    e.preventDefault();
    const pct = Number(saleForm.discountPercent);
    if (Number.isNaN(pct) || pct < 0 || pct > 90) {
      showToast('error', 'Discount percentage must be between 0% and 90%.');
      return;
    }
    if (saleForm.isActive && saleForm.appliesTo === 'selected' && saleForm.selectedProducts.length === 0) {
      showToast('error', 'Please select at least 1 available product or switch to "All Available Products".');
      return;
    }

    try {
      setSavingSale(true);
      const token = localStorage.getItem('token');
      const fd = new FormData();
      fd.append('isActive', String(Boolean(saleForm.isActive)));
      fd.append('topText', saleForm.topText.trim() || 'Flat');
      fd.append('discountPercent', String(pct));
      fd.append('highlightText', saleForm.highlightText.trim() || `${pct}% Off`);
      fd.append('subtitle', saleForm.subtitle.trim());
      fd.append('buttonText', saleForm.buttonText.trim() || 'Shop the Deal');
      fd.append('appliesTo', saleForm.appliesTo);
      fd.append('selectedProducts', JSON.stringify(saleForm.selectedProducts));
      fd.append('removeBannerImage', String(Boolean(removeSaleImage)));
      if (saleBannerFile) {
        fd.append('bannerImage', saleBannerFile);
      }

      const res = await fetch(`${API_BASE}/api/admin/sale`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update Shop Sale campaign');
      }

      const s = data.sale;
      setSaleForm({
        isActive: Boolean(s.isActive),
        topText: s.topText || 'Flat',
        discountPercent: Number(s.discountPercent ?? 20),
        highlightText: s.highlightText || `${s.discountPercent ?? 20}% Off`,
        subtitle: s.subtitle || 'On Selected Items',
        buttonText: s.buttonText || 'Shop the Deal',
        bannerImage: s.bannerImage || '',
        appliesTo: s.appliesTo === 'all' ? 'all' : 'selected',
        selectedProducts: Array.isArray(s.selectedProducts) ? s.selectedProducts.map(String) : []
      });
      setSaleBannerFile(null);
      setSaleBannerPreview('');
      setRemoveSaleImage(false);
      window.dispatchEvent(new Event('sale-campaign-updated'));
      showToast('success', data.message || 'Shop Sale banner & discount updated across all Shop pages!');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSavingSale(false);
    }
  };

  const effectiveSalePreviewBg =
    saleBannerPreview || (!removeSaleImage && saleForm.bannerImage) || defaultDealBg;

  const affectedAvailableCount =
    saleForm.appliesTo === 'all'
      ? availableProducts.length
      : saleForm.selectedProducts.filter((id) =>
          availableProducts.some((p) => String(p._id) === String(id))
        ).length;

  return (
    <div className="adm-cpn-wrapper">
      {feedback.text && (
        <div className={`adm-cpn-alert ${feedback.type}`}>
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Top Switcher between Coupons & Shop Sale Banner */}
      {viewMode !== 'form' && (
        <div className="adm-cpn-mode-tabs">
          <button
            type="button"
            className={`adm-cpn-mode-tab ${activeSubTab === 'coupons' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('coupons')}
          >
            <Tag size={15} />
            <span>Coupons</span>
            <span className="adm-cpn-mode-badge">{coupons.length}</span>
          </button>
          <button
            type="button"
            className={`adm-cpn-mode-tab ${activeSubTab === 'sale' ? 'active' : ''}`}
            onClick={() => setActiveSubTab('sale')}
          >
            <Sparkles size={15} />
            <span>Shop Sale Banner</span>
            <span className="adm-cpn-mode-badge">
              {saleForm.isActive ? `${saleForm.discountPercent}% Off` : 'Off'}
            </span>
          </button>
        </div>
      )}

      {activeSubTab === 'sale' && viewMode !== 'form' ? (
        /* ════════════════════════════════════════════════════════════════
           SHOP SALE BANNER & STORE DISCOUNT CAMPAIGN EDITOR
           ════════════════════════════════════════════════════════════════ */
        <form className="adm-sale-layout" onSubmit={handleSaveSaleCampaign}>
          {/* Left: Editor Form */}
          <div className="adm-sale-editor-card">
            <div className="adm-sale-header">
              <div>
                <h2 className="adm-cpn-heading">
                  Shop <span className="adm-cpn-heading-italic">Sale Banner &amp; Discount</span>
                </h2>
                <p className="adm-sale-sub">
                  Customize the promo card shown on every Shop page and apply a live percentage discount to all or selected available products.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={saleForm.isActive}
                className={`adm-sale-switch ${saleForm.isActive ? 'on' : ''}`}
                onClick={() => setSaleForm((p) => ({ ...p, isActive: !p.isActive }))}
                title={saleForm.isActive ? 'Sale is Active (click to turn off)' : 'Sale is Off (click to activate)'}
              >
                <span className="adm-sale-switch-thumb" />
              </button>
            </div>

            {/* Banner Image Upload */}
            <div className="adm-sale-section">
              <label className="adm-sale-label">Promo Card Background Image</label>
              <div className="adm-sale-img-controls">
                <label className="adm-sale-upload-btn">
                  <ImagePlus size={15} />
                  <span>{saleBannerFile ? 'Change Selected Image' : 'Upload New Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSaleImagePick}
                    style={{ display: 'none' }}
                  />
                </label>
                {(saleBannerPreview || (saleForm.bannerImage && !removeSaleImage)) && (
                  <button
                    type="button"
                    className="adm-sale-reset-btn"
                    onClick={() => {
                      setSaleBannerFile(null);
                      setSaleBannerPreview('');
                      setRemoveSaleImage(true);
                    }}
                  >
                    <RotateCcw size={14} />
                    <span>Use Default Image</span>
                  </button>
                )}
              </div>
            </div>

            {/* Editable Text + Discount Percentage */}
            <div className="adm-sale-grid">
              <div className="adm-sale-field">
                <label className="adm-sale-label">Top Line Text</label>
                <input
                  type="text"
                  className="adm-cpn-input"
                  placeholder="e.g. Flat"
                  value={saleForm.topText}
                  onChange={(e) =>
                    setSaleForm((p) => ({ ...p, topText: clampText(e.target.value, LIMITS.SALE_TOP_TEXT_MAX) }))
                  }
                  maxLength={LIMITS.SALE_TOP_TEXT_MAX}
                />
              </div>

              <div className="adm-sale-field">
                <label className="adm-sale-label">Discount Percentage (%)</label>
                <div className="adm-sale-pct-wrap">
                  <Percent size={14} className="adm-sale-pct-icon" />
                  <input
                    type="number"
                    min="0"
                    max="90"
                    className="adm-cpn-input adm-sale-pct-input"
                    value={saleForm.discountPercent}
                    onChange={(e) => {
                      const val = e.target.value;
                      const num = Math.min(90, Math.max(0, Number(val) || 0));
                      setSaleForm((p) => ({
                        ...p,
                        discountPercent: val === '' ? '' : num,
                        highlightText:
                          !p.highlightText || /^\d+%\s*Off$/i.test(p.highlightText.trim())
                            ? `${num}% Off`
                            : p.highlightText
                      }));
                    }}
                  />
                </div>
              </div>

              <div className="adm-sale-field">
                <label className="adm-sale-label">Main Highlight Text</label>
                <input
                  type="text"
                  className="adm-cpn-input"
                  placeholder="e.g. 20% Off"
                  value={saleForm.highlightText}
                  onChange={(e) =>
                    setSaleForm((p) => ({
                      ...p,
                      highlightText: clampText(e.target.value, LIMITS.SALE_HIGHLIGHT_TEXT_MAX)
                    }))
                  }
                  maxLength={LIMITS.SALE_HIGHLIGHT_TEXT_MAX}
                />
              </div>

              <div className="adm-sale-field">
                <label className="adm-sale-label">Subtitle Text</label>
                <input
                  type="text"
                  className="adm-cpn-input"
                  placeholder="e.g. On Selected Items"
                  value={saleForm.subtitle}
                  onChange={(e) =>
                    setSaleForm((p) => ({
                      ...p,
                      subtitle: clampText(e.target.value, LIMITS.SALE_SUBTITLE_MAX)
                    }))
                  }
                  maxLength={LIMITS.SALE_SUBTITLE_MAX}
                />
              </div>

              <div className="adm-sale-field full">
                <label className="adm-sale-label">Button Text</label>
                <input
                  type="text"
                  className="adm-cpn-input"
                  placeholder="e.g. Shop the Deal"
                  value={saleForm.buttonText}
                  onChange={(e) =>
                    setSaleForm((p) => ({
                      ...p,
                      buttonText: clampText(e.target.value, LIMITS.SALE_BUTTON_TEXT_MAX)
                    }))
                  }
                  maxLength={LIMITS.SALE_BUTTON_TEXT_MAX}
                />
              </div>
            </div>

            {/* Applies To: All Available Products vs Selected Available Products */}
            <div className="adm-sale-section">
              <label className="adm-sale-label">Apply {saleForm.discountPercent || 0}% Off To (Available Products Only)</label>
              <div className="adm-sale-scope-row">
                <button
                  type="button"
                  className={`adm-sale-scope-btn ${saleForm.appliesTo === 'all' ? 'active' : ''}`}
                  onClick={() =>
                    setSaleForm((p) => ({
                      ...p,
                      appliesTo: 'all',
                      subtitle: p.subtitle === 'On Selected Items' ? 'On All Products' : p.subtitle
                    }))
                  }
                >
                  <Globe size={15} />
                  <span>All Available Products ({availableProducts.length})</span>
                </button>
                <button
                  type="button"
                  className={`adm-sale-scope-btn ${saleForm.appliesTo === 'selected' ? 'active' : ''}`}
                  onClick={() =>
                    setSaleForm((p) => ({
                      ...p,
                      appliesTo: 'selected',
                      subtitle: p.subtitle === 'On All Products' ? 'On Selected Items' : p.subtitle
                    }))
                  }
                >
                  <Package size={15} />
                  <span>Selected Available Products ({saleForm.selectedProducts.length})</span>
                </button>
              </div>

              {saleForm.appliesTo === 'selected' && (
                <div className="adm-sale-picker-box">
                  <div className="adm-sale-picker-top">
                    <div className="adm-sale-picker-search">
                      <Search size={14} />
                      <input
                        type="text"
                        placeholder="Search available products..."
                        value={saleProductSearch}
                        onChange={(e) => setSaleProductSearch(clampText(e.target.value, LIMITS.SEARCH_MAX))}
                        maxLength={LIMITS.SEARCH_MAX}
                      />
                    </div>
                    <div className="adm-sale-picker-quick">
                      <button
                        type="button"
                        onClick={() =>
                          setSaleForm((p) => ({
                            ...p,
                            selectedProducts: availableProducts.map((item) => String(item._id))
                          }))
                        }
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => setSaleForm((p) => ({ ...p, selectedProducts: [] }))}
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {filteredSaleProducts.length === 0 ? (
                    <p className="adm-sale-empty-prods">
                      No available (in-stock) products found.
                    </p>
                  ) : (
                    <div className="adm-sale-prod-grid">
                      {filteredSaleProducts.map((prod) => {
                        const checked = saleForm.selectedProducts.includes(String(prod._id));
                        const regPrice = Number(prod.regularPrice || prod.price || 0);
                        const pct = Number(saleForm.discountPercent) || 0;
                        const salePreviewPrice = Math.max(1, Math.round(regPrice * (1 - pct / 100)));

                        return (
                          <label
                            key={prod._id}
                            className={`adm-sale-prod-item ${checked ? 'selected' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleSaleProduct(prod._id)}
                            />
                            {prod.images?.[0] && (
                              <img src={prod.images[0]} alt={prod.title} className="adm-sale-prod-thumb" />
                            )}
                            <div className="adm-sale-prod-meta">
                              <strong>{prod.title}</strong>
                              <span>
                                Stock: {prod.quantity} • PKR {regPrice.toLocaleString()}
                                {pct > 0 && checked && (
                                  <em> → PKR {salePreviewPrice.toLocaleString()}</em>
                                )}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="adm-sale-footer">
              <button type="submit" className="adm-cpn-add-btn" disabled={savingSale}>
                <Check size={16} />
                <span>{savingSale ? 'Saving Sale...' : 'Save Sale Banner & Discount'}</span>
              </button>
            </div>
          </div>

          {/* Right: Live Shop Sidebar Card Preview */}
          <aside className="adm-sale-preview-col">
            <div className="adm-sale-preview-wrapper">
              <span className="adm-sale-preview-badge">LIVE SHOP PREVIEW</span>
              <div
                className="adm-sale-live-card"
                style={{ backgroundImage: `url("${effectiveSalePreviewBg}")` }}
              >
                <div className="adm-sale-live-overlay" />
                <div className="adm-sale-live-content">
                  <h4 className="adm-sale-live-title">
                    {saleForm.topText || 'Flat'} <br />
                    <span className="adm-sale-live-percent">
                      {saleForm.highlightText || `${saleForm.discountPercent || 0}% Off`}
                    </span>
                  </h4>
                  <p className="adm-sale-live-sub">{saleForm.subtitle || 'On Selected Items'}</p>
                  <span className="adm-sale-live-btn">
                    <span>{saleForm.buttonText || 'Shop the Deal'}</span>
                    <ArrowRight size={13} />
                  </span>
                </div>
              </div>

              <div className="adm-sale-preview-summary">
                <div className="adm-sale-sum-row">
                  <span>Status</span>
                  <strong>{saleForm.isActive ? 'Live on All Shop Pages' : 'Hidden / Off'}</strong>
                </div>
                <div className="adm-sale-sum-row">
                  <span>Discount</span>
                  <strong>{saleForm.discountPercent || 0}% Off</strong>
                </div>
                <div className="adm-sale-sum-row">
                  <span>Available Products</span>
                  <strong>{affectedAvailableCount} item(s)</strong>
                </div>
              </div>
            </div>
          </aside>
        </form>
      ) : viewMode === 'form' ? (
        /* ════════════════════════════════════════════════════════════════
           CREATE / EDIT COUPON FORM
           ════════════════════════════════════════════════════════════════ */
        <form className="adm-cpn-form-container" onSubmit={handleSubmit}>
          <div className="adm-cpn-form-header">
            <button
              type="button"
              className="adm-cpn-back-btn"
              onClick={() => setViewMode('list')}
            >
              <ArrowLeft size={15} />
              <span>Back to Coupons &amp; Sale</span>
            </button>
            <h2 className="adm-cpn-heading">
              {editingId ? 'Edit' : 'Create'}{' '}
              <span className="adm-cpn-heading-italic">Coupon Code</span>
            </h2>
          </div>

          {/* 1. Code & Discount Settings */}
          <div className="adm-cpn-section">
            <h3 className="adm-cpn-section-title">
              <Tag size={17} color="#B76E69" />
              <span>Coupon Code &amp; Discount</span>
            </h3>

            <div className="adm-cpn-grid-3">
              <div className="adm-cpn-field">
                <label className="adm-cpn-label">Coupon Code *</label>
                <div className="adm-cpn-input-row">
                  <input
                    type="text"
                    className="adm-cpn-input adm-cpn-code-input"
                    placeholder="e.g. EID20"
                    value={formState.code}
                    onChange={(e) =>
                      setFormState({ ...formState, code: sanitizeCouponInput(e.target.value) })
                    }
                    maxLength={LIMITS.COUPON_CODE_MAX}
                    required
                  />
                  <button
                    type="button"
                    className="adm-cpn-gen-btn"
                    onClick={handleGenerateCode}
                    title="Generate Random Code"
                  >
                    <Sparkles size={14} />
                    <span>Auto</span>
                  </button>
                </div>
              </div>

              <div className="adm-cpn-field">
                <label className="adm-cpn-label">Discount Type *</label>
                <select
                  className="adm-cpn-select"
                  value={formState.discountType}
                  onChange={(e) => setFormState({ ...formState, discountType: e.target.value })}
                >
                  <option value="percentage">Percentage (% Off)</option>
                  <option value="fixed">Fixed Amount (PKR Off)</option>
                </select>
              </div>

              <div className="adm-cpn-field">
                <label className="adm-cpn-label">
                  Discount Value ({formState.discountType === 'percentage' ? '%' : 'PKR'}) *
                </label>
                <input
                  type="number"
                  min="1"
                  max={formState.discountType === 'percentage' ? '100' : String(LIMITS.COUPON_MAX_FIXED_DISCOUNT)}
                  className="adm-cpn-input"
                  placeholder={formState.discountType === 'percentage' ? 'e.g. 20' : 'e.g. 1500'}
                  value={formState.discountValue}
                  onChange={(e) => setFormState({ ...formState, discountValue: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="adm-cpn-grid-3">
              <div className="adm-cpn-field">
                <label className="adm-cpn-label">Minimum Order (PKR, Optional)</label>
                <input
                  type="number"
                  min="0"
                  max={LIMITS.COUPON_MAX_MIN_ORDER}
                  className="adm-cpn-input"
                  placeholder="e.g. 5000"
                  value={formState.minOrderAmount}
                  onChange={(e) => setFormState({ ...formState, minOrderAmount: e.target.value })}
                />
              </div>

              {formState.discountType === 'percentage' && (
                <div className="adm-cpn-field">
                  <label className="adm-cpn-label">Max Discount Cap (PKR, Optional)</label>
                  <input
                    type="number"
                    min="0"
                    max={LIMITS.COUPON_MAX_FIXED_DISCOUNT}
                    className="adm-cpn-input"
                    placeholder="e.g. 3000"
                    value={formState.maxDiscountAmount}
                    onChange={(e) => setFormState({ ...formState, maxDiscountAmount: e.target.value })}
                  />
                </div>
              )}

              <div className="adm-cpn-field">
                <label className="adm-cpn-label">Short Note / Campaign Label</label>
                <input
                  type="text"
                  className="adm-cpn-input"
                  placeholder="e.g. Eid Festive Launch Offer"
                  value={formState.description}
                  onChange={(e) =>
                    setFormState({ ...formState, description: clampText(e.target.value, LIMITS.COUPON_DESC_MAX) })
                  }
                  maxLength={LIMITS.COUPON_DESC_MAX}
                />
              </div>
            </div>
          </div>

          {/* 2. Product Applicability (All Products vs Selected Products) */}
          <div className="adm-cpn-section">
            <h3 className="adm-cpn-section-title">
              <Package size={17} color="#B76E69" />
              <span>Applicable Products</span>
            </h3>

            <div className="adm-cpn-scope-cards">
              <button
                type="button"
                className={`adm-cpn-scope-card ${formState.appliesTo === 'all' ? 'active' : ''}`}
                onClick={() => setFormState({ ...formState, appliesTo: 'all' })}
              >
                <Globe size={20} color="#B76E69" style={{ marginTop: 2, flexShrink: 0 }} />
                <div>
                  <strong>All Products</strong>
                  <span>Coupon applies to every product across Elsa Closet.</span>
                </div>
              </button>

              <button
                type="button"
                className={`adm-cpn-scope-card ${formState.appliesTo === 'selected' ? 'active' : ''}`}
                onClick={() => setFormState({ ...formState, appliesTo: 'selected' })}
              >
                <Package size={20} color="#B76E69" style={{ marginTop: 2, flexShrink: 0 }} />
                <div>
                  <strong>Selected Products Only</strong>
                  <span>Choose specific product(s) that this coupon works on.</span>
                </div>
              </button>
            </div>

            {formState.appliesTo === 'selected' && (
              <div className="adm-cpn-picker-box">
                <div className="adm-cpn-picker-top">
                  <div className="adm-cpn-picker-search">
                    <Search size={15} color="#8C7E77" />
                    <input
                      type="text"
                      placeholder="Search Elsa Closet products by title or category..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(clampText(e.target.value, LIMITS.SEARCH_MAX))}
                      maxLength={LIMITS.SEARCH_MAX}
                    />
                  </div>
                  <div className="adm-cpn-picker-tools">
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#9A524C' }}>
                      {formState.selectedProducts.length} selected
                    </span>
                    <button
                      type="button"
                      className="adm-cpn-mini-btn"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          selectedProducts: products.map((p) => p._id)
                        }))
                      }
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      className="adm-cpn-mini-btn"
                      onClick={() => setFormState((prev) => ({ ...prev, selectedProducts: [] }))}
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {products.length === 0 ? (
                  <p style={{ margin: '10px 4px', fontSize: '0.84rem', color: '#8C7E77' }}>
                    No products have been added in Admin → Products yet. Add products first to select them here, or switch to &ldquo;All Products&rdquo;.
                  </p>
                ) : (
                  <div className="adm-cpn-product-grid">
                    {filteredPickerProducts.map((prod) => {
                      const isSel = formState.selectedProducts.includes(prod._id);
                      return (
                        <button
                          key={prod._id}
                          type="button"
                          className={`adm-cpn-product-item ${isSel ? 'selected' : ''}`}
                          onClick={() => handleToggleProductSelect(prod._id)}
                        >
                          <img
                            src={prod.image}
                            alt={prod.title}
                            className="adm-cpn-product-thumb"
                          />
                          <div className="adm-cpn-product-meta">
                            <p className="adm-cpn-product-title">{prod.title}</p>
                            <span className="adm-cpn-product-sub">
                              {prod.category} • PKR {Number(prod.price || 0).toLocaleString()}
                            </span>
                          </div>
                          <span className="adm-cpn-check-circle">
                            {isSel && <Check size={12} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. Validity / Expiry & Usage Limit (Kitne Log Use Kar Sakte Hain) */}
          <div className="adm-cpn-section">
            <h3 className="adm-cpn-section-title">
              <Calendar size={17} color="#B76E69" />
              <span>Validity Period &amp; User Limit</span>
            </h3>

            <div className="adm-cpn-grid-3">
              <div className="adm-cpn-field">
                <label className="adm-cpn-label">Valid From</label>
                <input
                  type="datetime-local"
                  className="adm-cpn-input"
                  value={formState.validFrom}
                  onChange={(e) => setFormState({ ...formState, validFrom: e.target.value })}
                />
              </div>

              <div className="adm-cpn-field">
                <label className="adm-cpn-label">Expires On (Expiry Date &amp; Time) *</label>
                <input
                  type="datetime-local"
                  className="adm-cpn-input"
                  value={formState.expiresAt}
                  onChange={(e) => setFormState({ ...formState, expiresAt: e.target.value })}
                  required
                />
                <div className="adm-cpn-presets-row">
                  <button
                    type="button"
                    className="adm-cpn-preset-btn"
                    onClick={() => setFormState((p) => ({ ...p, expiresAt: addDaysToNow(7) }))}
                  >
                    +7 Days
                  </button>
                  <button
                    type="button"
                    className="adm-cpn-preset-btn"
                    onClick={() => setFormState((p) => ({ ...p, expiresAt: addDaysToNow(15) }))}
                  >
                    +15 Days
                  </button>
                  <button
                    type="button"
                    className="adm-cpn-preset-btn"
                    onClick={() => setFormState((p) => ({ ...p, expiresAt: addDaysToNow(30) }))}
                  >
                    +30 Days
                  </button>
                </div>
              </div>

              <div className="adm-cpn-field">
                <label className="adm-cpn-label">
                  <Users size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                  Usage Limit (Max People / Uses) *
                </label>
                <input
                  type="number"
                  min="1"
                  max={LIMITS.COUPON_MAX_USAGE_LIMIT}
                  className="adm-cpn-input"
                  placeholder="e.g. 50"
                  disabled={formState.isUnlimited}
                  value={formState.isUnlimited ? '' : formState.usageLimit}
                  onChange={(e) => setFormState({ ...formState, usageLimit: e.target.value })}
                  required={!formState.isUnlimited}
                />
                <label className="adm-cpn-check-label">
                  <input
                    type="checkbox"
                    checked={formState.isUnlimited}
                    onChange={(e) => setFormState({ ...formState, isUnlimited: e.target.checked })}
                  />
                  <span>Unlimited uses (no user cap)</span>
                </label>
              </div>
            </div>

            <label className="adm-cpn-check-label">
              <input
                type="checkbox"
                checked={formState.isActive}
                onChange={(e) => setFormState({ ...formState, isActive: e.target.checked })}
              />
              <span>Coupon is Active immediately</span>
            </label>
          </div>

          <div className="adm-cpn-form-footer">
            <button
              type="button"
              className="adm-cpn-cancel-btn"
              onClick={() => setViewMode('list')}
            >
              Cancel
            </button>
            <button type="submit" className="adm-cpn-add-btn" disabled={saving}>
              <Check size={16} />
              <span>{saving ? 'Saving...' : editingId ? 'Update Coupon' : 'Create Coupon'}</span>
            </button>
          </div>
        </form>
      ) : (
        /* ════════════════════════════════════════════════════════════════
           COUPONS LIST VIEW
           ════════════════════════════════════════════════════════════════ */
        <>
          <section className="adm-cpn-kpi-grid">
            <div className="adm-cpn-kpi-card" style={{ backgroundImage: `url("${adminCard1Bg}")` }}>
              <p className="adm-cpn-kpi-label">Total Coupons</p>
              <div className="adm-cpn-kpi-val">
                {loading ? <span className="adm-cpn-skel-bone" style={{ width: 48, height: 30 }} /> : summary.total}
              </div>
              <p className="adm-cpn-kpi-sub">All created codes</p>
            </div>
            <div className="adm-cpn-kpi-card" style={{ backgroundImage: `url("${adminCard2Bg}")` }}>
              <p className="adm-cpn-kpi-label">Active Now</p>
              <div className="adm-cpn-kpi-val">
                {loading ? <span className="adm-cpn-skel-bone" style={{ width: 48, height: 30 }} /> : summary.active}
              </div>
              <p className="adm-cpn-kpi-sub">Live &amp; redeemable</p>
            </div>
            <div className="adm-cpn-kpi-card">
              <p className="adm-cpn-kpi-label">Expired / Full</p>
              <div className="adm-cpn-kpi-val">
                {loading ? <span className="adm-cpn-skel-bone" style={{ width: 48, height: 30 }} /> : summary.expiredOrFull}
              </div>
              <p className="adm-cpn-kpi-sub">Ended campaigns</p>
            </div>
            <div className="adm-cpn-kpi-card" style={{ backgroundImage: `url("${adminCard2Bg}")` }}>
              <p className="adm-cpn-kpi-label">Total Redemptions</p>
              <div className="adm-cpn-kpi-val">
                {loading ? <span className="adm-cpn-skel-bone" style={{ width: 56, height: 30 }} /> : summary.totalRedemptions}
              </div>
              <p className="adm-cpn-kpi-sub">Times used by customers</p>
            </div>
          </section>

          <div className="adm-cpn-toolbar">
            <div className="adm-cpn-toolbar-left">
              <h2 className="adm-cpn-heading">
                Elsa Closet <span className="adm-cpn-heading-italic">Coupons &amp; Sale</span>
              </h2>
              <div className="adm-cpn-filter-pills">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'active', label: 'Active' },
                  { key: 'paused', label: 'Paused' },
                  { key: 'expired', label: 'Expired / Full' }
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`adm-cpn-filter-pill ${statusFilter === f.key ? 'active' : ''}`}
                    onClick={() => setStatusFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="adm-cpn-add-btn"
              onClick={handleOpenCreate}
            >
              <Plus size={16} />
              <span>Add New Coupon</span>
            </button>
          </div>

          <div className="adm-cpn-table-card">
            {loading ? (
              <div className="adm-cpn-table-scroll">
                <table className="adm-cpn-table">
                  <thead>
                    <tr>
                      <th>Coupon Code</th>
                      <th>Discount</th>
                      <th>Applies To</th>
                      <th>Validity / Expiry</th>
                      <th>Usage Limit</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[1, 2, 3, 4, 5].map((idx) => (
                      <tr key={`cpn-skel-${idx}`}>
                        <td><span className="adm-cpn-skel-bone" style={{ width: 118, height: 30 }} /></td>
                        <td><span className="adm-cpn-skel-bone" style={{ width: 84, height: 18 }} /></td>
                        <td><span className="adm-cpn-skel-bone" style={{ width: 110, height: 24, borderRadius: 9999 }} /></td>
                        <td><span className="adm-cpn-skel-bone" style={{ width: 135, height: 18 }} /></td>
                        <td><span className="adm-cpn-skel-bone" style={{ width: 105, height: 18 }} /></td>
                        <td><span className="adm-cpn-skel-bone" style={{ width: 70, height: 24, borderRadius: 9999 }} /></td>
                        <td>
                          <div style={{ display: 'flex', gap: 7 }}>
                            <span className="adm-cpn-skel-bone" style={{ width: 30, height: 30 }} />
                            <span className="adm-cpn-skel-bone" style={{ width: 30, height: 30 }} />
                            <span className="adm-cpn-skel-bone" style={{ width: 30, height: 30 }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : filteredCoupons.length === 0 ? (
              <div className="adm-cpn-empty">
                <Tag size={36} color="#B76E69" />
                <h4>No Coupons Found</h4>
                <p>
                  Create promo codes for all products or selected items with custom expiry dates and customer usage limits.
                </p>
                <button
                  type="button"
                  className="adm-cpn-add-btn"
                  onClick={handleOpenCreate}
                >
                  <Plus size={16} />
                  <span>Create First Coupon</span>
                </button>
              </div>
            ) : (
              <div className="adm-cpn-table-scroll">
                <table className="adm-cpn-table">
                  <thead>
                    <tr>
                      <th>Coupon Code</th>
                      <th>Discount</th>
                      <th>Applies To</th>
                      <th>Validity / Expiry</th>
                      <th>Usage Limit</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCoupons.map((cpn) => {
                      const countdown = getExpiryCountdown(cpn.expiresAt);
                      const isUnlimited = cpn.usageLimit === null || cpn.usageLimit === undefined;
                      const usagePct = isUnlimited
                        ? 0
                        : Math.min(100, Math.round(((cpn.usedCount || 0) / cpn.usageLimit) * 100));
                      const statusLabel =
                        cpn.computedStatus === 'limit_reached'
                          ? 'Limit Full'
                          : cpn.computedStatus;

                      return (
                        <tr key={cpn._id}>
                          <td>
                            <div className="adm-cpn-code-cell">
                              <div className="adm-cpn-code-badge-row">
                                <span className="adm-cpn-code-badge">{cpn.code}</span>
                                <button
                                  type="button"
                                  className="adm-cpn-copy-btn"
                                  onClick={() => handleCopyCode(cpn)}
                                  title="Copy code"
                                >
                                  {copiedId === cpn._id ? <Check size={13} color="#9E5550" /> : <Copy size={13} />}
                                </button>
                              </div>
                              {cpn.description && (
                                <span className="adm-cpn-desc-sub">{cpn.description}</span>
                              )}
                            </div>
                          </td>

                          <td>
                            <span className="adm-cpn-discount-main">
                              {cpn.discountType === 'percentage'
                                ? `${cpn.discountValue}% OFF`
                                : `PKR ${Number(cpn.discountValue).toLocaleString()} OFF`}
                            </span>
                            {cpn.minOrderAmount > 0 && (
                              <span className="adm-cpn-discount-sub">
                                Min. PKR {Number(cpn.minOrderAmount).toLocaleString()}
                              </span>
                            )}
                          </td>

                          <td>
                            {cpn.appliesTo === 'selected' ? (
                              <div>
                                <span className="adm-cpn-scope-pill selected">
                                  <Package size={12} />
                                  {cpn.selectedProducts?.length || 0} Selected Product(s)
                                </span>
                                {cpn.selectedProducts?.length > 0 && (
                                  <div className="adm-cpn-scope-names">
                                    {cpn.selectedProducts.map((p) => p.title).join(', ')}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="adm-cpn-scope-pill all">
                                <Globe size={12} />
                                All Products
                              </span>
                            )}
                          </td>

                          <td>
                            <span className="adm-cpn-expiry-main">
                              {formatExpiryDate(cpn.expiresAt)}
                            </span>
                            <span className={`adm-cpn-expiry-sub ${countdown.expired ? 'expired' : ''}`}>
                              {countdown.text}
                            </span>
                          </td>

                          <td>
                            <div className="adm-cpn-usage-wrap">
                              <div className="adm-cpn-usage-text">
                                {cpn.usedCount || 0} / {isUnlimited ? '∞' : `${cpn.usageLimit} users`}
                              </div>
                              {!isUnlimited && (
                                <div className="adm-cpn-usage-bar">
                                  <div
                                    className={`adm-cpn-usage-fill ${usagePct >= 100 ? 'full' : ''}`}
                                    style={{ width: `${usagePct}%` }}
                                  />
                                </div>
                              )}
                            </div>
                          </td>

                          <td>
                            <span className={`adm-cpn-status ${cpn.computedStatus}`}>
                              {statusLabel}
                            </span>
                          </td>

                          <td>
                            <div className="adm-cpn-actions">
                              <button
                                type="button"
                                className="adm-cpn-icon-btn"
                                onClick={() => handleToggleActive(cpn)}
                                title={cpn.isActive ? 'Pause Coupon' : 'Activate Coupon'}
                              >
                                {cpn.isActive ? <PauseCircle size={15} /> : <PlayCircle size={15} />}
                              </button>
                              <button
                                type="button"
                                className="adm-cpn-icon-btn"
                                onClick={() => handleOpenEdit(cpn)}
                                title="Edit Coupon"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                className="adm-cpn-icon-btn danger"
                                onClick={() => handleDeleteCoupon(cpn)}
                                title="Delete Coupon"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminCoupons;
