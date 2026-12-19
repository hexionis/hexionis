// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import { readFile, readdir } from 'node:fs/promises';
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

export default defineConfig({
  integrations: [mdx(), preact(), oneEnginePerPage()],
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
