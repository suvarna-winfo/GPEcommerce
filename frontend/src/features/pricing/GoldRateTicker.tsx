import { useGoldRates } from '@features/pricing/hooks/useGoldRates';
import { formatCurrency, karatageLabel } from '@utils/format';

/** Horizontal live gold-rate ticker shown on the landing page. */
export function GoldRateTicker() {
  const { data, isLoading, isError } = useGoldRates();

  if (isLoading) {
    return <div className="h-10 animate-pulse rounded bg-gold-100" aria-hidden />;
  }
  if (isError || !data?.length) {
    return (
      <div className="rounded bg-gold-100 px-4 py-2 text-sm text-ink-500">
        Live gold rates are temporarily unavailable.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-lg bg-ink-900 px-4 py-3 text-sm text-gold-100">
      <span className="font-semibold uppercase tracking-wide text-gold-300">Live Gold Rate</span>
      {data
        .slice()
        .sort((a, b) => karatageLabel(b.karatage).localeCompare(karatageLabel(a.karatage)))
        .map((rate) => (
          <span key={rate.karatage} className="flex items-center gap-1">
            <span className="font-medium text-white">{karatageLabel(rate.karatage)}</span>
            <span>{formatCurrency(rate.ratePerGram, true)}/g</span>
          </span>
        ))}
    </div>
  );
}
