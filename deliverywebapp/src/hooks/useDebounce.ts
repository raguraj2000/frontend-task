import { useEffect, useState } from 'react';

// Returns `value` only after it stopped changing for `delay` ms.
// Used for search: one API call after typing stops, not one per key.
export function useDebounce<T>(value: T, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
