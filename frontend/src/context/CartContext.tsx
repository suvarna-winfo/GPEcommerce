import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { cartService } from '@services/cartService';
import { useAuth } from '@context/AuthContext';
import type { Cart } from '@/types/api';

export const CART_QUERY_KEY = ['cart', 'active'] as const;

interface CartContextValue {
  cart: Cart | undefined;
  itemCount: number;
  isLoading: boolean;
  refetch: UseQueryResult<Cart>['refetch'];
  invalidate: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: cartService.getActiveCart,
    enabled: isAuthenticated,
    staleTime: 30_000,
  });
    console.log('isAuthenticated:', isAuthenticated); // Debugging line
  console.log('CartContext query data:', query.data); // Debugging line
  const value = useMemo<CartContextValue>(() => {
    const itemCount = query.data?.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;
    return {
      cart: query.data,
      itemCount,
      isLoading: query.isLoading,
      refetch: query.refetch,
      invalidate: () => queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY }),
    };
  }, [query.data, query.isLoading, query.refetch, queryClient]);
 console.log(' CartContext value:', value); // Debugging line
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCartContext(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCartContext must be used within a CartProvider');
  return ctx;
}
