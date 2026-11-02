import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AuthContext, type AuthContextValue } from './AuthContext';
import { logoutMember, refreshSession } from './authApi';
import type { AuthState, MemberView, SessionResponse } from './authTypes';

const REFRESH_LEAD_SECONDS = 60;
const MIN_REFRESH_DELAY_MS = 5_000;

function toAuthenticated(response: SessionResponse): AuthState {
  return {
    status: 'authenticated',
    accessToken: response.accessToken,
    expiresIn: response.expiresIn,
    member: response.member,
  };
}

/**
 * Holds the signed-in member. The access token lives only in memory; the long-lived refresh
 * cookie is managed by the browser and exchanged for a new access token shortly before expiry.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });
  const bootstrapStarted = useRef(false);

  // Refresh tokens rotate on every use, so the session must be restored exactly once,
  // even when React runs effects twice in development.
  useEffect(() => {
    if (bootstrapStarted.current) return;
    bootstrapStarted.current = true;
    refreshSession()
      .then((response) => setState(toAuthenticated(response)))
      .catch(() => setState({ status: 'anonymous' }));
  }, []);

  const accessToken = state.status === 'authenticated' ? state.accessToken : null;
  const expiresIn = state.status === 'authenticated' ? state.expiresIn : null;

  useEffect(() => {
    if (accessToken === null || expiresIn === null) return;
    const delayMs = Math.max((expiresIn - REFRESH_LEAD_SECONDS) * 1000, MIN_REFRESH_DELAY_MS);
    const timer = window.setTimeout(() => {
      refreshSession()
        .then((response) => setState(toAuthenticated(response)))
        .catch(() => setState({ status: 'anonymous' }));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [accessToken, expiresIn]);

  const signIn = useCallback((response: SessionResponse) => {
    setState(toAuthenticated(response));
  }, []);

  const signOut = useCallback(async () => {
    await logoutMember().catch(() => undefined);
    setState({ status: 'anonymous' });
  }, []);

  const updateMember = useCallback((member: MemberView) => {
    setState((previous) => (previous.status === 'authenticated' ? { ...previous, member } : previous));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ state, signIn, signOut, updateMember }),
    [state, signIn, signOut, updateMember],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
