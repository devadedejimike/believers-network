import { Globe2, Layers, MessageSquare, ShieldCheck, UserRound } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';
import { PageIntro, SectionHeading } from '@/components/ui/PageHeading';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

const GEOGRAPHY_LEVELS = [
  'Global',
  'Continent',
  'Country',
  'State or Province',
  'Region or Zone',
  'Area',
  'Local Chapter',
];

/**
 * Explore the Network page. Explains how geographical and industry structures fit together.
 * The hierarchy is shown as a configurable structure, not as levels that are all active everywhere.
 */
export function NetworkPage() {
  useDocumentMeta(
    'Explore the Network | BELIEVERS NETWORK',
    'How BELIEVERS NETWORK is organised: geographical communities, local chapters, industry communities, discussion groups and executive accountability.',
  );

  return (
    <>
      <PageIntro
        eyebrow="Explore the network"
        title="One account, many communities"
        lead="Every member has one global account. From that account you can take part in your local chapter, the higher geographical levels that apply to you, and the industry communities and discussion groups that match your interests."
      />

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-12">
          <Reveal>
            <div className="flex items-center gap-3">
              <Globe2 className="h-6 w-6 text-brand-green" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-ink">Geographical communities</h2>
            </div>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              The geographical structure can be configured to suit each region. Levels exist only where
              they have been formed, and a member has one primary local chapter where one exists.
              Registration never depends on a chapter already being present.
            </p>
            <ol className="relative mt-10 space-y-3" aria-label="Geographical hierarchy">
              {GEOGRAPHY_LEVELS.map((level, index) => (
                <li
                  key={level}
                  className="relative flex items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4"
                  style={{ marginLeft: `${index * 12}px` }}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-brand-green">
                    {index + 1}
                  </span>
                  <span className="text-sm font-semibold text-ink">{level}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm leading-relaxed text-ink-muted">
              Members can participate in relevant higher levels as well as their own local chapter.
            </p>
          </Reveal>

          <Reveal className="space-y-12">
            <div>
              <div className="flex items-center gap-3">
                <Layers className="h-6 w-6 text-brand-green" aria-hidden="true" />
                <h2 className="text-2xl font-bold text-ink">Industry communities</h2>
              </div>
              <p className="mt-4 text-base leading-relaxed text-ink-muted">
                Industry communities are independent structures. Each may have branches, and a member
                can belong to more than one industry community.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-3">
                <MessageSquare className="h-6 w-6 text-brand-green" aria-hidden="true" />
                <h2 className="text-2xl font-bold text-ink">Discussion groups</h2>
              </div>
              <p className="mt-4 text-base leading-relaxed text-ink-muted">
                Discussion groups are smaller, focused conversation spaces. They are not formal
                organisations, and they do not replace community leadership.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-brand-green" aria-hidden="true" />
                <h2 className="text-2xl font-bold text-ink">Leadership and accountability</h2>
              </div>
              <p className="mt-4 text-base leading-relaxed text-ink-muted">
                Each geographical level and formal industry community may have an executive team.
                Higher leaders appoint and approve positions below them, and each position carries
                clearly defined responsibilities and permissions.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1fr_1fr] lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Your account"
              title="One global account, with local belonging"
              description="You do not need separate accounts for each chapter or community. Your profile, your connections and your permissions follow you, while your private messages stay private."
            />
          </Reveal>
          <Reveal className="grid gap-4 sm:grid-cols-2">
            {[
              { Icon: UserRound, label: 'One profile', text: 'Your identity is consistent across the network.' },
              { Icon: Globe2, label: 'Several communities', text: 'Join local, regional and industry spaces that fit you.' },
            ].map(({ Icon, label, text }) => (
              <div key={label} className="rounded-2xl border border-line bg-canvas p-6">
                <Icon className="h-5 w-5 text-brand-green" aria-hidden="true" />
                <p className="mt-4 font-semibold text-ink">{label}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}
