import { Link, useParams } from 'react-router-dom';
import { paths } from '@app/paths';
import { useTracking } from '@features/orders/hooks/useTracking';
import { OrderStatusStepper } from '@features/orders/components/OrderStatusStepper';
import { Spinner } from '@components/ui/Spinner';
import { Alert } from '@components/ui/Alert';
import { formatDate } from '@utils/format';

export default function OrderTrackingPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { data, isLoading, isError } = useTracking(orderId);

  if (isLoading) return <Spinner label="Fetching tracking details…" />;
  if (isError || !data) {
    return (
      <div className="space-y-4">
        <Alert tone="error">Tracking information is not available for this order yet.</Alert>
        <Link to={paths.orders} className="text-sm text-gold-700 hover:underline">
          ← Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to={paths.orders} className="text-sm text-gold-700 hover:underline">
        ← Back to My Orders
      </Link>

      <h1 className="font-serif text-3xl text-ink-900">Track Order</h1>

      <div className="card grid gap-4 p-6 sm:grid-cols-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-500">Courier</p>
          <p className="font-medium text-ink-900">{data.courierPartner || '—'}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-500">Waybill</p>
          <p className="font-medium text-ink-900">{data.waybillNumber || '—'}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-500">Est. Delivery</p>
          <p className="font-medium text-ink-900">{formatDate(data.estimatedDeliveryDate)}</p>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="mb-6 text-sm font-semibold uppercase tracking-wide text-ink-500">
          Shipment Progress
        </h2>
        <OrderStatusStepper
          sequence={data.statusSequence?.length ? data.statusSequence : [data.currentStatus]}
          current={data.currentStatus}
        />
      </div>
    </div>
  );
}
