import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { FieldError, FormAlert } from '@/components/ui/FormAlert';
import { inputClass } from '@/components/ui/formStyles';
import { getApiErrorMessage } from '@/lib/api';
import { loginMember } from './authApi';
import { signInSchema, type SignInFormValues } from './authSchemas';
import { PasswordField } from './PasswordField';
import { useAuth } from './useAuth';

interface SignInFormProps {
  redirectTo: string;
}

/** Email and password sign-in. Unverified members can sign in and are guided to verify their email. */
export function SignInForm({ redirectTo }: SignInFormProps) {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: SignInFormValues) => {
    setSubmitError(null);
    try {
      const response = await loginMember(values.email, values.password);
      signIn(response);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setSubmitError(getApiErrorMessage(error, 'We could not sign you in. Please try again.'));
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label htmlFor="sign-in-email" className="text-sm font-semibold text-ink">
          Email address
        </label>
        <input
          id="sign-in-email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'sign-in-email-error' : undefined}
          className={inputClass}
          {...register('email')}
        />
        <FieldError id="sign-in-email-error" message={errors.email?.message} />
      </div>

      <div>
        <PasswordField
          id="sign-in-password"
          label="Password"
          autoComplete="current-password"
          describedBy={errors.password ? 'sign-in-password-error' : undefined}
          invalid={Boolean(errors.password)}
          {...register('password')}
        />
        <FieldError id="sign-in-password-error" message={errors.password?.message} />
        <p className="mt-3 text-right text-sm">
          <Link to="/forgot-password" className="font-semibold text-brand-green underline-offset-4 hover:underline">
            Forgot your password?
          </Link>
        </p>
      </div>

      {submitError && <FormAlert tone="error">{submitError}</FormAlert>}

      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
        Sign in
      </Button>

      <p className="text-center text-sm text-ink-muted">
        New to BELIEVERS NETWORK?{' '}
        <Link to="/register" className="font-semibold text-brand-green underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
