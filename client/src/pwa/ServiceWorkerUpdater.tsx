import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

/**
 * Watches the service worker and shows a banner when a new version is ready.
 * The member chooses when to reload, so work in progress is not lost.
 * Production builds only, because the worker is not registered during development.
 */
export function ServiceWorkerUpdater() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

    let registration: ServiceWorkerRegistration | undefined;
    let reloading = false;

    const onControllerChange = () => {
      // Reload once the new worker takes control so the new assets are used.
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };

    const onUpdateFound = () => {
      const installing = registration?.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        // A worker that is installed while an older one controls the page is an update.
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          setWaitingWorker(installing);
        }
      });
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        registration = reg;
        if (reg.waiting && navigator.serviceWorker.controller) setWaitingWorker(reg.waiting);
        reg.addEventListener('updatefound', onUpdateFound);
      })
      .catch(() => {
        // The site works without the worker, so a failed registration is not shown to members.
      });

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      registration?.removeEventListener('updatefound', onUpdateFound);
    };
  }, []);

  if (!waitingWorker) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md animate-fade-up items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-lg"
    >
      <p className="text-sm text-ink">A new version of BELIEVERS NETWORK is ready.</p>
      <button
        type="button"
        onClick={() => waitingWorker.postMessage({ type: 'SKIP_WAITING' })}
        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand-green px-4 py-2 text-sm font-semibold text-brand-on transition-transform duration-150 hover:bg-brand-green-strong active:scale-95"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        Update
      </button>
    </div>
  );
}
