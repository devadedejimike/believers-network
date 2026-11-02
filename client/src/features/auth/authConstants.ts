/** Mirrors the server's list. Change both together. */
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

export const OTHER_DENOMINATION = 'Other';

export const CHRISTIAN_JOURNEY_OPTIONS = [
  { value: 'BORN_AGAIN', label: 'I am a born again Christian.' },
  { value: 'DESIRES_NEW_BIRTH', label: 'I genuinely desire to become born again.' },
] as const;

export const SEX_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
] as const;

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export const EMAIL_RESEND_COOLDOWN_SECONDS = 60;
