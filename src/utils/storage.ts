import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  session: 'vj.session',
  onboarded: 'vj.onboarded',
  /** Prefix for one-time notices, e.g. vj.notice.prashnaIntro. */
  notice: 'vj.notice.',
  /** Prefix for the Lal Kitab remedy being tracked, per birth profile. */
  lkRemedy: 'vj.lkRemedy.',
} as const;

export interface StoredSession {
  accessToken: string;
  userId: string;
}

/** Small typed wrapper so the rest of the app never touches raw keys. */
export const storage = {
  async getSession(): Promise<StoredSession | null> {
    const raw = await AsyncStorage.getItem(KEYS.session);
    try {
      return raw ? (JSON.parse(raw) as StoredSession) : null;
    } catch {
      return null;
    }
  },
  setSession: (session: StoredSession) =>
    AsyncStorage.setItem(KEYS.session, JSON.stringify(session)),
  clearSession: () => AsyncStorage.removeItem(KEYS.session),

  async isOnboarded(): Promise<boolean> {
    return (await AsyncStorage.getItem(KEYS.onboarded)) === '1';
  },
  setOnboarded: () => AsyncStorage.setItem(KEYS.onboarded, '1'),

  async isNoticeSeen(id: string): Promise<boolean> {
    return (await AsyncStorage.getItem(KEYS.notice + id)) === '1';
  },
  setNoticeSeen: (id: string) => AsyncStorage.setItem(KEYS.notice + id, '1'),

  async getLkRemedy<T>(profileId: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(KEYS.lkRemedy + profileId);
    try {
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  setLkRemedy: (profileId: string, value: unknown | null) =>
    value === null
      ? AsyncStorage.removeItem(KEYS.lkRemedy + profileId)
      : AsyncStorage.setItem(KEYS.lkRemedy + profileId, JSON.stringify(value)),
};
