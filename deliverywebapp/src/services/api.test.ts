import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from './api';
import { useAuthStore } from '@/store/authStore';

// Fake server for axiosInstance: only "Bearer new-token" is accepted.
const fakeServer = vi.fn(async (config: InternalAxiosRequestConfig) => {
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

// The refresh call uses plain axios.post
const refreshCall = vi.spyOn(axios, 'post');

describe('api token refresh', () => {
  beforeEach(() => {
    fakeServer.mockClear();
    refreshCall.mockReset();
    useAuthStore.getState().setTokens('expired-token', 'refresh-1');
  });

  it('on 401 gets a new access token and repeats the request', async () => {
    refreshCall.mockResolvedValue({ data: { accessToken: 'new-token' } });

    const response = await axiosInstance.get('/deliveries');

    expect(response.status).toBe(200);
    expect(refreshCall).toHaveBeenCalledWith(
      expect.stringContaining('/auth/refresh'),
      {
        refreshToken: 'refresh-1',
      },
    );
    expect(useAuthStore.getState().accessToken).toBe('new-token');
  });

  it('3 requests failing together share ONE refresh call', async () => {
    refreshCall.mockResolvedValue({ data: { accessToken: 'new-token' } });

    await Promise.all([
      axiosInstance.get('/deliveries?page=1'),
      axiosInstance.get('/deliveries?page=2'),
      axiosInstance.get('/deliveries?page=3'),
    ]);

    expect(refreshCall).toHaveBeenCalledTimes(1);
  });

  it('signs out when the refresh token has expired', async () => {
    refreshCall.mockRejectedValue({ response: { status: 401 } });

    await expect(axiosInstance.get('/deliveries')).rejects.toBeTruthy();

    expect(useAuthStore.getState().refreshToken).toBeNull(); // -> router shows /login
  });

  it('stays logged in when the refresh fails because of no internet', async () => {
    refreshCall.mockRejectedValue(new Error('Network Error')); // no response

    await expect(axiosInstance.get('/deliveries')).rejects.toBeTruthy();

    expect(useAuthStore.getState().refreshToken).toBe('refresh-1');
  });

  it('does not refresh when /auth/login returns 401 (wrong password)', async () => {
    await expect(axiosInstance.post('/auth/login', {})).rejects.toBeTruthy();

    expect(refreshCall).not.toHaveBeenCalled();
  });
});
