/**
 * Denominations offered at registration. Denomination is recorded for community information only;
 * it never grants permissions or leadership. Edit this list with the organisation before launch.
 */
export const DENOMINATIONS = [
  'Anglican',
  'Assemblies of God',
  'Baptist',
  'Catholic',
  'Church of Christ',
  'Lutheran',
  'Methodist',
  'Non-denominational',
  'Pentecostal',
  'Presbyterian or Reformed',
  'Seventh-day Adventist',
  'Other',
] as const;

/** Value that requires the applicant to type their denomination in the "other" field. */
export const OTHER_DENOMINATION = 'Other';

/** Version labels stored with each consent record. Replace with approved versions before launch. */
export const POLICY_VERSIONS = {
  TERMS: 'draft-1',
  PRIVACY: 'draft-1',
  COMMUNITY_GUIDELINES: 'draft-1',
  FOUNDATIONAL_BELIEFS: 'draft-1',
} as const;

/** Account lockout after repeated failed sign-ins. Protects against password guessing. */
export const LOGIN_LOCKOUT = {
  maxFailedAttempts: 5,
  lockoutMinutes: 15,
} as const;

/** Minimum wait before another verification or reset email is sent to the same address. */
export const EMAIL_RESEND_COOLDOWN_SECONDS = 60;

/** Password rules. The frontend enforces the same rules for faster feedback. */
export const PASSWORD_RULES = {
  minLength: 12,
  maxLength: 128,
} as const;

/** Name of the httpOnly cookie that carries the refresh token. Scoped to the auth routes only. */
export const REFRESH_COOKIE_NAME = 'bn_refresh';
export const REFRESH_COOKIE_PATH = '/api/auth';
