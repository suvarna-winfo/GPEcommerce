import { useQuery } from '@tanstack/react-query';
import { pricingService } from '@services/pricingService';

export const GOLD_RATES_QUERY_KEY = ['pricing', 'gold-rate'] as const;

/** Live gold rates, polled every 5 minutes per FRD FR-01 (refresh-interval-ms = 300000). */
export function useGoldRates() {
  return useQuery({
    queryKey: GOLD_RATES_QUERY_KEY,
    queryFn: pricingService.getLiveGoldRates,
    refetchInterval: 5 * 60 * 1000,
    staleTime: 4 * 60 * 1000,
  });
}
