import axios, { type AxiosInstance } from 'axios';
import { tokenStore } from '@services/tokenStore';

// Single configured Axios instance (Frontend TDD Section 5).
const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT to every request when present.
apiClient.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralized handling: on 401 the session is expired/invalid — clear it and
// bounce to login, preserving the intended destination for post-login redirect.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      tokenStore.clear();
      const current = window.location.pathname + window.location.search;
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign(`/login?redirect=${encodeURIComponent(current)}`);
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
