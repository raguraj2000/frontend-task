import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthStore {
  accessToken: string | null; // memory only: gone on page reload (30s anyway)
  refreshToken: string | null; // saved, so a page reload keeps you logged in
  setTokens: (accessToken: string, refreshToken: string) => void;
  setAccessToken: (accessToken: string) => void;
  signOut: () => void;
}

// httpOnly cookies must be set by the server (Set-Cookie). This mock API
// returns tokens in JSON, so the client stores them:
// access token in memory, refresh token persisted to localStorage.
export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      setTokens: (accessToken, refreshToken) =>
        set({ accessToken, refreshToken }),
      setAccessToken: (accessToken) => set({ accessToken }),
      signOut: () => set({ accessToken: null, refreshToken: null }),
    }),
    {
      name: 'auth',
      partialize: (state) => ({ refreshToken: state.refreshToken }), // never save the access token
    },
  ),
);

// Logged in = we have a refresh token
export const useIsLoggedIn = () => useAuthStore((s) => Boolean(s.refreshToken));
