// Hoja de contacto: node montage.js <sharp> <salida.png> <img1> <img2> ... (3 columnas, 560 px c/u)
const [, , SHARP, OUT, ...imgs] = process.argv;
const sharp = require(SHARP);
(async () => {
  const W = 560, H = 440, G = 10, C = 3, R = Math.ceil(imgs.length / C);
  const comps = await Promise.all(imgs.map(async (f, i) => ({
    input: await sharp(f).resize(W, H, { fit: 'contain', background: '#fff' }).toBuffer(),
    left: G + (i % C) * (W + G), top: G + Math.floor(i / C) * (H + G),
  })));
  await sharp({ create: { width: C * (W + G) + G, height: R * (H + G) + G, channels: 3, background: '#cbd5e1' } })
    .composite(comps).png().toFile(OUT);
})();
