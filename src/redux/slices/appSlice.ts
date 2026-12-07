import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type Language = 'en' | 'hi';

interface AppState {
  language: Language;
}

const initialState: AppState = { language: 'en' };

/** App-wide UI preferences (not server data — that lives in RTK Query). */
const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setLanguage(state, action: PayloadAction<Language>) {
      state.language = action.payload;
    },
  },
});

export const { setLanguage } = appSlice.actions;
export default appSlice.reducer;
