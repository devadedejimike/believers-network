import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type AlertTone = 'success' | 'warning' | 'error';

const toneStyles: Record<AlertTone, string> = {
  success: 'border-brand-green/40 bg-brand-green/10 text-ink',
  warning: 'border-amber-500/50 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100',
  error: 'border-red-600/40 bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-200',
};

interface FormAlertProps {
  tone: AlertTone;
  children: ReactNode;
}

/** Inline message for the outcome of a form action. Errors are announced immediately. */
export function FormAlert({ tone, children }: FormAlertProps) {
  const Icon = tone === 'success' ? CheckCircle2 : AlertTriangle;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm leading-relaxed', toneStyles[tone])}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

/** Field-level validation message, linked to its input through the given id when one is available. */
export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-sm text-red-700 dark:text-red-400">
      {message}
    </p>
  );
}
