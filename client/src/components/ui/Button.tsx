import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'md' | 'lg';

/** Returns the class names for a button. Used by both <Button> and router links. */
export function buttonStyles(variant: ButtonVariant = 'primary', size: ButtonSize = 'md') {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100',
    size === 'md' ? 'px-5 py-2.5 text-sm' : 'px-7 py-3.5 text-base',
    variant === 'primary' && 'bg-brand-green text-brand-on shadow-sm hover:bg-brand-green-strong',
    variant === 'secondary' &&
      'border border-line bg-surface text-ink hover:border-brand-green hover:text-brand-green',
    variant === 'ghost' && 'text-ink hover:bg-surface-muted',
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and blocks clicks while an action is in progress. */
  loading?: boolean;
  children: ReactNode;
}

/**
 * Standard button. When loading is true the button is disabled and marked busy,
 * which prevents duplicate submissions and tells assistive technology what is happening.
 */
export function Button({
  variant,
  size,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonStyles(variant, size), className)}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Router link styled as a button, for navigation actions such as "Join the Network". */
export function ButtonLink({
  to,
  variant,
  size,
  className,
  children,
}: {
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={cn(buttonStyles(variant, size), className)}>
      {children}
    </Link>
  );
}
