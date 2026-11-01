import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';

/**
 * Shared frame for every public page: header, the routed page, and footer.
 * The page content is re-keyed on route change so it fades in on each navigation,
 * and the window scrolls back to the top when a new page opens.
 */
export function SiteLayout() {
  const location = useLocation();

  useEffect(() => {
    // Skip the reset when the URL has a hash, so in-page anchors still work.
    if (!location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand-green focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-on"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <div key={location.pathname} className="animate-fade-up">
          <Outlet />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
