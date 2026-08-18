import { Link } from 'react-router-dom';
import { paths } from '@app/paths';
import { useOrders } from '@features/orders/hooks/useOrders';
import { Spinner } from '@components/ui/Spinner';
import { Alert } from '@components/ui/Alert';
import { StatusBadge } from '@components/ui/StatusBadge';
import { formatCurrency, formatDateTime } from '@utils/format';

export default function OrdersPage() {
  const { data, isLoading, isError } = useOrders({ page: 0, size: 20 });

  if (isLoading) return <Spinner label="Loading your orders…" />;
  if (isError) return <Alert tone="error">Unable to load your orders.</Alert>;

  const orders = data?.content ?? [];

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl text-ink-900">My Orders</h1>

      {orders.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-ink-500">You haven&apos;t placed any orders yet.</p>
          <Link to={paths.products} className="btn-primary mt-4 inline-block px-5 py-2.5">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="card divide-y divide-gold-100">
          {orders.map((order) => (
            <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium text-ink-900">{order.orderNumber}</p>
                <p className="text-xs text-ink-500">{formatDateTime(order.transactionDate)}</p>
              </div>
              <StatusBadge status={order.status} />
              <p className="font-semibold text-ink-900">
                {formatCurrency(order.totalAmount, true)}
              </p>
              <Link
                to={paths.orderTracking(order.id)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Track
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
