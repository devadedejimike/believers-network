import { BookMarked } from 'lucide-react';
import { EmptyState } from '@/components/ui/StateViews';
import { PageIntro, SectionHeading } from '@/components/ui/PageHeading';
import { Reveal } from '@/components/ui/Reveal';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

const PLANNED_CATEGORIES = [
  'Bible study and discipleship',
  'Career and professional development',
  'Mentorship guides',
  'Industry briefings',
  'Testimonies and encouragement',
];

/**
 * Resources page. No resources have been published yet, so it shows an explanatory empty state
 * and lists planned categories without links. No fake downloads are offered.
 */
export function ResourcesPage() {
  useDocumentMeta(
    'Resources | BELIEVERS NETWORK',
    'Learning materials and resources for believers growing spiritually and professionally, published as the network grows.',
  );

  return (
    <>
      <PageIntro
        eyebrow="Resources"
        title="Learning materials for every stage"
        lead="Resources will be published here as the network grows. They will help believers study Scripture, develop professionally and learn from experienced members."
      />

      <section className="mx-auto max-w-5xl space-y-16 px-5 py-24 lg:px-8">
        <Reveal>
          <EmptyState
            icon={<BookMarked className="h-6 w-6" aria-hidden="true" />}
            title="No resources have been published yet"
            description="We are preparing materials with care. Check back soon, or register your interest so we can let you know when the first resources are available."
          />
        </Reveal>

        <Reveal>
          <SectionHeading
            eyebrow="Planned categories"
            title="What will be available"
            description="These categories are planned. They are not yet open."
          />
          <ul className="mt-8 flex flex-wrap gap-3">
            {PLANNED_CATEGORIES.map((category) => (
              <li
                key={category}
                className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-muted"
              >
                {category}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  );
}
