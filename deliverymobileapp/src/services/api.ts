import axios from 'axios';
import { useAuthStore } from '@/store/authStore';
import { authStorage } from './authStorage';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 20000, // a dead network should fail, not spin forever
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Attach Token
axiosInstance.interceptors.request.use(async (config) => {
  const { accessToken } = await authStorage.getTokens();
  if (accessToken && config.headers) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Response Interceptor: Handle 401 and Token Refresh
// Access token lives 30s, refresh token 10min (from login).
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // A 401 from /auth/login means wrong password, not an expired token.
    const isAuthRequest = originalRequest?.url?.startsWith('/auth/');

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthRequest
    ) {
      if (isRefreshing) {
        // If already refreshing, queue the request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { refreshToken } = await authStorage.getTokens();
        if (!refreshToken) {
          await useAuthStore.getState().signOut(); // back to login
          processQueue(error, null);
          isRefreshing = false;
          return Promise.reject(error);
        }
        // Plain axios (not axiosInstance) so this call skips our interceptors
        const { data } = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });

        await authStorage.saveTokens(
          data.accessToken,
          data.refreshToken ?? refreshToken,
        );
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

        processQueue(null, data.accessToken);
        return axiosInstance(originalRequest);
      } catch (refreshError: any) {
        processQueue(refreshError, null);

        // Refresh token expired -> session is over. Ask the driver to log in again.
        // Unsent changes stay in the offline queue and are sent after login.
        if (refreshError.response?.status === 401) {
          await useAuthStore.getState().signOut(); // back to login
        }

        // Network errors just reject: going offline must not log the driver out
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// One place to turn any error into a message for the screen
export const getErrorMessage = (error: any): string => {
  if (!error?.response) return 'Check your connection and try again.';
  return error.response.data?.message ?? 'Something went wrong. Try again.';
};

export const isNetworkError = (error: any) => !error?.response;

export default axiosInstance;
