import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { removeProductById } from '../../store/cartSlice';
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Upload,
  X,
  Star,
  Package,
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Table as TableIcon
} from 'lucide-react';
import adminCard1Bg from '../../assets/Admin Assets/Admin Card 1.PNG';
import adminCard2Bg from '../../assets/Admin Assets/Admin Card 2,4.PNG';
import './AdminProducts.css';
import { LIMITS, clampText } from '../../utils/validation';
import { API_BASE_URL } from '../../config/api';

const API_BASE = API_BASE_URL;

const CATEGORIES = [
  'Formal Wear',
  'Casual Wear',
  'Eastern Wear',
  'Western Wear',
  'Bridal Wear',
  'Unstitched'
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const COLOR_OPTIONS = [
  { id: 'cream', name: 'Soft Ivory', hex: '#EAD9C9' },
  { id: 'peach', name: 'Warm Blush', hex: '#E6BFA9' },
  { id: 'rose', name: 'Dusty Rose', hex: '#B76E69' },
  { id: 'berry', name: 'Terracotta', hex: '#A15C55' },
  { id: 'brown', name: 'Chestnut', hex: '#69443A' },
  { id: 'black', name: 'Deep Espresso', hex: '#281F1D' },
];

const DEFAULT_SIZE_COLUMNS = [
  'Size',
  'Chest',
  'Arm hole',
  'Sleeve length',
  'Shoulders',
  'Shirt length',
  'Waist',
  'Trouser length'
];

const DEFAULT_SIZE_ROWS = [
  ['Small', '19.5', '8.5', '20', '15', '39', '18', '37'],
  ['Medium', '21', '9', '20', '16.5', '39', '18', '37'],
  ['Large', '23.5', '9.5', '20', '17.5', '39', '18', '38']
];

const DEFAULT_SHOP_PAGES = [
  { name: 'All Products', slug: 'all-products', path: '/shop/all-products' },
  { name: 'UnStitched', slug: 'unstitched', path: '/unstitched' },
  { name: 'Soft Prints', slug: 'soft-prints', path: '/shop/soft-prints' }
];

const getInitialFormState = () => ({
  title: '',
  category: 'Formal Wear',
  shopPages: ['all-products'],
  price: '',
  salePrice: '',
  quantity: 10,
  fabric: 'Organza',
  description: 'A refined embroidered ensemble, intricately detailed for a timeless, graceful look — perfect for festive gatherings and special occasions.',
  sizes: ['S', 'M', 'L'],
  colors: ['rose'],
  customColorOptions: [],
  images: [], // Each item: { id, previewUrl, file?, existingUrl? }
  productDetails: {
    setTitle: '2PC Stitched Set',
    setDescription: 'Sublimation Printed Shirt & Trouser',
    fabricTitle: 'Fabric',
    fabricDescription: 'Graceful organza fabric, soft and comfortable for summers.',
    careTitle: 'Care',
    careDescription: 'Dry clean recommended to maintain the embroidery and fabric quality.'
  },
  sizeGuideColumns: [...DEFAULT_SIZE_COLUMNS],
  sizeGuideRows: DEFAULT_SIZE_ROWS.map((r) => [...r])
});

const AdminProducts = ({ globalSearchQuery = '' }) => {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [shopPages, setShopPages] = useState(DEFAULT_SHOP_PAGES);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(getInitialFormState());
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [customColorDraft, setCustomColorDraft] = useState({ name: '', hex: '#B76E69' });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/api/admin/products`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    const loadShopPages = () => {
      fetch(`${API_BASE}/api/shop-pages`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.success && Array.isArray(data.pages) && data.pages.length > 0) {
            setShopPages(data.pages);
          }
        })
        .catch(() => {});
    };

    loadShopPages();
    window.addEventListener('shop-pages-updated', loadShopPages);
    return () => window.removeEventListener('shop-pages-updated', loadShopPages);
  }, []);

  const showToast = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4500);
  };

  // Merge built-in options with any custom Categories, Sizes, or Colors configured in Edit Pages
  const availableCategories = useMemo(() => {
    const set = new Set(CATEGORIES);
    shopPages.forEach((pg) => {
      (pg.filterConfig?.categories || []).forEach((c) => set.add(c));
    });
    return Array.from(set);
  }, [shopPages]);

  const availableSizes = useMemo(() => {
    const set = new Set(SIZES);
    shopPages.forEach((pg) => {
      (pg.filterConfig?.sizes || []).forEach((s) => set.add(s));
    });
    return Array.from(set);
  }, [shopPages]);

  const availableColors = useMemo(() => {
    const map = new Map(COLOR_OPTIONS.map((c) => [c.id, c]));
    shopPages.forEach((pg) => {
      (pg.filterConfig?.colors || []).forEach((c) => {
        if (c?.id && !map.has(c.id)) {
          map.set(c.id, c);
        }
      });
    });
    (formState.customColorOptions || []).forEach((c) => {
      if (c?.id && c?.hex) {
        map.set(c.id, c);
      }
    });
    return Array.from(map.values());
  }, [shopPages, formState.customColorOptions]);

  const handleAddCustomColor = () => {
    const cleanName = customColorDraft.name.trim();
    const cleanHex = (customColorDraft.hex || '#B76E69').trim();
    if (!cleanName) {
      showToast('error', 'Please enter a color name (e.g. Emerald Teal).');
      return;
    }
    const id = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-') || `color-${Date.now()}`;

    const newCol = { id, name: cleanName, hex: cleanHex };
    setFormState((prev) => ({
      ...prev,
      customColorOptions: [
        ...(prev.customColorOptions || []).filter((c) => c.id !== id),
        newCol
      ],
      colors: prev.colors.includes(id) ? prev.colors : [...prev.colors, id]
    }));
    setCustomColorDraft({ name: '', hex: '#B76E69' });
  };

  // Filtered list via top bar search
  const filteredProducts = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.fabric?.toLowerCase().includes(q)
    );
  }, [products, globalSearchQuery]);

  // Open Add Product Form
  const handleOpenCreate = () => {
    setEditingId(null);
    setFormState(getInitialFormState());
    setFeedback({ type: '', text: '' });
    setViewMode('form');
  };

  // Open Edit Product Form
  const handleOpenEdit = (prod) => {
    setEditingId(prod._id);
    const rawPages = Array.isArray(prod.shopPages) ? prod.shopPages : [];
    const secondaryPage = rawPages.find((s) => s && s !== 'all-products');
    setFormState({
      title: prod.title || '',
      category: prod.category || 'Formal Wear',
      shopPages: secondaryPage ? ['all-products', secondaryPage] : ['all-products'],
      price: prod.regularPrice ?? prod.price ?? '',
      salePrice: prod.salePrice ?? '',
      quantity: prod.quantity ?? 10,
      fabric: prod.fabric || 'Organza',
      description: prod.description || '',
      sizes: Array.isArray(prod.sizes) && prod.sizes.length > 0 ? prod.sizes : ['S', 'M', 'L'],
      colors: Array.isArray(prod.colors) && prod.colors.length > 0 ? prod.colors : ['rose'],
      customColorOptions: Array.isArray(prod.colorSwatches)
        ? prod.colorSwatches.filter((c) => c?.id && c?.hex)
        : Array.isArray(prod.colorDetails)
          ? prod.colorDetails.filter((c) => c?.id && c?.hex)
          : [],
      images: (prod.images || []).map((url, idx) => ({
        id: `existing-${idx}-${Date.now()}`,
        previewUrl: url,
        existingUrl: url
      })),
      productDetails: {
        setTitle: prod.productDetails?.setTitle || '2PC Stitched Set',
        setDescription: prod.productDetails?.setDescription || 'Sublimation Printed Shirt & Trouser',
        fabricTitle: prod.productDetails?.fabricTitle || 'Fabric',
        fabricDescription: prod.productDetails?.fabricDescription || 'Graceful organza fabric, soft and comfortable for summers.',
        careTitle: prod.productDetails?.careTitle || 'Care',
        careDescription: prod.productDetails?.careDescription || 'Dry clean recommended to maintain the embroidery and fabric quality.'
      },
      sizeGuideColumns:
        Array.isArray(prod.sizeGuideColumns) && prod.sizeGuideColumns.length > 0
          ? [...prod.sizeGuideColumns]
          : [...DEFAULT_SIZE_COLUMNS],
      sizeGuideRows:
        Array.isArray(prod.sizeGuideRows) && prod.sizeGuideRows.length > 0
          ? prod.sizeGuideRows.map((r) => [...r])
          : DEFAULT_SIZE_ROWS.map((r) => [...r])
    });
    setFeedback({ type: '', text: '' });
    setViewMode('form');
  };

  // Delete product
  const handleDeleteProduct = async (prod) => {
    if (!window.confirm(`Delete "${prod.title}" from the Shop?`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/api/admin/products/${prod._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setProducts((prev) => prev.filter((p) => p._id !== prod._id));
        dispatch(removeProductById(prod._id));
        window.dispatchEvent(new Event('products-updated'));
        showToast('success', 'Product deleted completely from Shop, Cart & Database.');
      } else {
        showToast('error', data.message || 'Delete failed');
      }
    } catch (err) {
      showToast('error', err.message);
    }
  };

  // Handle selecting up to 5 product images
  const handleProductImagesSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 5 - formState.images.length;
    if (remainingSlots <= 0) {
      showToast('error', 'Maximum 5 product pictures allowed.');
      return;
    }

    const chosen = files.slice(0, remainingSlots).map((file, idx) => ({
      id: `new-${Date.now()}-${idx}`,
      previewUrl: URL.createObjectURL(file),
      file
    }));

    setFormState((prev) => ({
      ...prev,
      images: [...prev.images, ...chosen].slice(0, 5)
    }));

    if (files.length > remainingSlots) {
      showToast('error', 'Only the first 5 pictures were kept (maximum 5 allowed).');
    }
    e.target.value = '';
  };

  const handleRemoveImage = (imgId) => {
    setFormState((prev) => ({
      ...prev,
      images: prev.images.filter((img) => img.id !== imgId)
    }));
  };

  // Toggle Sizes / Colors
  const toggleArrayField = (field, value) => {
    setFormState((prev) => {
      const arr = prev[field];
      const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
      return { ...prev, [field]: next };
    });
  };

  // All Products is always locked checked; besides it, only 1 extra Shop page can be checked
  const handleSelectShopPage = (slug) => {
    if (slug === 'all-products') return;
    setFormState((prev) => {
      const currentSecondary = (prev.shopPages || []).find((s) => s && s !== 'all-products');
      const nextPages =
        currentSecondary === slug
          ? ['all-products']
          : ['all-products', slug];
      return { ...prev, shopPages: nextPages };
    });
  };

  // Dynamic Size Guide handlers (edit headings, add/remove columns, add/remove rows)
  const handleSizeGuideHeadingChange = (colIdx, val) => {
    setFormState((prev) => {
      const cols = prev.sizeGuideColumns.map((c, i) => (i === colIdx ? val : c));
      return { ...prev, sizeGuideColumns: cols };
    });
  };

  const handleAddSizeGuideColumn = () => {
    setFormState((prev) => ({
      ...prev,
      sizeGuideColumns: [...prev.sizeGuideColumns, `Col ${prev.sizeGuideColumns.length + 1}`],
      sizeGuideRows: prev.sizeGuideRows.map((row) => [...row, ''])
    }));
  };

  const handleRemoveSizeGuideColumn = (colIdx) => {
    setFormState((prev) => {
      if (prev.sizeGuideColumns.length <= 1) return prev;
      return {
        ...prev,
        sizeGuideColumns: prev.sizeGuideColumns.filter((_, i) => i !== colIdx),
        sizeGuideRows: prev.sizeGuideRows.map((row) => row.filter((_, i) => i !== colIdx))
      };
    });
  };

  const handleSizeGuideCellChange = (rowIdx, colIdx, val) => {
    setFormState((prev) => {
      const updated = prev.sizeGuideRows.map((row, rI) =>
        rI === rowIdx ? row.map((cell, cI) => (cI === colIdx ? val : cell)) : row
      );
      return { ...prev, sizeGuideRows: updated };
    });
  };

  const handleAddSizeGuideRow = () => {
    setFormState((prev) => ({
      ...prev,
      sizeGuideRows: [
        ...prev.sizeGuideRows,
        new Array(prev.sizeGuideColumns.length).fill('')
      ]
    }));
  };

  const handleRemoveSizeGuideRow = (rowIdx) => {
    setFormState((prev) => ({
      ...prev,
      sizeGuideRows: prev.sizeGuideRows.filter((_, i) => i !== rowIdx)
    }));
  };

  // Submit Create or Update Product
  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    if (!formState.title.trim()) {
      showToast('error', 'Please enter a Product Title.');
      return;
    }
    if (!formState.price || Number(formState.price) <= 0) {
      showToast('error', 'Please enter a valid Price.');
      return;
    }
    if (formState.images.length === 0) {
      showToast('error', 'Please upload at least 1 product picture (max 5).');
      return;
    }

    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const fd = new FormData();

      fd.append('title', formState.title.trim());
      fd.append('category', formState.category);
      const secondaryPage = (formState.shopPages || []).find((s) => s && s !== 'all-products');
      const finalShopPages = secondaryPage ? ['all-products', secondaryPage] : ['all-products'];
      fd.append('shopPages', JSON.stringify(finalShopPages));
      fd.append('price', String(Number(formState.price)));
      fd.append('salePrice', formState.salePrice !== '' ? String(Number(formState.salePrice)) : '');
      fd.append('quantity', String(Math.max(0, Number(formState.quantity) || 0)));
      fd.append('fabric', formState.fabric.trim() || 'Organza');
      fd.append('description', formState.description.trim());
      fd.append('sizes', JSON.stringify(formState.sizes.length ? formState.sizes : ['S', 'M', 'L']));
      const chosenColors = formState.colors.length ? formState.colors : ['rose'];
      const colorMap = new Map(availableColors.map((c) => [c.id, c]));
      const chosenColorDetails = chosenColors
        .map((cid) => colorMap.get(cid))
        .filter(Boolean);
      fd.append('colors', JSON.stringify(chosenColors));
      fd.append('colorDetails', JSON.stringify(chosenColorDetails));
      fd.append('productDetails', JSON.stringify(formState.productDetails));
      const cleanCols = formState.sizeGuideColumns.map((c) => (c || '').trim() || 'Column');
      const cleanRows = formState.sizeGuideRows.filter((row) =>
        row.some((cell) => String(cell || '').trim() !== '')
      );
      fd.append('sizeGuideColumns', JSON.stringify(cleanCols));
      fd.append('sizeGuideRows', JSON.stringify(cleanRows));

      // Existing vs new product images
      const retainedUrls = formState.images.filter((i) => i.existingUrl).map((i) => i.existingUrl);
      fd.append('retainedImages', JSON.stringify(retainedUrls));
      formState.images
        .filter((i) => i.file)
        .forEach((i) => fd.append('images', i.file));

      const url = editingId
        ? `${API_BASE}/api/admin/products/${editingId}`
        : `${API_BASE}/api/admin/products`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: fd
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save product');
      }

      await fetchProducts();
      window.dispatchEvent(new Event('products-updated'));
      setViewMode('list');
      showToast('success', editingId ? 'Product updated successfully!' : 'Product added to Shop!');
    } catch (err) {
      showToast('error', err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  // Summary stats
  const totalStock = products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
  const onSaleCount = products.filter((p) => p.originalPrice && p.originalPrice > p.price).length;
  const avgRating = products.length
    ? (products.reduce((sum, p) => sum + (Number(p.rating) || 5), 0) / products.length).toFixed(1)
    : '4.9';

  return (
    <div className="adm-prod-wrapper">
      {feedback.text && (
        <div className={`adm-prod-alert ${feedback.type}`}>{feedback.text}</div>
      )}

      {viewMode === 'form' ? (
        /* ════════════════════════════════════════════════════════════════
           ADD / EDIT PRODUCT FORM
           ════════════════════════════════════════════════════════════════ */
        <form className="adm-prod-form-container" onSubmit={handleSubmitProduct}>
          <div className="adm-prod-form-header">
            <div>
              <h2 className="adm-prod-heading">
                {editingId ? 'Edit ' : 'Add New '}
                <span className="adm-prod-heading-italic">Product</span>
              </h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#8C7E77' }}>
                Published directly to your Shop & Product Details page
              </p>
            </div>
            <button
              type="button"
              className="adm-prod-back-btn"
              onClick={() => setViewMode('list')}
            >
              <ArrowLeft size={14} />
              <span>Back to Products</span>
            </button>
          </div>

          {/* 1. Core Info (No Brand Name field as requested) */}
          <div className="adm-prod-section-card">
            <h3 className="adm-prod-section-title">
              <Package size={17} color="#B76E69" />
              <span>Product Title, Pricing & Stock</span>
            </h3>

            <div className="adm-prod-grid-2">
              <div className="adm-prod-field">
                <label className="adm-prod-label">Product Title *</label>
                <input
                  type="text"
                  className="adm-prod-input"
                  placeholder="e.g. Embroidered Organza Suit"
                  value={formState.title}
                  onChange={(e) =>
                    setFormState({ ...formState, title: clampText(e.target.value, LIMITS.PRODUCT_TITLE_MAX) })
                  }
                  maxLength={LIMITS.PRODUCT_TITLE_MAX}
                  required
                />
              </div>

              <div className="adm-prod-field">
                <label className="adm-prod-label">Category *</label>
                <select
                  className="adm-prod-select"
                  value={formState.category}
                  onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                >
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="adm-prod-grid-3">
              <div className="adm-prod-field">
                <label className="adm-prod-label">Price (PKR) *</label>
                <input
                  type="number"
                  min={LIMITS.PRODUCT_PRICE_MIN}
                  max={LIMITS.PRODUCT_PRICE_MAX}
                  className="adm-prod-input"
                  placeholder="e.g. 22000"
                  value={formState.price}
                  onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                  required
                />
              </div>

              <div className="adm-prod-field">
                <label className="adm-prod-label">Sale Price (PKR) (Optional)</label>
                <input
                  type="number"
                  min="0"
                  max={LIMITS.PRODUCT_PRICE_MAX}
                  className="adm-prod-input"
                  placeholder="e.g. 18500"
                  value={formState.salePrice}
                  onChange={(e) => setFormState({ ...formState, salePrice: e.target.value })}
                />
              </div>

              <div className="adm-prod-field">
                <label className="adm-prod-label">Quantity (Stock) *</label>
                <input
                  type="number"
                  min={LIMITS.PRODUCT_QTY_MIN}
                  max={LIMITS.PRODUCT_QTY_MAX}
                  className="adm-prod-input"
                  placeholder="e.g. 15"
                  value={formState.quantity}
                  onChange={(e) => setFormState({ ...formState, quantity: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="adm-prod-grid-2">
              <div className="adm-prod-field">
                <label className="adm-prod-label">Available Sizes</label>
                <div className="adm-prod-chip-group">
                  {availableSizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`adm-prod-size-chip ${formState.sizes.includes(sz) ? 'active' : ''}`}
                      onClick={() => toggleArrayField('sizes', sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="adm-prod-field">
                <label className="adm-prod-label">Color Swatches</label>
                <div className="adm-prod-chip-group">
                  {availableColors.map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      className={`adm-prod-color-btn ${formState.colors.includes(col.id) ? 'active' : ''}`}
                      onClick={() => toggleArrayField('colors', col.id)}
                    >
                      <span className="adm-prod-color-dot" style={{ backgroundColor: col.hex }} />
                      <span>{col.name}</span>
                    </button>
                  ))}
                </div>

                <div className="adm-prod-custom-color-row">
                  <input
                    type="color"
                    value={customColorDraft.hex}
                    onChange={(e) => setCustomColorDraft((prev) => ({ ...prev, hex: e.target.value }))}
                    className="adm-prod-color-picker"
                    title="Pick custom color"
                  />
                  <input
                    type="text"
                    placeholder="Custom color name (e.g. Emerald)"
                    value={customColorDraft.name}
                    onChange={(e) =>
                      setCustomColorDraft((prev) => ({
                        ...prev,
                        name: clampText(e.target.value, LIMITS.PRODUCT_COLOR_NAME_MAX)
                      }))
                    }
                    maxLength={LIMITS.PRODUCT_COLOR_NAME_MAX}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomColor();
                      }
                    }}
                    className="adm-prod-input adm-prod-custom-color-input"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomColor}
                    className="adm-prod-custom-color-add"
                  >
                    <Plus size={14} />
                    <span>Add Color</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="adm-prod-field">
              <label className="adm-prod-label">Publish to Shop Dropdown Page(s) *</label>
              <p style={{ fontSize: '0.78rem', color: '#8C7E77', margin: '0 0 8px' }}>
                All Products is always selected; you may also select 1 additional Shop page.
              </p>
              <div className="adm-prod-chip-group">
                {shopPages.map((pg) => {
                  const isAllProducts = pg.slug === 'all-products';
                  const isSelected = isAllProducts || formState.shopPages.includes(pg.slug);
                  return (
                    <button
                      key={pg.slug}
                      type="button"
                      className={`adm-prod-size-chip ${isSelected ? 'active' : ''}`}
                      onClick={() => handleSelectShopPage(pg.slug)}
                      aria-disabled={isAllProducts ? 'true' : undefined}
                      title={isAllProducts ? 'All Products is always included and cannot be unchecked' : undefined}
                      style={isAllProducts ? { cursor: 'default', opacity: 0.95 } : undefined}
                    >
                      {isSelected ? '✓ ' : ''}{pg.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="adm-prod-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="adm-prod-label">Short Showcase Description</label>
                <span style={{ fontSize: '0.72rem', color: '#8A7674' }}>
                  {(formState.description || '').length} / {LIMITS.PRODUCT_DESC_MAX}
                </span>
              </div>
              <textarea
                rows={2}
                className="adm-prod-textarea"
                placeholder="A refined embroidered organza suit..."
                value={formState.description}
                onChange={(e) =>
                  setFormState({ ...formState, description: clampText(e.target.value, LIMITS.PRODUCT_DESC_MAX) })
                }
                maxLength={LIMITS.PRODUCT_DESC_MAX}
              />
            </div>
          </div>

          {/* 2. Product Pictures (Max 5) */}
          <div className="adm-prod-section-card">
            <h3 className="adm-prod-section-title">
              <ImageIcon size={17} color="#B76E69" />
              <span>Product Pictures ({formState.images.length} / 5 Max)</span>
            </h3>
            <p className="adm-prod-section-sub">
              Upload up to 5 angles. First image is used as the main Shop & Product showcase cover.
            </p>

            <div className="adm-prod-images-grid">
              {formState.images.map((img, idx) => (
                <div key={img.id} className="adm-prod-img-slot">
                  <img src={img.previewUrl} alt={`Product ${idx + 1}`} />
                  {idx === 0 && <span className="adm-prod-cover-badge">Main Cover</span>}
                  <button
                    type="button"
                    className="adm-prod-img-remove"
                    onClick={() => handleRemoveImage(img.id)}
                    title="Remove photo"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}

              {formState.images.length < 5 && (
                <label className="adm-prod-upload-slot">
                  <Upload size={22} />
                  <span>Add Picture ({5 - formState.images.length} left)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleProductImagesSelect}
                    style={{ display: 'none' }}
                  />
                </label>
              )}
            </div>
          </div>

          {/* 3. Product Details Card Fields */}
          <div className="adm-prod-section-card">
            <h3 className="adm-prod-section-title">
              <Package size={17} color="#B76E69" />
              <span>Product Details</span>
            </h3>

            <div className="adm-prod-grid-3">
              <div className="adm-prod-field">
                <label className="adm-prod-label">Set / Type Heading</label>
                <input
                  type="text"
                  className="adm-prod-input"
                  placeholder="2PC Stitched Set"
                  value={formState.productDetails.setTitle}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      productDetails: {
                        ...formState.productDetails,
                        setTitle: clampText(e.target.value, LIMITS.PRODUCT_DETAIL_TITLE_MAX)
                      }
                    })
                  }
                  maxLength={LIMITS.PRODUCT_DETAIL_TITLE_MAX}
                />
              </div>

              <div className="adm-prod-field">
                <label className="adm-prod-label">Fabric Pill Tag</label>
                <input
                  type="text"
                  className="adm-prod-input"
                  placeholder="Organza"
                  value={formState.fabric}
                  onChange={(e) =>
                    setFormState({ ...formState, fabric: clampText(e.target.value, LIMITS.PRODUCT_FABRIC_MAX) })
                  }
                  maxLength={LIMITS.PRODUCT_FABRIC_MAX}
                />
              </div>

              <div className="adm-prod-field">
                <label className="adm-prod-label">Set / Type Description</label>
                <input
                  type="text"
                  className="adm-prod-input"
                  placeholder="Sublimation Printed Shirt & Trouser"
                  value={formState.productDetails.setDescription}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      productDetails: {
                        ...formState.productDetails,
                        setDescription: clampText(e.target.value, LIMITS.PRODUCT_DETAIL_DESC_MAX)
                      }
                    })
                  }
                  maxLength={LIMITS.PRODUCT_DETAIL_DESC_MAX}
                />
              </div>
            </div>

            <div className="adm-prod-grid-2">
              <div className="adm-prod-field">
                <label className="adm-prod-label">Fabric Details</label>
                <textarea
                  rows={2}
                  className="adm-prod-textarea"
                  placeholder="Graceful organza fabric, soft and comfortable for summers."
                  value={formState.productDetails.fabricDescription}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      productDetails: {
                        ...formState.productDetails,
                        fabricDescription: clampText(e.target.value, LIMITS.PRODUCT_DETAIL_DESC_MAX)
                      }
                    })
                  }
                  maxLength={LIMITS.PRODUCT_DETAIL_DESC_MAX}
                />
              </div>

              <div className="adm-prod-field">
                <label className="adm-prod-label">Care Instructions</label>
                <textarea
                  rows={2}
                  className="adm-prod-textarea"
                  placeholder="Dry clean recommended to maintain the embroidery and fabric quality."
                  value={formState.productDetails.careDescription}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      productDetails: {
                        ...formState.productDetails,
                        careDescription: clampText(e.target.value, LIMITS.PRODUCT_DETAIL_DESC_MAX)
                      }
                    })
                  }
                  maxLength={LIMITS.PRODUCT_DETAIL_DESC_MAX}
                />
              </div>
            </div>
          </div>

          {/* 4. Size Guide Table Form (Editable Headings, Removable Columns & Rows) */}
          <div className="adm-prod-section-card">
            <h3 className="adm-prod-section-title">
              <TableIcon size={17} color="#B76E69" />
              <span>Size Guide (Table Form)</span>
            </h3>
            <p className="adm-prod-section-sub">
              Click any column heading to edit its name, remove unwanted columns with &times;, or add new columns/rows.
            </p>

            <div className="adm-sg-table-wrap">
              <table className="adm-sg-table">
                <thead>
                  <tr>
                    {formState.sizeGuideColumns.map((colHeading, colIdx) => (
                      <th key={colIdx}>
                        <div className="adm-sg-th-box">
                          <input
                            type="text"
                            className="adm-sg-head-input"
                            value={colHeading}
                            placeholder="Heading"
                            onChange={(e) =>
                              handleSizeGuideHeadingChange(
                                colIdx,
                                clampText(e.target.value, LIMITS.PRODUCT_SIZE_GUIDE_CELL_MAX)
                              )
                            }
                            maxLength={LIMITS.PRODUCT_SIZE_GUIDE_CELL_MAX}
                          />
                          {formState.sizeGuideColumns.length > 1 && (
                            <button
                              type="button"
                              className="adm-sg-col-remove"
                              onClick={() => handleRemoveSizeGuideColumn(colIdx)}
                              title={`Remove "${colHeading}" column`}
                              aria-label={`Remove ${colHeading} column`}
                            >
                              <X size={11} />
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {formState.sizeGuideRows.map((row, rowIdx) => (
                    <tr key={rowIdx}>
                      {formState.sizeGuideColumns.map((_, colIdx) => (
                        <td key={colIdx}>
                          <input
                            type="text"
                            className="adm-sg-cell-input"
                            value={row[colIdx] || ''}
                            onChange={(e) =>
                              handleSizeGuideCellChange(
                                rowIdx,
                                colIdx,
                                clampText(e.target.value, LIMITS.PRODUCT_SIZE_GUIDE_CELL_MAX)
                              )
                            }
                            maxLength={LIMITS.PRODUCT_SIZE_GUIDE_CELL_MAX}
                          />
                        </td>
                      ))}
                      <td>
                        <button
                          type="button"
                          className="adm-prod-icon-btn danger"
                          onClick={() => handleRemoveSizeGuideRow(rowIdx)}
                          title="Remove row"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="adm-sg-actions-row">
              <button
                type="button"
                className="adm-sg-add-row-btn"
                onClick={handleAddSizeGuideRow}
              >
                <Plus size={14} />
                <span>Add Size Row</span>
              </button>

              <button
                type="button"
                className="adm-sg-add-row-btn"
                onClick={handleAddSizeGuideColumn}
              >
                <Plus size={14} />
                <span>Add Column</span>
              </button>
            </div>
          </div>

          {/* Submit Footer */}
          <div className="adm-prod-form-footer">
            <button
              type="button"
              className="adm-prod-cancel-btn"
              onClick={() => setViewMode('list')}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="adm-prod-save-btn"
              disabled={saving}
            >
              <Check size={16} />
              <span>{saving ? 'Saving to Shop...' : editingId ? 'Update Product' : 'Publish to Shop'}</span>
            </button>
          </div>
        </form>
      ) : (
        /* ════════════════════════════════════════════════════════════════
           PRODUCTS LIST / MANAGEMENT TABLE
           ════════════════════════════════════════════════════════════════ */
        <>
          <section className="adm-prod-kpi-grid">
            <div className="adm-prod-kpi-card" style={{ backgroundImage: `url("${adminCard1Bg}")` }}>
              <p className="adm-prod-kpi-label">Shop Products</p>
              <div className="adm-prod-kpi-val">
                {loading ? <span className="adm-prod-skel-bone" style={{ width: 52, height: 30 }} /> : products.length}
              </div>
              <p className="adm-prod-kpi-sub">Added via Admin</p>
            </div>
            <div className="adm-prod-kpi-card" style={{ backgroundImage: `url("${adminCard2Bg}")` }}>
              <p className="adm-prod-kpi-label">On Sale Items</p>
              <div className="adm-prod-kpi-val">
                {loading ? <span className="adm-prod-skel-bone" style={{ width: 52, height: 30 }} /> : onSaleCount}
              </div>
              <p className="adm-prod-kpi-sub">Active discounts</p>
            </div>
            <div className="adm-prod-kpi-card">
              <p className="adm-prod-kpi-label">Total Stock Units</p>
              <div className="adm-prod-kpi-val">
                {loading ? <span className="adm-prod-skel-bone" style={{ width: 64, height: 30 }} /> : totalStock}
              </div>
              <p className="adm-prod-kpi-sub">Ready to ship</p>
            </div>
            <div className="adm-prod-kpi-card" style={{ backgroundImage: `url("${adminCard2Bg}")` }}>
              <p className="adm-prod-kpi-label">Avg Rating</p>
              <div className="adm-prod-kpi-val">
                {loading ? <span className="adm-prod-skel-bone" style={{ width: 64, height: 30 }} /> : `${avgRating} ★`}
              </div>
              <p className="adm-prod-kpi-sub">Customer satisfaction</p>
            </div>
          </section>

          <div className="adm-prod-toolbar">
            <div className="adm-prod-toolbar-left">
              <h2 className="adm-prod-heading">
                Elsa Closet <span className="adm-prod-heading-italic">Catalog</span>
              </h2>
              <span className="adm-prod-count-pill">{filteredProducts.length} items</span>
            </div>

            <button
              type="button"
              className="adm-prod-add-btn"
              onClick={handleOpenCreate}
            >
              <Plus size={16} />
              <span>Add New Product</span>
            </button>
          </div>

          <div className="adm-prod-table-card">
            {loading ? (
              <div className="adm-prod-table-scroll">
                <table className="adm-prod-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Reviews Mode</th>
                      <th>Rating</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[1, 2, 3, 4, 5, 6].map((idx) => (
                      <tr key={`skel-prod-${idx}`}>
                        <td>
                          <div className="adm-prod-cell-product">
                            <span className="adm-prod-skel-bone" style={{ width: 46, height: 56, borderRadius: 10, flexShrink: 0 }} />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              <span className="adm-prod-skel-bone" style={{ width: 155, height: 14 }} />
                              <span className="adm-prod-skel-bone" style={{ width: 195, height: 11 }} />
                            </div>
                          </div>
                        </td>
                        <td><span className="adm-prod-skel-bone" style={{ width: 88, height: 24, borderRadius: 9999 }} /></td>
                        <td><span className="adm-prod-skel-bone" style={{ width: 80, height: 14 }} /></td>
                        <td><span className="adm-prod-skel-bone" style={{ width: 52, height: 14 }} /></td>
                        <td><span className="adm-prod-skel-bone" style={{ width: 92, height: 24, borderRadius: 9999 }} /></td>
                        <td><span className="adm-prod-skel-bone" style={{ width: 54, height: 14 }} /></td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <span className="adm-prod-skel-bone" style={{ width: 30, height: 30, borderRadius: 8 }} />
                            <span className="adm-prod-skel-bone" style={{ width: 30, height: 30, borderRadius: 8 }} />
                            <span className="adm-prod-skel-bone" style={{ width: 30, height: 30, borderRadius: 8 }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="adm-prod-empty">
                <Package size={38} color="#B76E69" />
                <h4>No Custom Products Added Yet</h4>
                <p style={{ marginBottom: '18px' }}>
                  Click &ldquo;Add New Product&rdquo; to publish items directly to your Shop page.
                </p>
                <button
                  type="button"
                  className="adm-prod-add-btn"
                  onClick={handleOpenCreate}
                >
                  <Plus size={16} />
                  <span>Add First Product</span>
                </button>
              </div>
            ) : (
              <div className="adm-prod-table-scroll">
                <table className="adm-prod-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Reviews Mode</th>
                      <th>Rating</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((prod) => (
                      <tr key={prod._id}>
                        <td>
                          <div className="adm-prod-cell-product">
                            <img
                              src={prod.image}
                              alt={prod.title}
                              className="adm-prod-thumb"
                            />
                            <div>
                              <p className="adm-prod-title">{prod.title}</p>
                              <span className="adm-prod-meta">
                                {prod.fabric} • {prod.images?.length || 1} photo(s) • {(prod.shopPages || ['all-products'])
                                  .map((sl) => shopPages.find((p) => p.slug === sl)?.name || sl)
                                  .join(', ')}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>{prod.category}</td>
                        <td>
                          <div className="adm-prod-price-col">
                            <span className="adm-prod-price-now">
                              PKR {Number(prod.price).toLocaleString()}
                            </span>
                            {prod.originalPrice && (
                              <span className="adm-prod-price-old">
                                PKR {Number(prod.originalPrice).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`adm-prod-badge ${
                              prod.quantity > 5 ? 'in-stock' : 'low-stock'
                            }`}
                          >
                            {prod.quantity} in stock
                          </span>
                        </td>
                        <td>
                          <span
                            className={`adm-prod-badge ${
                              prod.reviewMode === 'custom' ? 'mode-custom' : 'mode-default'
                            }`}
                          >
                            {prod.reviewMode === 'custom' ? 'Custom + Customer' : 'Default + Customer'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 600 }}>
                            ★ {prod.rating} ({prod.reviews})
                          </span>
                        </td>
                        <td>
                          <div className="adm-prod-actions">
                            <Link
                              to={`/product/${prod._id}`}
                              className="adm-prod-icon-btn"
                              title="View in Shop"
                            >
                              <ExternalLink size={14} />
                            </Link>
                            <button
                              type="button"
                              className="adm-prod-icon-btn"
                              onClick={() => handleOpenEdit(prod)}
                              title="Edit Product"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="adm-prod-icon-btn danger"
                              onClick={() => handleDeleteProduct(prod)}
                              title="Delete Product"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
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

export default AdminProducts;
