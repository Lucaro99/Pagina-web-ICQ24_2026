// Renderiza heroes y cierres a webp en Assets/<Página>/.  Uso: node render-soluciones.js <ruta sharp>
const { execFileSync } = require('child_process');
const sharp = require(process.argv[2]);
const LIST = [['02 - Automatizacion e IA', 'Automatizacion'], ['03 - Analitica y Optimizacion', 'Analitica'], ['04 - ITSM y Help Desk', 'ITSM']];
(async () => {
  for (const [page, suf] of LIST) for (const [name, w, h] of [[`Hero_${suf}`, 1920, 1070], [`Cierre_${suf}`, 1400, 1110]]) {
    execFileSync('sh', ['render.sh', name, w, h], { cwd: __dirname });
    const r = await sharp(`${__dirname}/../render/${name}.png`).webp({ quality: 84 }).toFile(`${__dirname}/../../${page}/Assets/${name}.webp`);
    console.log(page, name, r.width + 'x' + r.height, Math.round(r.size / 1024) + 'KB');
  }
})();
