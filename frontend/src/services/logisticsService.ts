import apiClient from '@services/apiClient';
import type { Serviceability } from '@/types/api';

export const logisticsService = {
  checkServiceability: (pincode: string) =>
    apiClient
      .get<Serviceability>(`/logistics/serviceability/${pincode}`)
      .then((r) => r.data),
};
