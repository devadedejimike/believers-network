import { Reveal } from '@/components/ui/Reveal';
import { PageIntro, SectionHeading } from '@/components/ui/PageHeading';
import { ButtonLink } from '@/components/ui/Button';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

/**
 * About page: an authentic introduction to what BELIEVERS NETWORK is and the community it seeks to build.
 * No founder biography, history or achievements are described because none have been supplied.
 */
export function AboutPage() {
  useDocumentMeta(
    'About | BELIEVERS NETWORK',
    'Learn what BELIEVERS NETWORK is, the problem it addresses, and the Christ-centred community it seeks to build.',
  );

  return (
    <>
      <PageIntro
        eyebrow="About us"
        title="A global community rooted in Christ"
        lead="BELIEVERS NETWORK is a Christ-centred platform that connects, equips, develops and unites believers across denominations, professions, industries, locations and stages of life."
      />

      <section className="mx-auto max-w-4xl space-y-20 px-5 py-24 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="What it is"
            title="More than a church system or a social app"
          />
          <div className="mt-6 space-y-5 text-base leading-relaxed text-ink-muted md:text-lg">
            <p>
              BELIEVERS NETWORK is not a church management system. It does not replace local
              churches or denominations, and it is not a social media application with Christian
              language added on top. It is a community built around the identity, growth, fellowship
              and influence of God's children.
            </p>
            <p>
              We believe Christianity should not be limited to Sunday services and church programmes.
              Believers are called to demonstrate Christ in their workplaces, businesses, schools,
              families, communities and industries.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <SectionHeading
            eyebrow="The problem we address"
            title="Believers are often scattered and unsupported"
          />
          <div className="mt-6 space-y-5 text-base leading-relaxed text-ink-muted md:text-lg">
            <p>
              Many believers live far from others who share their convictions. A student may have no
              one to guide their career. An engineer may have no one to talk with about ethics at
              work. A retired professional may have wisdom that never reaches the people who need it.
            </p>
            <p>
              BELIEVERS NETWORK gives these believers a shared place to meet, learn from one another
              and find the guidance and relationships that help them grow.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <SectionHeading
            eyebrow="The community we seek to build"
            title="Valued for who they are in Christ"
          />
          <div className="mt-6 space-y-5 text-base leading-relaxed text-ink-muted md:text-lg">
            <p>
              We do not want a platform where people are valued by job titles, wealth, popularity or
              achievement. A student, an entrepreneur, a pastor, a software developer, a teacher, a
              doctor and an experienced professional should each feel fully welcome as members of the
              body of Christ.
            </p>
            <p>
              Established professionals can encourage younger believers. Young people can find
              guidance and opportunities. Believers from different industries can learn from one
              another.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <SectionHeading
            eyebrow="Growth and development together"
            title="Spiritual maturity and practical skill"
          />
          <div className="mt-6 space-y-5 text-base leading-relaxed text-ink-muted md:text-lg">
            <p>
              Spiritual growth and practical development belong together. A believer who is growing in
              character should also grow in competence, and a skilled professional should be shaped by
              the Word of God. The network is designed to support both.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/beliefs" variant="secondary">
              What we believe
            </ButtonLink>
            <ButtonLink to="/contact?topic=join">Join the Network</ButtonLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}
