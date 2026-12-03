import axiosInstance from './api';
import { Delivery, PaginatedResponse, PendingChange } from '@/types';

export const deliveriesApi = {
  getDeliveries: async (page: number, limit: number) => {
    const response = await axiosInstance.get<PaginatedResponse<Delivery>>(
      '/deliveries',
      { params: { page, limit } },
    );
    return response.data;
  },

  getDelivery: async (id: string) => {
    const response = await axiosInstance.get<Delivery>(`/deliveries/${id}`);
    return response.data;
  },

  // PATCH /deliveries/:id as multipart/form-data
  updateDelivery: async (change: PendingChange) => {
    const form = new FormData();
    form.append('changeId', change.changeId); // same id on every retry
    form.append('status', change.status);
    form.append('remarks', change.remarks);
    // form.append('recordedAt', change.recordedAt);

    if (change.photoUri) {
      const isPng = change.photoUri.toLowerCase().endsWith('.png');
      // React Native reads the file from `uri` while uploading
      form.append('photo', {
        uri: change.photoUri,
        name: isPng ? 'delivery-note.png' : 'delivery-note.jpg',
        type: isPng ? 'image/png' : 'image/jpeg',
      } as any);
    }

    // The API wants all four location fields, or none
    if (change.location) {
      form.append('latitude', String(change.location.latitude));
      form.append('longitude', String(change.location.longitude));
      form.append('accuracy', String(change.location.accuracy));
      form.append('locationRecordedAt', change.location.recordedAt);
    }

    const response = await axiosInstance.patch<Delivery>(
      `/deliveries/${change.deliveryId}`,
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        transformRequest: (data) => data, // stop axios turning FormData into JSON
      },
    );
    return response.data;
  },
};
