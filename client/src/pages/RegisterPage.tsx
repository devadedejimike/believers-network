import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { RegisterForm } from '@/features/auth/RegisterForm';
import { RegistrationConfirmation } from '@/features/auth/RegistrationConfirmation';
import type { EmailDeliveryResult } from '@/features/auth/authTypes';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

interface Registration {
  email: string;
  result: EmailDeliveryResult;
}

export function RegisterPage() {
  useDocumentMeta('Create your account | BELIEVERS NETWORK', 'Join BELIEVERS NETWORK as a member.');
  const [registration, setRegistration] = useState<Registration | null>(null);

  if (registration) {
    return (
      <AuthLayout title="Check your inbox" description="Your account has been created." wide>
        <RegistrationConfirmation email={registration.email} result={registration.result} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Tell us a little about yourself. Your membership is activated once you verify your email address."
      wide
    >
      <RegisterForm onRegistered={(result, email) => setRegistration({ result, email })} />
      <p className="mt-8 text-center text-sm text-ink-muted">
        Already a member?{' '}
        <Link to="/sign-in" className="font-semibold text-brand-green underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
