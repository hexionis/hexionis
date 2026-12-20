// Paylaşım görselleri (Open Graph, 1200×630 PNG), build sırasında üretilir (PLAN Faz 5 / Adım 5).
// satori düzeni SVG'ye çevirir (yazılar çizgiye dönüşür, sistem yazı tipine gerek yok), sharp PNG yapar.
// Renkler tokens.css'in açık temasından; logo kendi renkleriyle sağ üstte.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import logoSvg from '../assets/brand/logo.svg?raw';

const require = createRequire(import.meta.url);
const font = (file: string) => readFile(require.resolve(file));

// tokens.css (açık tema) ile aynı değerler
const c = { bg: '#e7e3db', surface: '#eeeae3', text: '#2b2925', muted: '#5c574f', rule: '#b3ab9d', accent: '#2d5794' };

let assets: Promise<{ fonts: Parameters<typeof satori>[1]['fonts']; logo: string }> | undefined;
function load() {
  assets ??= (async () => {
    const [sans400, sans400ext, sans600, sans600ext, mono, monoExt] = await Promise.all([
      font('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff'),
      font('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-400-normal.woff'),
      font('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff'),
      font('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-ext-600-normal.woff'),
      font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff'),
      font('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-ext-400-normal.woff'),
    ]);
    const logoPng = await sharp(Buffer.from(logoSvg), { density: 512 }).resize(176, 176).png().toBuffer();
    return {
      fonts: [
        { name: 'Plex Sans', data: sans400, weight: 400, style: 'normal' },
        { name: 'Plex Sans Ext', data: sans400ext, weight: 400, style: 'normal' },
        { name: 'Plex Sans', data: sans600, weight: 600, style: 'normal' },
        { name: 'Plex Sans Ext', data: sans600ext, weight: 600, style: 'normal' },
        { name: 'Plex Mono', data: mono, weight: 400, style: 'normal' },
        { name: 'Plex Mono Ext', data: monoExt, weight: 400, style: 'normal' },
      ],
      logo: `data:image/png;base64,${logoPng.toString('base64')}`,
    };
  })();
  return assets;
}

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: (Node | string | undefined)[]): Node => ({
  type,
  props: { style, children: children.filter((x) => x !== undefined) },
});

export type OgText = {
  // Üst satırdaki küçük etiket, ör. "PROJE · DONANIM"
  label: string;
  title: string;
  // Başlığın altındaki metin (özet ya da proje adı)
  text?: string;
};

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max).replace(/\s\S*$/, '')}…` : s);

export async function ogImage({ label, title, text }: OgText): Promise<Buffer> {
  const { fonts, logo } = await load();
  const mono = { fontFamily: 'Plex Mono, Plex Mono Ext', fontSize: 24, letterSpacing: 2, color: c.muted, textTransform: 'uppercase' };
  const tree = h(
    'div',
    { width: 1200, height: 630, display: 'flex', background: c.bg, padding: 40, fontFamily: 'Plex Sans, Plex Sans Ext' },
    // Pafta çerçevesi
    h(
      'div',
      { width: 1120, height: 550, display: 'flex', flexDirection: 'column', border: `2px solid ${c.rule}`, background: c.surface },
      // Üst şerit: alan adı ve etiket
      h(
        'div',
        { display: 'flex', justifyContent: 'space-between', padding: '22px 32px', borderBottom: `2px solid ${c.rule}` },
        h('div', mono, 'hexionis.romlab.dev'),
        h('div', { ...mono, color: c.accent }, label),
      ),
      // Gövde: başlık, metin ve logo
      h(
        'div',
        { flex: 1, display: 'flex', padding: '44px 32px 40px', gap: 40 },
        h(
          'div',
          { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' },
          h('div', { fontSize: title.length > 40 ? 60 : 72, fontWeight: 600, lineHeight: 1.1, color: c.text, letterSpacing: -1 }, clip(title, 80)),
          text ? h('div', { marginTop: 24, fontSize: 30, lineHeight: 1.4, color: c.muted }, clip(text, 150)) : undefined,
        ),
        { type: 'img', props: { src: logo, width: 176, height: 176, style: { alignSelf: 'flex-start' } } },
      ),
    ),
  );
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
