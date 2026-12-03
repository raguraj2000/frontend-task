import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from './authStore';

describe('authStore', () => {
  beforeEach(() => useAuthStore.getState().signOut());

  it('keeps both tokens after login', () => {
    useAuthStore.getState().setTokens('access-1', 'refresh-1');

    expect(useAuthStore.getState().accessToken).toBe('access-1');
    expect(useAuthStore.getState().refreshToken).toBe('refresh-1');
  });

  it('saves ONLY the refresh token in localStorage', () => {
    useAuthStore.getState().setTokens('access-1', 'refresh-1');

    const saved = localStorage.getItem('auth') ?? '';
    expect(saved).toContain('refresh-1');
    expect(saved).not.toContain('access-1');
  });

  it('signOut clears both tokens', () => {
    useAuthStore.getState().setTokens('access-1', 'refresh-1');
    useAuthStore.getState().signOut();

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().refreshToken).toBeNull();
  });
});
