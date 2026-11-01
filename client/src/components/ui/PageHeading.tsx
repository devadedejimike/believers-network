import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Opening block for internal pages: a small label, the page title and a short lead paragraph.
 * An optional Scripture line can be shown beneath the lead.
 */
export function PageIntro({
  eyebrow,
  title,
  lead,
  scripture,
  children,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  scripture?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-surface">
      <div className="mx-auto max-w-4xl px-5 py-20 lg:px-8 lg:py-28">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-green">
          {eyebrow}
        </p>
        <span aria-hidden="true" className="mt-5 block h-0.5 w-12 rounded-full bg-brand-gold" />
        <h1 className="mt-6 text-4xl font-bold text-ink md:text-5xl">{title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-muted">{lead}</p>
        {scripture && (
          <p className="mt-8 border-l-2 border-brand-gold pl-5 text-base italic leading-relaxed text-ink-muted">
            {scripture}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

/** Heading block used inside a page section. Keeps the same rhythm of label, title and text. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
}) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-green">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-3 text-3xl font-bold text-ink md:text-4xl">{title}</h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-ink-muted md:text-lg">{description}</p>
      )}
    </div>
  );
}
