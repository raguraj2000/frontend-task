import axiosInstance from './api'; // Your centralized Axios instance
import { authStorage } from './authStorage';

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await axiosInstance.post('/auth/login', {
      email,
      password,
    });
    const { accessToken, refreshToken } = response.data;

    // Save tokens instantly behind the scenes
    await authStorage.saveTokens(accessToken, refreshToken);

    return response.data;
  },

  logout: async () => {
    await authStorage.clearTokens();
  },
};
