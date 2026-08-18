import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from '@services/cartService';
import { CART_QUERY_KEY } from '@context/CartContext';
import type { AddToCartRequest, Cart } from '@/types/api';

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddToCartRequest) => cartService.addItem(payload),
    onSuccess: (cart: Cart) => {
      queryClient.setQueryData(CART_QUERY_KEY, cart);
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });
}
