import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import axiosInstance from '@/services/api';
import { authStorage } from '@/services/authStorage';
import { useAuthStore } from '@/store/authStore';

const fakeServer = jest.fn(async (config: InternalAxiosRequestConfig) => {
  if (config.headers.Authorization === 'Bearer new-token') {
    return {
      data: { ok: true },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  }
  const response = {
    data: {},
    status: 401,
    statusText: 'Unauthorized',
    headers: {},
    config,
  };
  throw new AxiosError(
    'Unauthorized',
    'ERR_BAD_REQUEST',
    config,
    null,
    response,
  );
});
axiosInstance.defaults.adapter = fakeServer;

// api.ts calls /auth/refresh with plain axios.post
const refreshCall = jest.spyOn(axios, 'post');

describe('token refresh (api.ts)', () => {
  beforeEach(async () => {
    fakeServer.mockClear();
    refreshCall.mockReset();
    await authStorage.saveTokens('expired-token', 'refresh-1');
    useAuthStore.setState({ isLoggedIn: true });
  });

  it('on 401 gets a new access token and retries the request once', async () => {
    refreshCall.mockResolvedValue({ data: { accessToken: 'new-token' } });

    const response = await axiosInstance.get('/deliveries');

    expect(response.status).toBe(200);
    expect(refreshCall).toHaveBeenCalledWith('http://api.test/auth/refresh', {
      refreshToken: 'refresh-1',
    });
    expect(fakeServer).toHaveBeenCalledTimes(2); // first try + one retry
    expect((await authStorage.getTokens()).accessToken).toBe('new-token');
  });

  it('3 requests failing together share ONE refresh call', async () => {
    refreshCall.mockResolvedValue({ data: { accessToken: 'new-token' } });

    const responses = await Promise.all([
      axiosInstance.get('/deliveries?page=1'),
      axiosInstance.get('/deliveries?page=2'),
      axiosInstance.get('/deliveries?page=3'),
    ]);

    expect(refreshCall).toHaveBeenCalledTimes(1);
    expect(responses.map((r) => r.status)).toEqual([200, 200, 200]);
  });

  it('logs out when the refresh token has expired (401 from /auth/refresh)', async () => {
    refreshCall.mockRejectedValue({ response: { status: 401 } });

    await expect(axiosInstance.get('/deliveries')).rejects.toBeTruthy();

    expect(useAuthStore.getState().isLoggedIn).toBe(false); // -> login screen
    expect((await authStorage.getTokens()).refreshToken).toBeNull();
  });

  it('does NOT log out when the refresh fails because there is no internet', async () => {
    refreshCall.mockRejectedValue(new Error('Network Error')); // no response

    await expect(axiosInstance.get('/deliveries')).rejects.toBeTruthy();

    expect(useAuthStore.getState().isLoggedIn).toBe(true);
    expect((await authStorage.getTokens()).refreshToken).toBe('refresh-1');
  });

  it('does not refresh when /auth/login returns 401 (wrong password)', async () => {
    await expect(axiosInstance.post('/auth/login', {})).rejects.toBeTruthy();

    expect(refreshCall).not.toHaveBeenCalled();
  });
});
