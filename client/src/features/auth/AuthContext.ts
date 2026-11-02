import { createContext } from 'react';
import type { AuthState, MemberView, SessionResponse } from './authTypes';

export interface AuthContextValue {
  state: AuthState;
  signIn: (response: SessionResponse) => void;
  signOut: () => Promise<void>;
  updateMember: (member: MemberView) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
