// Sıkıştırılmış modellerin (EXT_meshopt_compression, scripts/optimize-models.mjs) çözücüsü,
// pakete gömülü. model-viewer ve Babylon onu bir adresten klasik betik olarak yükler (global
// MeshoptDecoder) ve varsayılanları CDN'dir; burada aynı betik sayfa içinde bir blob adresi olur.
// Dosya ayrı sunulmaz: .cjs uzantısı sunucuda JavaScript türüyle gelmeyebilir.
// Paketin dışa aktarım haritası .cjs'i yalnızca require'a açtığı için yol doğrudan verilir;
// sürüm package.json'daki meshoptimizer'dır.
import code from '../../../node_modules/meshoptimizer/meshopt_decoder.cjs?raw';

let url: string | undefined;

export function meshoptDecoderUrl() {
  return (url ??= URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
}
