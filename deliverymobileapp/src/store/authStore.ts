import { create } from 'zustand';
import { authStorage } from '@/services/authStorage';

interface AuthStore {
  isLoggedIn: boolean;
  isReady: boolean; // false until SecureStore was checked on app start
  checkSession: () => Promise<void>;
  signIn: () => void;
  signOut: () => Promise<void>;
}

// Logged in = a refresh token is saved.
// The 30s access token is renewed by api.ts. When the refresh token
// expires (10 min) api.ts calls signOut() and the driver sees login again.
export const useAuthStore = create<AuthStore>((set) => ({
  isLoggedIn: false,
  isReady: false,

  checkSession: async () => {
    const { refreshToken } = await authStorage.getTokens();
    set({ isLoggedIn: Boolean(refreshToken), isReady: true });
  },

  signIn: () => set({ isLoggedIn: true }),

  signOut: async () => {
    await authStorage.clearTokens(); // offline changes are NOT deleted
    set({ isLoggedIn: false });
  },
}));
