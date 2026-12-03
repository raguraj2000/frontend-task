import axiosInstance from './api';
import type {
  Delivery,
  DeliveryStatus,
  PaginatedResponse,
} from '@/types/delivery';

export interface DeliveryQuery {
  page: number;
  limit: number;
  search: string;
  status: DeliveryStatus | '';
}

export const deliveriesApi = {
  // GET /deliveries?page=1&limit=10&search=kurinji&status=Pending
  // `signal` lets us cancel an old request when the filters change
  getDeliveries: async (query: DeliveryQuery, signal?: AbortSignal) => {
    const response = await axiosInstance.get<PaginatedResponse<Delivery>>(
      '/deliveries',
      {
        params: {
          page: query.page,
          limit: query.limit,
          search: query.search || undefined, // empty = not sent
          status: query.status || undefined,
        },
        signal,
      },
    );
    return response.data;
  },
};
