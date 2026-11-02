import { apiRequest } from '@/lib/api';
import type { RegisterFormValues } from './authSchemas';
import type { EmailDeliveryResult, MessageResponse, SessionResponse } from './authTypes';

function bearer(accessToken: string): HeadersInit {
  return { Authorization: `Bearer ${accessToken}` };
}

function postJson<T>(path: string, body: unknown): Promise<T> {
  return apiRequest<T>(path, { method: 'POST', body: JSON.stringify(body) });
}

export function registerMember(values: RegisterFormValues) {
  return postJson<EmailDeliveryResult>('/auth/register', values);
}

export function verifyEmail(token: string) {
  return postJson<MessageResponse>('/auth/verify-email', { token });
}

export function resendVerification(email: string) {
  return postJson<MessageResponse>('/auth/resend-verification', { email });
}

export function changeUnverifiedEmail(accessToken: string, email: string) {
  return apiRequest<EmailDeliveryResult>('/auth/email', {
    method: 'PATCH',
    headers: bearer(accessToken),
    body: JSON.stringify({ email }),
  });
}

export function loginMember(email: string, password: string) {
  return postJson<SessionResponse>('/auth/login', { email, password });
}

export function refreshSession() {
  return apiRequest<SessionResponse>('/auth/refresh', { method: 'POST' });
}

export function logoutMember() {
  return apiRequest<void>('/auth/logout', { method: 'POST' });
}

export function requestPasswordReset(email: string) {
  return postJson<MessageResponse>('/auth/forgot-password', { email });
}

export function resetPassword(token: string, password: string) {
  return postJson<MessageResponse>('/auth/reset-password', { token, password });
}
