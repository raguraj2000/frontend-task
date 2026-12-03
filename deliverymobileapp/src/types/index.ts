import { TextInputProps } from 'react-native';

export type DeliveryStatus = 'Pending' | 'In transit' | 'Delivered';
export const DELIVERY_STATUSES: DeliveryStatus[] = [
  'Pending',
  'In transit',
  'Delivered',
];
export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  recordedAt: string;
}

export interface Delivery {
  id: string;
  orderNumber: string;
  customer: string;
  address: string;
  pinCode: string;
  quantity: number;
  status: DeliveryStatus;
  scheduledDate: string; // ISO 8601 string
  remarks: string | null;
  location: LocationData | null;
  photoUrl: string | null;
}

// Helpful type for the paginated API response
export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}
export type ChangeState = 'waiting' | 'sent' | 'failed';

export interface PendingChange {
  changeId: string; // created once, reused on every retry
  deliveryId: string;
  orderNumber: string;
  customer: string;
  fromStatus: DeliveryStatus; // status before this change (C1: "In transit → Delivered")
  status: DeliveryStatus;
  remarks: string;
  photoUri: string | null; // copy of the photo inside the app folder
  location: LocationData | null;
  // recordedAt: string; // ISO 8601 string, when the change was recorded on the device
  state: ChangeState;
  error: string | null;
  createdAt: string;
  sentAt: string | null;
}
