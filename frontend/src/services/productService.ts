import apiClient from '@services/apiClient';
import type { Karatage, MetalType, Page, Product, ProductDetails } from '@/types/api';

export interface ProductSearchParams {
  category?: string;
  metalType?: MetalType;
  karatage?: Karatage;
  page?: number;
  size?: number;
  sort?: string;
}

export const productService = {
  search: (params: ProductSearchParams) =>
    apiClient
      .get<Page<Product>>('/products/search', {
        params: {
          category: params.category || undefined,
          metalType: params.metalType || undefined,
          karatage: params.karatage || undefined,
          page: params.page ?? 0,
          size: params.size ?? 12,
          sort: params.sort || undefined,
        },
      })
      .then((r) => r.data),

  getDetails: (id: string) =>
    apiClient.get<ProductDetails>(`/products/${id}`).then((r) => r.data),
};
