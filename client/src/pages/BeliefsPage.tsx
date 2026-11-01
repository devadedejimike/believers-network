import { Reveal } from '@/components/ui/Reveal';
import { PageIntro, SectionHeading } from '@/components/ui/PageHeading';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

const PRINCIPLES: { title: string; text: string; reference: string }[] = [
  {
    title: 'Jesus Christ is the foundation',
    text: 'Every part of the platform is built on Christ. Our identity, our language and our community culture all point to Him.',
    reference: '1 Corinthians 3:11 (KJV)',
  },
  {
    title: 'The Word of God is our authority',
    text: 'Scripture shapes what we teach, how we treat one another and how we judge what is true. We encourage members to read and study it personally.',
    reference: '2 Timothy 3:16-17 (KJV)',
  },
  {
    title: 'Spiritual growth leads to maturity',
    text: 'We aim for believers to grow up into the fulness of Christ, not merely to attend events. Growth takes time, prayer and honest community.',
    reference: 'Ephesians 4:13 (KJV)',
  },
  {
    title: 'Every believer is a child of God',
    text: 'Identity in Christ is the basis of dignity. No one is valued less because of their profession, background, age or stage of life.',
    reference: '1 John 3:1 (KJV)',
  },
  {
    title: 'Love and unity in fellowship',
    text: 'Our unity is in Christ, not in uniformity. We welcome believers from different denominations and cultures and expect them to love one another.',
    reference: 'John 13:35 (KJV)',
  },
  {
    title: 'Integrity and godly character',
    text: 'We value honesty, faithfulness and accountability in every relationship, whether in private life, in business or in public service.',
    reference: 'Proverbs 10:9 (KJV)',
  },
  {
    title: 'Excellence and responsible influence',
    text: 'Whatever members do, they should do it heartily, as unto the Lord. Excellence is a form of witness.',
    reference: 'Colossians 3:23 (KJV)',
  },
  {
    title: 'Service and contribution',
    text: 'Christ came to serve, not to be served. Members are encouraged to use their gifts and experience for the good of others and their communities.',
    reference: 'Mark 10:45 (KJV)',
  },
];

/**
 * What We Believe page. It describes the spirit and values of the platform.
 * It is not an official statement of faith, which needs approval from the founding leadership.
 */
export function BeliefsPage() {
  useDocumentMeta(
    'What We Believe | BELIEVERS NETWORK',
    'The Christ-centred values of BELIEVERS NETWORK: the Word of God, spiritual growth, unity, integrity, excellence and service.',
  );

  return (
    <>
      <PageIntro
        eyebrow="What we believe"
        title="A Christ-centred foundation"
        lead="These principles describe the spiritual foundation and values of BELIEVERS NETWORK. They are written to welcome believers from many denominations."
      />

      <section className="mx-auto max-w-5xl px-5 py-24 lg:px-8">
        <Reveal className="rounded-2xl border border-dashed border-brand-gold bg-surface p-6 md:p-8">
          <p className="text-sm font-semibold text-ink">Formal statement of faith: pending approval</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            A formal statement of faith has not been published. It requires review and approval by the
            founding leadership before it is presented as the official position of the network. The
            principles below describe our values and do not replace that statement.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-x-12 gap-y-14 md:grid-cols-2">
          {PRINCIPLES.map((principle) => (
            <Reveal key={principle.title}>
              <h2 className="text-xl font-semibold text-ink">{principle.title}</h2>
              <p className="mt-3 text-base leading-relaxed text-ink-muted">{principle.text}</p>
              <p className="mt-3 text-sm font-semibold text-brand-green">{principle.reference}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-20">
          <SectionHeading
            eyebrow="In practice"
            title="Belief shown in daily life"
            description="These values are meant to shape how members speak in discussions, how they treat people in direct messages, and how they contribute to their communities."
          />
        </Reveal>
      </section>
    </>
  );
}
