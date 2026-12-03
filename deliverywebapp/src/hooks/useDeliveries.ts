import { useEffect, useState } from 'react';
import axios from 'axios';
import { deliveriesApi, type DeliveryQuery } from '@/services/deliveriesApi';
import { getErrorMessage } from '@/services/api';
import type { Delivery, PaginatedResponse } from '@/types/delivery';

// Loads one page from the server. Runs again when page/search/status change.
export function useDeliveries(query: DeliveryQuery) {
  const [data, setData] = useState<PaginatedResponse<Delivery> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const { page, limit, search, status } = query;

  useEffect(() => {
    // Cancels this request if the filters change before it finishes,
    // so an old, slow response can never overwrite a newer one.
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);

    deliveriesApi
      .getDeliveries({ page, limit, search, status }, controller.signal)
      .then(setData)
      .catch((err) => {
        if (!axios.isCancel(err)) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [page, limit, search, status, retryCount]);

  return {
    data,
    isLoading,
    error,
    retry: () => setRetryCount((count) => count + 1),
  };
}
