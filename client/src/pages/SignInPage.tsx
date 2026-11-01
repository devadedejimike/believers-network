import { LockKeyhole } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/StateViews';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

/**
 * Placeholder for the member sign-in screen. Accounts are built in a later phase, so this page
 * explains the situation and offers the registration route instead of a form that cannot work yet.
 */
export function SignInPage() {
  useDocumentMeta('Sign in | BELIEVERS NETWORK', 'Member sign-in for BELIEVERS NETWORK.');

  return (
    <section className="mx-auto max-w-3xl px-5 py-24 lg:px-8">
      <EmptyState
        icon={<LockKeyhole className="h-6 w-6" aria-hidden="true" />}
        title="Member sign-in is not open yet"
        description="Member accounts will be available in a future release. Register your interest now and we will contact you when your account can be created."
        action={<ButtonLink to="/contact?topic=join">Register your interest</ButtonLink>}
      />
    </section>
  );
}
