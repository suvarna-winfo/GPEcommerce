import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { orderService, type OrderSearchParams } from '@services/orderService';

export function useOrders(params: OrderSearchParams) {
  return useQuery({
    queryKey: ['orders', 'search', params],
    queryFn: () => orderService.search(params),
    placeholderData: keepPreviousData,
  });
}
