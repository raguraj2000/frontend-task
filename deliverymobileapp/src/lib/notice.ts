// A short message at the bottom of the list after saving (B7).
// The update screen calls notice.show(), the list shows it.
type Listener = (message: string) => void;
const listeners = new Set<Listener>();

export const notice = {
  show: (message: string) => listeners.forEach((listener) => listener(message)),
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
