import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { verifyEmail } from '@/features/auth/authApi';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { getApiErrorMessage } from '@/lib/api';

type Outcome = { tone: 'success' | 'error'; text: string };

/** Confirms the email address using the token from the verification link. */
export function VerifyEmailPage() {
  useDocumentMeta('Verify your email | BELIEVERS NETWORK', 'Confirm your email address for BELIEVERS NETWORK.');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    verifyEmail(token)
      .then((response) => setOutcome({ tone: 'success', text: response.message }))
      .catch((error: unknown) =>
        setOutcome({
          tone: 'error',
          text: getApiErrorMessage(error, 'This verification link could not be used. Sign in to request a new one.'),
        }),
      );
  }, [token]);

  const current: Outcome | null = token
    ? outcome
    : { tone: 'error', text: 'This link is incomplete. Open the link from your email again.' };

  return (
    <AuthLayout title="Email verification" description="We are confirming your email address.">
      {current ? (
        <div className="space-y-6">
          <FormAlert tone={current.tone}>{current.text}</FormAlert>
          <ButtonLink to="/sign-in" size="lg" className="w-full">
            Sign in
          </ButtonLink>
        </div>
      ) : (
        <div role="status" className="flex items-center gap-3 text-ink-muted">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <span className="text-sm">Verifying your email address</span>
        </div>
      )}
    </AuthLayout>
  );
}
