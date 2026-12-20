import { useEffect, useRef, useState } from 'react';

export function PwaUpdate() {
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const reloadOnUpdate = useRef(false);
  const [available, setAvailable] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!import.meta.env.PROD || !window.isSecureContext || !('serviceWorker' in navigator)) return;
    const serviceWorker = navigator.serviceWorker;
    let disposed = false;
    let controller = serviceWorker.controller;
    let installing: ServiceWorker | null = null;
    let checkedAt = Date.now();

    function showWaitingUpdate() {
      const current = registration.current;
      if (current?.waiting && current.active) setAvailable(true);
    }

    function watchInstall() {
      installing?.removeEventListener('statechange', showWaitingUpdate);
      installing = registration.current?.installing ?? null;
      installing?.addEventListener('statechange', showWaitingUpdate);
      showWaitingUpdate();
    }

    function onControllerChange() {
      if (reloadOnUpdate.current) {
        window.location.reload();
      } else if (controller && controller !== serviceWorker.controller) {
        // Other tabs can reload the new version when they finish their work.
        setAvailable(true);
      }
      controller = serviceWorker.controller;
    }

    function checkOnReturn() {
      if (document.visibilityState !== 'visible' || !navigator.onLine || Date.now() - checkedAt < 300_000) return;
      checkedAt = Date.now();
      void registration.current?.update().catch(() => {});
    }

    serviceWorker.addEventListener('controllerchange', onControllerChange);
    document.addEventListener('visibilitychange', checkOnReturn);
    void serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(result => {
      if (disposed) return;
      registration.current = result;
      result.addEventListener('updatefound', watchInstall);
      watchInstall();
    }).catch(error => {
      console.warn('Offline support could not start.', error);
    });

    return () => {
      disposed = true;
      installing?.removeEventListener('statechange', showWaitingUpdate);
      registration.current?.removeEventListener('updatefound', watchInstall);
      registration.current = null;
      document.removeEventListener('visibilitychange', checkOnReturn);
      serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  if (!available) return null;

  function applyUpdate() {
    if (!navigator.onLine) {
      setError('Reconnect to apply the update.');
      return;
    }
    setError('');
    const waiting = registration.current?.waiting;
    if (!waiting) {
      window.location.reload();
      return;
    }
    reloadOnUpdate.current = true;
    setApplying(true);
    waiting.postMessage({ type: 'APPLY_UPDATE' });
  }

  return (
    <aside aria-label="App update" className="pwa-update app-panel flex flex-col items-start gap-2 p-4">
      <div role="status">
        <p className="font-medium text-text-primary">An update is ready</p>
        <p className="text-sm text-text-secondary">Finish any unsaved work before reloading.</p>
      </div>
      {error && <p role="alert" className="text-sm text-risk">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="app-button app-button-primary" disabled={applying} onClick={applyUpdate}>
          {applying ? 'Updating…' : 'Reload to update'}
        </button>
        <button type="button" className="app-button" disabled={applying} onClick={() => setAvailable(false)}>Later</button>
      </div>
    </aside>
  );
}
