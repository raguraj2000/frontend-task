import { useEffect, useRef, useState } from 'react';
import { deliveriesApi } from '@/services/deliveriesApi';
import { getErrorMessage } from '@/services/api';
import { deliveryCache } from '@/lib/deliveryCache';
import { Delivery } from '@/types';

const PAGE_SIZE = 20;

// Loads deliveries page by page (500 in total).
export function useDeliveries() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0); // last page loaded
  const [error, setError] = useState<string | null>(null);
  const [loadedAt, setLoadedAt] = useState(''); // when page 1 was last loaded

  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // onEndReached can fire many times quickly. A ref blocks a second request.
  const isLoading = useRef(false);

  const loadPage = async (pageToLoad: number) => {
    try {
      const data = await deliveriesApi.getDeliveries(pageToLoad, PAGE_SIZE);
      if (pageToLoad === 1) setLoadedAt(new Date().toISOString());
      setDeliveries((prev) =>
        pageToLoad === 1 ? data.items : [...prev, ...data.items],
      );
      deliveryCache.save(data.items);
      setTotal(data.total);
      setPage(pageToLoad);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      isLoading.current = false;
      setIsFirstLoad(false);
      setIsRefreshing(false);
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    isLoading.current = true;
    loadPage(1);
  }, []);

  const hasMore = deliveries.length < total;

  const refresh = () => {
    if (isLoading.current) return;
    isLoading.current = true;
    setIsRefreshing(true);
    loadPage(1);
  };

  const loadMore = () => {
    if (isLoading.current || !hasMore || error) return;
    isLoading.current = true;
    setIsLoadingMore(true);
    loadPage(page + 1);
  };

  // Retry the page that failed
  const retry = () => {
    if (isLoading.current) return;
    isLoading.current = true;
    if (deliveries.length === 0) setIsFirstLoad(true);
    else setIsLoadingMore(true);
    loadPage(page + 1);
  };

  return {
    deliveries,
    total,
    loadedAt,
    error,
    isFirstLoad,
    isRefreshing,
    isLoadingMore,
    refresh,
    loadMore,
    retry,
  };
}
