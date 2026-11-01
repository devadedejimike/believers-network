import {
  BookOpen,
  Compass,
  HandHeart,
  HeartHandshake,
  Briefcase,
  MessagesSquare,
  Network,
  Sprout,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/PageHeading';
import { INDUSTRY_COMMUNITIES } from '@/data/communities';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

const DIMENSIONS: { title: string; text: string; Icon: LucideIcon }[] = [
  { title: 'Spiritual growth', text: 'Deepen your walk with Christ through the Word, prayer and mature fellowship.', Icon: BookOpen },
  { title: 'Fellowship', text: 'Build friendships with believers who share your faith and your everyday life.', Icon: HeartHandshake },
  { title: 'Professional development', text: 'Sharpen your skills and character in the field God has placed you in.', Icon: Briefcase },
  { title: 'Mentorship', text: 'Learn from experienced believers and walk alongside those coming after you.', Icon: Compass },
  { title: 'Relationships', text: 'Form meaningful, lasting connections across cities, nations and generations.', Icon: Users },
  { title: 'Industry communities', text: 'Join believers working in your sector to learn, collaborate and serve well.', Icon: Network },
  { title: 'Opportunities', text: 'Discover openings to serve, work, partner and contribute to your community.', Icon: Sprout },
  { title: 'Knowledge sharing', text: 'Exchange experience, testimonies and useful resources that help the body grow.', Icon: MessagesSquare },
];

const JOURNEY_STEPS = [
  'Become a member',
  'Build your profile',
  'Connect with believers',
  'Join relevant communities',
  'Participate and grow',
  'Contribute your gifts and experience',
];

const STAGES: { title: string; text: string }[] = [
  { title: 'Students', text: 'Find direction, mentors and peers as you prepare for your calling.' },
  { title: 'Young professionals', text: 'Build your career on solid foundations with believers who are ahead on the road.' },
  { title: 'Entrepreneurs', text: 'Run your business with integrity and find partners who share your values.' },
  { title: 'Established professionals', text: 'Pass on your experience and encourage those who are just starting out.' },
  { title: 'Experienced believers', text: 'Steward your wisdom and keep investing in the next generation.' },
];

/**
 * Homepage: the most expressive page on the site. It introduces the identity,
 * the foundation in Romans 8:19, the purpose of the network and how to join.
 * No membership counts or testimonials are shown because none are yet verified.
 */
export function HomePage() {
  useDocumentMeta(
    'BELIEVERS NETWORK | Manifesting the Sons of God',
    'A Christ-centred global community where believers connect, grow, build meaningful relationships and influence every sphere of human endeavour.',
  );

  return (
    <>
      <HeroSection />

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <Reveal className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <SectionHeading
            eyebrow="The foundation"
            title="The children of God, made known"
            description="The Scripture that anchors BELIEVERS NETWORK describes creation waiting with eager longing for something to be revealed."
          />
          <div className="space-y-6 text-base leading-relaxed text-ink-muted md:text-lg">
            <blockquote className="rounded-3xl border border-line bg-surface p-8">
              <p className="text-xl font-medium leading-relaxed text-ink md:text-2xl">
                "For the earnest expectation of the creature waiteth for the manifestation of the
                sons of God."
              </p>
              <footer className="mt-4 text-sm font-semibold text-brand-green">Romans 8:19 (KJV)</footer>
            </blockquote>
            <p>
              We believe the world is waiting to see the character and influence of Christ shown
              through His people. That is what it means to manifest the sons of God: believers who
              live out their faith in workplaces, homes, schools, businesses and communities.
            </p>
            <p>
              Christ is the foundation of everything we build here. He is not an extra feature added
              to a network.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Why it exists"
              title="Faith should not stop at the church door"
              description="Many believers are scattered across cities, industries and nations with few people who share their convictions and their daily pressures. BELIEVERS NETWORK exists to connect them, so they can strengthen one another in spiritual and practical growth."
            />
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="More than a social network"
            title="Every part of the platform serves growth"
            description="Membership is about becoming a stronger believer and a more effective professional, not about attention or popularity."
          />
        </Reveal>
        <Reveal className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {DIMENSIONS.map(({ title, text, Icon }) => (
            <div
              key={title}
              className="group bg-surface p-7 transition-colors duration-300 hover:bg-surface-muted"
            >
              <Icon
                className="h-6 w-6 text-brand-green transition-transform duration-300 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
              <h3 className="mt-5 text-base font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{text}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
        <Reveal className="grid gap-12 rounded-3xl bg-brand-green p-8 text-brand-on md:p-14 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] opacity-90">
              Without denominational barriers
            </p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">Welcoming born-again believers everywhere</h2>
            <p className="mt-5 text-base leading-relaxed opacity-95 md:text-lg">
              BELIEVERS NETWORK welcomes born-again believers from every Christian denomination.
              We do not replace local churches. We come alongside them, and we ask members to stay
              rooted in the fellowship where they worship.
            </p>
          </div>
          <div className="space-y-4">
            {['Your local church remains your spiritual home.', 'Your professional life becomes a place of witness.', 'Your gifts serve the wider body of Christ.'].map(
              (line) => (
                <p
                  key={line}
                  className="rounded-2xl border border-white/20 bg-white/5 px-6 py-4 text-base font-medium leading-relaxed"
                >
                  {line}
                </p>
              ),
            )}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <Reveal>
            <img
              src="https://images.pexels.com/photos/7683892/pexels-photo-7683892.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
              alt="A group of young students talking together outdoors on a campus"
              loading="lazy"
              width={940}
              height={650}
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-sm"
            />
          </Reveal>
          <Reveal>
            <SectionHeading
              eyebrow="A place for every stage of life"
              title="Everyone has something to give and something to learn"
              description="Whether you are beginning your studies or have decades of experience, the network gives you a place to grow and to serve."
            />
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {STAGES.map((stage) => (
                <li key={stage.title} className="py-4">
                  <p className="font-semibold text-ink">{stage.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{stage.text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Explore the network"
              title="Find your community"
              description="Connect through where you live, the industry you work in, or the specific conversations that matter to you."
            />
          </Reveal>
          <div className="mt-14 grid gap-10 lg:grid-cols-3">
            <Reveal>
              <h3 className="text-lg font-semibold text-ink">Geographical communities</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Local chapters and the regional levels above them, so believers near you can meet,
                pray, serve and build together.
              </p>
            </Reveal>
            <Reveal>
              <h3 className="text-lg font-semibold text-ink">Industry communities</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Formal communities for ten industries, from technology and finance to agriculture and
                governance, each with its own focus and branches.
              </p>
              <p className="mt-4 text-sm font-medium text-brand-green">
                {INDUSTRY_COMMUNITIES.length} industry communities
              </p>
            </Reveal>
            <Reveal>
              <h3 className="text-lg font-semibold text-ink">Discussion groups</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Smaller focused spaces for specific topics and callings. They are separate from the
                formal industry organisations.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow="How it works" title="A simple path into the network" />
        </Reveal>
        <Reveal>
          <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
            {JOURNEY_STEPS.map((step, index) => (
              <li key={step} className="flex gap-5 bg-surface p-7">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-muted text-sm font-bold text-brand-green">
                  {index + 1}
                </span>
                <p className="pt-2 font-medium text-ink">{step}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-28 lg:px-8">
        <Reveal className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-line bg-surface p-10 md:flex-row md:items-center md:p-14">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-ink md:text-4xl">Become part of the network</h2>
            <p className="mt-4 text-base leading-relaxed text-ink-muted md:text-lg">
              Join believers who want to grow in Christ, serve with excellence and manifest His
              nature wherever they are.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/contact?topic=join" size="lg">
              <HandHeart className="h-5 w-5" aria-hidden="true" />
              Join the Network
            </ButtonLink>
            <ButtonLink to="/vision-and-mission" variant="secondary" size="lg">
              Read our vision
            </ButtonLink>
          </div>
        </Reveal>
      </section>
    </>
  );
}

/** Hero with the core message, both calls to action and a photograph of believers in fellowship. */
function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 pb-24 pt-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:px-8 lg:pb-32 lg:pt-24">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium text-ink-muted">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-green" />
            A Christ-centred global community
          </p>
          <h1 className="mt-7 text-5xl font-bold tracking-tight text-ink md:text-6xl lg:text-7xl">
            BELIEVERS <span className="text-brand-green">NETWORK</span>
          </h1>
          <p className="mt-6 text-2xl font-semibold text-ink md:text-3xl">
            Manifesting the Sons of God.
          </p>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
            A Christ-centred space where believers connect, grow, build meaningful relationships and
            become equipped to influence every sphere of human endeavour.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <ButtonLink to="/contact?topic=join" size="lg">
              Join the Network
            </ButtonLink>
            <ButtonLink to="/vision-and-mission" variant="secondary" size="lg">
              Discover Our Vision
            </ButtonLink>
          </div>
        </div>

        <div className="relative animate-fade-up [animation-delay:120ms]">
          <img
            src="https://images.pexels.com/photos/6860826/pexels-photo-6860826.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
            alt="Three believers sitting together in a bright room, studying the Bible in conversation"
            width={940}
            height={650}
            className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-lg sm:aspect-[5/4] lg:aspect-[4/5]"
          />
          <div className="absolute -bottom-6 left-6 right-6 rounded-2xl border border-line bg-surface p-5 shadow-lg md:-left-10 md:right-auto md:w-72">
            <span aria-hidden="true" className="block h-0.5 w-10 rounded-full bg-brand-gold" />
            <p className="mt-3 text-sm leading-relaxed text-ink">
              "That the man of God may be perfect, throughly furnished unto all good works."
            </p>
            <p className="mt-2 text-xs font-semibold text-brand-green">2 Timothy 3:17 (KJV)</p>
          </div>
        </div>
      </div>
    </section>
  );
}
