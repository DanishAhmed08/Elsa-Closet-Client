import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Star,
  Trash2,
  Upload,
  Check,
  ExternalLink,
  Plus,
  Crop
} from 'lucide-react';
import adminCard1Bg from '../../assets/Admin Assets/Admin Card 1.PNG';
import adminCard2Bg from '../../assets/Admin Assets/Admin Card 2,4.PNG';
import HeroImageCropModal from './HeroImageCropModal';
import './AdminEditHomePage.css';
import './AdminReviews.css';
import { LIMITS, clampText } from '../../utils/validation';
import { API_BASE_URL } from '../../config/api';
import { buildAdminRequestInit } from '../../utils/adminSession';

const API_BASE = API_BASE_URL;

const AdminReviews = ({ globalSearchQuery = '' }) => {
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({
    totalCustomerReviews: 0,
    totalCustomReviews: 0,
    totalReviews: 0,
    reviewedProductsCount: 0,
    avgStoreRating: '0.0'
  });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Selected Product for Rating Override & Adding Custom Review
  const [selectedProductId, setSelectedProductId] = useState('');

  // Overall Rating form state for selected product
  const [ratingMode, setRatingMode] = useState('default');
  const [customRating, setCustomRating] = useState('4.9');
  const [customReviewCount, setCustomReviewCount] = useState('0');
  const [savingRating, setSavingRating] = useState(false);

  // Add Custom Review form state for selected product
  const [newReview, setNewReview] = useState({
    name: '',
    rating: 5,
    comment: '',
    imageFile: null,
    imagePreview: ''
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [cropSrc, setCropSrc] = useState('');

  // Right-side All Reviews Feed filters
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'customer' | 'admin'
  const [feedProductFilter, setFeedProductFilter] = useState('all');

  const showToast = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4200);
  };

  const syncRatingFormFromProduct = (prod) => {
    if (!prod) return;
    setRatingMode(prod.ratingMode === 'custom' ? 'custom' : 'default');
    setCustomRating(String(prod.ratingMode === 'custom' ? prod.customRating : prod.computedAvgRating ?? 4.9));
    setCustomReviewCount(String(prod.customReviewCount ?? 0));
  };

  const fetchReviewsData = async (preferredProdId = null) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/admin/reviews`, buildAdminRequestInit({ method: 'GET' }));
      const data = await res.json();
      if (res.ok && data.success) {
        const nextProducts = data.products || [];
        setReviews(data.reviews || []);
        setProducts(nextProducts);
        if (data.summary) setSummary(data.summary);

        const targetId = preferredProdId || selectedProductId || nextProducts[0]?._id || '';
        const matched = nextProducts.find((p) => p._id === targetId) || nextProducts[0];
        if (matched) {
          setSelectedProductId(matched._id);
          syncRatingFormFromProduct(matched);
        }
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
      showToast('error', 'Failed to load reviews from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewsData();
  }, []);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const handleSelectProduct = (prodId) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p._id === prodId);
    syncRatingFormFromProduct(prod);
  };

  const handleSaveRating = async () => {
    if (!selectedProductId) return;
    if (ratingMode === 'custom') {
      const score = Number(customRating);
      if (Number.isNaN(score) || score < 1 || score > 5) {
        showToast('error', 'Custom rating score must be between 1.0 and 5.0.');
        return;
      }
    }

    try {
      setSavingRating(true);
      const res = await fetch(
        `${API_BASE}/api/admin/reviews/${selectedProductId}/rating`,
        buildAdminRequestInit({
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ratingMode,
            customRating: Number(customRating),
            customReviewCount: Number(customReviewCount) || 0
          })
        })
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to save rating');
      }
      showToast('success', data.message || 'Product overall rating updated!');
      await fetchReviewsData(selectedProductId);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSavingRating(false);
    }
  };

  const handleSelectReviewImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('error', 'Image size must be less than 10MB.');
      e.target.value = '';
      return;
    }
    const objUrl = URL.createObjectURL(file);
    setCropSrc(objUrl);
    e.target.value = '';
  };

  const handleCropCancel = () => {
    if (cropSrc && cropSrc.startsWith('blob:')) {
      URL.revokeObjectURL(cropSrc);
    }
    setCropSrc('');
  };

  const handleCropApply = ({ file, previewUrl }) => {
    if (cropSrc && cropSrc.startsWith('blob:')) {
      URL.revokeObjectURL(cropSrc);
    }
    setCropSrc('');
    setNewReview((prev) => ({
      ...prev,
      imageFile: file,
      imagePreview: previewUrl
    }));
  };

  const handleAddCustomReview = async (e) => {
    e.preventDefault();
    if (!selectedProductId) {
      showToast('error', 'Please select a product first.');
      return;
    }
    if (!newReview.comment.trim() && !newReview.imageFile) {
      showToast('error', 'Please enter a written review or attach a review image.');
      return;
    }

    try {
      setSubmittingReview(true);
      const fd = new FormData();
      fd.append('name', newReview.name.trim() || 'Elsa Closet Customer');
      fd.append('rating', String(newReview.rating || 5));
      fd.append('comment', newReview.comment.trim());
      if (newReview.imageFile) {
        fd.append('image', newReview.imageFile);
      }

      const res = await fetch(
        `${API_BASE}/api/admin/reviews/${selectedProductId}`,
        buildAdminRequestInit({
          method: 'POST',
          body: fd
        })
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to add review');
      }

      setNewReview({ name: '', rating: 5, comment: '', imageFile: null, imagePreview: '' });
      showToast('success', data.message || 'Custom review published!');
      await fetchReviewsData(selectedProductId);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (rev) => {
    if (!window.confirm(`Delete this review by "${rev.name}" on "${rev.productTitle}"?`)) return;
    try {
      const res = await fetch(
        `${API_BASE}/api/admin/reviews/${rev.productId}/${rev.source}/${rev._id}`,
        buildAdminRequestInit({ method: 'DELETE' })
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to delete review');
      }
      showToast('success', data.message || 'Review deleted.');
      await fetchReviewsData(selectedProductId);
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const filteredReviews = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      if (sourceFilter !== 'all' && r.source !== sourceFilter) return false;
      if (feedProductFilter !== 'all' && r.productId !== feedProductFilter) return false;
      if (!q) return true;
      return (
        r.name?.toLowerCase().includes(q) ||
        r.comment?.toLowerCase().includes(q) ||
        r.productTitle?.toLowerCase().includes(q)
      );
    });
  }, [reviews, sourceFilter, feedProductFilter, globalSearchQuery]);

  return (
    <div className="adm-rev-wrapper">
      {feedback.text && (
        <div className={`adm-rev-alert ${feedback.type}`}>{feedback.text}</div>
      )}

      {/* Row 1: KPI Cards */}
      <section className="adm-rev-kpi-grid">
        <div className="adm-rev-kpi-card" style={{ backgroundImage: `url("${adminCard1Bg}")` }}>
          <p className="adm-rev-kpi-label">Customer Ratings</p>
          <div className="adm-rev-kpi-val">
            {loading ? <span className="adm-rev-skel-bone" style={{ width: 48, height: 30 }} /> : summary.totalCustomerReviews}
          </div>
          <p className="adm-rev-kpi-sub">Submitted by shoppers</p>
        </div>

        <div className="adm-rev-kpi-card" style={{ backgroundImage: `url("${adminCard2Bg}")` }}>
          <p className="adm-rev-kpi-label">Admin Custom Ratings</p>
          <div className="adm-rev-kpi-val">
            {loading ? <span className="adm-rev-skel-bone" style={{ width: 48, height: 30 }} /> : summary.totalCustomReviews}
          </div>
          <p className="adm-rev-kpi-sub">Added from dashboard</p>
        </div>

        <div className="adm-rev-kpi-card">
          <p className="adm-rev-kpi-label">Products Rated</p>
          <div className="adm-rev-kpi-val">
            {loading ? <span className="adm-rev-skel-bone" style={{ width: 48, height: 30 }} /> : summary.reviewedProductsCount}
          </div>
          <p className="adm-rev-kpi-sub">Out of {products.length} products</p>
        </div>

        <div className="adm-rev-kpi-card" style={{ backgroundImage: `url("${adminCard2Bg}")` }}>
          <p className="adm-rev-kpi-label">Avg Rating</p>
          <div className="adm-rev-kpi-val">
            {loading ? <span className="adm-rev-skel-bone" style={{ width: 64, height: 30 }} /> : `${summary.avgStoreRating} ★`}
          </div>
          <p className="adm-rev-kpi-sub">Product &amp; Order Reviews</p>
        </div>
      </section>

      {/* Main Workspace */}
      <div className="adm-rev-main-grid">
        {/* LEFT PANEL: Select Product -> Manage Overall Rating & Add Custom Review */}
        <div className="adm-rev-panel">
          <h2 className="adm-rev-panel-title">
            Manage Product <span className="adm-rev-panel-title-italic">Rating &amp; Reviews</span>
          </h2>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="adm-rev-skel-bone" style={{ width: '100%', height: 42 }} />
              <span className="adm-rev-skel-bone" style={{ width: '100%', height: 78, borderRadius: 14 }} />
              <span className="adm-rev-skel-bone" style={{ width: '100%', height: 170, borderRadius: 16 }} />
              <span className="adm-rev-skel-bone" style={{ width: '100%', height: 220, borderRadius: 16 }} />
            </div>
          ) : products.length === 0 ? (
            <div className="adm-rev-empty">
              <MessageSquare size={32} color="#B76E69" />
              <h4>No Products Added Yet</h4>
              <p>Add a product in Admin → Products first to manage its reviews and custom overall rating here.</p>
            </div>
          ) : (
            <>
              <div className="adm-rev-field">
                <label className="adm-rev-label">Select Product</label>
                <select
                  className="adm-rev-select"
                  value={selectedProductId}
                  onChange={(e) => handleSelectProduct(e.target.value)}
                >
                  {products.map((prod) => (
                    <option key={prod._id} value={prod._id}>
                      {prod.title} — {Number(prod.rating || 0).toFixed(1)} ★ ({prod.totalReviewsCount} review{prod.totalReviewsCount === 1 ? '' : 's'})
                    </option>
                  ))}
                </select>
              </div>

              {selectedProduct && (
                <>
                  <div className="adm-rev-selected-prod">
                    {selectedProduct.image && (
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.title}
                        className="adm-rev-selected-thumb"
                      />
                    )}
                    <div className="adm-rev-selected-meta">
                      <h4>{selectedProduct.title}</h4>
                      <p>
                        {selectedProduct.customerReviewsCount} customer • {selectedProduct.customReviewsCount} admin • Default avg: <strong>{Number(selectedProduct.computedAvgRating || 4.9).toFixed(1)} ★</strong>
                      </p>
                    </div>
                    <span className="adm-rev-selected-rating-pill">
                      <Star size={14} fill="#B76E69" color="#B76E69" />
                      {Number(selectedProduct.rating || 4.9).toFixed(1)}
                    </span>
                  </div>

                  {/* Card 1: Overall Rating Control */}
                  <div className="adm-rev-subcard">
                    <h3 className="adm-rev-subcard-title">
                      <Star size={17} color="#B76E69" />
                      <span>Overall Rating</span>
                    </h3>

                    <div className="adm-rev-mode-switch">
                      <button
                        type="button"
                        className={`adm-rev-mode-btn ${ratingMode === 'default' ? 'active' : ''}`}
                        onClick={() => setRatingMode('default')}
                      >
                        Use Default (Customer Reviews)
                      </button>
                      <button
                        type="button"
                        className={`adm-rev-mode-btn ${ratingMode === 'custom' ? 'active' : ''}`}
                        onClick={() => setRatingMode('custom')}
                      >
                        Set Custom Rating
                      </button>
                    </div>

                    {ratingMode === 'default' ? (
                      <div className="adm-rev-info-note">
                        Using automatic average rating (<strong>{Number(selectedProduct.computedAvgRating || 4.9).toFixed(1)} ★</strong>) calculated from customer &amp; admin reviews. Switch to &ldquo;Set Custom Rating&rdquo; to override it (for example changing 2.0 to 3.0).
                      </div>
                    ) : (
                      <div className="adm-rev-rating-inputs">
                        <div className="adm-rev-field">
                          <label className="adm-rev-label">Custom Rating Score (1.0 – 5.0)</label>
                          <input
                            type="number"
                            min="1"
                            max="5"
                            step="0.1"
                            className="adm-rev-input"
                            value={customRating}
                            onChange={(e) => setCustomRating(e.target.value)}
                          />
                        </div>
                        <div className="adm-rev-field">
                          <label className="adm-rev-label">Extra Review Count (Optional)</label>
                          <input
                            type="number"
                            min="0"
                            max="100000"
                            className="adm-rev-input"
                            value={customReviewCount}
                            onChange={(e) => setCustomReviewCount(e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      className="adm-rev-primary-btn"
                      onClick={handleSaveRating}
                      disabled={savingRating}
                    >
                      <Check size={15} />
                      <span>{savingRating ? 'Saving Rating...' : 'Save Overall Rating'}</span>
                    </button>
                  </div>

                  {/* Card 2: Add Custom Review (Default Reviews Always Stay ON) */}
                  <form className="adm-rev-subcard" onSubmit={handleAddCustomReview}>
                    <h3 className="adm-rev-subcard-title">
                      <MessageSquare size={17} color="#B76E69" />
                      <span>Add Custom Review</span>
                    </h3>

                    <div className="adm-rev-info-note">
                      Customer-submitted reviews always remain active and cannot be turned off. Any custom review you add here will appear alongside customer reviews on this product (no static placeholder reviews are shown).
                    </div>

                    <div className="adm-rev-rating-inputs">
                      <div className="adm-rev-field">
                        <label className="adm-rev-label">Reviewer Name</label>
                        <input
                          type="text"
                          className="adm-rev-input"
                          placeholder="e.g. Ayesha Khan"
                          value={newReview.name}
                          onChange={(e) =>
                            setNewReview((p) => ({
                              ...p,
                              name: clampText(e.target.value, LIMITS.REVIEW_NAME_MAX)
                            }))
                          }
                          maxLength={LIMITS.REVIEW_NAME_MAX}
                        />
                      </div>

                      <div className="adm-rev-field">
                        <label className="adm-rev-label">Star Rating</label>
                        <div className="adm-rev-stars-picker">
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <button
                              key={starVal}
                              type="button"
                              className="adm-rev-star-btn"
                              onClick={() => setNewReview((p) => ({ ...p, rating: starVal }))}
                            >
                              <Star
                                size={17}
                                fill={starVal <= newReview.rating ? '#B76E69' : 'none'}
                                color="#B76E69"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="adm-rev-field">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label className="adm-rev-label">Written Review (Optional if photo attached)</label>
                        <span style={{ fontSize: '0.72rem', color: '#8A7674' }}>
                          {newReview.comment.length} / {LIMITS.REVIEW_COMMENT_MAX}
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        className="adm-rev-textarea"
                        placeholder="Write customer feedback here..."
                        value={newReview.comment}
                        onChange={(e) =>
                          setNewReview((p) => ({
                            ...p,
                            comment: clampText(e.target.value, LIMITS.REVIEW_COMMENT_MAX)
                          }))
                        }
                        maxLength={LIMITS.REVIEW_COMMENT_MAX}
                      />
                    </div>

                    <div className="adm-rev-img-row">
                      {newReview.imagePreview && (
                        <div className="adm-rev-img-preview">
                          <img src={newReview.imagePreview} alt="Review attachment" />
                        </div>
                      )}
                      <label className="adm-rev-upload-label">
                        <Upload size={14} />
                        <span>{newReview.imagePreview ? 'Change Photo' : 'Attach Review Image'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleSelectReviewImage}
                          style={{ display: 'none' }}
                        />
                      </label>
                      {newReview.imagePreview && (
                        <>
                          <button
                            type="button"
                            className="adm-rev-ghost-btn"
                            onClick={() => setCropSrc(newReview.imagePreview)}
                          >
                            <Crop size={13} />
                            <span>Crop Photo</span>
                          </button>
                          <button
                            type="button"
                            className="adm-rev-ghost-btn"
                            onClick={() => setNewReview((p) => ({ ...p, imageFile: null, imagePreview: '' }))}
                          >
                            Remove Photo
                          </button>
                        </>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="adm-rev-primary-btn"
                      disabled={submittingReview}
                    >
                      <Plus size={15} />
                      <span>{submittingReview ? 'Adding Review...' : 'Add Review to Product'}</span>
                    </button>
                  </form>
                </>
              )}
            </>
          )}
        </div>

        {/* RIGHT PANEL: All Customer & Admin Reviews Feed Across Every Product */}
        <div className="adm-rev-panel">
          <div className="adm-rev-feed-header">
            <h2 className="adm-rev-panel-title">
              All Customer <span className="adm-rev-panel-title-italic">Reviews</span>
            </h2>

            <div className="adm-rev-feed-controls">
              <div className="adm-rev-filter-pills">
                {[
                  { key: 'all', label: `All (${reviews.length})` },
                  { key: 'customer', label: `Customers (${summary.totalCustomerReviews})` },
                  { key: 'admin', label: `Admin Added (${summary.totalCustomReviews})` }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`adm-rev-filter-pill ${sourceFilter === tab.key ? 'active' : ''}`}
                    onClick={() => setSourceFilter(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <select
                className="adm-rev-product-filter"
                value={feedProductFilter}
                onChange={(e) => setFeedProductFilter(e.target.value)}
              >
                <option value="all">All Products</option>
                {products.map((prod) => (
                  <option key={prod._id} value={prod._id}>
                    {prod.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="adm-rev-list">
              {[1, 2, 3, 4].map((idx) => (
                <div key={`rev-skel-${idx}`} className="adm-rev-item-card">
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <span className="adm-rev-skel-bone" style={{ width: 36, height: 36, borderRadius: '50%' }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span className="adm-rev-skel-bone" style={{ width: 145, height: 14 }} />
                      <span className="adm-rev-skel-bone" style={{ width: 105, height: 11 }} />
                    </div>
                  </div>
                  <span className="adm-rev-skel-bone" style={{ width: '92%', height: 14 }} />
                  <span className="adm-rev-skel-bone" style={{ width: 185, height: 36, borderRadius: 10 }} />
                </div>
              ))}
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="adm-rev-empty">
              <MessageSquare size={34} color="#B76E69" />
              <h4>No Reviews Found</h4>
              <p>
                Customer reviews submitted from product pages and custom reviews you add will appear here with the exact product they belong to.
              </p>
            </div>
          ) : (
            <div className="adm-rev-list">
              {filteredReviews.map((rev) => (
                <div key={`${rev.source}-${rev._id}`} className="adm-rev-item-card">
                  <div className="adm-rev-item-top">
                    <div className="adm-rev-reviewer-row">
                      <div className="adm-rev-avatar">
                        {(rev.name || 'C').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="adm-rev-reviewer-name">
                          <span>{rev.name}</span>
                          <span className={`adm-rev-source-badge ${rev.source}`}>
                            {rev.source === 'customer' ? 'Customer Review' : 'Admin Added'}
                          </span>
                        </p>
                        <div className="adm-rev-stars-date">
                          <span style={{ display: 'inline-flex', gap: 2 }}>
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                size={12}
                                fill={s <= rev.rating ? '#B76E69' : 'none'}
                                color="#B76E69"
                              />
                            ))}
                          </span>
                          <span>•</span>
                          <span>{rev.date}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="adm-rev-delete-btn"
                      onClick={() => handleDeleteReview(rev)}
                      title="Delete review"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {rev.comment && (
                    <p className="adm-rev-item-comment">&ldquo;{rev.comment}&rdquo;</p>
                  )}

                  {rev.image && (
                    <img
                      src={rev.image}
                      alt={`Review by ${rev.name}`}
                      className="adm-rev-item-photo"
                    />
                  )}

                  <Link
                    to={`/product/${rev.productId}`}
                    className="adm-rev-product-tag"
                    title="Open product page"
                  >
                    {rev.productImage && <img src={rev.productImage} alt={rev.productTitle} />}
                    <span>Product: {rev.productTitle}</span>
                    <ExternalLink size={12} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {cropSrc && (
        <HeroImageCropModal
          imageSrc={cropSrc}
          mode="review"
          aspectRatio={2.5}
          outputWidth={1000}
          outputHeight={400}
          modalTitle="Crop Review Image"
          sizeBadge="5:2 • 1000 × 400 px"
          filePrefix="review-photo"
          onCancel={handleCropCancel}
          onApply={handleCropApply}
        />
      )}
    </div>
  );
};

export default AdminReviews;
