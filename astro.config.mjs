// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/**
 * PLAN §7.2: Three.js ve Babylon.js aynı sayfada kullanılmaz. Görüntüleyiciler motorlarını
 * `data-engine` ile işaretler (model-viewer de Three.js'tir); ikisi bir sayfada buluşursa build durur.
 * @returns {import('astro').AstroIntegration}
 */
function oneEnginePerPage() {
  return {
    name: 'one-engine-per-page',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const pages = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('.html'));
        const both = [];
        for (const page of pages) {
          const html = await readFile(`${root}/${page}`, 'utf8');
          if (html.includes('data-engine="three"') && html.includes('data-engine="babylon"')) both.push(page);
        }
        if (both.length) {
          throw new Error(`Three.js ve Babylon.js aynı sayfada kullanılamaz: ${both.join(', ')}`);
        }
      },
    },
  };
}

/**
 * PLAN §7.1: Cloudflare'de tek dosya en fazla 25 MiB. Çıktıda bunu aşan dosya varsa build durur.
 * @returns {import('astro').AstroIntegration}
 */
function fileSizeLimit() {
  const limit = 25 * 1024 * 1024;
  return {
    name: 'file-size-limit',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const big = [];
        for (const file of await readdir(root, { recursive: true })) {
          const s = await stat(`${root}/${file}`);
          if (s.isFile() && s.size > limit) big.push(`${file} (${(s.size / 1024 / 1024).toFixed(1)} MiB)`);
        }
        if (big.length) throw new Error(`25 MiB'ı aşan dosya (Cloudflare sınırı): ${big.join(', ')}`);
      },
    },
  };
}

export default defineConfig({
  // Mutlak adresler (RSS, ileride site haritası ve paylaşım kartları) bu alan adıyla üretilir.
  site: 'https://hexionis.romlab.dev',
  integrations: [mdx(), preact(), oneEnginePerPage(), fileSizeLimit()],
  // <YouTube> kapak görseli build sırasında buradan indirilir ve siteden sunulur.
  image: { domains: ['i.ytimg.com'] },
  i18n: {
    locales: ['tr', 'en'],
    defaultLocale: 'tr',
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
