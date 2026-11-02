import { ButtonLink } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import type { EmailDeliveryResult } from './authTypes';
import { ResendVerificationButton } from './ResendVerificationButton';

/** Confirms the account was created and explains how to activate it. */
export function RegistrationConfirmation({ email, result }: { email: string; result: EmailDeliveryResult }) {
  return (
    <div className="space-y-6">
      <FormAlert tone={result.verificationEmailSent ? 'success' : 'warning'}>{result.message}</FormAlert>
      <p className="text-sm leading-relaxed text-ink-muted">
        Open the link we sent to <span className="font-semibold text-ink">{email}</span> to verify your address.
        Then sign in to continue your membership. If you entered the wrong address, sign in and you can correct it
        before verifying.
      </p>
      <ResendVerificationButton email={email} />
      <ButtonLink to="/sign-in" size="lg" className="w-full">
        Go to sign in
      </ButtonLink>
    </div>
  );
}
