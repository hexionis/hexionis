import 'astro';

declare module 'astro' {
  interface AstroClientDirectives {
    /** Ada, görüntüleyicisi tıklanıp etkinleşince yüklenir (src/directives/activate.ts). */
    'client:activate'?: boolean;
  }
}
