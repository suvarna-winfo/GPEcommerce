import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from '@components/layout/Layout';
import { ProtectedRoute } from '@components/ProtectedRoute';
import { Spinner } from '@components/ui/Spinner';
import { paths } from '@app/paths';

// Route-level code splitting (Frontend TDD Section 3.4).
const HomePage = lazy(() => import('@features/home/pages/HomePage'));
const CatalogPage = lazy(() => import('@features/catalog/pages/CatalogPage'));
const ProductDetailPage = lazy(() => import('@features/product-detail/pages/ProductDetailPage'));
const CartPage = lazy(() => import('@features/cart/pages/CartPage'));
const CheckoutPage = lazy(() => import('@features/checkout/pages/CheckoutPage'));
const OrdersPage = lazy(() => import('@features/orders/pages/OrdersPage'));
const OrderTrackingPage = lazy(() => import('@features/orders/pages/OrderTrackingPage'));
const LoginPage = lazy(() => import('@features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@features/auth/pages/RegisterPage'));
const NotFoundPage = lazy(() => import('@features/misc/NotFoundPage'));

export function AppRoutes() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route element={<Layout />}>
          {/* Public routes */}
          <Route path={paths.home} element={<HomePage />} />
          <Route path={paths.products} element={<CatalogPage />} />
          <Route path={paths.productDetail()} element={<ProductDetailPage />} />
          <Route path={paths.cart} element={<CartPage />} />
          <Route path={paths.login} element={<LoginPage />} />
          <Route path={paths.register} element={<RegisterPage />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path={paths.checkout} element={<CheckoutPage />} />
            <Route path={paths.orders} element={<OrdersPage />} />
            <Route path={paths.orderTracking()} element={<OrderTrackingPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
