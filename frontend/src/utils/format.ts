import type { Karatage } from '@/types/api';

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const INR_PRECISE = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats a rupee amount (e.g. 125000 -> "₹1,25,000"). */
export function formatCurrency(value: number | null | undefined, precise = false): string {
  if (value == null || Number.isNaN(value)) return '—';
  return (precise ? INR_PRECISE : INR).format(value);
}

/** Formats a weight in grams (e.g. 12.5 -> "12.500 g"). */
export function formatWeight(grams: number | null | undefined): string {
  if (grams == null || Number.isNaN(grams)) return '—';
  return `${grams.toFixed(3)} g`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const KARATAGE_LABELS: Record<Karatage, string> = {
  K18: '18K',
  K22: '22K',
  K24: '24K',
};

export function karatageLabel(karatage: Karatage): string {
  return KARATAGE_LABELS[karatage] ?? karatage;
}

/** Parses the backend's `images` field (a JSON array string, or comma-separated fallback). */
export function parseImages(images: string | null | undefined): string[] {
  if (!images) return [];
  const trimmed = images.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter((s): s is string => typeof s === 'string' && s.length > 0);
      }
    } catch {
      // fall through to comma-splitting
    }
  }
  return trimmed
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Humanizes an enum-style status (e.g. "OUT_FOR_DELIVERY" -> "Out For Delivery"). */
export function humanizeStatus(status: string | null | undefined): string {
  if (!status) return '—';
  return status
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
