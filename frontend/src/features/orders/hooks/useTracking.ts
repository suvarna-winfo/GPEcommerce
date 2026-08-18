import { useQuery } from '@tanstack/react-query';
import { orderService } from '@services/orderService';

export function useTracking(orderId: string | undefined) {
  return useQuery({
    queryKey: ['orders', 'tracking', orderId],
    queryFn: () => orderService.getTracking(orderId as string),
    enabled: !!orderId,
  });
}
