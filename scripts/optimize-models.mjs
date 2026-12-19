// 3D model hattı (PLAN §6 Faz 4 / Adım 5). `npm run dev` ve `npm run build`'den önce çalışır.
//
// src/ altındaki her ham `<ad>.glb` için yanına `<ad>.opt.glb` üretir (gitignore'da). Sayfalar
// yalnızca `.opt.glb`'yi içe aktarır: import glb from './assets/<ad>.opt.glb?url'
//
// Adımlar: tekrarları birleştir, örnekle, kaynak (weld), dikkatli sadeleştir, dokuları WebP'ye
// çevir (en fazla 2048 px), meshopt ile sıkıştır, kullanılmayanı at.
// - Draco ile gelen model çözülüp meshopt'a çevrilir: tarayıcıda yalnızca meshopt çözücüsü
//   (sitenin kendi kopyası) gerekir, Google/Babylon CDN'ine istek gitmez.
// - KTX2 dokular (KHR_texture_basisu) dönüştürülemez; böyle bir dosya hatayla durur.
// - Sonuç 25 MiB'ı (Cloudflare tek dosya sınırı) aşarsa dosya adıyla hata verir.
// Çıktı ham dosyadan yeniyse atlanır.
import { readdir, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { Logger, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRDracoMeshCompression } from '@gltf-transform/extensions';
import { dedup, instance, meshopt, prune, simplify, textureCompress, weld } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const ROOT = 'src';
const LIMIT = 25 * 1024 * 1024;
const MiB = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MiB`;

const raws = (await readdir(ROOT, { recursive: true }))
  .filter((f) => f.endsWith('.glb') && !f.endsWith('.opt.glb'))
  .map((f) => join(ROOT, f));

if (raws.length) {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  const io = new NodeIO()
    .setLogger(new Logger(Logger.Verbosity.WARN))
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': await draco3d.createDecoderModule(),
      'meshopt.decoder': MeshoptDecoder,
      'meshopt.encoder': MeshoptEncoder,
    });

  const errors = [];
  for (const raw of raws) {
    const out = raw.replace(/\.glb$/, '.opt.glb');
    const name = relative('.', out);
    const [src, dst] = await Promise.all([stat(raw), stat(out).catch(() => null)]);
    if (dst && dst.mtimeMs >= src.mtimeMs) {
      if (dst.size > LIMIT) errors.push(`${name}: ${MiB(dst.size)}`);
      continue;
    }

    const doc = await io.read(raw);
    const used = doc.getRoot().listExtensionsUsed().map((e) => e.extensionName);
    if (used.includes('KHR_texture_basisu')) {
      errors.push(`${relative('.', raw)}: KTX2 doku dönüştürülemez; dokuları PNG/JPEG olarak dışa aktar`);
      continue;
    }
    doc.createExtension(KHRDracoMeshCompression).dispose(); // Draco'dan çıkıp meshopt'a geç

    await doc.transform(
      dedup(),
      instance(),
      weld(),
      // Yalnızca görünmeyecek kadar küçük sapmaya izin ver: ince yollar ve yazılar bozulmasın.
      simplify({ simplifier: MeshoptSimplifier, ratio: 0.5, error: 0.0001 }),
      textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [2048, 2048] }),
      meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
      prune(),
    );
    await io.write(out, doc);

    const size = (await stat(out)).size;
    console.log(`[modeller] ${name}: ${MiB(src.size)} → ${MiB(size)}`);
    if (size > LIMIT) errors.push(`${name}: ${MiB(size)}`);
  }

  if (errors.length) {
    console.error(`[modeller] 25 MiB sınırı ya da desteklenmeyen biçim:\n  ${errors.join('\n  ')}`);
    process.exit(1);
  }
}
