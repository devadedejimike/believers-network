import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type { ContactFormValues } from '@/features/contact/contactSchema';

export interface ContactSubmissionResponse {
  id: string;
  message: string;
}

/**
 * Sends a contact submission to the backend. The honeypot field is left out
 * of the payload when empty, so only bots that fill it reach the server.
 */
export function useSubmitContact() {
  return useMutation({
    mutationFn: (values: ContactFormValues) =>
      apiRequest<ContactSubmissionResponse>('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          topic: values.topic,
          message: values.message,
          privacyConsent: values.privacyConsent,
          website: values.website ?? '',
        }),
      }),
  });
}
