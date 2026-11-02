/**
 * Thin REST client for the BELIEVERS NETWORK backend.
 *
 * All requests go through apiRequest so error handling is consistent:
 * network failures and server errors are turned into an ApiError with a
 * member-friendly message. Raw server responses are never shown to members.
 */

// In development the Vite proxy forwards /api to the NestJS server.
// In production, set VITE_API_URL to the full public API address at build time.
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export type ApiErrorKind = 'network' | 'server' | 'client';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;

  constructor(kind: ApiErrorKind, message: string, status: number | null) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

/**
 * Reads the plain-language message the server attaches to business errors (for example
 * "Email or password is incorrect."). Validation errors carry a list of technical messages,
 * so only string messages are shown.
 */
async function readServerMessage(response: Response): Promise<string | null> {
  try {
    const body = (await response.json()) as { message?: unknown };
    return typeof body.message === 'string' && body.message.trim() ? body.message : null;
  } catch {
    return null;
  }
}

/** Returns the member-friendly message from an ApiError, or the fallback for anything else. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

/**
 * Sends a JSON request to the backend and returns the parsed body.
 * Throws ApiError for network problems, 4xx responses and 5xx responses.
 */
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: 'include',
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(
      'network',
      'We could not reach BELIEVERS NETWORK. Check your connection and try again.',
      null,
    );
  }

  if (!response.ok) {
    if (response.status >= 500) {
      throw new ApiError(
        'server',
        'Something went wrong on our side. Please try again in a moment.',
        response.status,
      );
    }
    const serverMessage = await readServerMessage(response);
    throw new ApiError(
      'client',
      serverMessage ?? 'Your request could not be completed. Please check the form and try again.',
      response.status,
    );
  }

  // 204 and empty bodies carry no JSON to parse.
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
