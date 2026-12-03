import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const API_URL = import.meta.env.VITE_API_URL;

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 20000,
});

// Attach the access token to every request
axiosInstance.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// Access token lives 30s (and is empty after a page reload).
// On 401 we get a new one with the refresh token.
// If 3 requests get 401 together, they all wait for the SAME refresh call.
let refreshRequest: Promise<string> | null = null;

const refreshAccessToken = async () => {
  const { refreshToken, setAccessToken } = useAuthStore.getState();
  // plain axios, not axiosInstance, so this call skips the interceptors
  const { data } = await axios.post(`${API_URL}/auth/refresh`, {
    refreshToken,
  });
  setAccessToken(data.accessToken);
  return data.accessToken as string;
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;

    // Only an expired token is handled here. 401 from /auth/login = wrong password.
    const isTokenExpired =
      error.response?.status === 401 &&
      !request._retry &&
      !request.url?.startsWith('/auth/');

    if (!isTokenExpired) throw error;
    request._retry = true; // refresh only once per request

    try {
      if (!refreshRequest) {
        refreshRequest = refreshAccessToken().finally(() => {
          refreshRequest = null;
        });
      }
      const newToken = await refreshRequest;
      request.headers.Authorization = `Bearer ${newToken}`;
      return axiosInstance(request); // repeat the original request
    } catch (refreshError: any) {
      // Refresh token expired (10 min) -> the router sends us to /login
      if (refreshError.response?.status === 401) {
        useAuthStore.getState().signOut();
      }
      throw refreshError;
    }
  },
);

export const getErrorMessage = (error: any): string => {
  if (!error?.response) return 'Check your connection and try again.';
  return error.response.data?.message ?? 'Something went wrong. Try again.';
};

export default axiosInstance;
