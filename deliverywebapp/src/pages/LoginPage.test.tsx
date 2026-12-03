import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {LoginPage} from './LoginPage';
// Fake authApi.login: records the call, then fails if a test set `error`.
// (A plain async function: Vitest 5 reports a vi.fn() that returns a rejected
// promise as "unhandled" even when the form catches it.)
const fake = vi.hoisted(() => ({
  calls: [] as string[][],
  error: null as unknown,
}));

vi.mock('@/services/authApi', () => ({
  authApi: {
    login: async (email: string, password: string) => {
      fake.calls.push([email, password]);
      if (fake.error) throw fake.error;
    },
  },
}));

async function fillAndSubmit(email: string, password: string) {
  if (email) await userEvent.type(screen.getByLabelText('Email'), email);
  if (password)
    await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('LoginPage', () => {
  beforeEach(() => {
    fake.calls = [];
    fake.error = null;
  });

  it('shows zod errors and does not call the API when empty', async () => {
    render(<LoginPage />);
    await fillAndSubmit('', '');

    expect(
      await screen.findByText('Please enter a valid email address'),
    ).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(fake.calls).toHaveLength(0);
  });

  it('sends email and password to the API', async () => {
    render(<LoginPage />);
    await fillAndSubmit('staff@example.com', 'staff123');

    expect(fake.calls).toEqual([['staff@example.com', 'staff123']]);
  });

  it('shows the W9 banner when the password is wrong (401)', async () => {
    fake.error = { response: { status: 401 } }; // like axios on a wrong password
    render(<LoginPage />);
    await fillAndSubmit('staff@example.com', 'wrong');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Wrong email or password. Try again.',
    );
  });

  it('shows a connection message when the server cannot be reached', async () => {
    fake.error = new Error('Network Error'); // no response = no internet
    render(<LoginPage />);
    await fillAndSubmit('staff@example.com', 'staff123');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Check your connection and try again.',
    );
  });
});
