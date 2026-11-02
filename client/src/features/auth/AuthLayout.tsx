import type { ReactNode } from 'react';

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  wide?: boolean;
}

/** Shared frame for account screens: a heading, a short explanation and the page's content. */
export function AuthLayout({ title, description, children, wide = false }: AuthLayoutProps) {
  return (
    <section className="mx-auto px-5 py-16 lg:px-8 lg:py-24" style={{ maxWidth: wide ? '48rem' : '34rem' }}>
      <div className="animate-fade-up rounded-3xl border border-line bg-surface p-6 md:p-10">
        <h1 className="text-3xl font-bold leading-[1.2] text-ink md:text-4xl">{title}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">{description}</p>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
