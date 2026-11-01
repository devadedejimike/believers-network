import { Reveal } from '@/components/ui/Reveal';
import { PageIntro, SectionHeading } from '@/components/ui/PageHeading';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

const MISSION_ACTIVITIES = [
  'Connecting believers across the world through a single global account.',
  'Building geographical communities, from local chapters to higher regional levels.',
  'Forming industry communities where believers in the same field learn and serve together.',
  'Hosting focused discussion groups on shared callings and questions.',
  'Sharing knowledge, testimonies and practical resources.',
  'Connecting mentors with those who need guidance.',
  'Surfacing opportunities to work, serve, partner and contribute.',
];

/**
 * Vision and mission page. Romans 8:19 is the foundational Scripture, and the
 * mission lists the practical activities that pursue the vision.
 */
export function VisionPage() {
  useDocumentMeta(
    'Our Vision and Mission | BELIEVERS NETWORK',
    'The vision of BELIEVERS NETWORK: to raise and connect a generation of believers who manifest the nature, wisdom and influence of Christ.',
  );

  return (
    <>
      <PageIntro
        eyebrow="Our vision and mission"
        title="Raising and connecting a generation that reflects Christ"
        lead="Our vision is to raise and connect a generation of believers who manifest the nature, wisdom and influence of Christ across every sphere of human endeavour."
        scripture={'"For the earnest expectation of the creature waiteth for the manifestation of the sons of God." Romans 8:19 (KJV)'}
      />

      <section className="mx-auto max-w-4xl space-y-20 px-5 py-24 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="The foundation"
            title="What the manifestation of the sons of God means"
          />
          <div className="mt-6 space-y-5 text-base leading-relaxed text-ink-muted md:text-lg">
            <p>
              Romans 8:19 describes creation as eagerly waiting for the sons of God to be revealed. We
              take this seriously. The world should see in believers a true reflection of the
              character of Christ: His integrity, His wisdom, His compassion and His excellence.
            </p>
            <p>
              In the network, manifestation means that a believer's faith is visible in how they work,
              lead, build relationships, serve their community and treat the people around them.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <SectionHeading
            eyebrow="The mission"
            title="How the vision is pursued"
            description="The mission is carried out through practical activities that help members grow spiritually and professionally, and that help them work together."
          />
          <ol className="mt-8 divide-y divide-line border-y border-line">
            {MISSION_ACTIVITIES.map((activity, index) => (
              <li key={activity} className="flex gap-5 py-5">
                <span className="w-8 shrink-0 pt-0.5 text-sm font-bold text-brand-green">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="text-base leading-relaxed text-ink">{activity}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal>
          <SectionHeading
            eyebrow="Every sphere"
            title="Influence beyond the church building"
          />
          <div className="mt-6 space-y-5 text-base leading-relaxed text-ink-muted md:text-lg">
            <p>
              Believers are called to influence every sphere of human endeavour: government, commerce,
              education, healthcare, media, law, agriculture, engineering and the arts. The vision is
              not to remove believers from these spheres but to equip them to serve Christ within them.
            </p>
          </div>
        </Reveal>
      </section>
    </>
  );
}
