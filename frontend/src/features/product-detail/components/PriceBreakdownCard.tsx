import { formatCurrency } from '@utils/format';
import type { PriceBreakdown } from '@/types/api';

const ROWS: { key: keyof PriceBreakdown; label: string }[] = [
  { key: 'metalCost', label: 'Metal Cost' },
  { key: 'makingCharge', label: 'Making Charges' },
  { key: 'stoneCharge', label: 'Stone Charges' },
  { key: 'gstAmount', label: 'GST' },
];

/** Itemised price breakdown per FRD FR-02. */
export function PriceBreakdownCard({ breakdown }: { breakdown: PriceBreakdown }) {
  return (
    <div className="card p-4">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-500">
        Price Breakdown
      </h3>
      <dl className="space-y-2 text-sm">
        {ROWS.map(({ key, label }) => (
          <div key={key} className="flex justify-between">
            <dt className="text-ink-500">{label}</dt>
            <dd className="text-ink-900">{formatCurrency(breakdown[key], true)}</dd>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t border-gold-200 pt-3">
          <dt className="font-semibold text-ink-900">Final Price</dt>
          <dd className="text-lg font-bold text-gold-700">
            {formatCurrency(breakdown.finalPrice, true)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
