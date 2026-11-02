import { Link } from 'react-router-dom';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { ForgotPasswordForm } from '@/features/auth/ForgotPasswordForm';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function ForgotPasswordPage() {
  useDocumentMeta('Reset your password | BELIEVERS NETWORK', 'Request a password reset link.');

  return (
    <AuthLayout title="Forgot your password?" description="Enter your email address and we will send a reset link if an account exists.">
      <ForgotPasswordForm />
      <p className="mt-8 text-center text-sm text-ink-muted">
        Remembered it?{' '}
        <Link to="/sign-in" className="font-semibold text-brand-green underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
