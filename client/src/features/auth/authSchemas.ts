import { z } from 'zod';
import {
  CHRISTIAN_JOURNEY_OPTIONS,
  DENOMINATIONS,
  OTHER_DENOMINATION,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SEX_OPTIONS,
} from './authConstants';

const NAME_PATTERN = /^\p{L}[\p{L} .'-]*$/u;
const PASSWORD_PATTERN = /^(?=.*\p{L})(?=.*\d).+$/u;
const WHATSAPP_SEPARATORS = /[\s()-]/g;
const WHATSAPP_PATTERN = /^\+[1-9]\d{7,14}$/;

const CHRISTIAN_JOURNEY_VALUES = CHRISTIAN_JOURNEY_OPTIONS.map((option) => option.value);
const SEX_VALUES = SEX_OPTIONS.map((option) => option.value);

const choiceFrom = (allowed: readonly string[], message: string) =>
  z.string().refine((value) => allowed.includes(value), message);

const mustBeTrue = z.boolean().refine((value) => value, 'This is required to create your account.');

const nameField = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter your ${label}.`)
    .max(60, `Your ${label} must be 60 characters or fewer.`)
    .regex(NAME_PATTERN, `Your ${label} may only contain letters, spaces, apostrophes, periods and hyphens.`);

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Email addresses must be 254 characters or fewer.')
  .email('Enter a valid email address.');

export const passwordField = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(PASSWORD_MAX_LENGTH, `Use no more than ${PASSWORD_MAX_LENGTH} characters.`)
  .regex(PASSWORD_PATTERN, 'Include at least one letter and one number.');

const whatsappField = z
  .string()
  .trim()
  .refine(
    (value) => WHATSAPP_PATTERN.test(value.replace(WHATSAPP_SEPARATORS, '')),
    'Enter your WhatsApp number with the country code, for example +234 801 234 5678.',
  );

export const registerSchema = z
  .object({
    firstName: nameField('first name'),
    lastName: nameField('last name'),
    email: emailField,
    password: passwordField,
    whatsappNumber: whatsappField,
    sex: choiceFrom(SEX_VALUES, 'Choose one option to continue.'),
    denomination: choiceFrom(DENOMINATIONS, 'Choose the denomination closest to you.'),
    denominationOther: z.string().trim().max(120, 'Keep this under 120 characters.'),
    christianJourney: choiceFrom(CHRISTIAN_JOURNEY_VALUES, 'Choose one option to continue.'),
    acceptFoundationalBeliefs: mustBeTrue,
    acceptTerms: mustBeTrue,
    acceptPrivacy: mustBeTrue,
    acceptCommunityGuidelines: mustBeTrue,
  })
  .superRefine((values, ctx) => {
    if (values.denomination === OTHER_DENOMINATION && values.denominationOther.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['denominationOther'],
        message: 'Enter your denomination.',
      });
    }
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password.'),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export const emailOnlySchema = z.object({ email: emailField });

export type EmailOnlyFormValues = z.infer<typeof emailOnlySchema>;

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'The passwords do not match.',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
