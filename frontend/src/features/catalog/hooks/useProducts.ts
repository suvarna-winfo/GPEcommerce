import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { productService, type ProductSearchParams } from '@services/productService';

export function useProducts(params: ProductSearchParams) {
  return useQuery({
    queryKey: ['products', 'search', params],
    queryFn: () => productService.search(params),
    placeholderData: keepPreviousData,
  });
}
