// KiCanvas'ı sabit bir sürümde public/vendor/kicanvas/ altına koyar.
//
// KiCanvas npm'de yayımlanmıyor ve sürüm etiketi yok; tek dağıtım kicanvas.org'daki
// derlenmiş dosya. Bu betik o dosyayı indirir, sha256'sını sabitle karşılaştırır,
// Google Fonts bağlantısını çıkarır (fontlar kendi sunucumuzdan gelir) ve
// kullandığı ikonları içeren küçük bir Material Symbols alt kümesini indirir.
//
// Build sırasında çalışmaz; yalnızca KiCanvas bilinçli olarak güncellenirken:
//   node scripts/vendor-kicanvas.mjs
// Güncelleme: kicanvas.org dosyası değişince sha256 uyuşmaz ve betik durur.
// Yeni dosyanın hangi commit'e karşılık geldiğini kontrol et, COMMIT ve SHA256'yı
// güncelle, sonra src/components/visual/KiCad.astro içindeki dosya adını değiştir.

import { createHash } from 'node:crypto';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';

const COMMIT = 'b031159eb74aaa7eef2b026fd85d35bc05ff2095';
const SHA256 = 'ca910f25276c3efb9aacb3a5d6341d4d9af4736d4c875fb0440d2cc856865ab7';
const BUNDLE_URL = 'https://kicanvas.org/kicanvas/kicanvas.js';
const LICENSE_URL = `https://raw.githubusercontent.com/theacodes/kicanvas/${COMMIT}/LICENSE.md`;
const OUT = new URL('../public/vendor/kicanvas/', import.meta.url);
const short = COMMIT.slice(0, 8);

const fail = (msg) => {
  console.error(`vendor-kicanvas: ${msg}`);
  process.exit(1);
};

async function get(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) fail(`${url} → HTTP ${res.status}`);
  return res;
}

const sha = (buf) => createHash('sha256').update(buf).digest('hex');

/** `from` metninin tam bir kez geçtiğini doğrulayıp `to` ile değiştirir. */
function replaceOnce(src, from, to, what) {
  const count = src.split(from).length - 1;
  if (count !== 1) fail(`${what}: ${count} eşleşme bulundu, 1 bekleniyordu`);
  return src.replace(from, () => to);
}

// 1. Paket
const raw = Buffer.from(await (await get(BUNDLE_URL)).arrayBuffer());
if (sha(raw) !== SHA256) {
  fail(`kicanvas.js değişmiş (sha256 ${sha(raw)}). Sabitleri bilinçli olarak güncelle.`);
}
let js = raw.toString('utf8');

// 2. Yamalar
const link = /document\.body\.appendChild\(f`<link[^`]*fonts\.googleapis\.com[^`]*`\);/.exec(js);
if (!link) fail('Google Fonts bağlantısı bulunamadı; paket yapısı değişmiş olabilir');
js = replaceOnce(js, link[0], '', 'Google Fonts bağlantısı');
js = replaceOnce(js, '"Nunito", ui-rounded', 'var(--font-sans), ui-rounded', 'Nunito');
// Şablon motoru değerleri önce `$$:0:$$` yer tutucusuyla yazıp belgeye alıyor; <use href>
// o anda bu adresi istiyor ve 404 alıyor. Değer KiCanvas'ın kendi blob: adresi olduğundan
// Literal (fr) olarak doğrudan şablona yazılır.
js = replaceOnce(js, '<use xlink:href="${r}" />', '<use xlink:href="${new fr(r)}" />', 'ikon sprite adresi');
// <kicanvas-embed theme> niteliği görüntüleyiciye iletilmiyor; tema her zaman KiCanvas
// tercihlerinden (localStorage) gelir. Varsayılanı witchhazel yerine kicad yapılır
// (PLAN: iki site temasında da KiCad renkleri). Ziyaretçi ayarlardan değiştirebilir.
js = replaceOnce(js, 'Xe={default:Gi,', 'Xe={default:Wn,', 'varsayılan tema');
if (!/Wn=Xo;/.test(js) || !/var Xo=\{name:"kicad"/.test(js)) fail('Wn kicad teması değil; paket yapısı değişmiş');
// WebGL çizici (PCB) clearColor'ı yalnızca kurulumda, henüz varsayılan siyahken ayarlıyor;
// tema arka planı sonra yalnızca canvas'ın CSS rengine yazılıyor ve görünmüyor. Her
// temizlemede tema rengi kullanılır (kicad: rgb(0, 16, 35); saf siyah zemin yok).
js = replaceOnce(
  js,
  'this.update_canvas_size(),this.gl.clear(this.gl.COLOR_BUFFER_BIT|this.gl.DEPTH_BUFFER_BIT)}',
  'this.update_canvas_size(),this.gl.clearColor(...this.background_color.to_array()),this.gl.clear(this.gl.COLOR_BUFFER_BIT|this.gl.DEPTH_BUFFER_BIT)}',
  'PCB arka plan rengi',
);
// Görüntüleyici her belgeyi sayfaya sığdırarak açıyor; PCB'de kart, A4 çizim çerçevesinin
// ortasında küçücük kalıyor. Kart çizgisi (Edge.Cuts) varsa KiCad gibi karta sığdırılır.
js = replaceOnce(
  js,
  'this.zoom_to_page(),this.resolve_loaded(!0)',
  '(this.zoom_to_board&&this.layers.by_name("Edge.Cuts")?.bbox?.w>0?this.zoom_to_board():this.zoom_to_page()),this.resolve_loaded(!0)',
  'PCB ilk yakınlaştırma',
);
// kc-ui-button başlığı (title) dış öğede kalıyor; içteki <button>'ın erişilebilir adı yok
// (yalnızca SVG ikonlu düğmeler: sayfaya ve seçime yakınlaştır). Başlık aria-label olur.
js = replaceOnce(
  js,
  'initialContentCallback(){this.variant&&this.button.classList.add(this.variant),this.button.disabled=this.disabled}',
  'initialContentCallback(){this.variant&&this.button.classList.add(this.variant),this.button.disabled=this.disabled,this.title&&this.button.setAttribute("aria-label",this.title)}',
  'düğme erişilebilir adı',
);
if (/googleapis|gstatic/.test(js)) fail('yamadan sonra Google adresi kaldı');

// 3. İkonlar: paketin kullandığı ligatür adları
const icons = [
  ...new Set([
    ...[...js.matchAll(/<kc-ui-icon[^>]*>\s*([a-z_]+)\s*<\/kc-ui-icon>/g)].map((m) => m[1]),
    ...[...js.matchAll(/icon="([a-z_]+)"/g)].map((m) => m[1]),
  ]),
].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
if (icons.length < 10) fail(`yalnızca ${icons.length} ikon bulundu; paket yapısı değişmiş olabilir`);

const css = await (
  await get(
    'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@48,400,0,0' +
      `&icon_names=${icons.join(',')}&display=block`,
    // woff2 dönmesi için güncel bir tarayıcı kimliği gerekir
    { headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36' } },
  )
).text();
const fontUrl = /url\((https:[^)]+)\) format\('woff2'\)/.exec(css)?.[1];
if (!fontUrl) fail('ikon yazı tipi adresi bulunamadı');
const font = Buffer.from(await (await get(fontUrl)).arrayBuffer());

// 4. Yaz
const license = await (await get(LICENSE_URL)).text();
await mkdir(OUT, { recursive: true });
for (const f of await readdir(OUT)) await rm(new URL(f, OUT));

const jsName = `kicanvas-${short}.js`;
const fontName = `material-symbols-${short}.woff2`;
await writeFile(new URL(jsName, OUT), js);
await writeFile(new URL(fontName, OUT), font);
await writeFile(new URL('LICENSE.md', OUT), license);
await writeFile(
  new URL('SOURCES.md', OUT),
  `# KiCanvas (kopya)

Bu klasör \`scripts/vendor-kicanvas.mjs\` ile oluşturulur, elle düzenlenmez.

- KiCanvas: ${BUNDLE_URL}, depo commit'i ${COMMIT}. MIT lisansı, bkz. LICENSE.md.
  - Özgün sha256: ${SHA256}
  - Yamalar: Google Fonts bağlantısı çıkarıldı; Nunito yerine \`var(--font-sans)\`; ikon sprite adresi yer tutucusuz yazıldı (404 isteği); varsayılan tema kicad; PCB arka planı tema renginde; PCB karta sığdırılarak açılır; düğmelere erişilebilir ad.
  - Yamalı sha256: ${sha(Buffer.from(js))}
- ${fontName}: Material Symbols Outlined (Google, Apache 2.0), yalnızca şu ikonlar:
  ${icons.join(', ')}
`,
);

console.log(`${jsName} (${(js.length / 1024).toFixed(0)} KiB), ${fontName} (${(font.length / 1024).toFixed(1)} KiB), ${icons.length} ikon`);
