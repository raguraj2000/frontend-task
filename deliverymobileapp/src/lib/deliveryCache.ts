import { Delivery } from '@/types';

// Deliveries already loaded by the list, kept in memory.
// The update screen opens from here, so it also works offline.
const cache = new Map<string, Delivery>();

export const deliveryCache = {
  save: (deliveries: Delivery[]) =>
    deliveries.forEach((delivery) => cache.set(delivery.id, delivery)),
  get: (id: string) => cache.get(id),
};
