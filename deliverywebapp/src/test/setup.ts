import '@testing-library/jest-dom/vitest'; // toBeInTheDocument(), toBeDisabled()...
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Fresh page and storage for every test
afterEach(() => {
  cleanup();
  localStorage.clear();
});
