import axios from 'axios';
import type { ApiErrorResponse } from '@/types/api';

/** Extracts a user-friendly message from an Axios/API error, avoiding raw error leakage. */
export function handleApiError(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const data = error.response?.data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
