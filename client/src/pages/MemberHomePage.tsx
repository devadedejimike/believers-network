import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, ShieldCheck, UserRound } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/features/auth/useAuth';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { fetchOwnProfile } from '@/features/profiles/profilesApi';

/** The member's landing page after signing in. Guides new members to create their profile. */
export function MemberHomePage() {
  useDocumentMeta('Your membership | BELIEVERS NETWORK', 'Your BELIEVERS NETWORK member area.');
  const { state, signOut } = useAuth();
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);

  const accessToken = state.status === 'authenticated' ? state.accessToken : null;

  const checkProfile = useCallback(async () => {
    if (!accessToken) return;
    try {
      await fetchOwnProfile(accessToken);
      setHasProfile(true);
    } catch (error) {
      // A missing profile is the normal first-sign-in state, not a failure to report loudly.
      if (error instanceof ApiError && error.status === 404) {
        setHasProfile(false);
      } else {
        setHasProfile(null);
      }
    }
  }, [accessToken]);

  useEffect(() => {
    void checkProfile();
  }, [checkProfile]);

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

        {hasProfile === null ? (
          <div role="status" className="mt-6 flex items-center gap-3 text-ink-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span className="text-sm">Checking your profile</span>
          </div>
        ) : hasProfile ? (
          <>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Your profile is live. Keep it up to date so other members can find and collaborate with you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/member/profile">
                <UserRound className="h-4 w-4" aria-hidden="true" />
                View your profile
              </ButtonLink>
              <Button variant="secondary" onClick={() => void handleSignOut()}>
                Sign out
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              One quick step is left: create your member profile so others in the network can know you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/member/onboarding">Create your profile</ButtonLink>
              <Button variant="secondary" onClick={() => void handleSignOut()}>
                Sign out
              </Button>
            </div>
          </>
        )}

        {signOutError && (
          <div className="mt-6">
            <FormAlert tone="error">{signOutError}</FormAlert>
          </div>
        )}
        {hasProfile === false && (
          <p className="mt-6 text-sm text-ink-muted">
            Prefer to do this later?{' '}
            <Link to="/member/onboarding" className="font-semibold text-brand-green underline-offset-4 hover:underline">
              Set up your profile now
            </Link>
            .
          </p>
        )}
      </div>
    </section>
  );
}
