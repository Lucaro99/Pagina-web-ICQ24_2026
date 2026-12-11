// Arma un GIF animado liviano a partir de los cuadros PNG de anim-capturar.js.
// - Reduce cada cuadro al ancho final y lo aplana sobre blanco.
// - Une cuadros idénticos (las pausas cuestan casi nada).
// - Solo guarda el rectángulo que cambió respecto a lo que ya se ve en pantalla
//   (así los cambios lentos, como un desvanecido, no dejan restos), y dentro de él
//   los píxeles sin cambio van transparentes: comprimen casi a cero.
// - Cada rectángulo se cuantiza con sharp (libimagequant, paleta propia de 256 colores)
//   y se inserta en un único GIF89a con bucle infinito.
// Uso: node anim-gif.js <ruta sharp> <carpeta-cuadros> <salida.gif> <ancho> <fps> [dither]
const fs = require('fs');
const path = require('path');
const [, , SHARP, DIR, OUT, WIDTH, FPS, DITHER = '0'] = process.argv;
const sharp = require(SHARP);
const W = +WIDTH, CS = Math.round(100 / +FPS); // retardo por cuadro en centésimas
const TH = 3; // umbral de cambio por canal

// Lee un GIF de un solo cuadro producido por sharp: paleta, datos LZW e índice transparente
function parseGif(buf) {
  let p = 6;
  const packed = buf[p + 4]; p += 7;
  let gct = null, trans = -1;
  if (packed & 0x80) { const n = 3 * (1 << ((packed & 7) + 1)); gct = { bits: packed & 7, data: buf.subarray(p, p + n) }; p += n; }
  while (p < buf.length) {
    const b = buf[p];
    if (b === 0x21) {
      if (buf[p + 1] === 0xF9 && (buf[p + 3] & 1)) trans = buf[p + 6];
      p += 2; while (buf[p] !== 0) p += buf[p] + 1; p++;
    } else if (b === 0x2C) {
      const ipacked = buf[p + 9]; p += 10;
      let pal = gct;
      if (ipacked & 0x80) { const n = 3 * (1 << ((ipacked & 7) + 1)); pal = { bits: ipacked & 7, data: buf.subarray(p, p + n) }; p += n; }
      const start = p; p++; // tamaño mínimo de código LZW
      while (buf[p] !== 0) p += buf[p] + 1; p++;
      return { pal, lzw: buf.subarray(start, p), trans };
    } else break;
  }
  throw new Error('GIF sin imagen');
}
const u16 = n => Buffer.from([n & 255, n >> 8]);

(async () => {
  const files = fs.readdirSync(DIR).filter(f => f.endsWith('.png')).sort();
  let H, shown = null; const frames = [];
  for (const [fi, f] of files.entries()) {
    const th = fi === files.length - 1 ? 0 : TH; // el último cuadro queda exacto (sin restos)
    const { data, info } = await sharp(path.join(DIR, f)).flatten({ background: '#ffffff' })
      .resize(W, null, { kernel: 'lanczos3' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    H = info.height;
    if (!shown) { frames.push({ x: 0, y: 0, w: W, h: H, raw: data, mask: null, delay: CS }); shown = Buffer.from(data); continue; }
    // Píxeles que cambiaron frente a lo que ya se ve en pantalla
    const mask = new Uint8Array(W * H);
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = y * W + x, i = k * 3;
      if (Math.abs(data[i] - shown[i]) > th || Math.abs(data[i + 1] - shown[i + 1]) > th || Math.abs(data[i + 2] - shown[i + 2]) > th) {
        mask[k] = 1; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    if (x1 < 0) { frames[frames.length - 1].delay += CS; continue; }
    frames.push({ x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, raw: data, mask, delay: CS });
    for (let k = 0; k < W * H; k++) if (mask[k]) { shown[k * 3] = data[k * 3]; shown[k * 3 + 1] = data[k * 3 + 1]; shown[k * 3 + 2] = data[k * 3 + 2]; }
  }

  const parts = [Buffer.from('GIF89a'), u16(W), u16(H), Buffer.from([0x70, 0, 0]),
    Buffer.from([0x21, 0xFF, 0x0B]), Buffer.from('NETSCAPE2.0'), Buffer.from([3, 1, 0, 0, 0])];
  for (const fr of frames) {
    const rgba = Buffer.alloc(fr.w * fr.h * 4);
    for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) {
      const k = (fr.y + y) * W + fr.x + x, o = (y * fr.w + x) * 4;
      if (fr.mask && !fr.mask[k]) continue; // transparente: se conserva lo anterior
      rgba[o] = fr.raw[k * 3]; rgba[o + 1] = fr.raw[k * 3 + 1]; rgba[o + 2] = fr.raw[k * 3 + 2]; rgba[o + 3] = 255;
    }
    const crop = await sharp(rgba, { raw: { width: fr.w, height: fr.h, channels: 4 } })
      .gif({ colours: 256, effort: 10, dither: parseFloat(DITHER) }).toBuffer();
    const { pal, lzw, trans } = parseGif(crop);
    if (process.env.DEBUG) console.log(fr.x, fr.y, fr.w, fr.h, Math.round(crop.length / 1024) + 'KB');
    // disposición 1 (conservar) + índice transparente si lo hay
    parts.push(Buffer.from([0x21, 0xF9, 0x04, 0x04 | (trans >= 0 ? 1 : 0)]), u16(fr.delay), Buffer.from([Math.max(trans, 0), 0]));
    parts.push(Buffer.from([0x2C]), u16(fr.x), u16(fr.y), u16(fr.w), u16(fr.h), Buffer.from([0x80 | pal.bits]), pal.data, lzw);
  }
  parts.push(Buffer.from([0x3B]));
  const out = Buffer.concat(parts);
  fs.writeFileSync(OUT, out);
  const dur = frames.reduce((a, f) => a + f.delay, 0) / 100;
  console.log(path.basename(OUT), `${W}x${H}`, frames.length, 'cuadros', dur + ' s', Math.round(out.length / 1024) + ' KB');
})().catch(e => { console.error(e); process.exit(1); });
