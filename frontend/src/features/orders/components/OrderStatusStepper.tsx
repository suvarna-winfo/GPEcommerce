import { humanizeStatus } from '@utils/format';

interface StepperProps {
  sequence: string[];
  current: string;
}

/** Vertical shipment timeline (Ordered → Packed → Shipped → Out for Delivery → Delivered). */
export function OrderStatusStepper({ sequence, current }: StepperProps) {
  const currentIndex = Math.max(0, sequence.indexOf(current));

  return (
    <ol className="relative space-y-6 border-l border-gold-200 pl-6">
      {sequence.map((status, idx) => {
        const done = idx < currentIndex;
        const active = idx === currentIndex;
        return (
          <li key={status} className="relative">
            <span
              className={`absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                done
                  ? 'border-green-600 bg-green-600 text-white'
                  : active
                    ? 'border-gold-600 bg-gold-600 text-white'
                    : 'border-gold-200 bg-white'
              }`}
            >
              {done ? '✓' : ''}
            </span>
            <p
              className={`text-sm ${
                active ? 'font-semibold text-gold-700' : done ? 'text-ink-700' : 'text-ink-500'
              }`}
            >
              {humanizeStatus(status)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
