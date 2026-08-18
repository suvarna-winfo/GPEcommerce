import { useEffect, useMemo, useState } from 'react';

export interface PriceLockTimer {
  msRemaining: number;
  expired: boolean;
  label: string; // "mm:ss"
}

/** Counts down to a price-lock expiry timestamp (FRD FR: 10-minute cart price lock). */
export function usePriceLockTimer(expiresAt: string | null | undefined): PriceLockTimer {
  const target = useMemo(() => (expiresAt ? new Date(expiresAt).getTime() : null), [expiresAt]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!target) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!target) {
    return { msRemaining: 0, expired: true, label: '00:00' };
  }

  const msRemaining = Math.max(0, target - now);
  const totalSeconds = Math.floor(msRemaining / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');

  return {
    msRemaining,
    expired: msRemaining <= 0,
    label: `${minutes}:${seconds}`,
  };
}
