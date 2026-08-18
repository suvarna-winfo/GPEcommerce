// In-memory access token store. Per the Frontend TDD (Section 8.1), the JWT is kept
// in memory (not localStorage/sessionStorage) to reduce XSS token-theft exposure.

let accessToken: string | null = null;
const listeners = new Set<(token: string | null) => void>();

export const tokenStore = {
  get(): string | null {
    return accessToken;
  },
  set(token: string | null): void {
    accessToken = token;
    listeners.forEach((l) => l(token));
  },
  clear(): void {
    tokenStore.set(null);
  },
  subscribe(listener: (token: string | null) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
