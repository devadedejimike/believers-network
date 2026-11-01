import { Link } from 'react-router-dom';
import { BrandLockup } from '@/components/brand/BrandMark';
import { FOOTER_LEGAL_ITEMS, PUBLIC_NAV_ITEMS } from '@/data/navigation';

/** Site footer with navigation, legal links and the Scripture that anchors the platform. */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <BrandLockup />
          <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
            Manifesting the Sons of God. A Christ-centred global community connecting, equipping
            and uniting believers in every sphere of life.
          </p>
          <p className="text-sm italic text-ink-muted">
            "For the earnest expectation of the creature waiteth for the manifestation of the sons
            of God." Romans 8:19 (KJV)
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold text-ink">Explore</h2>
          <ul className="mt-4 space-y-3">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-ink-muted transition-colors duration-200 hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Legal">
          <h2 className="text-sm font-semibold text-ink">Policies</h2>
          <ul className="mt-4 space-y-3">
            {FOOTER_LEGAL_ITEMS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-ink-muted transition-colors duration-200 hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs text-ink-muted lg:px-8">
          &copy; {year} BELIEVERS NETWORK. Legal pages are drafts and have not yet been reviewed.
        </p>
      </div>
    </footer>
  );
}
