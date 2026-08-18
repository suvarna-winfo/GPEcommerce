import apiClient from '@services/apiClient';
import type { AuthResponse, LoginRequest, RegisterRequest } from '@/types/api';

export const authService = {
  login: (payload: LoginRequest) =>
    apiClient.post<AuthResponse>('/auth/login', payload).then((r) => r.data),

  register: (payload: RegisterRequest) =>
    apiClient.post<AuthResponse>('/auth/register', payload).then((r) => r.data),
};
