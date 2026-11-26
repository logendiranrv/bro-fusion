import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../services/supabase';

export const registerUser = createAsyncThunk('auth/register', async (userData, thunkAPI) => {
  try {
    if (!supabase) {
      return thunkAPI.rejectWithValue('Connect Supabase in Admin Settings to enable user accounts');
    }
    const { data, error } = await supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: { name: userData.name, phone: userData.phone },
      },
    });
    if (error) throw error;
    const user = data.user
      ? {
          id: data.user.id,
          email: data.user.email,
          name: data.user.user_metadata?.name || userData.name,
          phone: data.user.user_metadata?.phone || userData.phone,
        }
      : null;
    if (data.session?.access_token) {
      localStorage.setItem('token', data.session.access_token);
    }
    return { user, token: data.session?.access_token || null };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Registration failed');
  }
});

export const loginUser = createAsyncThunk('auth/login', async (userData, thunkAPI) => {
  try {
    if (!supabase) {
      return thunkAPI.rejectWithValue('Connect Supabase in Admin Settings to enable user login');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: userData.email,
      password: userData.password,
    });
    if (error) throw error;
    const user = data.user
      ? {
          id: data.user.id,
          email: data.user.email,
          name: data.user.user_metadata?.name || data.user.email,
          phone: data.user.user_metadata?.phone || '',
        }
      : null;
    if (data.session?.access_token) {
      localStorage.setItem('token', data.session.access_token);
    }
    return { user, token: data.session?.access_token || null };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Login failed');
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, thunkAPI) => {
  try {
    if (!supabase) return { user: null };
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) return { user: null };
    return {
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || data.user.email,
        phone: data.user.user_metadata?.phone || '',
      },
    };
  } catch (error) {
    return thunkAPI.rejectWithValue(error.message || 'Failed to fetch user');
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  if (supabase) {
    await supabase.auth.signOut().catch(() => {});
  }
  localStorage.removeItem('token');
  return null;
});

const initialState = {
  user: null,
  token: localStorage.getItem('token') || null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMe.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.loading = false;
        state.user = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
