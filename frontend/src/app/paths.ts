// Centralized route path constants (Frontend TDD Section 3.4).
export const paths = {
  home: '/',
  products: '/products',
  productDetail: (id = ':productId') => `/products/${id}`,
  cart: '/cart',
  checkout: '/checkout',
  orders: '/orders',
  orderTracking: (id = ':orderId') => `/orders/${id}/track`,
  login: '/login',
  register: '/register',
} as const;
