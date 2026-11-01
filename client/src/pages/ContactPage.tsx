import { Link, useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { ContactForm } from '@/features/contact/ContactForm';
import { PageIntro } from '@/components/ui/PageHeading';
import { Reveal } from '@/components/ui/Reveal';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

// Placeholders. The organisation must replace these with real details before launch.
const CONTACT_DETAILS = [
  { Icon: Mail, label: 'Email', value: '[Contact email to be supplied]' },
  { Icon: Phone, label: 'Telephone', value: '[Telephone number to be supplied]' },
  { Icon: MapPin, label: 'Postal address', value: '[Postal address to be supplied]' },
];

/**
 * Contact page. The topic can be preselected with the "topic" query parameter,
 * which the Join the Network buttons use.
 */
export function ContactPage() {
  useDocumentMeta(
    'Contact | BELIEVERS NETWORK',
    'Contact BELIEVERS NETWORK to ask a question, register your interest in joining, or discuss a partnership.',
  );

  const [searchParams] = useSearchParams();
  const topic = searchParams.get('topic') ?? undefined;

  return (
    <>
      <PageIntro
        eyebrow="Contact us"
        title="We would be glad to hear from you"
        lead="Whether you want to join the network, ask a question or discuss a partnership, send us a message and a member of the team will respond."
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1.6fr] lg:px-8 lg:py-24">
        <Reveal className="space-y-8">
          <div>
            <h2 className="text-xl font-semibold text-ink">Contact details</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Contact details are being finalised. Bracketed items will be replaced with the
              organisation's official information.
            </p>
          </div>
          <ul className="space-y-5">
            {CONTACT_DETAILS.map(({ Icon, label, value }) => (
              <li key={label} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-brand-green">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{label}</p>
                  <p className="mt-1 text-sm text-ink-muted">{value}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-green" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-ink-muted">
              Messages are used only to respond to you. Read our{' '}
              <Link to="/privacy-policy" className="font-semibold text-brand-green underline-offset-4 hover:underline">
                Privacy Policy
              </Link>{' '}
              for how we handle your information and your rights.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <ContactForm initialTopic={topic} />
        </Reveal>
      </section>
    </>
  );
}
