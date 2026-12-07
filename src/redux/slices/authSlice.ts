import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { storage } from '@/utils/storage';
import type { User } from '@/services/api/modules/auth/types';

export interface AuthState {
  token: string | null;
  user: User | null;
  /** 'checking' until the saved session has been read on launch. */
  status: 'checking' | 'ready';
  onboarded: boolean;
}

const initialState: AuthState = {
  token: null,
  user: null,
  status: 'checking',
  onboarded: false,
};

/** Reads the saved session on app start (Splash waits for this). */
export const hydrateSession = createAsyncThunk('auth/hydrate', async () => {
  const [session, onboarded] = await Promise.all([storage.getSession(), storage.isOnboarded()]);
  return { token: session?.accessToken ?? null, onboarded };
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ token: string; user: User }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    setOnboarded(state) {
      state.onboarded = true;
    },
    logout(state) {
      state.token = null;
      state.user = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateSession.fulfilled, (state, action) => {
        state.token = action.payload.token;
        state.onboarded = action.payload.onboarded;
        state.status = 'ready';
      })
      .addCase(hydrateSession.rejected, state => {
        state.status = 'ready';
      });
  },
});

export const { setCredentials, setUser, setOnboarded, logout } = authSlice.actions;
export default authSlice.reducer;
