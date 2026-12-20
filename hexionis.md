# Proje şablonu

hexionis.romlab.dev'e yeni bir proje eklemek için başvuru dosyası. Her bölümdeki blok kopyalanıp doldurulur. Kurallar `CLAUDE.md`'de, içerik modeli `PLAN.md` bölüm 5'te; bu dosya onların uygulamadaki karşılığıdır. Şemaya uymayan bir dosya build'i durdurur, bu yüzden yanlış yazılan alan canlıya çıkmadan yakalanır.

Örnek: `src/content/projects/ornek-led-karti/` bütün bileşenleri kullanan çalışan bir projedir (yalnızca yerelde görünür).

---

## 1. Klasör yapısı

Klasör adı projenin adresidir: `projects/<ad>/` → `/projects/<ad>/` ve `/en/projects/<ad>/`. Yalnızca küçük harf, rakam ve tire. `ornek-` ile başlayan adlar örnek içeriktir, canlıya çıkmaz.

```text
src/content/projects/<ad>/
├── tr.mdx                          # zorunlu: bütün alanlar + Türkçe metin
├── en.mdx                          # önerilir: yalnızca title, summary + İngilizce metin
├── assets/                         # görseller, GLB, KiCad dosyaları
│   ├── cover.webp                  # kapak (isteğe bağlı)
│   ├── <ad>.kicad_sch / .kicad_pcb
│   └── <ad>.glb                    # ham model; yanına <ad>.opt.glb kendiliğinden üretilir
├── scenes/                         # isteğe bağlı: Three.js / Babylon.js sahneleri
│   └── <sahne>.tsx
└── notes/                          # isteğe bağlı: geliştirme notları
    ├── 2026-12-20-<not>.tr.mdx
    └── 2026-12-20-<not>.en.mdx
```

---

## 2. `tr.mdx`: projenin ana dosyası

```mdx
---
title: Proje adı
summary: Bir iki cümlelik özet. Kartlarda, arama sonuçlarında, RSS'te ve paylaşım görselinde görünür; ~160 karakteri geçmesin.
kind: software            # software | hardware | both
status: in-progress       # idea | planned | in-progress | done | abandoned
started: 2026-12-20       # başlangıç (repo açılış günü olabilir)
updated: 2026-12-20       # son anlamlı değişiklik; started'dan önce olamaz
cover: ./assets/cover.webp  # isteğe bağlı; yoksa kartta çizim kapağı ve baş harf çıkar
tags: [rust, cli]         # isteğe bağlı; küçük harf ve tire, Türkçe karakter yok
repo: https://github.com/hexionis/<repo>   # isteğe bağlı
tech:                     # isteğe bağlı: kullanılan teknolojiler
  - { part: rust }                                    # parça kaydı (src/content/parts/rust.yaml)
  - { name: Typst, link: https://typst.app }          # serbest ad, bağlantı isteğe bağlı
materials:                # isteğe bağlı: donanım malzeme listesi
  - { part: rp2350b, qty: 1, price: "₺180" }          # parça kaydı + adet + fiyat (yazıldığı gibi)
  - { name: 10 kΩ resistor 0603, qty: 4 }             # serbest ad
  - { name: USB-C connector, qty: 1, link: https://example.com/usb-c, price: "₺12" }
---
import Mermaid from '../../../components/visual/Mermaid.astro';

Giriş paragrafı: proje nedir, hangi sorunu çözer, neden yapıldı.

## Ne yapar?

- **Özellik:** açıklama.

## Durum

Son sürüm, yayın durumu, lisans.
```

**Alanlar**

| Alan | Zorunlu | Not |
|---|---|---|
| `title` | evet | Sayfa başlığı ve sekme adı. |
| `summary` | evet | Açıklama (meta description) olarak da kullanılır. |
| `kind` | evet | `software`, `hardware`, `both`. |
| `status` | evet | `idea` ve `planned` olanlar **Fikirler** sayfasında, diğerleri **Projeler**'de listelenir. |
| `started`, `updated` | evet | `YYYY-AA-GG`. Listeler `updated`'a göre sıralanır. |
| `cover` | hayır | `./assets/` altında bir görsel. Yatay, en az 1600 px genişlik önerilir. |
| `tags` | hayır | Her etiket `/tags/<etiket>/` sayfası alır. |
| `repo` | hayır | Bilgi föyünde "Kaynak kodu" olarak görünür. |
| `tech` | hayır | Parça kaydı (`part`) ya da serbest ad (`name`, `link`). |
| `materials` | hayır | `qty` zorunlu; `price` metin olarak gösterilir. |

Bilinmeyen alan, geçersiz değer ya da var olmayan parça kaydı build'i durdurur.

---

## 3. `en.mdx`: İngilizce çeviri

Yalnızca `title` ve `summary` yazılır; diğer alanlar `tr.mdx`'ten gelir. Başka bir alan yazmak build'i durdurur. Gövde serbesttir; bileşenler yeniden içe aktarılır.

```mdx
---
title: Project name
summary: One or two sentences, in English.
---
import Mermaid from '../../../components/visual/Mermaid.astro';

Intro paragraph.
```

`en.mdx` yoksa İngilizce sayfa yine çıkar: Türkçe metni, "bu sayfa henüz çevrilmedi" notuyla gösterir. Karşılığı olmayan bir `en.mdx` ise build'i durdurur.

---

## 4. Notlar: geliştirme günlüğü

Dosya adı `<tarih>-<ad>.tr.mdx` ve `<tarih>-<ad>.en.mdx`. Adres `/projects/<proje>/notes/<tarih>-<ad>/`. Notlar proje sayfasında zaman çizelgesi olarak, ayrıca RSS'te görünür; her notun altında yorum bölümü vardır.

```mdx
---
title: Not başlığı
date: 2026-12-20
---

Ne denendi, ne çıktı, sırada ne var.
```

```mdx
---
title: Note title
---

What was tried, what came out, what is next.
```

---

## 5. Görsel bileşenler

Hepsi `src/components/visual/` altında, ortak bir çerçevede (`Figure`) durur. `label` **zorunludur**: ekran okuyucular için görselin ne gösterdiğini tam cümleyle anlatır. `caption` görselin altında görünen kısa yazıdır.

### Görsel

Markdown görseli build sırasında küçültülür ve WebP'ye çevrilir.

```mdx
![Kartın üstten fotoğrafı: ortada RP2350B, solda USB-C girişi.](./assets/ust.webp)
```

### Mermaid diyagramı

Build sırasında SVG'ye çevrilir, sayfaya JavaScript eklemez. Türler: `flowchart`, `stateDiagram`, `sequenceDiagram`, `classDiagram`, `erDiagram`, `xychart`. Mobilde okunur kalması için dikey (`TD`) yön tercih edilir. Hatalı diyagram build'i durdurur.

```mdx
import Mermaid from '../../../components/visual/Mermaid.astro';

<Mermaid
  label="Veri akışı: sensör okunur, süzülür ve karta yazılır."
  caption="Veri akışı"
  code={`
flowchart TD
    A["Sensör"] --> B["Süzgeç"] --> C[("SD kart")]
`}
/>
```

### KiCad şema ve PCB

KiCanvas ile tarayıcıda gezilebilir. Yalnızca ekrana yaklaşınca yüklenir; tıklanana kadar sayfa normal kayar.

```mdx
import KiCad from '../../../components/visual/KiCad.astro';
import sch from './assets/<ad>.kicad_sch?url&no-inline';
import pcb from './assets/<ad>.kicad_pcb?url&no-inline';

<KiCad src={sch} label="Şema: …" caption="Şema" />
<KiCad src={pcb} controls="full" label="PCB: …" caption="PCB" />
<KiCad src={[sch, pcb]} label="Şema ve PCB: …" caption="İkisi bir arada" />
```

`controls`: `basic` (varsayılan) ya da `full` (katman paneli ve araç çubuğu).

### 3D model (GLB)

Ham `<ad>.glb` `assets/`'e konur; `npm run dev` ve `npm run build` yanına sıkıştırılmış `<ad>.opt.glb`'yi üretir (gitignore'da). Sayfa **yalnızca `.opt.glb`'yi** içe aktarır. KiCad'den: `kicad-cli pcb export glb -o assets/<ad>.glb <ad>.kicad_pcb`.

```mdx
import Model from '../../../components/visual/Model.astro';
import glb from './assets/<ad>.opt.glb?url';

<Model src={glb} orbit="20deg 50deg auto" label="Kartın 3D modeli: …" caption="3D model" />
```

### Three.js sahnesi

Kendi sahnen için. Model (`<Model>`) de Three.js sayılır; **Three.js ve Babylon.js aynı sayfada olamaz**, build durur.

```tsx
// scenes/board.tsx
import { DirectionalLight, HemisphereLight } from 'three';
import { defineThreeScene, gltfLoader } from '../../../../components/visual/three';
import model from '../assets/<ad>.opt.glb?url';

export default defineThreeScene(async ({ scene, camera, frame }) => {
  scene.add(new HemisphereLight(0xffffff, 0x404040, 2));
  const sun = new DirectionalLight(0xffffff, 2);
  sun.position.set(1, 2, 1.5);
  scene.add(sun);
  const gltf = await gltfLoader().loadAsync(model);
  scene.add(gltf.scene);
  frame(gltf.scene);
});
```

```mdx
import ThreeScene from '../../../components/visual/ThreeScene.astro';
import Board from './scenes/board';

<ThreeScene label="…" caption="…">
  <Board client:visible={{ rootMargin: '200px' }} />
</ThreeScene>
```

Sahne kendi kendine dönmez; sürekli hareket yalnızca `ctx.animate` ile, sahne etkin ve ekrandayken olur.

### Babylon.js sahnesi

Fizik ya da oyun benzeri ağır sahneler için. Kullanıcı "Yüklemek için tıkla"ya basmadan hiçbir şey inmez.

```tsx
// scenes/rig.tsx
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { ImportMeshAsync } from '@babylonjs/core/Loading/sceneLoader';
import { defineBabylonScene } from '../../../../components/visual/babylon';
import model from '../assets/<ad>.opt.glb?url';

export default defineBabylonScene(async ({ scene, camera, frame, animate }) => {
  new HemisphericLight('sky', new Vector3(0, 1, 0), scene).intensity = 1.2;
  const { meshes } = await ImportMeshAsync(model, scene, { pluginExtension: '.glb' });
  frame(meshes);
  animate((dt) => (camera.alpha += dt * 0.2)); // yalnızca sahne etkinken: yavaş tur
});
```

```mdx
import BabylonScene from '../../../components/visual/BabylonScene.astro';
import Rig from './scenes/rig';

<BabylonScene label="…" caption="…">
  <Rig client:activate />
</BabylonScene>
```

Babylon içe aktarmaları derin yoldan yapılır (`@babylonjs/core/...`); kök paket bütün motoru getirir. Çalışan örnek: `src/pages/test/_scenes/board-babylon.tsx`.

### Grafik (ECharts)

Ekrana yaklaşınca yüklenir; renkler sitenin renkleridir. `option` JSON olarak gömülür: içine işlev yazılamaz, etiket biçimi için `'{value} mA'` gibi kalıplar kullanılır. Türler: `line`, `bar`, `pie`, `scatter`.

```mdx
import Chart from '../../../components/visual/Chart.astro';

<Chart
  label="Akım ile ileri gerilim: akım arttıkça gerilim 1,9 V'tan 2,2 V'a çıkıyor."
  caption="İleri gerilim"
  height="20rem"
  option={{
    xAxis: { type: 'category', data: ['5', '10', '15', '20'], axisLabel: { formatter: '{value} mA' } },
    yAxis: { type: 'value', axisLabel: { formatter: '{value} V' } },
    series: [{ name: 'İleri gerilim', type: 'line', data: [1.96, 2.04, 2.11, 2.18] }],
  }}
/>
```

### YouTube

Sayfa açılırken YouTube'a istek gitmez; kapak siteden sunulur, tıklanınca `youtube-nocookie.com` oynatıcısı gelir. Video siteye yüklenmez.

```mdx
import YouTube from '../../../components/visual/YouTube.astro';

<YouTube id="<video-id>" title="Videonun adı" caption="…" start={0} />
```

### Markdown

GFM açık: tablolar, görev listeleri, dipnotlar, üstü çizili metin. Kod blokları sitenin renkleriyle renklendirilir; dil adı yazılır:

````mdx
```rust
fn main() {}
```
````

---

## 6. Parça kayıtları

Birden fazla projede geçen teknoloji ya da donanım parçası için `src/content/parts/<id>.yaml`. Her kayıt `/parts/<id>/` sayfası alır ve onu kullanan projeleri listeler. `id` dosya adıyla aynı olmalı. Ad ve tür iki dilde de **İngilizce** yazılır.

```yaml
id: rp2350b
name: RP2350B
type: microcontroller        # language, library, database, tool, microcontroller, sensor…
link: https://www.raspberrypi.com/products/rp2350/
datasheet: https://datasheets.raspberrypi.com/rp2350/rp2350-datasheet.pdf   # isteğe bağlı
```

Mevcut kayıtlar: `ls src/content/parts/`.

---

## 7. Dosya sınırları

- Tek dosya en fazla **25 MiB** (Cloudflare). Aşan dosya build'i durdurur.
- Video siteye konmaz, YouTube'dan gömülür.
- 3D modeller sıkıştırma hattından geçer; dokular en fazla 2048 px WebP olur.
- Ham dosya GitHub'ın 100 MB sınırını aşamaz.

---

## 8. Yayından önce kontrol listesi

- [ ] Klasör adı küçük harf ve tire; `ornek-` ile başlamıyor.
- [ ] `tr.mdx` ve `en.mdx` var; `summary` iki dilde de kısa ve anlaşılır.
- [ ] `status` doğru (fikirse `idea` / `planned`).
- [ ] `started` ≤ `updated`.
- [ ] Her görselde ve bileşende anlamlı bir `label` / alt metin var.
- [ ] Aynı sayfada hem Three.js (`Model`, `ThreeScene`) hem Babylon.js yok.
- [ ] Sayfaya özel düzen, yeni renk ya da süs animasyonu yok (PLAN bölüm 2).
- [ ] `npm run build` 0 hata, 0 uyarı.
- [ ] `npm run build && npm run preview` ile sayfa mobilde ve masaüstünde, açık ve koyu temada gözden geçirildi.

Ardından commit ve `main`'e push: Cloudflare Workers Builds siteyi kendisi yayımlar.
