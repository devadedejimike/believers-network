import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ButtonLink, Button } from '@/components/ui/Button';
import { FieldError, FormAlert } from '@/components/ui/FormAlert';
import { getApiErrorMessage } from '@/lib/api';
import { resetPassword } from './authApi';
import { resetPasswordSchema, type ResetPasswordFormValues } from './authSchemas';
import { PasswordField, PasswordStrengthMeter } from './PasswordField';

interface ResetPasswordFormProps {
  token: string;
}

/** Sets a new password using the single-use token from the reset email. */
export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  const password = watch('password');

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setSubmitError(null);
    try {
      const response = await resetPassword(token, values.password);
      setSuccessMessage(response.message);
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'We could not reset your password. Please request a new link.'));
    }
  };

  if (successMessage) {
    return (
      <div className="space-y-6">
        <FormAlert tone="success">{successMessage}</FormAlert>
        <ButtonLink to="/sign-in" size="lg" className="w-full">
          Sign in
        </ButtonLink>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <PasswordField
          id="reset-password"
          label="New password"
          autoComplete="new-password"
          describedBy={errors.password ? 'reset-password-error' : undefined}
          invalid={Boolean(errors.password)}
          {...register('password')}
        />
        <PasswordStrengthMeter password={password} />
        <FieldError id="reset-password-error" message={errors.password?.message} />
      </div>

      <div>
        <PasswordField
          id="reset-confirm-password"
          label="Confirm new password"
          autoComplete="new-password"
          describedBy={errors.confirmPassword ? 'reset-confirm-error' : undefined}
          invalid={Boolean(errors.confirmPassword)}
          {...register('confirmPassword')}
        />
        <FieldError id="reset-confirm-error" message={errors.confirmPassword?.message} />
      </div>

      {submitError && <FormAlert tone="error">{submitError}</FormAlert>}

      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
        Set new password
      </Button>
    </form>
  );
}
