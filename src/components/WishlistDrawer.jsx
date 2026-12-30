import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { closeWishlist, removeWishlistItem, syncWishlistWithLiveProducts } from '../store/wishlistSlice';
import { addToCart } from '../store/cartSlice';
import { fastFetchJson } from '../utils/fastCache';
import './CartDrawer.css';
import { API_BASE_URL } from '../config/api';

const API_BASE = API_BASE_URL;

export default function WishlistDrawer() {
  const dispatch = useDispatch();
  const { ids, isOpen } = useSelector((state) => state.wishlist);
  const { user } = useSelector((state) => state.auth);
  const isAdminUser = user?.role === 'admin';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (ids.length === 0) {
      setProducts([]);
      return;
    }

    let active = true;
    setLoading(true);
    fastFetchJson(`${API_BASE}/api/products`, { ttlMs: 12000 })
      .then((data) => {
        if (!active) return;
        if (data?.success && Array.isArray(data.products)) {
          dispatch(syncWishlistWithLiveProducts(data.products));
          const map = new Map(data.products.map((p) => [String(p._id || p.id), p]));
          const matched = ids.map((id) => map.get(String(id))).filter(Boolean);
          setProducts(matched);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, ids, dispatch]);

  if (!isOpen) return null;

  const handleMoveToCart = (product) => {
    const stock = Number(product?.quantity ?? 0);
    if (isAdminUser || stock <= 0) return;
    dispatch(
      addToCart({
        product,
        size: product.sizes?.[0] || 'Standard',
        color: product.colorSwatches?.[0] || null,
        quantity: 1,
        openDrawer: true
      })
    );
    dispatch(closeWishlist());
  };

  return (
    <div
      className="cart-drawer-backdrop"
      onClick={() => dispatch(closeWishlist())}
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
    >
      <div className="cart-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer-header">
          <div className="cart-drawer-title-wrap">
            <Heart size={19} color="#B76E69" fill="#B76E69" />
            <h3 className="cart-drawer-title">Wishlist</h3>
            <span className="cart-drawer-count">
              {ids.length} item{ids.length === 1 ? '' : 's'}
            </span>
          </div>
          <button
            type="button"
            className="cart-drawer-close"
            onClick={() => dispatch(closeWishlist())}
            aria-label="Close Wishlist"
          >
            <X size={17} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {loading && products.length === 0 ? (
            <div className="cart-empty-state">
              <p>Loading your saved pieces...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="cart-empty-state">
              <Heart size={38} color="#C7A59D" strokeWidth={1.5} />
              <h4>Your wishlist is empty</h4>
              <p>Tap the heart icon on any product to save your favorites here for later.</p>
              <Link
                to="/shop/all-products"
                className="cart-empty-cta"
                onClick={() => dispatch(closeWishlist())}
              >
                Explore Shop
              </Link>
            </div>
          ) : (
            products.map((prod) => {
              const pid = String(prod._id || prod.id);
              const stock = Number(prod.quantity ?? 0);
              const isOut = stock <= 0;

              return (
                <div key={pid} className="cart-item-card">
                  <Link to={`/product/${pid}`} onClick={() => dispatch(closeWishlist())}>
                    <img
                      src={prod.image || prod.images?.[0]}
                      alt={prod.title || prod.name}
                      className="cart-item-img"
                    />
                  </Link>

                  <div className="cart-item-info">
                    <div>
                      <div className="cart-item-top">
                        <Link
                          to={`/product/${pid}`}
                          className="cart-item-title"
                          onClick={() => dispatch(closeWishlist())}
                        >
                          {prod.title || prod.name}
                        </Link>
                        <button
                          type="button"
                          className="cart-item-remove"
                          onClick={() => dispatch(removeWishlistItem(pid))}
                          title="Remove from wishlist"
                          aria-label="Remove from wishlist"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="cart-item-variants" style={{ marginTop: 4 }}>
                        <span>{isOut ? 'Out of Stock' : stock <= 5 ? `Only ${stock} left` : `${stock} in stock`}</span>
                      </div>
                    </div>

                    <div className="cart-item-bottom" style={{ marginTop: 8 }}>
                      <span className="cart-item-price">
                        PKR {Number(prod.price || 0).toLocaleString('en-PK')}
                      </span>

                      {!isAdminUser && (
                        <button
                          type="button"
                          disabled={isOut}
                          onClick={() => handleMoveToCart(prod)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '6px 12px',
                            borderRadius: '999px',
                            border: 'none',
                            backgroundColor: isOut ? '#9C928E' : '#BF726F',
                            color: '#FFFFFF',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            cursor: isOut ? 'not-allowed' : 'pointer'
                          }}
                        >
                          <ShoppingBag size={12} />
                          <span>{isOut ? 'Out of Stock' : 'Add to Cart'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
