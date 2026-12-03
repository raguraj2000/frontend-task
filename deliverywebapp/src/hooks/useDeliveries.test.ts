import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDeliveries } from './useDeliveries';
import { deliveriesApi } from '@/services/deliveriesApi';

vi.mock('@/services/deliveriesApi', () => ({
  deliveriesApi: { getDeliveries: vi.fn() },
}));

const getDeliveries = vi.mocked(deliveriesApi.getDeliveries);
const query = { page: 1, limit: 10, search: '', status: '' as const };
const page = { items: [], page: 1, limit: 10, total: 500 };

describe('useDeliveries', () => {
  beforeEach(() => getDeliveries.mockReset());

  it('is loading first, then has the data', async () => {
    getDeliveries.mockResolvedValue(page);
    const { result } = renderHook(() => useDeliveries(query));

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data?.total).toBe(500);
  });

  it('shows an error, and retry loads again', async () => {
    getDeliveries.mockRejectedValueOnce(new Error('Network Error'));
    getDeliveries.mockResolvedValueOnce(page);
    const { result } = renderHook(() => useDeliveries(query));

    await waitFor(() =>
      expect(result.current.error).toBe('Check your connection and try again.'),
    );

    act(() => result.current.retry());
    await waitFor(() => expect(result.current.data?.total).toBe(500));
    expect(result.current.error).toBeNull();
  });

  it('asks the API again when the page changes', async () => {
    getDeliveries.mockResolvedValue(page);
    const { rerender } = renderHook((q) => useDeliveries(q), {
      initialProps: query,
    });

    rerender({ ...query, page: 2 });

    await waitFor(() =>
      expect(getDeliveries).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 2 }),
        expect.any(AbortSignal),
      ),
    );
  });
});
