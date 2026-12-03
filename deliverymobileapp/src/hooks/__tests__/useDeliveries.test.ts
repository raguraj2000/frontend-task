import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useDeliveries } from '@/hooks/useDeliveries';
import { deliveriesApi } from '@/services/deliveriesApi';
import { Delivery } from '@/types';

jest.mock('@/services/deliveriesApi');
const getDeliveries = jest.mocked(deliveriesApi.getDeliveries);

// A page of 20 fake deliveries, 500 in total like the mock API
const page = (pageNumber: number) => ({
  items: Array.from({ length: 20 }, (_, i) => ({
    id: String(pageNumber * 100 + i),
  })) as Delivery[],
  page: pageNumber,
  limit: 20,
  total: 500,
});

describe('useDeliveries (delivery list)', () => {
  beforeEach(() => {
    getDeliveries.mockReset();
    getDeliveries.mockImplementation(async (pageNumber) => page(pageNumber));
  });

  it('loads the first page of 20', async () => {
    const { result } = await renderHook(() => useDeliveries());

    await waitFor(() => expect(result.current.isFirstLoad).toBe(false));
    expect(getDeliveries).toHaveBeenCalledWith(1, 20);
    expect(result.current.deliveries).toHaveLength(20);
    expect(result.current.total).toBe(500);
  });

  it('adds the next page when the list reaches the end', async () => {
    const { result } = await renderHook(() => useDeliveries());
    await waitFor(() => expect(result.current.deliveries).toHaveLength(20));

    await act(async () => result.current.loadMore());

    expect(getDeliveries).toHaveBeenLastCalledWith(2, 20);
    expect(result.current.deliveries).toHaveLength(40);
  });

  it('shows an error and loads again on Retry', async () => {
    getDeliveries.mockRejectedValueOnce(new Error('Network Error'));
    const { result } = await renderHook(() => useDeliveries());

    await waitFor(() =>
      expect(result.current.error).toBe('Check your connection and try again.'),
    );

    await act(async () => result.current.retry());

    expect(result.current.error).toBeNull();
    expect(result.current.deliveries).toHaveLength(20);
  });

  it('pull to refresh loads page 1 again', async () => {
    const { result } = await renderHook(() => useDeliveries());
    await waitFor(() => expect(result.current.deliveries).toHaveLength(20));
    await act(async () => result.current.loadMore());

    await act(async () => result.current.refresh());

    expect(getDeliveries).toHaveBeenLastCalledWith(1, 20);
    expect(result.current.deliveries).toHaveLength(20);
  });
});
