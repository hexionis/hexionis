// GSAP için ortak hareket yardımcısı (PLAN §2 "tek hareket dili", Faz 4 / Adım 5).
// Süre ve eğri tokens.css'ten okunur (--motion-duration, --motion-duration-page, --motion-ease);
// bileşenler kendi değerini uydurmaz. Azaltılmış harekette süre 0: öğe anında son durumuna geçer.
// Yalnızca tarayıcıda (betik ya da ada içinde) çağrılır.
//
//   import { tween } from '../lib/motion';
//   tween(el, { opacity: 1, y: 0 });            // 200 ms, sitenin eğrisi
//   tween(panel, { height: 'auto' }, 'page');   // sayfa geçişi süresi
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

let ease: string | undefined;

/** tokens.css'teki cubic-bezier eğrisini GSAP eğrisine çevirir (bir kez). */
function siteEase(css: CSSStyleDeclaration) {
  if (ease) return ease;
  const [x1, y1, x2, y2] = css.getPropertyValue('--motion-ease').match(/-?[\d.]+/g)!.map(Number);
  CustomEase.create('site', `M0,0 C${x1},${y1} ${x2},${y2} 1,1`);
  return (ease = 'site');
}

/** Sitenin süresi ve eğrisiyle `gsap.to`. `vars` içinde duration/ease verilmez. */
export function tween(targets: gsap.TweenTarget, vars: Omit<gsap.TweenVars, 'duration' | 'ease'>, kind: 'base' | 'page' = 'base') {
  const css = getComputedStyle(document.documentElement);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ms = parseFloat(css.getPropertyValue(kind === 'page' ? '--motion-duration-page' : '--motion-duration'));
  return gsap.to(targets, { ...vars, duration: reduced ? 0 : ms / 1000, ease: siteEase(css) });
}
