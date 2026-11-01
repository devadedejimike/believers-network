import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLockup } from '@/components/brand/BrandMark';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { cn } from '@/lib/cn';
import { PUBLIC_NAV_ITEMS } from '@/data/navigation';

/**
 * Site header with desktop navigation and a mobile menu.
 * The mobile menu closes on route change and on the Escape key.
 */
export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu whenever the member navigates to another page.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        <Link to="/" aria-label="BELIEVERS NETWORK home" className="shrink-0 rounded-lg">
          <BrandLockup />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
          {PUBLIC_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3 py-2 text-sm font-medium transition-colors duration-200',
                  isActive
                    ? 'bg-surface-muted text-ink'
                    : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>
          <Link
            to="/sign-in"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-ink-muted transition-colors duration-200 hover:text-ink md:inline-flex"
          >
            Sign in
          </Link>
          <Link
            to="/contact?topic=join"
            className="hidden rounded-full bg-brand-green px-5 py-2.5 text-sm font-semibold text-brand-on shadow-sm transition-all duration-200 hover:bg-brand-green-strong active:scale-[0.98] md:inline-flex"
          >
            Join the Network
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors duration-200 hover:bg-surface-muted xl:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          'grid overflow-hidden border-line transition-[grid-template-rows,opacity] duration-300 ease-out xl:hidden',
          menuOpen ? 'grid-rows-[1fr] border-b opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0">
          <nav aria-label="Mobile" className="mx-auto max-w-7xl space-y-1 px-5 py-4">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                tabIndex={menuOpen ? 0 : -1}
                className={({ isActive }) =>
                  cn(
                    'block rounded-xl px-4 py-3 text-base font-medium transition-colors duration-200',
                    isActive
                      ? 'bg-surface-muted text-ink'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="flex flex-col gap-3 pt-3">
              <Link
                to="/sign-in"
                tabIndex={menuOpen ? 0 : -1}
                className="rounded-full border border-line px-5 py-3 text-center text-sm font-semibold text-ink"
              >
                Sign in
              </Link>
              <Link
                to="/contact?topic=join"
                tabIndex={menuOpen ? 0 : -1}
                className="rounded-full bg-brand-green px-5 py-3 text-center text-sm font-semibold text-brand-on"
              >
                Join the Network
              </Link>
              <div className="flex justify-center pt-2">
                <ThemeToggle />
              </div>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
