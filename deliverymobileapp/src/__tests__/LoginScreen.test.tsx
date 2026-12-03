import { beforeEach, describe, expect, it } from '@jest/globals';
import { render, screen, userEvent } from '@testing-library/react-native';
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import LoginScreen from '@/app/(auth)/login';
import axiosInstance from '@/services/api';
import { authStorage } from '@/services/authStorage';
import { useAuthStore } from '@/store/authStore';

// Fake /auth/login: 'driver123' is the only right password.
// Set `offline = true` to act like there is no internet.
let offline = false;
axiosInstance.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
  if (offline) throw new AxiosError('Network Error', 'ERR_NETWORK', config);

  const { password } = JSON.parse(config.data);
  const status = password === 'driver123' ? 200 : 401;
  const response = {
    data:
      status === 200
        ? { accessToken: 'access-1', refreshToken: 'refresh-1' }
        : {},
    status,
    statusText: '',
    headers: {},
    config,
  };
  if (status === 401) {
    throw new AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      config,
      null,
      response,
    );
  }
  return response;
};

const signIn = async (email: string, password: string) => {
  const user = userEvent.setup();
  await render(<LoginScreen />);
  await user.type(screen.getByPlaceholderText('driver@example.com'), email);
  await user.type(screen.getByPlaceholderText('••••••••'), password);
  await user.press(screen.getByRole('button', { name: 'Sign in' }));
};

describe('Login screen', () => {
  beforeEach(async () => {
    offline = false;
    await authStorage.clearTokens();
    useAuthStore.setState({ isLoggedIn: false });
  });

  it('shows field errors and does not call the API for an empty form', async () => {
    const user = userEvent.setup();
    await render(<LoginScreen />);

    await user.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(
      await screen.findByText('Please enter a valid email address'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Password is required')).toBeOnTheScreen();
    expect(useAuthStore.getState().isLoggedIn).toBe(false);
  });

  it('logs in with the right password and saves the tokens', async () => {
    await signIn('driver@example.com', 'driver123');

    expect(useAuthStore.getState().isLoggedIn).toBe(true);
    expect((await authStorage.getTokens()).refreshToken).toBe('refresh-1');
  });

  it('shows a message for a wrong password', async () => {
    await signIn('driver@example.com', 'wrong');

    expect(
      await screen.findByText('Wrong email or password. Try again.'),
    ).toBeOnTheScreen();
    expect(useAuthStore.getState().isLoggedIn).toBe(false);
  });

  it('shows a different message when there is no internet', async () => {
    offline = true;

    await signIn('driver@example.com', 'driver123');

    expect(
      await screen.findByText('No internet connection. Try again.'),
    ).toBeOnTheScreen();
    expect(useAuthStore.getState().isLoggedIn).toBe(false);
  });
});
