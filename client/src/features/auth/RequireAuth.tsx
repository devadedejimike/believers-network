import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from './useAuth';
import { VerifyPendingPanel } from './VerifyPendingPanel';

/** Guards member pages: signed-out visitors go to sign-in, unverified members see the verification step. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === 'loading') {
    return (
      <div role="status" className="flex items-center justify-center gap-3 py-32 text-ink-muted">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        <span className="text-sm">Loading your account</span>
      </div>
    );
  }

  if (state.status === 'anonymous') {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  }

  if (!state.member.emailVerified) {
    return <VerifyPendingPanel />;
  }

  return <>{children}</>;
}
