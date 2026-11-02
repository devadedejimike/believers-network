import { useFormContext, useWatch } from 'react-hook-form';
import { FieldError } from '@/components/ui/FormAlert';
import { choiceClass, inputClass } from '@/components/ui/formStyles';
import { DENOMINATIONS, OTHER_DENOMINATION, SEX_OPTIONS } from './authConstants';
import type { RegisterFormValues } from './authSchemas';
import { PasswordField, PasswordStrengthMeter } from './PasswordField';

/** Personal details, contact information and the denomination field. */
export function RegisterProfileFields() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<RegisterFormValues>();
  const password = useWatch({ control, name: 'password' });
  const denomination = useWatch({ control, name: 'denomination' });

  return (
    <div className="space-y-8">
      <fieldset className="grid gap-6 md:grid-cols-2">
        <legend className="sr-only">Your name</legend>
        <div>
          <label htmlFor="register-first-name" className="text-sm font-semibold text-ink">
            First name
          </label>
          <input
            id="register-first-name"
            autoComplete="given-name"
            aria-invalid={errors.firstName ? 'true' : 'false'}
            aria-describedby={errors.firstName ? 'register-first-name-error' : undefined}
            className={inputClass}
            {...register('firstName')}
          />
          <FieldError id="register-first-name-error" message={errors.firstName?.message} />
        </div>
        <div>
          <label htmlFor="register-last-name" className="text-sm font-semibold text-ink">
            Last name
          </label>
          <input
            id="register-last-name"
            autoComplete="family-name"
            aria-invalid={errors.lastName ? 'true' : 'false'}
            aria-describedby={errors.lastName ? 'register-last-name-error' : undefined}
            className={inputClass}
            {...register('lastName')}
          />
          <FieldError id="register-last-name-error" message={errors.lastName?.message} />
        </div>
      </fieldset>

      <div>
        <label htmlFor="register-email" className="text-sm font-semibold text-ink">
          Email address
        </label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'register-email-error' : 'register-email-help'}
          className={inputClass}
          {...register('email')}
        />
        <p id="register-email-help" className="mt-2 text-sm text-ink-muted">
          We will send a verification link to this address.
        </p>
        <FieldError id="register-email-error" message={errors.email?.message} />
      </div>

      <div>
        <PasswordField
          id="register-password"
          label="Password"
          autoComplete="new-password"
          describedBy={errors.password ? 'register-password-error' : 'register-password-help'}
          invalid={Boolean(errors.password)}
          {...register('password')}
        />
        <p id="register-password-help" className="mt-2 text-sm text-ink-muted">
          At least 12 characters, including a letter and a number.
        </p>
        <PasswordStrengthMeter password={password ?? ''} />
        <FieldError id="register-password-error" message={errors.password?.message} />
      </div>

      <div>
        <label htmlFor="register-whatsapp" className="text-sm font-semibold text-ink">
          WhatsApp number
        </label>
        <input
          id="register-whatsapp"
          type="tel"
          autoComplete="tel"
          placeholder="+234 801 234 5678"
          aria-invalid={errors.whatsappNumber ? 'true' : 'false'}
          aria-describedby={errors.whatsappNumber ? 'register-whatsapp-error' : 'register-whatsapp-help'}
          className={inputClass}
          {...register('whatsappNumber')}
        />
        <p id="register-whatsapp-help" className="mt-2 text-sm text-ink-muted">
          Include the country code. Only you can see this number.
        </p>
        <FieldError id="register-whatsapp-error" message={errors.whatsappNumber?.message} />
      </div>

      <div>
        <label htmlFor="register-denomination" className="text-sm font-semibold text-ink">
          Denomination
        </label>
        <select
          id="register-denomination"
          aria-invalid={errors.denomination ? 'true' : 'false'}
          aria-describedby={errors.denomination ? 'register-denomination-error' : 'register-denomination-help'}
          className={inputClass}
          {...register('denomination')}
        >
          <option value="" disabled>
            Choose your denomination
          </option>
          {DENOMINATIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <p id="register-denomination-help" className="mt-2 text-sm text-ink-muted">
          Used for community information only. It does not grant permissions.
        </p>
        <FieldError id="register-denomination-error" message={errors.denomination?.message} />
      </div>

      {denomination === OTHER_DENOMINATION && (
        <div className="animate-fade-up">
          <label htmlFor="register-denomination-other" className="text-sm font-semibold text-ink">
            Your denomination
          </label>
          <input
            id="register-denomination-other"
            aria-invalid={errors.denominationOther ? 'true' : 'false'}
            aria-describedby={errors.denominationOther ? 'register-denomination-other-error' : undefined}
            className={inputClass}
            {...register('denominationOther')}
          />
          <FieldError id="register-denomination-other-error" message={errors.denominationOther?.message} />
        </div>
      )}

      <fieldset>
        <legend className="text-sm font-semibold text-ink">Sex</legend>
        <p className="mt-1 text-sm text-ink-muted">Sensitive personal information. Never shown publicly.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {SEX_OPTIONS.map((option) => (
            <label key={option.value} className={choiceClass}>
              <input
                type="radio"
                value={option.value}
                className="mt-0.5 h-4 w-4 accent-brand-green"
                {...register('sex')}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        <FieldError id="register-sex-error" message={errors.sex?.message} />
      </fieldset>
    </div>
  );
}
