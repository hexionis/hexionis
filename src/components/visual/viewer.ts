// Etkileşimli görüntüleyicilerin (KiCad, Model, ThreeScene, BabylonScene) ortak davranışı.
// Görüntüleyici tekerleği ve dokunmayı yakaladığı için üstünde bir katman durur: tıklanana kadar
// sayfa normal kayar (scroll-jacking yok). Dışarı tıklama ya da Esc katmanı geri getirir.
// İşaretleme Viewer.astro'da; bu modül hem onun betiğinden hem de adalardan kullanılır.

const SELECTOR = '[data-viewer]';

export function viewerOf(el: Element): HTMLElement | null {
  return el.closest<HTMLElement>(SELECTOR);
}

export function isActive(root: HTMLElement): boolean {
  return root.dataset.active === 'true';
}

export function setActive(root: HTMLElement, active: boolean): void {
  root.dataset.active = String(active);
  root.querySelector<HTMLElement>('[data-viewer-activate]')!.hidden = active;
}

/** İçerik çizildi: "Yükleniyor…" kalkar. */
export function markReady(root: HTMLElement): void {
  root.querySelector<HTMLElement>('[data-viewer-status]')!.hidden = true;
}

/** Yüklenemedi: durum yazısı hata metnine döner. */
export function markError(root: HTMLElement, error?: unknown): void {
  const status = root.querySelector<HTMLElement>('[data-viewer-status]')!;
  status.hidden = false;
  status.textContent = status.dataset.error ?? '';
  if (error) console.error(error);
}

/** Etkinlik değişince (tıklama, Esc, dışarı tıklama) çağrılır. Bırakma işlevi döner. */
export function onActiveChange(root: HTMLElement, fn: (active: boolean) => void): () => void {
  const mo = new MutationObserver(() => fn(isActive(root)));
  mo.observe(root, { attributes: true, attributeFilter: ['data-active'] });
  return () => mo.disconnect();
}

/** Görüntüleyici ekrandayken true. Bırakma işlevi döner. */
export function onVisibleChange(root: HTMLElement, fn: (visible: boolean) => void): () => void {
  const io = new IntersectionObserver((entries) => fn(entries.at(-1)!.isIntersecting));
  io.observe(root);
  return () => io.disconnect();
}

export interface Theme {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  rule: string;
  accent: string;
}

/** tokens.css renklerini o anki temada `rgb(...)` olarak okur (light-dark() çözülmüş hâliyle). */
export function readTheme(root: HTMLElement): Theme {
  const probe = document.createElement('span');
  probe.hidden = true;
  root.append(probe);
  const read = (name: string) => {
    probe.style.color = `var(--color-${name})`;
    return getComputedStyle(probe).color;
  };
  const theme = {
    bg: read('bg'),
    surface: read('surface'),
    text: read('text'),
    muted: read('muted'),
    rule: read('rule'),
    accent: read('accent'),
  };
  probe.remove();
  return theme;
}

/** Tema değişince (düğme ya da sistem tercihi) çağrılır. Bırakma işlevi döner. */
export function onThemeChange(fn: () => void): () => void {
  const mo = new MutationObserver(fn);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const mq = matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', fn);
  return () => {
    mo.disconnect();
    mq.removeEventListener('change', fn);
  };
}

export function prefersReducedMotion(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Sayfadaki görüntüleyicilerin etkinleştirme düğmelerini bağlar; birden çok kez çağrılabilir. */
let listening = false;

export function initViewers(): void {
  if (!listening) {
    listening = true;
    listenDocument();
  }
  for (const root of document.querySelectorAll<HTMLElement>(SELECTOR)) {
    if (root.dataset.ready) continue;
    root.dataset.ready = 'true';
    root.querySelector('[data-viewer-activate]')!.addEventListener('click', () => {
      setActive(root, true);
      root.focus();
    });
  }
}

// Dışarı tıklama ve Esc için belge düzeyindeki dinleyiciler (bir kez eklenir).
function listenDocument(): void {
  document.addEventListener('pointerdown', (e) => {
    for (const root of document.querySelectorAll<HTMLElement>(`${SELECTOR}[data-active="true"]`)) {
      if (!root.contains(e.target as Node)) setActive(root, false);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const root of document.querySelectorAll<HTMLElement>(`${SELECTOR}[data-active="true"]`)) {
      setActive(root, false);
      root.querySelector<HTMLElement>('[data-viewer-activate]')!.focus();
    }
  });
}
