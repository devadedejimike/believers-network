import { z } from 'zod';

/** Topics a visitor can choose. Values must match the server's accepted topics. */
export const CONTACT_TOPICS = [
  { value: 'join', label: 'Join the network' },
  { value: 'general', label: 'General enquiry' },
  { value: 'partnership', label: 'Partnership or community leadership' },
  { value: 'privacy', label: 'Privacy or data request' },
] as const;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(120, 'Your name should be 120 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .max(254, 'That email address is too long.')
    .email('Please enter a valid email address.'),
  topic: z.enum(['join', 'general', 'partnership', 'privacy'], {
    errorMap: () => ({ message: 'Please choose a topic.' }),
  }),
  message: z
    .string()
    .trim()
    .min(10, 'Please write at least 10 characters.')
    .max(2000, 'Your message should be 2000 characters or fewer.'),
  // Must be ticked before the form can be sent, as required by the privacy notice.
  privacyConsent: z.boolean().refine((value) => value === true, {
    message: 'Please confirm you have read the privacy notice.',
  }),
  // Hidden from people; bots that fill every field are rejected by the server.
  website: z.string().max(0).optional(),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
