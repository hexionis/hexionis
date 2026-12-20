# CLAUDE.md — hexionis.romlab.dev

Yazılım ve donanım projelerinin paylaşıldığı site. Blog benzeri ama yazılar tarihe göre değil, **projeye göre** toplanır.
Ana plan `PLAN.md`'dedir. Bu dosya onun özeti ve çalışma kurallarıdır; çelişki olursa `PLAN.md` geçerlidir. Planı kendi başına değiştirme, sor.

## Kesin kararlar

| Konu | Karar |
|---|---|
| Framework | Astro 7 (sürüm sabit), TypeScript strict |
| İçerik | MDX + GFM. Varsayılan Markdown işlemcisi Sätteri (Astro 7), GFM varsayılan açık |
| Çıktı | Tamamen statik. Veritabanı ve backend yok |
| Yayın | Cloudflare **Workers Static Assets** (Pages değil), Workers Builds ile GitHub'dan otomatik deploy |
| Alan adı | `hexionis.romlab.dev` |
| Repo | `github.com/hexionis/hexionis`, herkese açık |
| Dil | Türkçe kökte (`/`), İngilizce `/en/` altında |
| Tasarım | Bu siteye özel (efe-clk/design-system kullanılmaz). Yön A "Teknik föy", pafta düzeni: IBM Plex Sans + Mono (Fontsource ile kendi sunucumuzdan), açık temada sıcak kâğıt zemin, kobalt vurgu, ince pafta çerçevesi ve cetvel, numaralı bölümler (`.sec`), antet bloğu (`Facts`), tek etiket biçimi (`.chip`), 200 ms hareket. Tüm değerler `src/styles/tokens.css` |
| Ekstralar | Cloudflare Web Analytics, RSS (iki dil), Giscus yorumları |
| Logo | `src/assets/brand/logo.svg` (rozet, kendi renkleriyle). Yalnızca site simgesi ve paylaşım görsellerinde kullanılır; arayüzde yer almaz, sitenin renklerini değiştirmez. Simgeler `node scripts/icons.mjs` ile üretilir |

## Ortam ve komutlar

- Node `.node-version` dosyasında sabittir (Active LTS). `engines` ve `engine-strict` başka sürümle kurulumu reddeder.
- Paketler tam sürümle sabittir (`.npmrc`: `save-exact=true`). `latest` kullanılmaz; yeni paket eklerken son kararlı sürümü kontrol et.
- TypeScript 6.x'te tutulur: `@astrojs/check` TypeScript 7'yi desteklemiyor. Desteklediğinde kontrollü güncellenir.
- Yerelde mise kullanılır: gitignore'lanmış `mise.local.toml`, mise'ın `.node-version`'ı okumasını sağlar.

```sh
npm run dev       # geliştirme sunucusu
npm run build     # astro check && astro build  → dist/
npm run preview   # dist/ çıktısını yerelde sun
```

## i18n

- Arayüz metinleri `src/i18n/tr.json` ve `en.json` içindedir. Türkçe kaynak dildir; anahtar tipleri `tr.json`'dan gelir.
- Kullanım: `const t = useTranslations(toLocale(Astro.currentLocale)); t('status.underConstruction')`
- Eksik EN çevirisi build'i durdurmaz: uyarı verir, Türkçe metni gösterir.
- Bağlantılar için `astro:i18n` içindeki `getRelativeLocaleUrl` kullanılır.

## Tasarım ilkeleri (PLAN bölüm 2, bağlayıcı)

Hedef: Awwwards Yılın Sitesi seviyesinde kalite, ama göz yormayan ve dikkat dağıtmayan bir site. Kalite gösterişten değil işçilikten gelir. Site içeriği öne çıkarır, kendini değil.

**Göz yormama**
1. Saf siyah (`#000`) ve saf beyaz (`#fff`) zemin yok. Yumuşak koyu ve açık tonlar.
2. Koyu ve açık tema, varsayılan sistem tercihi. Kontrast en az WCAG AA, göz alan yüksek kontrastlı vurgu yok.
3. Gövde yazısı 17–19 px, satır aralığı ~1.6, satır uzunluğu 60–75 karakter.
4. Az renk. Tek vurgu rengi, yalnızca bağlantılar ve önemli durumlar için.
5. Yanıp sönen, titreyen veya sürekli hareket eden öğe yok.

**Dikkat dağıtmama**
1. Animasyon yalnızca bir şeyi anlatmak veya yön göstermek için. Süs amaçlı sürekli animasyon yok.
2. Scroll-jacking yok.
3. Otomatik oynayan video/ses yok. 3D sahneler etkileşime kadar sabit ya da çok yavaş.
4. Açılır pencere, bildirim isteği, çerez bandı yok.
5. `prefers-reduced-motion` açıksa animasyonlar kapanır veya basit geçişe iner. Süreler çoğunlukla 200–400 ms.

**Sayfalar arası süreklilik**
1. Tek tasarım sistemi: tüm değerler `src/styles/tokens.css`'te. Bileşenler sabit değer değil token kullanır.
2. Tek proje şablonu: her proje sayfası aynı iskelet. Projeye özel düzen yok.
3. Üst menü ve dil değiştirici sayfa geçişlerinde kalıcı (`transition:persist`).
4. Proje kartındaki başlık ve kapak, proje sayfasına paylaşılan öğe geçişiyle büyür; geri dönüşte tersi.
5. Tek hareket dili: aynı süre, aynı eğri, aynı giriş kalıbı. Yeni animasyondan önce mevcut kalıplara uyuyor mu kontrol et.

**Kalite ölçütü**
- Mobil ve masaüstü aynı özenle.
- Lighthouse: performans, erişilebilirlik ve en iyi uygulamalar ≥ 95.
- Yeni sayfa veya bileşen eklenince yukarıdaki maddeler kontrol listesi olarak gözden geçirilir.

## Klasör yapısı

```text
hexionis/
├── PLAN.md
├── CLAUDE.md
├── hexionis.md                  # yeni proje eklemek için şablon ve başvuru
├── wrangler.jsonc
├── astro.config.mjs
├── scripts/
│   ├── vendor-kicanvas.mjs      # KiCanvas kopyasını sabit sürümden üretir (build'de çalışmaz)
│   └── optimize-models.mjs      # Faz 4: GLB sıkıştırma + 25 MiB kontrolü
├── src/
│   ├── content.config.ts        # içerik şemaları (Faz 3)
│   ├── content/
│   │   ├── projects/<proje-adi>/
│   │   │   ├── tr.mdx, en.mdx   # projenin ana sayfası
│   │   │   ├── notes/           # projeye bağlı notlar (<tarih>-<ad>.tr.mdx / .en.mdx)
│   │   │   └── assets/          # görseller, GLB, KiCad dosyaları
│   │   └── parts/               # ortak parça ve teknoloji kayıtları (*.yaml)
│   ├── styles/tokens.css        # tek tasarım sistemi (Faz 2)
│   ├── components/
│   ├── layouts/                 # Base.astro: sayfa iskeleti (menü, alt bilgi, geçişler)
│   ├── i18n/                    # tr.json, en.json, index.ts
│   └── pages/
└── public/
```

İçerik modeli (proje, not, parça şemaları) için `PLAN.md` bölüm 5'e bak. Şemalar `src/content.config.ts`'te:

- Projenin `tr.mdx`'i bütün alanları taşır; `en.mdx`'te yalnızca `title` ve `summary` olur. Notlarda TR `title` + `date`, EN yalnızca `title`.
- Bilinmeyen alan, geçersiz değer, var olmayan parça referansı ya da dosya adıyla uyuşmayan parça `id`'si build'i durdurur.
- `ornek-` ile başlayan proje klasörleri ve parça dosyaları örnek içeriktir: yerelde ve branch önizlemelerinde görünür, `main` build'inde (canlı) dışarıda kalır.
- Fikirler: `/ideas/` (EN `/en/ideas/`), üst menüde. Ayrı içerik türü yok: durumu `idea` ya da `planned` olan projeleri listeler; proje başlayınca durumu değişir ve buradan çıkar.
- Adresler iki dilde İngilizce: `/projects/<ad>/`, `/projects/<ad>/notes/<not>/`, `/parts/<id>/`, `/tags/<etiket>/` (EN'de `/en/` önekiyle).
- Parça adları ve türleri (`parts/*.yaml`, malzeme ve teknoloji listelerindeki serbest adlar) İngilizce yazılır, iki dilde aynı gösterilir.
- Arama: Pagefind, `/search/` ve `/en/search/` (açılır pencere yok). Dizin `npm run build`'in sonunda oluşur ve dile göre ayrıdır (`<html lang>`); `npm run dev`'de arama çalışmaz, `npm run build && npm run preview` ile denenir. Dizine yalnızca `Base`'e `searchable` verilen sayfalar (proje, not, parça) girer; gezinme ve etiket metinleri `data-pagefind-ignore` ile dışarıda (geri bağlantıları, bilgi föyü etiketleri, tablo başlıkları, görsel bileşenlerin içi). Arayüz yalnızca `--pf-*` değişkenleriyle, token'lardan biçimlenir.
- Kod blokları: Shiki `css-variables` teması (`astro.config.mjs`), renkler `Prose.astro`'da token'lardan (yazı, soluk yorum, vurgu anahtar kelime). Hazır Shiki temaları kâğıt zeminde AA'yı geçmediği için kullanılmaz.
- RSS: `/rss.xml` (TR) ve `/en/rss.xml` (EN), `src/lib/feed.ts`. Proje notlarını yeniden eskiye verir; özet MDX gövdesinin düz metninden (bileşen, kod, tablo atılır). Mutlak adresler `astro.config.mjs` içindeki `site`'tan gelir. Her sayfanın `<head>`'inde akış bağlantısı, alt bilgide RSS hücresi var.
- Yorumlar: Giscus (GitHub Discussions, `Announcements` kategorisi), `src/components/comments/Comments.astro`; proje ve not sayfalarının sonunda. TR ve EN aynı tartışmayı gösterir (`mapping: specific`, term `projects/<ad>` ya da `projects/<ad>/notes/<not>`). Betik bölüm ekrana yaklaşınca yüklenir. Renkler `public/giscus/{light,dark}.css`'te, `node scripts/giscus-themes.mjs` ile `tokens.css` değerlerinden üretilir (renk değişirse yeniden çalıştırılır); giscus bu dosyaları canlı alan adından okur (`public/_headers` CORS izni).
- İstatistik: Cloudflare Web Analytics, `romlab.dev` bölgesinde otomatik kurulum (tüm alt alan adları). Ölçüm betiğini Cloudflare HTML'e kendisi ekler; repoda kod ya da token yok. Çerezsiz, SPA modu açık (sayfa geçişleri de sayılır). Panel: Cloudflare → Web Analytics → romlab.dev, `hexionis.romlab.dev` ana makinesine göre süzülür.
- SEO: her sayfada açıklama, kanonik adres, `hreflang` (çevirisi olan sayfalarda) ve paylaşım kartı etiketleri (`Base.astro`; `description`, `image`, `noindex` prop'ları). Paylaşım görselleri `/og/...png`, build'de satori + sharp ile üretilir (`src/lib/og.ts`, `src/pages/og/[...path].png.ts`): site, her proje ve her not için, logolu. Site haritası `@astrojs/sitemap` (test, arama, 404 dışarıda), `public/robots.txt`. Test sayfaları `noindex`. 404: `src/pages/404.astro` ve `en/404.astro`; EN dosyası build sonunda `en/404.html`'e taşınır, Workers `not_found_handling: "404-page"` ile en yakın 404'ü verir.
- Görsel bileşenler `src/components/visual/` altında, hepsi ortak `Figure` çerçevesinde. Test sayfası: `/test/components/`.
  - `<Mermaid code={`...`} label="…" caption="…" />`: build sırasında SVG (beautiful-mermaid), JavaScript yok. Türler: flowchart, stateDiagram, sequenceDiagram, classDiagram, erDiagram, xychart. Mobilde okunur kalması için dar (TD) yön tercih edilir. Hatalı diyagram build'i durdurur.
  - `<KiCad src={sch} label="…" caption="…" controls="basic|full" />`: KiCanvas ile şema/PCB. Dosya `import sch from './assets/x.kicad_sch?url&no-inline'` ile alınır; `src` dizi olursa dosyalar arasında geçilir. Betik yalnızca görüntüleyici ekrana yaklaşınca yüklenir; tıklanana kadar sayfa kayar (Esc ya da dışarı tıklama bırakır).
  - KiCanvas npm'de yok: `public/vendor/kicanvas/` kopyası `node scripts/vendor-kicanvas.mjs` ile sabit commit + sha256'dan üretilir ve yamalanır (Google Fonts yok, kicad teması, PCB arka planı ve ilk yakınlaştırma, düğme adları; ayrıntı `SOURCES.md`). Elle düzenlenmez; güncelleme bilinçli yapılır.
  - Etkileşimli görüntüleyiciler (KiCad, Model, ThreeScene, BabylonScene) `Viewer.astro` sahnesini paylaşır: "Yükleniyor…" durumu ve tıklayınca kalkan katman. Davranış `viewer.ts`'de (etkinlik, tema renkleri, görünürlük).
  - `<Model src={glb} label="…" caption="…" orbit="20deg 50deg auto" />`: `<model-viewer>` ile GLB. Dosya `import glb from './assets/x.opt.glb?url'`. Modül ekrana yaklaşınca yüklenir; kendi kendine dönme ve el sallama ipucu kapalı.
  - 3D sahneler Preact adasıdır (`@astrojs/preact`). Sahne dosyası `export default defineThreeScene(async (ctx) => { … })` (`three.tsx`) ya da `defineBabylonScene` (`babylon.tsx`); MDX'te `<ThreeScene label="…"><Board client:visible={{ rootMargin: '200px' }} /></ThreeScene>`. Babylon sahneleri `client:activate` ile yazılır: `<BabylonScene label="…"><Rig client:activate /></BabylonScene>`; Babylon yalnızca kullanıcı "Yüklemek için tıkla"ya basınca iner ve çalışır (`src/directives/activate.ts`), ilk ekranda bile sayfayı yavaşlatmaz. Çerçeve çizici, kamera, yörünge, boyut, tema rengi ve temizliği verir; kare yalnızca bir şey değişince çizilir, `ctx.animate` döngüleri yalnızca sahne etkin ve ekrandayken (azaltılmış harekette hiç) döner. Babylon içe aktarmaları derin yoldan (`@babylonjs/core/...`).
  - 3D model hattı (`scripts/optimize-models.mjs`, `dev` ve `build`'den önce çalışır): `src/` altındaki her ham `x.glb`'den yanına `x.opt.glb` üretir (gitignore'da): meshopt + dikkatli sadeleştirme + WebP doku (en fazla 2048 px). Sayfalar ve sahneler yalnızca `.opt.glb`'yi içe aktarır. Draco'lu model meshopt'a çevrilir; KTX2 dokulu model hatayla durur. Çözücü pakete gömülü (`meshopt.ts`), CDN'e istek gitmez. Three.js sahnelerinde `gltfLoader()` (`three.tsx`) kullanılır.
  - Çıktıda 25 MiB'ı aşan herhangi bir dosya build'i durdurur (`astro.config.mjs`, `fileSizeLimit`).
  - GSAP hareketleri `src/lib/motion.ts` içindeki `tween(el, vars, 'base'|'page')` ile yazılır: süre ve eğri `tokens.css`'ten, azaltılmış harekette süre 0. Bileşen kendi süre/eğrisini vermez.
  - Three.js ve Babylon.js aynı sayfada olursa (model-viewer de Three.js sayılır) build durur (`astro.config.mjs`, `data-engine`). Three.js sürümü model-viewer'ın peer aralığına (`0.183.x`) bağlıdır; ikisi birlikte güncellenir.
  - `<Chart option={{…}} label="…" caption="…" height="20rem" />`: ECharts (SVG çizici) adası, ekrana yaklaşınca yüklenir. Renkler ve yazı tipi token'lardan, seriler yalnızca site renkleriyle. `option` JSON olarak gömülür: işlev verilemez, `'{value} mA'` gibi dize şablonları kullanılır. Türler: line, bar, pie, scatter; başka tür ya da bileşen `ChartIsland.tsx`'te kaydedilir. Tekerlekle yakınlaştırma (dataZoom inside) bilerek yok.
  - `<YouTube id="…" title="…" caption="…" start={0} />`: sayfa açılırken YouTube'a istek gitmez; kapak build'de indirilip siteden sunulur (`image.domains`). Tıklanınca `youtube-nocookie.com` oynatıcısı gelir; JavaScript yoksa kapak YouTube bağlantısıdır.

## Kurallar (PLAN bölüm 7)

1. **Dosya sınırı:** Cloudflare'de tek dosya en fazla 25 MiB. Video siteye yüklenmez, YouTube'dan gömülür. 3D modeller sıkıştırma hattından geçer. Sığmayan nadir dosyalar VDS'te ayrı bir dosya adresinde tutulur.
2. **JavaScript disiplini:** Etkileşimli her şey ada olur (`client:visible` ya da `client:idle`). Three.js ve Babylon.js aynı sayfada birlikte kullanılmaz.
3. **İki dil:** Her yeni içerik ve arayüz metni iki dilde düşünülür. Eksik çeviri build'i durdurmaz, uyarı verir.
4. **Sürümler sabit:** `latest` yok. Güncellemeler bilinçli yapılır.
5. **Sırayla ilerleme:** Bir faz bitmeden sonrakine başlanmaz. Eksik bilgi tahmin edilmez, sorulur. Geri alınamaz adımlardan önce onay alınır.
6. **Tasarım ilkeleri bağlayıcı:** Bölüm 2'ye aykırı bir şey (yeni renk, projeye özel düzen, süs animasyonu) eklenmez. Gerekli görülürse önce sorulur.

## Çalışma şekli

- Fazlar `PLAN.md` bölüm 6'daki sırayla, adım adım uygulanır. Her adım doğrulanır ve ayrı bir commit olur.
- DNS, Cloudflare Tunnel ve Coolify ayarlarını değiştirmeden önce ne değişeceğini söyle, onay al.
- Mevcut fazın dışında kalan fikirler uygulanmaz, not olarak bildirilir.
