// Site simgelerini logodan üretir (build'de çalışmaz; logo değişince elle: `node scripts/icons.mjs`).
// Kaynak: src/assets/brand/logo.svg (svgo ile küçültülmüş, üst verisi atılmış).
// - public/favicon.ico: 16, 32, 48 px (PNG gömülü ICO)
// - public/apple-touch-icon.png: 180 px; iOS saydam alanı siyaha boyadığı için açık tema zemini
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const svg = await readFile('src/assets/brand/logo.svg');
const png = (size, background) => {
  let img = sharp(svg, { density: 512 }).resize(size, size);
  if (background) img = img.flatten({ background });
  return img.png({ compressionLevel: 9 }).toBuffer();
};

// ICO: 6 baytlık başlık, her boyut için 16 baytlık kayıt, ardından PNG verileri.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(s)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2); // tür: simge
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  header.writeUInt8(size, at);
  header.writeUInt8(size, at + 1);
  header.writeUInt16LE(1, at + 4); // renk düzlemi
  header.writeUInt16LE(32, at + 6); // bit derinliği
  header.writeUInt32LE(images[i].length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
await writeFile('public/favicon.ico', Buffer.concat([header, ...images]));
await writeFile('public/apple-touch-icon.png', await png(180, '#eceef1')); // --color-bg (açık)
console.log('public/favicon.ico, public/apple-touch-icon.png');
