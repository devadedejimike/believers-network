import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import {
  CONTACT_TOPICS,
  contactSchema,
  type ContactFormValues,
} from '@/features/contact/contactSchema';
import { useSubmitContact } from '@/features/contact/useSubmitContact';

interface ContactFormProps {
  /** Topic value pre-selected from the URL, for example from the "Join the Network" buttons. */
  initialTopic?: string;
}

const inputClass =
  'mt-2 w-full rounded-xl border border-line bg-canvas px-4 py-3 text-sm text-ink placeholder:text-ink-muted/70 transition-colors duration-200 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/30 aria-[invalid=true]:border-red-600';

/**
 * Contact form with client-side validation, a duplicate-submit guard and clear
 * success and error messages. The server repeats all validation.
 */
export function ContactForm({ initialTopic }: ContactFormProps) {
  const topicDefault = CONTACT_TOPICS.some((topic) => topic.value === initialTopic)
    ? (initialTopic as ContactFormValues['topic'])
    : 'general';

  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const mutation = useSubmitContact();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', topic: topicDefault, message: '', privacyConsent: false, website: '' },
  });

  // Keep the topic in sync if the visitor follows another "Join" link while on this page.
  useEffect(() => {
    setValue('topic', topicDefault);
  }, [topicDefault, setValue]);

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const response = await mutation.mutateAsync(values);
      setSubmittedId(response.id);
      reset();
    } catch {
      // The mutation error is shown below, so nothing else is needed here.
    }
  };

  if (submittedId) {
    return (
      <div
        role="status"
        className="flex animate-fade-up flex-col items-start gap-4 rounded-3xl border border-line bg-surface p-8"
      >
        <CheckCircle2 className="h-8 w-8 text-brand-green" aria-hidden="true" />
        <h2 className="text-xl font-semibold text-ink">Thank you for reaching out</h2>
        <p className="text-sm leading-relaxed text-ink-muted">
          Your message has been received. A member of the team will review it and reply to the email
          address you provided.
        </p>
        <Button variant="secondary" onClick={() => setSubmittedId(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      aria-describedby={mutation.isError ? 'contact-error' : undefined}
      className="space-y-6 rounded-3xl border border-line bg-surface p-6 md:p-10"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-sm font-semibold text-ink">
            Full name
          </label>
          <input
            id="contact-name"
            autoComplete="name"
            aria-invalid={errors.name ? 'true' : 'false'}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className={inputClass}
            {...register('name')}
          />
          {errors.name && (
            <p id="contact-name-error" className="mt-2 text-sm text-red-700 dark:text-red-400">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="text-sm font-semibold text-ink">
            Email address
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            aria-invalid={errors.email ? 'true' : 'false'}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className={inputClass}
            {...register('email')}
          />
          {errors.email && (
            <p id="contact-email-error" className="mt-2 text-sm text-red-700 dark:text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-topic" className="text-sm font-semibold text-ink">
          How can we help?
        </label>
        <select
          id="contact-topic"
          aria-invalid={errors.topic ? 'true' : 'false'}
          className={inputClass}
          {...register('topic')}
        >
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic.value} value={topic.value}>
              {topic.label}
            </option>
          ))}
        </select>
        {errors.topic && (
          <p className="mt-2 text-sm text-red-700 dark:text-red-400">{errors.topic.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="contact-message" className="text-sm font-semibold text-ink">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={6}
          aria-invalid={errors.message ? 'true' : 'false'}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          className={cn(inputClass, 'resize-y')}
          {...register('message')}
        />
        {errors.message && (
          <p id="contact-message-error" className="mt-2 text-sm text-red-700 dark:text-red-400">
            {errors.message.message}
          </p>
        )}
      </div>

      {/* Honeypot: hidden from people and from screen readers. Bots that fill it are rejected. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <div className="rounded-2xl bg-canvas p-5">
        <label className="flex items-start gap-3 text-sm leading-relaxed text-ink-muted">
          <input
            type="checkbox"
            aria-invalid={errors.privacyConsent ? 'true' : 'false'}
            className="mt-1 h-4 w-4 shrink-0 accent-[rgb(var(--brand-green))]"
            {...register('privacyConsent')}
          />
          <span>
            I have read the privacy notice and agree that BELIEVERS NETWORK may store my details to
            respond to this message.
          </span>
        </label>
        {errors.privacyConsent && (
          <p className="mt-2 text-sm text-red-700 dark:text-red-400">
            {errors.privacyConsent.message}
          </p>
        )}
      </div>

      {mutation.isError && (
        <div
          id="contact-error"
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{mutation.error.message}</span>
        </div>
      )}

      <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-muted">All fields are required.</p>
        <Button type="submit" loading={isSubmitting || mutation.isPending} size="lg">
          {isSubmitting || mutation.isPending ? 'Sending message' : 'Send message'}
        </Button>
      </div>
    </form>
  );
}
