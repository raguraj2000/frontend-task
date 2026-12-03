// Same shapes as the mobile app and the mock API README

export type DeliveryStatus = 'Pending' | 'In transit' | 'Delivered'

export const DELIVERY_STATUSES: DeliveryStatus[] = [
  'Pending',
  'In transit',
  'Delivered',
]

export interface LocationData {
  latitude: number
  longitude: number
  accuracy: number
  recordedAt: string
}

export interface Delivery {
  id: string
  orderNumber: string
  customer: string
  address: string
  pinCode: string
  quantity: number
  status: DeliveryStatus
  scheduledDate: string // "2026-11-29"
  remarks: string | null
  location: LocationData | null
  photoUrl: string | null
}

export interface PaginatedResponse<T> {
  items: T[]
  page: number
  limit: number
  total: number
}
