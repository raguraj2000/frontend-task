import { jest } from '@jest/globals';

// Runs before every test file.
process.env.EXPO_PUBLIC_API_URL = 'http://api.test';

// In-memory fakes for native modules (tests run in Node, not on a phone)

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    setItemAsync: async (key: string, value: string) =>
      void store.set(key, value),
    getItemAsync: async (key: string) => store.get(key) ?? null,
    deleteItemAsync: async (key: string) => void store.delete(key),
  };
});

jest.mock('expo-sqlite/kv-store', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: async (key: string) => store.get(key) ?? null,
      setItem: async (key: string, value: string) => void store.set(key, value),
      removeItem: async (key: string) => void store.delete(key),
    },
  };
});

jest.mock('expo-file-system', () => {
  class File {
    uri: string;
    exists = true;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = parts
        .map((p) => (typeof p === 'string' ? p : p.uri))
        .join('/');
    }
    async copy() {}
    delete() {}
  }
  return { File, Paths: { document: { uri: 'file:///documents' } } };
});

// Ready-made fakes shipped by the libraries
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'),
);
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

// Icons are just pictures: tests don't need to draw them
jest.mock(
  'lucide-react-native',
  () => new Proxy({}, { get: () => () => null }),
);
