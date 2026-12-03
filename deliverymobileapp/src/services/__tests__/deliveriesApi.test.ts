import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { InternalAxiosRequestConfig } from 'axios';
import axiosInstance from '@/services/api';
import { deliveriesApi } from '@/services/deliveriesApi';
import { PendingChange } from '@/types';

// Fake server: remembers the last request and answers 200
let lastRequest: InternalAxiosRequestConfig;
axiosInstance.defaults.adapter = jest.fn(
  async (config: InternalAxiosRequestConfig) => {
    lastRequest = config;
    return {
      data: { id: '1001' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  },
);

// A small FormData like React Native's: it remembers every field added
class FakeFormData {
  fields: Record<string, unknown> = {};
  append(name: string, value: unknown) {
    this.fields[name] = value;
  }
}
globalThis.FormData = FakeFormData as any;

const formFields = () => (lastRequest.data as FakeFormData).fields;

const change: PendingChange = {
  changeId: '1001-1',
  deliveryId: '1001',
  orderNumber: 'DO-1001',
  customer: 'Kurinji Demo Stores',
  fromStatus: 'In transit',
  status: 'Delivered',
  remarks: 'Left at gate',
  photoUri: 'file:///documents/1001-1.jpg',
  location: {
    latitude: 13.0067,
    longitude: 80.2576,
    accuracy: 8,
    recordedAt: '2026-11-29T04:11:00.000Z',
  },
  state: 'waiting',
  error: null,
  createdAt: '2026-11-29T04:11:00.000Z',
  sentAt: null,
};

describe('deliveriesApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('asks for one page of deliveries', async () => {
    await deliveriesApi.getDeliveries(2, 20);

    expect(lastRequest.url).toBe('/deliveries');
    expect(lastRequest.params).toEqual({ page: 2, limit: 20 });
  });

  it('opens one delivery by its id', async () => {
    await deliveriesApi.getDelivery('1001');

    expect(lastRequest.url).toBe('/deliveries/1001');
  });

  it('sends status, remarks, photo and changeId as one PATCH', async () => {
    await deliveriesApi.updateDelivery(change);

    expect(lastRequest.method).toBe('patch');
    expect(lastRequest.url).toBe('/deliveries/1001');
    expect(formFields()).toMatchObject({
      changeId: '1001-1',
      status: 'Delivered',
      remarks: 'Left at gate',
      photo: { uri: 'file:///documents/1001-1.jpg', type: 'image/jpeg' },
    });
  });

  it('sends all four location fields (the API rejects 3 of 4)', async () => {
    await deliveriesApi.updateDelivery(change);

    expect(formFields()).toMatchObject({
      latitude: '13.0067',
      longitude: '80.2576',
      accuracy: '8',
      locationRecordedAt: '2026-11-29T04:11:00.000Z',
    });
  });

  it('sends no location fields and no photo when there are none', async () => {
    await deliveriesApi.updateDelivery({
      ...change,
      photoUri: null,
      location: null,
    });

    const fields = formFields();
    expect(fields).not.toHaveProperty('photo');
    expect(fields).not.toHaveProperty('latitude');
    expect(fields).not.toHaveProperty('locationRecordedAt');
  });
});
