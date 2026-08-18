import apiClient from '@services/apiClient';
import type { GoldRate } from '@/types/api';

export const pricingService = {
  getLiveGoldRates: () =>
    apiClient.get<GoldRate[]>('/pricing/gold-rate').then((r) => r.data),
};
