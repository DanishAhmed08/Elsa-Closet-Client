import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'glamgirls_cart_v1';
const COUPON_STORAGE_KEY = 'elsacloset_coupon_v1';

const loadInitialItems = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveItems = (items) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
};

const loadInitialCoupon = () => {
  try {
    const raw = localStorage.getItem(COUPON_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && parsed.code ? parsed : null;
  } catch {
    return null;
  }
};

const saveCoupon = (coupon) => {
  try {
    if (coupon && coupon.code) {
      localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(coupon));
    } else {
      localStorage.removeItem(COUPON_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
};

const buildItemKey = (productId, size = '', colorId = '') =>
  `${String(productId)}__${String(size || 'default')}__${String(colorId || 'default')}`;

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadInitialItems(),
    appliedCoupon: loadInitialCoupon(),
    isOpen: false
  },
  reducers: {
    addToCart: (state, action) => {
      const {
        product,
        size = '',
        color = null,
        quantity = 1,
        openDrawer = true
      } = action.payload || {};

      if (!product) return;
      const productId = String(product._id || product.id || '');
      if (!productId) return;

      // Strictly prevent adding out-of-stock products
      const maxStock = Math.max(0, Number(product.quantity ?? 0));
      if (maxStock <= 0) return;

      const chosenSize = size || product.sizes?.[0] || 'Standard';
      const colorObj =
        color && typeof color === 'object'
          ? color
          : product.colorSwatches?.[0] || {
              id: product.color || 'rose',
              name: product.color || 'Dusty Rose',
              hex: product.colorHexes?.[0] || '#B76E69'
            };

      const key = buildItemKey(productId, chosenSize, colorObj.id);
      const addQty = Math.max(1, Number(quantity) || 1);
      const existing = state.items.find((it) => it.key === key);

      if (existing) {
        existing.maxStock = maxStock;
        existing.quantity = Math.min(maxStock, existing.quantity + addQty);
      } else {
        state.items.unshift({
          key,
          productId,
          title: product.title || product.name || 'Elsa Closet Piece',
          image: product.image || product.images?.[0] || '',
          price: Number(product.price || 0),
          originalPrice: product.originalPrice ? Number(product.originalPrice) : null,
          size: chosenSize,
          colorId: colorObj.id || '',
          colorName: colorObj.name || '',
          colorHex: colorObj.hex || '#B76E69',
          quantity: Math.min(maxStock, addQty),
          maxStock
        });
      }

      saveItems(state.items);
      if (openDrawer) {
        state.isOpen = true;
      }
    },

    updateCartQuantity: (state, action) => {
      const { key, quantity } = action.payload || {};
      const item = state.items.find((it) => it.key === key);
      if (!item) return;
      const limit = Number(item.maxStock ?? 0);
      if (limit <= 0) {
        state.items = state.items.filter((it) => it.key !== key);
        saveItems(state.items);
        return;
      }
      const clamped = Math.min(limit, Math.max(1, Number(quantity) || 1));
      item.quantity = clamped;
      saveItems(state.items);
    },

    removeFromCart: (state, action) => {
      const key = action.payload;
      state.items = state.items.filter((it) => it.key !== key);
      if (state.items.length === 0) {
        state.appliedCoupon = null;
        saveCoupon(null);
      }
      saveItems(state.items);
    },

    clearCart: (state) => {
      state.items = [];
      state.appliedCoupon = null;
      saveItems([]);
      saveCoupon(null);
    },

    setAppliedCoupon: (state, action) => {
      const coupon = action.payload;
      // Enforce single coupon: ignore attempts to stack without removing first
      if (state.appliedCoupon && coupon && state.appliedCoupon.code !== coupon.code) {
        return;
      }
      state.appliedCoupon = coupon || null;
      saveCoupon(state.appliedCoupon);
    },

    removeAppliedCoupon: (state) => {
      state.appliedCoupon = null;
      saveCoupon(null);
    },

    // Merge server-persisted cart with local guest cart cleanly on login
    mergeCartItems: (state, action) => {
      const serverItems = Array.isArray(action.payload) ? action.payload : [];
      if (serverItems.length === 0) return;

      const mergedMap = new Map();
      for (const it of state.items) {
        if (it?.key && it?.productId) {
          mergedMap.set(it.key, { ...it });
        }
      }
      for (const sItem of serverItems) {
        if (!sItem?.key || !sItem?.productId) continue;
        if (mergedMap.has(sItem.key)) {
          const existing = mergedMap.get(sItem.key);
          const maxStock = Math.max(1, Number(existing.maxStock || sItem.maxStock || 10));
          existing.quantity = Math.min(maxStock, Math.max(existing.quantity || 1, sItem.quantity || 1));
        } else {
          mergedMap.set(sItem.key, { ...sItem });
        }
      }

      state.items = Array.from(mergedMap.values());
      saveItems(state.items);
    },

    removeProductById: (state, action) => {
      const targetId = String(action.payload || '');
      if (!targetId) return;
      const next = state.items.filter((it) => String(it.productId) !== targetId);
      if (next.length !== state.items.length) {
        state.items = next;
        if (state.items.length === 0) {
          state.appliedCoupon = null;
          saveCoupon(null);
        }
        saveItems(state.items);
      }
    },

    // Purge any cart items deleted in Admin or out of stock, and sync latest price/stock/title
    syncCartWithLiveProducts: (state, action) => {
      const liveProducts = Array.isArray(action.payload) ? action.payload : null;
      if (!liveProducts) return;
      const liveMap = new Map(
        liveProducts.map((p) => [String(p._id || p.id), p])
      );
      const synced = [];
      for (const item of state.items) {
        const live = liveMap.get(String(item.productId));
        if (!live) continue; // Product deleted by Admin -> remove completely
        const liveStock = Math.max(0, Number(live.quantity ?? 0));
        if (liveStock <= 0) continue; // Out of stock -> cannot be ordered, drop from bag
        synced.push({
          ...item,
          title: live.title || live.name || item.title,
          image: live.image || live.images?.[0] || item.image,
          price: Number(live.price ?? item.price),
          originalPrice: live.originalPrice ? Number(live.originalPrice) : null,
          maxStock: liveStock,
          quantity: Math.min(liveStock, Math.max(1, item.quantity || 1))
        });
      }
      state.items = synced;
      if (synced.length === 0 && state.appliedCoupon) {
        state.appliedCoupon = null;
        saveCoupon(null);
      }
      saveItems(state.items);
    },

    openCart: (state) => {
      state.isOpen = true;
    },

    closeCart: (state) => {
      state.isOpen = false;
    },

    toggleCart: (state) => {
      state.isOpen = !state.isOpen;
    }
  }
});

export const {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  setAppliedCoupon,
  removeAppliedCoupon,
  mergeCartItems,
  removeProductById,
  syncCartWithLiveProducts,
  openCart,
  closeCart,
  toggleCart
} = cartSlice.actions;

export default cartSlice.reducer;
