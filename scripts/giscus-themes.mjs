// Giscus yorum kutusunun site temasıyla uyumlu renkleri (PLAN Faz 5 / Adım 3).
// giscus'un kendi light/dark temasını alır, üstüne tokens.css renklerini yazar ve
// public/giscus/{light,dark}.css olarak kaydeder. Build'de çalışmaz; tokens.css'teki
// renkler değişirse elle yeniden çalıştırılır: node scripts/giscus-themes.mjs
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

// tokens.css ile aynı değerler (light-dark(açık, koyu))
const palette = {
  light: { bg: '#e7e3db', surface: '#eeeae3', text: '#2b2925', muted: '#5c574f', rule: '#d0c9bd', strong: '#b3ab9d', accent: '#2d5794', accentRule: '#a6b3c8' },
  dark: { bg: '#17191c', surface: '#1e2125', text: '#d5d2cb', muted: '#9a968e', rule: '#2c2f34', strong: '#43474e', accent: '#8fafe0', accentRule: '#3d5070' },
};

const override = (c, onAccent) => `
/* hexionis: tokens.css renkleri */
main {
  --color-canvas-default: ${c.bg};
  --color-canvas-inset: ${c.bg};
  --color-canvas-overlay: ${c.surface};
  --color-canvas-subtle: ${c.surface};
  --color-fg-default: ${c.text};
  --color-fg-muted: ${c.muted};
  --color-fg-subtle: ${c.muted};
  --color-border-default: ${c.strong};
  --color-border-muted: ${c.rule};
  --color-neutral-muted: ${c.rule};
  --color-accent-fg: ${c.accent};
  --color-accent-emphasis: ${c.accent};
  --color-accent-muted: ${c.accentRule};
  --color-accent-subtle: ${c.surface};
  --color-btn-text: ${c.text};
  --color-btn-bg: ${c.surface};
  --color-btn-border: ${c.strong};
  --color-btn-hover-bg: ${c.bg};
  --color-btn-hover-border: ${c.strong};
  --color-btn-primary-text: ${onAccent};
  --color-btn-primary-bg: ${c.accent};
  --color-btn-primary-hover-bg: ${c.accent};
  --color-btn-primary-border: ${c.accent};
}
`;

await mkdir('public/giscus', { recursive: true });
for (const [name, colors] of Object.entries(palette)) {
  const res = await fetch(`https://giscus.app/themes/${name}.css`);
  if (!res.ok) throw new Error(`giscus ${name}.css indirilemedi: ${res.status}`);
  const base = await res.text();
  const css = base + override(colors, name === 'light' ? palette.light.surface : palette.dark.bg);
  await writeFile(`public/giscus/${name}.css`, css);
  console.log(`public/giscus/${name}.css  sha256 ${createHash('sha256').update(base).digest('hex').slice(0, 16)} (giscus tabanı)`);
}
