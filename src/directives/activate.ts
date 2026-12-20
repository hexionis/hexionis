// `client:activate`: ada, görüntüleyicisi (Viewer) tıklanıp etkinleşince yüklenir ve çalışır.
// Ağır sahneler (Babylon.js) sayfa açılırken ana iş parçacığını meşgul etmesin diye (PLAN §2.4).
import type { ClientDirective } from 'astro';

const activate: ClientDirective = (load, _options, el) => {
  const root = el.closest<HTMLElement>('[data-viewer]');
  const start = async () => {
    root?.removeAttribute('data-deferred');
    const hydrate = await load();
    await hydrate();
  };
  if (!root || root.dataset.active === 'true') return void start();
  const mo = new MutationObserver(() => {
    if (root.dataset.active !== 'true') return;
    mo.disconnect();
    void start();
  });
  mo.observe(root, { attributes: true, attributeFilter: ['data-active'] });
};

export default activate;
