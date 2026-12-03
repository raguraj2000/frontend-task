import { useAuthStore } from '../store/authStore';
import axiosInstance from './api'; // Your centralized Axios instance

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await axiosInstance.post('/auth/login', {
      email,
      password,
    });
    const { accessToken, refreshToken } = response.data;
    useAuthStore.getState().setTokens(accessToken, refreshToken);
    return response.data;
  },
  logout: async () => {
    useAuthStore.getState().signOut();
  },
};
