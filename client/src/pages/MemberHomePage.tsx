import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { useAuth } from '@/features/auth/useAuth';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export function MemberHomePage() {
  useDocumentMeta('Your membership | BELIEVERS NETWORK', 'Your BELIEVERS NETWORK member area.');
  const { state, signOut } = useAuth();
  const [signOutError, setSignOutError] = useState<string | null>(null);

  if (state.status !== 'authenticated') return null;
  const { member } = state;

  const handleSignOut = async () => {
    setSignOutError(null);
    try {
      await signOut();
    } catch {
      setSignOutError('We could not sign you out. Please try again.');
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-5 py-16 lg:px-8 lg:py-24">
      <div className="rounded-3xl border border-line bg-surface p-6 md:p-10">
        <div className="flex items-center gap-3 text-brand-green">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          <span className="text-sm font-semibold">Verified member</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold leading-[1.2] text-ink md:text-4xl">
          Welcome, {member.firstName}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          Your email address is verified. Profile, community and membership tools will appear here as they are released.
        </p>
        {signOutError && (
          <div className="mt-6">
            <FormAlert tone="error">{signOutError}</FormAlert>
          </div>
        )}
        <div className="mt-8">
          <Button variant="secondary" onClick={() => void handleSignOut()}>
            Sign out
          </Button>
        </div>
      </div>
    </section>
  );
}
