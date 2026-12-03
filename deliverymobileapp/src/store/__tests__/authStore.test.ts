import { beforeEach, describe, expect, it } from '@jest/globals';
import { authApi } from '@/services/authApi';
import axiosInstance from '@/services/api';
import { authStorage } from '@/services/authStorage';
import { useAuthStore } from '@/store/authStore';
import { useChangesStore } from '@/store/changesStore';

describe('auth (authStore + authApi)', () => {
  beforeEach(async () => {
    await authStorage.clearTokens();
    useAuthStore.setState({ isLoggedIn: false, isReady: false });
  });

  it('opens the login screen when no refresh token is saved', async () => {
    await useAuthStore.getState().checkSession();

    expect(useAuthStore.getState()).toMatchObject({
      isReady: true,
      isLoggedIn: false,
    });
  });

  it('stays logged in after an app restart when a refresh token is saved', async () => {
    await authStorage.saveTokens('access-1', 'refresh-1');

    await useAuthStore.getState().checkSession();

    expect(useAuthStore.getState()).toMatchObject({
      isReady: true,
      isLoggedIn: true,
    });
  });

  it('login saves both tokens in secure storage', async () => {
    axiosInstance.defaults.adapter = async (config) => ({
      data: { accessToken: 'access-1', refreshToken: 'refresh-1' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    });

    await authApi.login('driver@example.com', 'driver123');

    expect(await authStorage.getTokens()).toEqual({
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
    });
  });

  it('sign out removes the tokens but keeps unsent changes', async () => {
    await authStorage.saveTokens('access-1', 'refresh-1');
    useChangesStore.setState({
      changes: [{ changeId: 'c1', state: 'waiting' } as any],
    });

    await useAuthStore.getState().signOut();

    expect(useAuthStore.getState().isLoggedIn).toBe(false);
    expect(await authStorage.getTokens()).toEqual({
      accessToken: null,
      refreshToken: null,
    });
    expect(useChangesStore.getState().changes).toHaveLength(1);
  });
});
