import { createSlice } from '@reduxjs/toolkit';

const WISHLIST_STORAGE_KEY = 'elsacloset_wishlist_v1';

const loadInitialWishlist = () => {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? [...new Set(parsed.map((id) => String(id || '').trim()).filter(Boolean))]
      : [];
  } catch {
    return [];
  }
};

const saveWishlist = (ids) => {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    ids: loadInitialWishlist(),
    isOpen: false
  },
  reducers: {
    toggleWishlistItem: (state, action) => {
      const id = String(action.payload || '').trim();
      if (!id) return;
      if (state.ids.includes(id)) {
        state.ids = state.ids.filter((x) => x !== id);
      } else {
        state.ids.unshift(id);
      }
      saveWishlist(state.ids);
    },

    removeWishlistItem: (state, action) => {
      const id = String(action.payload || '').trim();
      state.ids = state.ids.filter((x) => x !== id);
      saveWishlist(state.ids);
    },

    mergeWishlistIds: (state, action) => {
      const serverIds = Array.isArray(action.payload) ? action.payload : [];
      if (serverIds.length === 0) return;
      const merged = [...new Set([...state.ids, ...serverIds.map((x) => String(x || '').trim()).filter(Boolean)])];
      state.ids = merged;
      saveWishlist(merged);
    },

    syncWishlistWithLiveProducts: (state, action) => {
      const liveProducts = Array.isArray(action.payload) ? action.payload : null;
      if (!liveProducts) return;
      const validSet = new Set(liveProducts.map((p) => String(p._id || p.id)));
      const filtered = state.ids.filter((id) => validSet.has(String(id)));
      if (filtered.length !== state.ids.length) {
        state.ids = filtered;
        saveWishlist(filtered);
      }
    },

    openWishlist: (state) => {
      state.isOpen = true;
    },

    closeWishlist: (state) => {
      state.isOpen = false;
    }
  }
});

export const {
  toggleWishlistItem,
  removeWishlistItem,
  mergeWishlistIds,
  syncWishlistWithLiveProducts,
  openWishlist,
  closeWishlist
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
