import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { fieldClass } from '@/components/ui/formStyles';
import { cn } from '@/lib/cn';
import { getPasswordStrength } from './passwordStrength';

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  label: string;
  describedBy?: string;
  invalid?: boolean;
}

/** Password input with a show/hide control. Accepts a ref so react-hook-form can register it. */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { id, label, describedBy, invalid = false, ...rest },
  ref,
) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          ref={ref}
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={invalid ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={cn(fieldClass, 'pr-12')}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-ink-muted transition-colors duration-200 hover:text-brand-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green/40"
        >
          {visible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
});

/** Shows how strong the password is as the member types. Hidden until something is entered. */
export function PasswordStrengthMeter({ password }: { password: string }) {
  const strength = getPasswordStrength(password);
  if (!strength) return null;

  const segments = [1, 2, 3, 4];
  const barColor = strength.score >= 3 ? 'bg-brand-green' : strength.score === 2 ? 'bg-amber-500' : 'bg-red-600';

  return (
    <div className="mt-3" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {segments.map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors duration-300',
              segment <= strength.score ? barColor : 'bg-line',
            )}
          />
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-muted">Password strength: {strength.label}</p>
    </div>
  );
}
