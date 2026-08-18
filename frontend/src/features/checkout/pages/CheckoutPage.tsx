import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { paths } from '@app/paths';
import { useCartContext } from '@context/CartContext';
import { orderService } from '@services/orderService';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import { Alert } from '@components/ui/Alert';
import { formatCurrency } from '@utils/format';
import { handleApiError } from '@utils/handleApiError';
import { PAN_MANDATORY_THRESHOLD, PAN_REGEX, PINCODE_REGEX } from '@utils/validators';
import type { Order, PaymentMode } from '@/types/api';

interface CheckoutForm {
  fullName: string;
  addressLine: string;
  city: string;
  pincode: string;
  addressId: string;
  panNumber: string;
  paymentMode: PaymentMode;
}

const PAYMENT_MODES: { value: PaymentMode; label: string }[] = [
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Card' },
  { value: 'NETBANKING', label: 'Net Banking' },
  { value: 'EMI', label: 'EMI' },
];

export default function CheckoutPage() {
  const { cart, isLoading, invalidate } = useCartContext();
  const [serverError, setServerError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [processing, setProcessing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutForm>({
    defaultValues: { paymentMode: 'UPI' },
  });

  if (isLoading) return <Spinner label="Loading checkout…" />;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="mb-2 font-serif text-2xl text-ink-900">Checkout</h1>
        <p className="mb-6 text-sm text-ink-500">Your cart is empty.</p>
        <Link to={paths.products} className="btn-primary px-5 py-2.5">
          Continue shopping
        </Link>
      </div>
    );
  }

  const panRequired = cart.subtotal >= PAN_MANDATORY_THRESHOLD;

  const onSubmit = async (values: CheckoutForm) => {
    setServerError(null);
    setProcessing(true);
    try {
      const order = await orderService.checkout({
        cartId: cart.id,
        addressId: values.addressId.trim(),
        panNumber: values.panNumber?.trim() || undefined,
        paymentMode: values.paymentMode,
      });
      // Simulate the gateway's success callback so the demo order reaches PAID.
      const confirmed = await orderService.paymentCallback(order.id, {
        gatewayTransactionId: `DEMO-${Date.now()}`,
        status: 'SUCCESS',
      });
      invalidate();
      setPlacedOrder(confirmed);
    } catch (err) {
      setServerError(handleApiError(err, 'Checkout failed. Please review your details.'));
    } finally {
      setProcessing(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-lg py-10">
        <div className="card space-y-4 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
            ✓
          </div>
          <h1 className="font-serif text-2xl text-ink-900">Order Confirmed</h1>
          <p className="text-sm text-ink-500">
            Order <span className="font-semibold text-ink-900">{placedOrder.orderNumber}</span> has
            been placed successfully.
          </p>
          <dl className="mx-auto max-w-xs space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-500">Subtotal</dt>
              <dd>{formatCurrency(placedOrder.subtotalAmount, true)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-500">GST</dt>
              <dd>{formatCurrency(placedOrder.gstAmount, true)}</dd>
            </div>
            <div className="flex justify-between border-t border-gold-200 pt-1 font-semibold">
              <dt>Total Paid</dt>
              <dd className="text-gold-700">{formatCurrency(placedOrder.totalAmount, true)}</dd>
            </div>
          </dl>
          <div className="flex justify-center gap-3 pt-2">
            <Link to={paths.orderTracking(placedOrder.id)} className="btn-primary px-4 py-2">
              Track Order
            </Link>
            <Link to={paths.orders} className="btn-secondary px-4 py-2">
              My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 lg:col-span-2" noValidate>
        <h1 className="font-serif text-3xl text-ink-900">Checkout</h1>

        {serverError && <Alert tone="error">{serverError}</Alert>}

        <fieldset className="card space-y-4 p-6">
          <legend className="px-1 font-serif text-lg text-ink-900">Delivery Address</legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="fullName">
                Full name
              </label>
              <input id="fullName" className="input" {...register('fullName', { required: 'Required' })} />
              {errors.fullName && <p className="field-error">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="city">
                City
              </label>
              <input id="city" className="input" {...register('city', { required: 'Required' })} />
              {errors.city && <p className="field-error">{errors.city.message}</p>}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="addressLine">
              Address
            </label>
            <input
              id="addressLine"
              className="input"
              {...register('addressLine', { required: 'Required' })}
            />
            {errors.addressLine && <p className="field-error">{errors.addressLine.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="pincode">
                Pincode
              </label>
              <input
                id="pincode"
                className="input"
                inputMode="numeric"
                maxLength={6}
                {...register('pincode', {
                  required: 'Required',
                  pattern: { value: PINCODE_REGEX, message: 'Enter a valid pincode' },
                })}
              />
              {errors.pincode && <p className="field-error">{errors.pincode.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="addressId">
                Saved Address ID
              </label>
              <input
                id="addressId"
                className="input"
                placeholder="UUID of a saved address"
                {...register('addressId', { required: 'Address ID is required' })}
              />
              {errors.addressId && <p className="field-error">{errors.addressId.message}</p>}
            </div>
          </div>
          <p className="text-xs text-ink-500">
            Note: the backend expects a saved address ID. An address-management API is not yet
            available, so enter an existing address UUID for now.
          </p>
        </fieldset>

        <fieldset className="card space-y-4 p-6">
          <legend className="px-1 font-serif text-lg text-ink-900">Payment</legend>

          {panRequired && (
            <div>
              <label className="label" htmlFor="panNumber">
                PAN Number (required for orders above {formatCurrency(PAN_MANDATORY_THRESHOLD)})
              </label>
              <input
                id="panNumber"
                className="input uppercase"
                placeholder="ABCDE1234F"
                {...register('panNumber', {
                  required: panRequired ? 'PAN is required for this order value' : false,
                  pattern: { value: PAN_REGEX, message: 'Invalid PAN format' },
                })}
              />
              {errors.panNumber && <p className="field-error">{errors.panNumber.message}</p>}
            </div>
          )}

          <div>
            <label className="label" htmlFor="paymentMode">
              Payment mode
            </label>
            <select id="paymentMode" className="input sm:w-56" {...register('paymentMode')}>
              {PAYMENT_MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-ink-500">
            Card details are never collected here — payment is delegated to the gateway. This demo
            simulates a successful gateway callback.
          </p>
        </fieldset>

        <Button type="submit" loading={isSubmitting || processing}>
          Place Order &amp; Pay {formatCurrency(cart.subtotal, true)}
        </Button>
      </form>

      <aside className="lg:col-span-1">
        <div className="card space-y-3 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-500">Summary</h2>
          <div className="divide-y divide-gold-100">
            {cart.items.map((item) => (
              <div key={item.productId} className="flex justify-between py-2 text-sm">
                <span className="text-ink-700">
                  {item.productName} × {item.quantity}
                </span>
                <span className="text-ink-900">
                  {formatCurrency(item.lockedUnitPrice * item.quantity, true)}
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-gold-200 pt-3 text-sm font-semibold">
            <span>Subtotal</span>
            <span className="text-gold-700">{formatCurrency(cart.subtotal, true)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
