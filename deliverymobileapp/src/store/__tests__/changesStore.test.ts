import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import Storage from 'expo-sqlite/kv-store';
import { deliveriesApi } from '@/services/deliveriesApi';
import { deliveryCache } from '@/lib/deliveryCache';
import { authStorage } from '@/services/authStorage';
import { useChangesStore } from '@/store/changesStore';
import type { PendingChange } from '@/types';

jest.mock('@/services/deliveriesApi', () => ({
  deliveriesApi: { updateDelivery: jest.fn() },
}));
const updateDelivery = jest.mocked(deliveriesApi.updateDelivery);

const networkError = () => new Error('Network Error'); // axios error with no response
const serverError = (status: number, message: string) => ({
  response: { status, data: { message } },
});

// A saved change, as the update screen creates it
const change = (changeId: string, deliveryId = '1001'): PendingChange => ({
  changeId,
  deliveryId,
  orderNumber: `DO-${deliveryId}`,
  customer: 'Kurinji Demo Stores',
  fromStatus: 'In transit',
  status: 'Delivered',
  remarks: '',
  photoUri: 'file:///documents/photo.jpg',
  location: null,
  state: 'waiting',
  error: null,
  createdAt: new Date().toISOString(),
  sentAt: null,
});

const store = () => useChangesStore.getState();
const stateOf = (changeId: string) =>
  store().changes.find((c) => c.changeId === changeId)?.state;

describe('offline sync (changesStore)', () => {
  beforeEach(async () => {
    updateDelivery.mockReset();
    useChangesStore.setState({ changes: [] });
    await authStorage.saveTokens('access', 'refresh'); // logged in
  });

  it('is saved on the phone first, so it survives closing the app', async () => {
    updateDelivery.mockRejectedValue(networkError()); // flight mode

    await store().addChange({
      deliveryId: '1001',
      orderNumber: 'DO-1001',
      customer: 'Kurinji Demo Stores',
      fromStatus: 'In transit',
      status: 'Delivered',
      remarks: 'Received at front desk',
      photoUri: 'file:///cache/picked.jpg',
      location: {
        latitude: 13.0067,
        longitude: 80.2576,
        accuracy: 8,
        recordedAt: '2026-11-29T09:41:00+05:30',
      },
    });

    const saved = store().changes[0];
    expect(saved.state).toBe('waiting');
    expect(saved.photoUri).toContain('file:///documents'); // photo copied out of the cache
    expect(await Storage.getItem('pending-changes')).toContain(saved.changeId); // persisted
  });

  it('no internet: stays "waiting" and is sent later with the SAME changeId', async () => {
    useChangesStore.setState({ changes: [change('c1')] });

    updateDelivery.mockRejectedValueOnce(networkError());
    await store().syncChanges();
    expect(stateOf('c1')).toBe('waiting');

    updateDelivery.mockResolvedValueOnce({} as never); // back online
    await store().syncChanges();

    expect(stateOf('c1')).toBe('sent');
    expect(updateDelivery.mock.calls.map(([c]) => c.changeId)).toEqual([
      'c1',
      'c1',
    ]);
  });

  it('server rejects it (400): "failed" with the message, Retry sends it again', async () => {
    useChangesStore.setState({ changes: [change('c1')] });

    updateDelivery.mockRejectedValueOnce(
      serverError(400, 'A photo is required to mark a delivery as Delivered'),
    );
    await store().syncChanges();
    expect(stateOf('c1')).toBe('failed');
    expect(store().changes[0].error).toBe(
      'A photo is required to mark a delivery as Delivered',
    );

    updateDelivery.mockResolvedValueOnce({} as never);
    store().retryChange('c1');
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(stateOf('c1')).toBe('sent');
  });

  it('session expired (401): stays "waiting" until the driver logs in again', async () => {
    useChangesStore.setState({ changes: [change('c1')] });
    updateDelivery.mockRejectedValueOnce(serverError(401, 'Unauthorized'));

    await store().syncChanges();

    expect(stateOf('c1')).toBe('waiting');
  });

  it('sends changes for the same delivery in the order they were made', async () => {
    // store keeps newest first: c2 was made after c1
    useChangesStore.setState({ changes: [change('c2'), change('c1')] });
    updateDelivery.mockResolvedValue({} as never);

    await store().syncChanges();

    expect(updateDelivery.mock.calls.map(([c]) => c.changeId)).toEqual([
      'c1',
      'c2',
    ]);
  });

  it('two syncs started together send each change only once', async () => {
    useChangesStore.setState({ changes: [change('c1')] });
    updateDelivery.mockResolvedValue({} as never);

    // app open + network back + login can all trigger a sync at the same time
    await Promise.all([store().syncChanges(), store().syncChanges()]);

    expect(updateDelivery).toHaveBeenCalledTimes(1);
  });

  it('a change saved while a sync is running is sent by that sync', async () => {
    useChangesStore.setState({ changes: [change('c1')] });

    // c1 is still uploading when the driver saves c2
    let finishUpload = () => {};
    updateDelivery.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishUpload = () => resolve({} as never);
        }),
    );
    updateDelivery.mockResolvedValue({} as never);

    const firstSync = store().syncChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    useChangesStore.setState({
      changes: [change('c2', '1002'), ...store().changes],
    });
    store().syncChanges(); // returns at once: a sync is already running

    finishUpload();
    await firstSync;

    expect(stateOf('c1')).toBe('sent');
    expect(stateOf('c2')).toBe('sent');
  });

  it('keeps the server reply, so the update screen shows the new status', async () => {
    useChangesStore.setState({ changes: [change('c1')] });
    updateDelivery.mockResolvedValueOnce({
      id: '1001',
      status: 'Delivered',
    } as never);

    await store().syncChanges();

    expect(deliveryCache.get('1001')?.status).toBe('Delivered');
  });
});
