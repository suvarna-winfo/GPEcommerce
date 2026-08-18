import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { paths } from '@app/paths';
import { useAuth } from '@context/AuthContext';

/** Guards Checkout/Orders/Tracking routes; redirects guests to login (TDD 8.2). */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${paths.login}?redirect=${redirect}`} replace />;
  }

  return <Outlet />;
}
