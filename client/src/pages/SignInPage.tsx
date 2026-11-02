import { Link, useLocation } from 'react-router-dom';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { SignInForm } from '@/features/auth/SignInForm';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

function readRedirect(state: unknown): string {
  if (state && typeof state === 'object' && 'from' in state && typeof state.from === 'string') {
    if (state.from.startsWith('/') && !state.from.startsWith('//')) return state.from;
  }
  return '/member';
}

export function SignInPage() {
  useDocumentMeta('Sign in | BELIEVERS NETWORK', 'Sign in to your BELIEVERS NETWORK membership.');
  const location = useLocation();

  return (
    <AuthLayout title="Welcome back" description="Sign in to continue to your membership.">
      <SignInForm redirectTo={readRedirect(location.state)} />
      <div className="mt-8 flex flex-col gap-3 text-center text-sm text-ink-muted">
        <Link to="/forgot-password" className="font-semibold text-brand-green underline-offset-4 hover:underline">
          Forgot your password?
        </Link>
        <p>
          New to BELIEVERS NETWORK?{' '}
          <Link to="/register" className="font-semibold text-brand-green underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
