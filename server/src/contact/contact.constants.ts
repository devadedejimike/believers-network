import type { ContactTopic } from '@prisma/client';

/** Topic values the public form may send. These are lowercase in the API and match the frontend. */
export const CONTACT_TOPIC_VALUES = ['join', 'general', 'partnership', 'privacy'] as const;

export type ContactTopicValue = (typeof CONTACT_TOPIC_VALUES)[number];

/** Maps an API topic to the database enum value. */
export const CONTACT_TOPIC_TO_DB: Record<ContactTopicValue, ContactTopic> = {
  join: 'JOIN',
  general: 'GENERAL',
  partnership: 'PARTNERSHIP',
  privacy: 'PRIVACY',
};

/** Message returned to the sender after a successful submission. */
export const CONTACT_SUCCESS_MESSAGE =
  'Thank you for reaching out. A member of the team will review your message and reply by email.';
