import { useQuery } from '@tanstack/react-query';
import { productService } from '@services/productService';

export function useProductDetails(id: string | undefined) {
  return useQuery({
    queryKey: ['products', 'details', id],
    queryFn: () => productService.getDetails(id as string),
    enabled: !!id,
  });
}
