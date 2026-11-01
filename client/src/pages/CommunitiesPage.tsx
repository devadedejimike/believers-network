import { CircleHelp, Users } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { PageIntro, SectionHeading } from '@/components/ui/PageHeading';
import { INDUSTRY_COMMUNITIES } from '@/data/communities';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

const PARTICIPATION_STEPS = [
  'Register your interest, then create your global account when member accounts open.',
  'Choose the industry communities that match your work or calling.',
  'Take part in discussions, share what you have learned and seek guidance when you need it.',
];

/**
 * Communities page: an informational overview of the industry communities.
 * It intentionally shows no member lists or internal community details.
 */
export function CommunitiesPage() {
  useDocumentMeta(
    'Industry Communities | BELIEVERS NETWORK',
    'Explore BELIEVERS NETWORK industry communities for technology, commerce, finance, healthcare, education, media, law, agriculture, engineering and governance.',
  );

  return (
    <>
      <PageIntro
        eyebrow="Communities"
        title="Believers working across every industry"
        lead="Formal industry communities bring together believers who share a field of work. Members learn from one another, collaborate and find ways to serve their sector with integrity."
      />

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Why they exist"
            title="Your work is part of your witness"
            description="Industry communities are independent organisations within the network. Each may have branches in different regions, and each is shaped by the realities of its field."
          />
        </Reveal>

        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRY_COMMUNITIES.map(({ name, focus, Icon }) => (
            <Reveal key={name} className="h-full">
              <article className="group flex h-full flex-col gap-4 bg-surface p-7 transition-colors duration-300 hover:bg-surface-muted">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-muted text-brand-green transition-transform duration-300 group-hover:scale-105">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="text-lg font-semibold text-ink">{name}</h2>
                <p className="text-sm leading-relaxed text-ink-muted">{focus}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-[1fr_1.2fr] lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="How to take part"
              title="Join the communities that fit your calling"
            />
            <ol className="mt-8 space-y-6">
              {PARTICIPATION_STEPS.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-green text-sm font-bold text-brand-on">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-base leading-relaxed text-ink-muted">{step}</p>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="flex flex-col justify-center gap-6 rounded-3xl border border-line bg-canvas p-8 md:p-10">
            <Users className="h-8 w-8 text-brand-green" aria-hidden="true" />
            <h3 className="text-xl font-semibold text-ink">Membership is opened from your account</h3>
            <p className="text-sm leading-relaxed text-ink-muted">
              Members join industry communities from inside the member application once accounts are
              available. Until then, you can register your interest and we will contact you.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/contact?topic=join">Register your interest</ButtonLink>
              <ButtonLink to="/network" variant="secondary">
                <CircleHelp className="h-4 w-4" aria-hidden="true" />
                How the network is organised
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
