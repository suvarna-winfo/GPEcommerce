import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { paths } from '@app/paths';
import { useAuth } from '@context/AuthContext';
import { useCartContext } from '@context/CartContext';
import { usePriceLockTimer } from '@hooks/usePriceLockTimer';
import { logisticsService } from '@services/logisticsService';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import { Alert } from '@components/ui/Alert';
import { formatCurrency } from '@utils/format';
import { handleApiError } from '@utils/handleApiError';
import { isValidPincode } from '@utils/validators';
import type { Serviceability } from '@/types/api';

function PriceLockBanner({ expiresAt }: { expiresAt: string }) {
  const { label, expired } = usePriceLockTimer(expiresAt);
  return (
    <Alert tone={expired ? 'error' : 'info'}>
      {expired ? (
        <>Your price lock has expired. Re-add items to refresh locked prices.</>
      ) : (
        <>
          Prices are locked for <span className="font-semibold tabular-nums">{label}</span>. Complete
          checkout before the timer ends.
        </>
      )}
    </Alert>
  );
}

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const { cart, isLoading } = useCartContext();
  const navigate = useNavigate();

  const [pincode, setPincode] = useState('');
  const [serviceability, setServiceability] = useState<Serviceability | null>(null);
  const [pincodeError, setPincodeError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="mb-2 font-serif text-2xl text-ink-900">Your cart</h1>
        <p className="mb-6 text-sm text-ink-500">Please sign in to view your cart.</p>
        <Link to={`${paths.login}?redirect=${encodeURIComponent(paths.cart)}`} className="btn-primary px-5 py-2.5">
          Sign in
        </Link>
      </div>
    );
  }

  if (isLoading) return <Spinner label="Loading your cart…" />;

  const isEmpty = !cart || cart.items.length === 0;

  const checkPincode = async () => {
    setPincodeError(null);
    setServiceability(null);
    if (!isValidPincode(pincode)) {
      setPincodeError('Enter a valid 6-digit pincode.');
      return;
    }
    setChecking(true);
    try {
      setServiceability(await logisticsService.checkServiceability(pincode));
    } catch (err) {
      setPincodeError(handleApiError(err, 'Could not check serviceability.'));
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl text-ink-900">Your Cart</h1>

      {isEmpty ? (
        <div className="card p-10 text-center">
          <p className="text-ink-500">Your cart is empty.</p>
          <Link to={paths.products} className="btn-primary mt-4 inline-block px-5 py-2.5">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart!.priceLockExpiresAt && <PriceLockBanner expiresAt={cart!.priceLockExpiresAt} />}

            <div className="card divide-y divide-gold-100">
              {cart!.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium text-ink-900">{item.productName}</p>
                    <p className="text-xs text-ink-500">
                      Qty {item.quantity} · {formatCurrency(item.lockedUnitPrice, true)} each
                    </p>
                  </div>
                  <p className="font-semibold text-ink-900">
                    {formatCurrency(item.lockedUnitPrice * item.quantity, true)}
                  </p>
                </div>
              ))}
            </div>

            {/* Pincode serviceability */}
            <div className="card p-4">
              <label className="label" htmlFor="pincode">
                Check delivery availability
              </label>
              <div className="flex gap-2">
                <input
                  id="pincode"
                  className="input w-40"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6-digit pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                />
                <Button variant="secondary" onClick={checkPincode} loading={checking}>
                  Check
                </Button>
              </div>
              {pincodeError && <p className="field-error">{pincodeError}</p>}
              {serviceability && (
                <p className={`mt-2 text-sm ${serviceability.serviceable ? 'text-green-700' : 'text-red-600'}`}>
                  {serviceability.serviceable
                    ? `Deliverable in ~${serviceability.estimatedDeliveryDays} day(s).`
                    : 'Sorry, we do not deliver to this pincode yet.'}
                </p>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="card space-y-3 p-4">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-500">
                Order Summary
              </h2>
              <div className="flex justify-between text-sm">
                <span className="text-ink-500">Subtotal</span>
                <span className="font-medium text-ink-900">{formatCurrency(cart!.subtotal, true)}</span>
              </div>
              <p className="text-xs text-ink-500">GST is calculated at checkout.</p>
              <Button className="w-full" onClick={() => navigate(paths.checkout)}>
                Proceed to Checkout
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
