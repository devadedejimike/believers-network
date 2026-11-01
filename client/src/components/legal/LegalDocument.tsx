import type { ReactNode } from 'react';
import { PageIntro } from '@/components/ui/PageHeading';
import { Reveal } from '@/components/ui/Reveal';

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

/**
 * Shared layout for the policy pages. Every legal page carries a visible draft notice,
 * because none of the text has been reviewed by a qualified legal adviser yet.
 */
export function LegalDocument({
  eyebrow,
  title,
  lead,
  sections,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageIntro eyebrow={eyebrow} title={title} lead={lead} />
      <section className="mx-auto max-w-3xl px-5 py-20 lg:px-8">
        <Reveal className="rounded-2xl border border-dashed border-brand-gold bg-surface p-6">
          <p className="text-sm font-semibold text-ink">Draft for review</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            This document is a structured draft. It has not been reviewed or approved by legal
            counsel. Items in square brackets must be supplied by the organisation before launch.
          </p>
        </Reveal>
        <div className="mt-14 space-y-12">
          {sections.map((section) => (
            <Reveal key={section.heading}>
              <h2 className="text-xl font-semibold text-ink">{section.heading}</h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-ink-muted [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
                {section.body}
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
