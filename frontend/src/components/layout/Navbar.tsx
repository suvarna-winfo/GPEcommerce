import { Link, NavLink, useNavigate } from 'react-router-dom';
import { paths } from '@app/paths';
import { useAuth } from '@context/AuthContext';
import { useCartContext } from '@context/CartContext';

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { itemCount } = useCartContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(paths.home);
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-gold-700' : 'text-ink-700 hover:text-gold-600'}`;

  return (
    <header className="sticky top-0 z-20 border-b border-gold-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to={paths.home} className="font-serif text-2xl font-bold text-gold-700">
          Aurum
        </Link>

        <div className="flex items-center gap-6">
          <NavLink to={paths.home} end className={linkClass}>
            Home
          </NavLink>
          <NavLink to={paths.products} className={linkClass}>
            Shop
          </NavLink>
          {isAuthenticated && (
            <NavLink to={paths.orders} className={linkClass}>
              My Orders
            </NavLink>
          )}
          <NavLink to={paths.cart} className={linkClass}>
            <span className="relative">
              Cart
              {itemCount > 0 && (
                <span className="absolute -right-4 -top-2 rounded-full bg-gold-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </span>
          </NavLink>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-ink-500 sm:inline" title={user?.email}>
                {user?.email}
              </span>
              <button className="btn-secondary px-3 py-1.5 text-xs" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <Link to={paths.login} className="btn-primary px-3 py-1.5 text-xs">
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
