import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  isSupabaseConfigured,
  supabaseGetSettings,
  supabaseUpdateSetting,
} from '../../services/supabase';

const SETTINGS_STORAGE_KEY = 'bro_fusion_settings';

const loadLocalSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveLocalSettings = (settings) => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn(e);
  }
};

export const fetchSettings = createAsyncThunk('settings/fetchSettings', async () => {
  try {
    if (isSupabaseConfigured()) {
      const settings = await supabaseGetSettings();
      saveLocalSettings(settings);
      return settings;
    }
  } catch (error) {
    console.warn('Supabase settings fallback to local:', error.message);
  }
  return loadLocalSettings();
});

export const updateSetting = createAsyncThunk('settings/updateSetting', async ({ key, value }) => {
  const current = loadLocalSettings();
  const updated = { ...current, [key]: value };
  saveLocalSettings(updated);

  if (isSupabaseConfigured()) {
    try {
      await supabaseUpdateSetting(key, value);
    } catch (error) {
      console.warn('Supabase updateSetting fallback:', error.message);
    }
  }
  return { key, value };
});

const initialState = {
  settings: loadLocalSettings(),
  loading: false,
  error: null,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.settings = action.payload || {};
      })
      .addCase(fetchSettings.rejected, (state) => {
        state.loading = false;
      })
      .addCase(updateSetting.fulfilled, (state, action) => {
        const { key, value } = action.payload;
        state.settings[key] = value;
      });
  },
});

export default settingsSlice.reducer;
