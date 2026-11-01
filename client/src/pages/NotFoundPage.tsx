import { Compass } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/StateViews';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

/** Shown for any address that does not match a public page. */
export function NotFoundPage() {
  useDocumentMeta('Page not found | BELIEVERS NETWORK', 'The page you requested could not be found.');

  return (
    <section className="mx-auto max-w-3xl px-5 py-24 lg:px-8">
      <EmptyState
        icon={<Compass className="h-6 w-6" aria-hidden="true" />}
        title="We could not find that page"
        description="The address may have changed, or the page may no longer exist. Return to the homepage to continue exploring the network."
        action={<ButtonLink to="/">Back to the homepage</ButtonLink>}
      />
    </section>
  );
}
