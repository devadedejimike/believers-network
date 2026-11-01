import { Cross } from 'lucide-react';
import { cn } from '@/lib/cn';

interface BrandMarkProps {
  className?: string;
}

/**
 * Temporary brand symbol: a cross inside a rounded green tile.
 * Kept in one component so the final logo can replace it in one place.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-green text-brand-on',
        className,
      )}
    >
      <Cross className="h-5 w-5" strokeWidth={2.5} />
    </span>
  );
}

/** Symbol plus the BELIEVERS NETWORK wordmark, used in the site header and footer. */
export function BrandLockup({ className }: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <BrandMark />
      <span className="flex flex-col leading-none">
        <span className="text-sm font-semibold tracking-[0.12em] text-ink">BELIEVERS</span>
        <span className="mt-1 text-[0.65rem] font-medium tracking-[0.2em] text-ink-muted">
          NETWORK
        </span>
      </span>
    </span>
  );
}
