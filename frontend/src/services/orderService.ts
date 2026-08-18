import apiClient from '@services/apiClient';
import type { Order, OrderRequest, OrderStatus, Page, PaymentCallbackRequest, Tracking } from '@/types/api';

export interface OrderSearchParams {
  status?: OrderStatus;
  page?: number;
  size?: number;
  sort?: string;
}

export const orderService = {
  checkout: (payload: OrderRequest) =>
    apiClient.post<Order>('/orders', payload).then((r) => r.data),

  /**
   * Simulates the payment gateway server-to-server callback. In production the PCI-DSS
   * compliant gateway invokes this endpoint directly; the frontend never handles card data.
   */
  paymentCallback: (orderId: string, payload: PaymentCallbackRequest) =>
    apiClient.post<Order>(`/orders/${orderId}/payment-callback`, payload).then((r) => r.data),

  getTracking: (orderId: string) =>
    apiClient.get<Tracking>(`/orders/${orderId}/tracking`).then((r) => r.data),

  search: (params: OrderSearchParams) =>
    apiClient
      .get<Page<Order>>('/orders/search', {
        params: {
          status: params.status || undefined,
          page: params.page ?? 0,
          size: params.size ?? 10,
          sort: params.sort || 'transactionDate,desc',
        },
      })
      .then((r) => r.data),
};
