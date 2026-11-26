import { createSlice } from '@reduxjs/toolkit';

const WISHLIST_STORAGE_KEY = 'bro_fusion_wishlist';

const loadWishlistFromStorage = () => {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to load wishlist:', err);
    return [];
  }
};

const saveWishlistToStorage = (items) => {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.error('Failed to save wishlist:', err);
  }
};

const initialState = {
  items: loadWishlistFromStorage(),
  loading: false,
  error: null,
};

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    fetchWishlist: (state) => {
      state.items = loadWishlistFromStorage();
    },
    toggleWishlistItem: (state, action) => {
      const payload = action.payload;
      const productId = typeof payload === 'string' ? payload : payload?._id || payload?.id;
      if (!productId) return;

      const exists = state.items.some((item) => (item._id || item.id) === productId);
      if (exists) {
        state.items = state.items.filter((item) => (item._id || item.id) !== productId);
      } else if (typeof payload === 'object') {
        state.items.push(payload);
      }
      saveWishlistToStorage(state.items);
    },
  },
});

export const { fetchWishlist, toggleWishlistItem } = wishlistSlice.actions;
export const toggleWishlist = toggleWishlistItem;
export default wishlistSlice.reducer;
