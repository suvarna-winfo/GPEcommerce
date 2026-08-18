import apiClient from '@services/apiClient';
import type { AddToCartRequest, Cart } from '@/types/api';

export const cartService = {
  getActiveCart: () => apiClient.get<Cart>('/cart').then((r) => r.data),

  addItem: (payload: AddToCartRequest) =>
    apiClient.post<Cart>('/cart/items', payload).then((r) => r.data),
};
