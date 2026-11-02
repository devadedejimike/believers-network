import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { FieldError, FormAlert } from '@/components/ui/FormAlert';
import { inputClass } from '@/components/ui/formStyles';
import { getApiErrorMessage } from '@/lib/api';
import { requestPasswordReset } from './authApi';
import { emailOnlySchema, type EmailOnlyFormValues } from './authSchemas';

/** Asks for the account email. The response is the same whether or not an account exists. */
export function ForgotPasswordForm() {
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailOnlyFormValues>({
    resolver: zodResolver(emailOnlySchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: EmailOnlyFormValues) => {
    setNotice(null);
    try {
      const response = await requestPasswordReset(values.email);
      setNotice({ tone: 'success', text: response.message });
    } catch (error) {
      setNotice({
        tone: 'error',
        text: getApiErrorMessage(error, 'We could not start a password reset right now. Please try again shortly.'),
      });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label htmlFor="forgot-email" className="text-sm font-semibold text-ink">
          Email address
        </label>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'forgot-email-error' : undefined}
          className={inputClass}
          {...register('email')}
        />
        <FieldError id="forgot-email-error" message={errors.email?.message} />
      </div>

      {notice && <FormAlert tone={notice.tone}>{notice.text}</FormAlert>}

      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
        Send reset link
      </Button>

      <p className="text-center text-sm text-ink-muted">
        Remembered it?{' '}
        <Link to="/sign-in" className="font-semibold text-brand-green underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
