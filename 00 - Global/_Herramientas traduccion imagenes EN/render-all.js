// node render-all.js <list> <root> [filtro]  -> renders every <Name>_EN composition into <page>/Assets/EN/<Name>_EN.(gif|webp)
const { execFile } = require('child_process');
const fs = require('fs'), path = require('path');
const SHARP = 'C:/Users/luisa/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp';
const sharp = require(SHARP);
const [, , LIST, ROOT0, FILTER] = process.argv; const ROOT = path.resolve(ROOT0);
const G = {
  SOL: '02 - Soluciones/_Archivos de trabajo/composiciones',
  AN: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas Analytics/composiciones',
  ANF: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas Analytics Flujos/composiciones',
  CO: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas CRM-Omni/composiciones',
  WW: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas WFM-WFO/composiciones',
  FL: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas Flujos/composiciones',
};
const run = (cmd, args, cwd) => new Promise((res, rej) => execFile(cmd, args, { cwd, maxBuffer: 1e8 }, (e, so, se) => e ? rej(new Error(se || e.message)) : res(so)));
const jobs = fs.readFileSync(LIST, 'utf8').split('\n').filter(Boolean).map(l => l.split('|')).filter(j => !FILTER || j[1].includes(FILTER));

async function job([g, n, kind, fps, page]) {
  const dir = path.join(ROOT, G[g]);
  const destDir = page === 'HOME' ? path.join(ROOT, '01 - Home/Asset/EN')
    : g === 'SOL' ? path.join(ROOT, '02 - Soluciones', page, 'Assets/EN')
    : path.join(ROOT, '03 - Plataformas/01 - Five9', page, 'Assets/EN');
  fs.mkdirSync(destDir, { recursive: true });
  const name = n + '_EN';
  if (kind === 'gif') {
    const tmp = path.join(dir, '../render/frames', name);
    fs.rmSync(tmp, { recursive: true, force: true });
    await run('node', ['anim-capturar.js', name, '1400', '1100', fps, tmp], dir);
    const out = path.join(destDir, name + '.gif');
    await run('node', ['anim-gif.js', SHARP, tmp, out, '800', fps], dir);
    fs.rmSync(tmp, { recursive: true, force: true });
    return out;
  }
  let [w, h] = kind.split(':')[1] === 'FORM' ? ['1200', '480'] : kind.split(':')[1].split('x');
  await run('sh', ['render.sh', name, w, h], dir);
  const outName = page === 'HOME' ? 'Form_Diagnostico_Eficiencia_EN.webp' : name + '.webp';
  const out = path.join(destDir, outName);
  await sharp(path.join(dir, '../render', name + '.png')).webp({ quality: 84 }).toFile(out);
  return out;
}

(async () => {
  let i = 0, ok = 0; const errs = [];
  const worker = async () => { while (i < jobs.length) { const j = jobs[i++]; try { const o = await job(j); ok++; console.log('OK', j[1]); } catch (e) { errs.push(j[1] + ': ' + e.message.slice(0, 300)); console.log('ERROR', j[1]); } } };
  await Promise.all([worker(), worker(), worker()]);
  console.log(`\n${ok}/${jobs.length} listas`); errs.forEach(e => console.log(e));
})();
