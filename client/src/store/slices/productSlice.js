import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  isSupabaseConfigured,
  supabaseGetProducts,
  supabaseGetProductBySlug,
  supabaseGetCategories,
} from '../../services/supabase';

const DEFAULT_CATEGORIES = [
  { _id: 'cat-1', name: 'T-Shirt', slug: 't-shirt' },
  { _id: 'cat-2', name: 'Shirt', slug: 'shirt' },
  { _id: 'cat-3', name: 'Pant', slug: 'pant' },
  { _id: 'cat-4', name: 'Track', slug: 'track' },
  { _id: 'cat-5', name: 'Hoodie', slug: 'hoodie' },
];

const getLocalStoredProducts = () => {
  try {
    const raw = localStorage.getItem('bro_products');
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn(e);
  }
  return [];
};

const filterLocalProducts = (products, queryParams = {}) => {
  let list = [...products];
  if (queryParams.category) {
    list = list.filter((p) => p.category === queryParams.category || p.categoryId === queryParams.category);
  }
  if (queryParams.search) {
    const q = queryParams.search.toLowerCase();
    list = list.filter((p) => p.name?.toLowerCase().includes(q));
  }
  if (queryParams.sort === 'price-asc' || queryParams.sort === 'price_asc') {
    list.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
  } else if (queryParams.sort === 'price-desc' || queryParams.sort === 'price_desc') {
    list.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
  }
  return list;
};

export const fetchProducts = createAsyncThunk('products/fetchAll', async (queryParams = {}) => {
  try {
    if (isSupabaseConfigured()) {
      const products = await supabaseGetProducts(queryParams);
      return { success: true, products, total: products.length };
    }
  } catch (error) {
    console.warn('Supabase products fallback to local:', error.message);
  }
  const local = filterLocalProducts(getLocalStoredProducts(), queryParams);
  return { success: true, products: local, total: local.length };
});

export const fetchFeaturedProducts = createAsyncThunk('products/fetchFeatured', async () => {
  try {
    if (isSupabaseConfigured()) {
      const products = await supabaseGetProducts();
      const featured = products.filter((p) => p.isFeatured).slice(0, 8);
      return { success: true, products: featured.length ? featured : products.slice(0, 8) };
    }
  } catch (error) {
    console.warn('Supabase featured fallback to local:', error.message);
  }
  const local = getLocalStoredProducts();
  const featured = local.filter((p) => p.isFeatured);
  return { success: true, products: featured.length ? featured : local.slice(0, 8) };
});

export const fetchNewArrivals = createAsyncThunk('products/fetchNewArrivals', async () => {
  try {
    if (isSupabaseConfigured()) {
      const products = await supabaseGetProducts();
      const arrivals = products.filter((p) => p.isNewArrival).slice(0, 8);
      return { success: true, products: arrivals.length ? arrivals : products.slice(0, 8) };
    }
  } catch (error) {
    console.warn('Supabase new arrivals fallback to local:', error.message);
  }
  const local = getLocalStoredProducts();
  const arrivals = local.filter((p) => p.isNewArrival);
  return { success: true, products: arrivals.length ? arrivals : local.slice(0, 8) };
});

export const fetchBestSellers = createAsyncThunk('products/fetchBestSellers', async () => {
  try {
    if (isSupabaseConfigured()) {
      const products = await supabaseGetProducts();
      const best = products.filter((p) => p.isBestSeller).slice(0, 8);
      return { success: true, products: best.length ? best : products.slice(0, 8) };
    }
  } catch (error) {
    console.warn('Supabase best sellers fallback to local:', error.message);
  }
  const local = getLocalStoredProducts();
  const best = local.filter((p) => p.isBestSeller);
  return { success: true, products: best.length ? best : local.slice(0, 8) };
});

export const fetchProductBySlug = createAsyncThunk('products/fetchSingle', async (slug, thunkAPI) => {
  try {
    if (isSupabaseConfigured()) {
      const product = await supabaseGetProductBySlug(slug);
      if (product) return { success: true, product };
    }
  } catch (error) {
    console.warn('Supabase single product fallback to local:', error.message);
  }
  const local = getLocalStoredProducts();
  const found = local.find((p) => p.slug === slug || p._id === slug);
  if (found) return { success: true, product: found };
  return thunkAPI.rejectWithValue('Product not found');
});

export const fetchCategories = createAsyncThunk('products/fetchCategories', async () => {
  try {
    if (isSupabaseConfigured()) {
      const categories = await supabaseGetCategories();
      return { success: true, categories };
    }
  } catch (error) {
    console.warn('Supabase categories fallback to local:', error.message);
  }
  try {
    const stored = localStorage.getItem('bro_categories');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.length > 0) return { success: true, categories: parsed };
    }
  } catch (e) {
    console.warn(e);
  }
  return { success: true, categories: DEFAULT_CATEGORIES };
});

const initialState = {
  items: [],
  featured: [],
  newArrivals: [],
  bestSellers: [],
  categories: [],
  currentProduct: null,
  total: 0,
  loading: false,
  error: null,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.products || [];
        state.total = action.payload.total || action.payload.products?.length || 0;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        state.featured = action.payload.products || [];
      })
      .addCase(fetchNewArrivals.fulfilled, (state, action) => {
        state.newArrivals = action.payload.products || [];
      })
      .addCase(fetchBestSellers.fulfilled, (state, action) => {
        state.bestSellers = action.payload.products || [];
      })
      .addCase(fetchProductBySlug.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProductBySlug.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProduct = action.payload.product;
      })
      .addCase(fetchProductBySlug.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload.categories || DEFAULT_CATEGORIES;
      });
  },
});

export const { clearCurrentProduct } = productSlice.actions;
export default productSlice.reducer;
