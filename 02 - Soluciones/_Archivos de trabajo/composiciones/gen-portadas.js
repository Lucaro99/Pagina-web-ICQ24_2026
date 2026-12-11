// Portadas SEO (2400x1260, formato de las portadas de Partners): título a la izquierda + hero de cada página.
// Uso: node gen-portadas.js <ruta sharp> <ruta Hero_Soluciones.webp>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const sharp = require(process.argv[2]);
const HERO_CC = process.argv[3];
const A = path.join(__dirname, '..', '..');

const LIST = [
  { name: 'Portada_SEO_Analitica', out: '03 - Analitica y Optimizacion/Assets/Portada SEO Analitica.jpg', hero: A + '/03 - Analitica y Optimizacion/Assets/Hero_Analitica.webp', l1: 'Analítica', l2: 'Operativa', size: 165 },
  { name: 'Portada_SEO_Automatizacion', out: '02 - Automatizacion e IA/Assets/Portada SEO Automatizacion.jpg', hero: A + '/02 - Automatizacion e IA/Assets/Hero_Automatizacion_IA.webp', l1: 'Automatización', l2: 'e IA', size: 106 },
  { name: 'Portada_SEO_ITSM', out: '04 - ITSM y Help Desk/Assets/Portada SEO ITSM.jpg', hero: A + '/04 - ITSM y Help Desk/Assets/Hero_ITSM.webp', l1: 'ITSM y', l2: 'Mesa de Ayuda', size: 112 },
  { name: 'Portada_SEO_ContactCenter', out: '01 - Contact Center y CX/Assets/Portada SEO Contact Center.jpg', hero: HERO_CC, l1: 'Contact Center', l2: 'y CX', size: 106 },
];

(async () => {
  for (const p of LIST) {
    const trimmed = await sharp(p.hero).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 12 }).png().toBuffer();
    const tm = await sharp(trimmed).metadata();
    const HW = 1240, HH = Math.round(HW * tm.height / tm.width);
    console.log(p.name, 'recorte', tm.width + 'x' + tm.height, '->', HW + 'x' + HH);
    const heroB64 = 'data:image/png;base64,' + trimmed.toString('base64');
    const html = `<!doctype html>
<html lang="es"><head><meta charset="UTF-8" />
<title>${p.name}</title>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@800;900&display=swap" rel="stylesheet" />
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  html, body { background:#fff; width:2400px; height:1260px; overflow:hidden; font-family:"Montserrat",sans-serif; -webkit-font-smoothing:antialiased; }
  .t { position:absolute; left:130px; top:0; bottom:0; width:1030px; display:flex; flex-direction:column; justify-content:center; font-weight:900; font-size:${p.size}px; line-height:1.08; letter-spacing:-.03em; }
  .t .a { color:#1a1f4b; white-space:nowrap; }
  .t .b { color:#0263e2; white-space:nowrap; }
  .h { position:absolute; left:1120px; top:${Math.round((1260 - HH) / 2)}px; width:${HW}px; }
</style></head>
<body>
  <div class="t"><span class="a">${p.l1}</span><span class="b">${p.l2}</span></div>
  <img class="h" src="${heroB64}" alt="" />
</body></html>`;
    fs.writeFileSync(path.join(__dirname, p.name + '.html'), html);
    execFileSync('sh', ['render.sh', p.name, '2400', '1260'], { cwd: __dirname });
    const dest = path.join(A, p.out);
    await sharp(path.join(__dirname, '..', 'render', p.name + '.png')).flatten({ background: '#ffffff' }).jpeg({ quality: 84, mozjpeg: true }).toFile(dest);
    const m = await sharp(dest).metadata();
    console.log(p.out, m.width + 'x' + m.height, Math.round(fs.statSync(dest).size / 1024) + 'KB');
  }
})();
