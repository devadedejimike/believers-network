export interface MemberView {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  whatsappNumber: string;
  denomination: string;
  denominationOther: string | null;
  sex: 'MALE' | 'FEMALE';
  christianJourney: 'BORN_AGAIN' | 'DESIRES_NEW_BIRTH';
  role: 'MEMBER' | 'ADMIN';
  status: string;
  emailVerified: boolean;
}

export interface SessionResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  member: MemberView;
}

export interface EmailDeliveryResult {
  member: MemberView;
  verificationEmailSent: boolean;
  message: string;
}

export interface MessageResponse {
  message: string;
}

export type AuthState =
  | { status: 'loading' }
  | { status: 'anonymous' }
  | { status: 'authenticated'; accessToken: string; expiresIn: number; member: MemberView };
