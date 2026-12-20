// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import { readFile, readdir, rename, rm, stat } from 'node:fs/promises';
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

/**
 * EN 404 sayfası: Astro onu en/404/index.html olarak yazar; Cloudflare ise
 * olmayan /en/... adresleri için en yakın 404.html'i arar. Dosya en/404.html'e taşınır.
 * @returns {import('astro').AstroIntegration}
 */
function localized404() {
  return {
    name: 'hexionis:localized-404',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const from = new URL('en/404/index.html', dir);
        await rename(from, new URL('en/404.html', dir));
        await rm(new URL('en/404/', dir), { recursive: true });
      },
    },
  };
}

/**
 * `client:activate`: ada, görüntüleyicisi tıklanınca yüklenir (Babylon.js sahneleri).
 * @returns {import('astro').AstroIntegration}
 */
function activateDirective() {
  return {
    name: 'hexionis:client-activate',
    hooks: {
      'astro:config:setup': ({ addClientDirective }) => {
        addClientDirective({ name: 'activate', entrypoint: './src/directives/activate.ts' });
      },
    },
  };
}

export default defineConfig({
  // Mutlak adresler (RSS, ileride site haritası ve paylaşım kartları) bu alan adıyla üretilir.
  site: 'https://hexionis.romlab.dev',
  // Kod renkleri tokens.css'ten (Prose.astro): hazır temalar kâğıt zeminde AA kontrastını geçmiyor.
  markdown: { shikiConfig: { theme: 'css-variables' } },
  integrations: [
    mdx(),
    preact(),
    activateDirective(),
    // Site haritası: iki dil birbirine bağlı (hreflang). Test, arama ve 404 sayfaları dışarıda.
    sitemap({
      i18n: { defaultLocale: 'tr', locales: { tr: 'tr-TR', en: 'en-US' } },
      filter: (page) => !/\/(en\/)?(test|search|404)(\/|$)/.test(new URL(page).pathname),
    }),
    oneEnginePerPage(),
    fileSizeLimit(),
    localized404(),
  ],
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
