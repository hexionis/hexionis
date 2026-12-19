# PLAN.md — hexionis.romlab.dev

Yazılım ve donanım projelerimi, proje planlarımı kafama göre paylaştığım site. Blog benzeri ama tam blog değil: yazılar tarihe göre değil, **projeye göre** toplanır.

---

## 1. Kesin kararlar

| Konu | Karar |
|---|---|
| Framework | Astro (son kararlı sürüm), TypeScript strict |
| İçerik formatı | MDX + GFM (Astro'da varsayılan açık) |
| Çıktı | Tamamen statik. Veritabanı ve backend yok |
| Yayın | Cloudflare **Workers Static Assets** (Pages değil), Workers Builds ile GitHub'dan otomatik deploy |
| Alan adı | `hexionis.romlab.dev` |
| Repo | `github.com/hexionis/hexionis`, herkese açık |
| Dil | Türkçe + İngilizce. Türkçe kökte (`/`), İngilizce `/en/` altında |
| Tasarım | Bu siteye özel, yeni bir tasarım (efe-clk/design-system kullanılmaz). Bölüm 2'deki ilkelere uyar, ayrıntılar Faz 2'de belirlenir |
| Ekstralar | Cloudflare Web Analytics, RSS (iki dil), Giscus yorumları |
| Eski blog | `blog.efecelik.net` (Hugo) kapatılır, içerik taşınmaz |

## 2. Tasarım ilkeleri

Hedef: **Awwwards Yılın Sitesi seviyesinde kalite, ama göz yormayan ve dikkat dağıtmayan bir site.** Kalite gösterişten değil işçilikten gelir: tipografi, boşluk, ritim, geçişler ve küçük etkileşimlerin kusursuz olması. Site içeriği öne çıkarır, kendini değil.

### 2.1 Göz yormama
1. Saf siyah (#000) ve saf beyaz (#fff) zemin kullanılmaz. Yumuşak koyu ve yumuşak açık tonlar kullanılır.
2. Koyu ve açık tema olur, varsayılan olarak sistem tercihine uyar. Kontrast en az WCAG AA, ama göz alan yüksek kontrastlı vurgular yok.
3. Okunabilir metin: gövde yazısı 17–19 px, satır aralığı 1.6 civarı, satır uzunluğu 60–75 karakter.
4. Az sayıda renk. Tek bir vurgu rengi, yalnızca bağlantılar ve önemli durumlar için.
5. Yanıp sönen, titreyen veya sürekli hareket eden öğe yok.

### 2.2 Dikkat dağıtmama
1. Animasyon yalnızca bir şeyi anlatmak veya yön göstermek için kullanılır (durum değişimi, sayfa geçişi, bir diyagramın adım adım açılması). Süs amaçlı sürekli animasyon yok.
2. Kaydırma kontrolü ele geçirilmez (scroll-jacking yok). Kullanıcı her zaman normal hızda kaydırabilir.
3. Otomatik oynayan video veya ses yok. 3D sahneler kullanıcı etkileşene kadar sabit ya da çok yavaş hareket eder.
4. Açılır pencere, bildirim isteği, çerez bandı yok (istatistik çerezsiz olduğu için gerekmiyor).
5. `prefers-reduced-motion` açıksa animasyonlar kapanır veya basit geçişe iner. Animasyon süreleri kısa: çoğunlukla 200–400 ms.

### 2.3 Sayfalar arası süreklilik
1. **Tek tasarım sistemi:** Renk, tipografi, boşluk, köşe ve hareket değerleri tek bir token dosyasında tanımlanır. Bileşenler sabit değer kullanmaz, token kullanır.
2. **Tek proje şablonu:** Her proje sayfası aynı iskeleti kullanır (başlık alanı, durum, içerik, teknoloji ve malzeme tabloları, notlar). Projeler arasında yalnızca içerik ve kapak görseli değişir. Projeye özel düzen yok.
3. **Kalıcı öğeler:** Üst menü ve dil değiştirici sayfa geçişlerinde yerinde kalır, yeniden çizilmez (View Transitions `transition:persist`).
4. **Paylaşılan öğe geçişleri:** Proje kartındaki başlık ve kapak, proje sayfasına geçerken kesilmeden aynı öğe olarak büyür. Geri dönüşte tersi olur.
5. **Tek hareket dili:** Tüm sayfalar aynı geçiş süresini, aynı yumuşama eğrisini ve aynı giriş animasyonu kalıbını kullanır. Yeni bir animasyon eklemeden önce mevcut kalıplara uyup uymadığı kontrol edilir.

### 2.4 Kalite ölçütü
- Her sayfa mobil ve masaüstünde aynı özenle tasarlanır.
- Lighthouse: performans, erişilebilirlik ve en iyi uygulamalar 95 ve üzeri.
- Yeni bir sayfa veya bileşen eklendiğinde 2.1–2.3'e uyup uymadığı kontrol listesi olarak gözden geçirilir.

## 3. Teknoloji listesi

| İş | Araç | Faz |
|---|---|---|
| Akış ve mimari diyagramları | Mermaid (build sırasında SVG) | 4 |
| Devre şeması ve PCB görüntüleme | KiCanvas | 4 |
| 3D model önizleme | `<model-viewer>` (GLB) | 4 |
| Özel 3D sahneler | Three.js (varsayılan), Babylon.js (fizik veya oyun benzeri ağır sahneler) | 4 |
| Grafikler | Apache ECharts | 4 |
| Animasyon | GSAP + Astro View Transitions | 2 ve 4 |
| Arama | Pagefind | 5 |
| Kod renklendirme | Shiki (Astro'da yerleşik) | 1 |
| Video | YouTube gömme (`youtube-nocookie.com`, tıklayınca yüklenen hafif oynatıcı) | 4 |
| 3D model sıkıştırma | gltf-transform (meshopt, sadeleştirme, KTX2/WebP doku) | 4 |
| Yorumlar | Giscus (GitHub Discussions) | 5 |
| İstatistik | Cloudflare Web Analytics (çerezsiz) | 5 |

## 4. Klasör yapısı

```
hexionis/
├── PLAN.md
├── CLAUDE.md
├── wrangler.jsonc
├── astro.config.mjs
├── scripts/
│   └── optimize-models.mjs      # Faz 4: GLB sıkıştırma + 25 MiB kontrolü
├── src/
│   ├── content.config.ts        # içerik şemaları
│   ├── content/
│   │   ├── projects/
│   │   │   └── <proje-adi>/
│   │   │       ├── tr.mdx       # projenin ana sayfası (TR)
│   │   │       ├── en.mdx       # projenin ana sayfası (EN)
│   │   │       ├── notes/       # projeye bağlı notlar
│   │   │       │   ├── 2026-12-20-ilk-pcb.tr.mdx
│   │   │       │   └── 2026-12-20-ilk-pcb.en.mdx
│   │   │       └── assets/      # görseller, GLB, KiCad dosyaları
│   │   └── parts/               # parça ve teknoloji kayıtları (ortak)
│   │       └── rp2350b.yaml
│   ├── styles/
│   │   └── tokens.css           # tek tasarım sistemi: renk, tipografi, boşluk, hareket
│   ├── components/              # Mermaid, ModelViewer, ThreeScene, Chart ...
│   ├── layouts/
│   ├── i18n/                    # arayüz metinleri (tr.json, en.json)
│   └── pages/
└── public/
```

## 5. İçerik modeli

### 5.1 Proje (`projects/<ad>/tr.mdx` ve `en.mdx`)

```yaml
title: Echo
summary: Masaüstü AI cihazı
kind: hardware          # software | hardware | both
status: in-progress     # idea | planned | in-progress | done | abandoned
started: 2026-12-01
updated: 2026-12-20
tags: [rp2350, ai, radyo]
cover: ./assets/cover.jpg
repo: https://github.com/hexionis/echo   # isteğe bağlı
tech:                   # yazılım teknolojileri
  - { name: Rust, link: https://www.rust-lang.org }
materials:              # malzeme listesi (BOM)
  - { part: rp2350b, qty: 1 }                       # parts/ kaydına referans
  - { name: 18650 pil, qty: 2, link: https://..., price: "₺120" }
```

- Dil dosyaları aynı klasörde durur. Ortak alanlar (`status`, `materials` vb.) TR dosyasında tutulur, EN dosyası yalnızca metinleri çevirir. Şema bunu kontrol eder.
- Bir projenin EN sürümü yoksa `/en/` altında TR içerik "Bu sayfa henüz çevrilmedi" uyarısıyla gösterilir.

### 5.2 Not (`projects/<ad>/notes/*.mdx`)

```yaml
title: İlk PCB geldi
date: 2026-12-20
```

- Proje sayfasında zaman çizelgesi olarak listelenir.
- Ana sayfada tüm projelerin son notları birlikte akar.

### 5.3 Parça ve teknoloji kaydı (`parts/*.yaml`)

```yaml
id: rp2350b
name: RP2350B
type: mcu
link: https://...
datasheet: https://...
```

- Aynı parça birden çok projede tekrar yazılmaz, referansla kullanılır.
- Her parçanın otomatik bir sayfası olur: "Bu parça hangi projelerde kullanıldı?"

## 6. Fazlar

### Faz 1 — Kurulum
1. Astro projesi: TypeScript strict, `@astrojs/mdx`. GFM'nin açık olduğunu doğrula. Node ve paket sürümleri sabit, `latest` yok.
2. i18n yönlendirmesi: TR kökte, EN `/en/` altında. Arayüz metinleri `src/i18n/` içinde.
3. Test sayfaları:
   - `/` ve `/en/`: "Yapım aşamasında"
   - `/test`: GFM tablosu, görev listesi, üstü çizili yazı, dipnot, kod bloğu ve bir Astro bileşeni
4. `CLAUDE.md`: bu planın özeti, kararlar, tasarım ilkeleri (bölüm 2), klasör yapısı, kurallar (bölüm 7).
5. GitHub: `hexionis/hexionis` reposu, herkese açık.
6. Cloudflare Workers Static Assets: `wrangler.jsonc`'de `assets.directory = "./dist"`, Worker script yok.
7. Workers Builds: `main` → canlı deploy, diğer branch'ler → önizleme adresi.
8. Özel alan adı `hexionis.romlab.dev`. Canlı site yalnızca bu adreste olmalı. Ana `*.workers.dev` adresi, önizleme adreslerini bozmadan kapatılabiliyorsa kapatılır. Bunu doğrula.
9. **blog.efecelik.net kapatma** (geri alınamaz, başlamadan önce listele ve açık onay al):
   - Coolify'daki hugo-blog uygulaması silinir
   - DNS kaydı ve Cloudflare Tunnel yönlendirmesi kaldırılır
   - GitHub'daki hugo-blog reposu silinmez, arşivlenir

**Bitti sayılması için:**
- `npm run build` hatasız geçer
- `https://hexionis.romlab.dev`, `/en/` ve `/test` açılır
- Bir push otomatik deploy tetikler, bir branch önizleme adresi üretir

### Faz 2 — Tasarım ve ana sayfa
1. Tasarım yönü belirlenir (font, renkler, yoğunluk, hareket dili). Bölüm 2'deki ilkelere uyan 2–3 seçenek koddan önce görsel olarak gösterilir ve onay alınır.
2. `tokens.css`: seçilen yönün renk (koyu ve açık tema), tipografi, boşluk ve hareket değerleri. Bundan sonra her bileşen bu dosyayı kullanır.
3. Genel düzen: kalıcı üst menü, alt bilgi, dil ve tema değiştirici, sayfa geçişleri (View Transitions, ortak hareket dili).
4. Ana sayfa: kısa tanıtım, öne çıkan projeler, tüm projelerden son notlar. Proje kartından proje sayfasına paylaşılan öğe geçişinin altyapısı hazırlanır.
5. Responsive (mobil önce) ve `prefers-reduced-motion` desteği.

**Bitti sayılması için:** Ana sayfa iki dilde, iki temada, mobil ve masaüstünde düzgün. Bölüm 2.4'teki Lighthouse ölçütleri sağlanır. Bölüm 2 kontrol listesinden geçer.

### Faz 3 — Proje yapısı
1. `content.config.ts`: proje, not ve parça şemaları (bölüm 5).
2. Proje listesi sayfası: tür (yazılım/donanım) ve durum filtresi.
3. Tek proje sayfası şablonu (bölüm 2.3): başlık, durum etiketi, kapak, içerik, teknoloji tablosu, malzeme tablosu (link ve fiyatlarla), not zaman çizelgesi. Proje kartından bu sayfaya paylaşılan öğe geçişi çalışır.
4. Parça sayfaları ve "kullanıldığı projeler" listesi.
5. Etiket sayfaları.

**Bitti sayılması için:** İki sahte proje (her biri 2 not, 3 parça) iki dilde hatasız görünür, aralarında gezinirken görünüm ve hareket tutarlı kalır. Şemaya uymayan bir dosya build'i durdurur.

### Faz 4 — Görsel bileşenler
1. `<Mermaid>`: build sırasında SVG'ye çevrilir, tarayıcıya JavaScript gitmez.
2. `<KiCad>`: KiCanvas ile şema ve PCB görüntüleme.
3. `<Model>`: `<model-viewer>` ile GLB önizleme. `<ThreeScene>` ve `<BabylonScene>`: `client:visible` ile ekrana girince yüklenen adalar.
4. `<Chart>`: ECharts, `client:visible`. `<YouTube>`: tıklayınca yüklenen hafif oynatıcı.
5. 3D model hattı (`scripts/optimize-models.mjs`):
   - `assets/` içindeki ham GLB'ler build öncesi sıkıştırılır (meshopt + sadeleştirme + KTX2/WebP doku)
   - Sonuçta 25 MiB'yi aşan dosya varsa build durur ve dosya adını yazar
   - Ayrıca GSAP için ortak bir hareket yardımcısı yazılır. Süre ve eğri değerlerini `tokens.css`'ten alır, bileşenler kendi değerini uydurmaz.
   - Tüm görsel bileşenler (diyagram, grafik, 3D) aynı çerçeve, aynı yükleniyor görünümü ve iki tema desteğiyle gelir.

**Bitti sayılması için:** Bir test sayfasında her bileşen çalışır ve bölüm 2 kontrol listesinden geçer. Bileşen olmayan sayfalarda ek JavaScript yüklenmez.

### Faz 5 — Tamamlama
1. Pagefind araması (iki dil ayrı indeks).
2. RSS: `/rss.xml` (TR) ve `/en/rss.xml` (EN). Proje notlarını içerir.
3. Giscus yorumları: proje ve not sayfalarında. Repoda Discussions açılır, tema siteyle uyumlu olur, `client:visible` ile yüklenir.
4. Cloudflare Web Analytics.
5. SEO ve performans: sitemap, `hreflang`, Open Graph görselleri, 404 sayfası, son Lighthouse kontrolü.

**Bitti sayılması için:** Arama iki dilde çalışır, RSS doğrulayıcıdan geçer, yorum yazılabilir, istatistik paneli veri gösterir.

**Faz 5'ten sonra:** İlk gerçek proje eklenir.

## 7. Kurallar (CLAUDE.md'ye de yazılır)

1. **Dosya sınırı:** Cloudflare'de tek dosya en fazla 25 MiB. Video siteye yüklenmez, YouTube'dan gömülür. 3D modeller sıkıştırma hattından geçer. Sığmayan nadir dosyalar VDS'te ayrı bir dosya adresinde tutulur.
2. **JavaScript disiplini:** Etkileşimli her şey ada olur (`client:visible` ya da `client:idle`). Three.js ve Babylon.js aynı sayfada birlikte kullanılmaz.
3. **İki dil:** Her yeni içerik ve arayüz metni iki dilde düşünülür. Eksik çeviri build'i durdurmaz, uyarı verir.
4. **Sürümler sabit:** `latest` yok. Güncellemeler bilinçli yapılır.
5. **Sırayla ilerleme:** Bir faz bitmeden sonrakine başlanmaz. Eksik bilgi tahmin edilmez, sorulur. Geri alınamaz adımlardan önce onay alınır.
6. **Tasarım ilkeleri bağlayıcı:** Bölüm 2'ye aykırı bir şey (yeni renk, projeye özel düzen, süs animasyonu) eklenmez. Gerekli görülürse önce sorulur.

## 8. Açık kararlar

- [x] Tasarım yönü: font, renkler, hareket dili (Faz 2 başında) → Yön A "Teknik föy": IBM Plex Sans + IBM Plex Mono, soğuk griler, kobalt mavisi vurgu, yoğun düzen, 200 ms kısa hareket. Değerler `src/styles/tokens.css`'te.
- [x] Ana sayfadaki kısa tanıtım metni (Faz 2) → "Yazılım ve donanım projeleri, yapıldıkları gibi." + "Hexionis bir proje defteri. Her proje kendi sayfasında toplanır: neden başladı, nasıl ilerledi, hangi parçalar kullanıldı. Notlar tarihe göre değil, ait oldukları projeye göre durur."
- [x] Malzeme fiyatları hangi para biriminde gösterilecek, iki dilde farklı mı? (Faz 3) → Fiyat isteğe bağlı; yazıldığı gibi (ör. "₺120", "$4.50") iki dilde aynı gösterilir, kur çevirisi yok.
- [x] Sayfa adresleri (Faz 3) → İki dilde İngilizce bölüm adları: `/projects/<ad>/`, `/en/projects/<ad>/`, `/parts/<id>/`, `/tags/<etiket>/`.
- [x] Notların kendi sayfası (Faz 3) → Evet: `/projects/<ad>/notes/<not>/`. Proje sayfasındaki zaman çizelgesi bu sayfalara bağlanır.
- [x] Faz 3'ün örnek (sahte) projeleri (Faz 3) → Canlıda görünmez: `ornek-` ile başlayan içerik yalnızca yerelde ve branch önizlemelerinde build'e girer.
- [x] Parça adları ve türleri hangi dilde? (Faz 3) → İngilizce yazılır (ör. `type: battery`, `name: 18650 Li-ion cell`) ve iki dilde aynı gösterilir. `type` serbest metindir, çevrilmez.
