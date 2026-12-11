// node comp.js extract <list> <root> <out.json>
// node comp.js apply   <list> <root> <tr.json> [raw.json]   -> writes <Name>_EN.html next to each composition
const fs = require('fs'), path = require('path');
const [, , MODE, LIST, ROOT, J, RAW] = process.argv;
const G = {
  SOL: '02 - Soluciones/_Archivos de trabajo/composiciones',
  AN: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas Analytics/composiciones',
  ANF: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas Analytics Flujos/composiciones',
  CO: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas CRM-Omni/composiciones',
  WW: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas WFM-WFO/composiciones',
  FL: '03 - Plataformas/01 - Five9/_Archivos de trabajo/Propuestas Flujos/composiciones',
};
const BR = /\s*<br\s*\/?>\s*/gi;
const norm = t => t.replace(BR, '⏎').replace(/\s+/g, ' ').replace(/ ?⏎ ?/g, '⏎').trim();
const hasWord = t => /[A-Za-zÁÉÍÓÚáéíóúÑñ]{2}/.test(t);

// Splits the document into the part to translate (body without scripts/styles) and protected parts.
function segments(html) {
  const out = []; const re = /(<head[\s\S]*?<\/head>|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->)/gi;
  let last = 0, m;
  while ((m = re.exec(html))) { out.push({ t: html.slice(last, m.index), tr: true }); out.push({ t: m[0], tr: false }); last = re.lastIndex; }
  out.push({ t: html.slice(last), tr: true });
  return out;
}
// text runs: text between tags, where <br> counts as part of the text
const RUN = />((?:[^<]|<br\s*\/?>)+)</gi;
const ATTR = /(\s(?:placeholder|title|aria-label|alt)=")([^"]+)(")/g;

const lines = fs.readFileSync(LIST, 'utf8').split('\n').filter(Boolean).map(l => l.split('|'));
const file = (g, n) => path.join(ROOT, G[g], n + '.html');

if (MODE === 'extract') {
  const strs = {};
  for (const [g, n] of lines) {
    const f = file(g, n); if (!fs.existsSync(f)) { console.error('FALTA', f); continue; }
    for (const s of segments(fs.readFileSync(f, 'utf8'))) if (s.tr) {
      let m; RUN.lastIndex = 0; while ((m = RUN.exec(s.t))) { const t = norm(m[1]); if (t && hasWord(t)) strs[t] = 1; }
      ATTR.lastIndex = 0; while ((m = ATTR.exec(s.t))) if (hasWord(m[2])) strs[norm(m[2])] = 1;
    }
  }
  const o = {}; for (const k of Object.keys(strs).sort()) o[k] = '';
  fs.writeFileSync(J, JSON.stringify(o, null, 1)); console.log(Object.keys(o).length, 'textos');
} else {
  const T = JSON.parse(fs.readFileSync(J, 'utf8'));
  const R = RAW ? JSON.parse(fs.readFileSync(RAW, 'utf8')) : [];
  const missing = new Set();
  const tr = (raw) => {
    const t = norm(raw); if (!t || !hasWord(t)) return raw;
    if (!(t in T) || T[t] === '') { missing.add(t); return raw; }
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    return lead + T[t].replace(/⏎/g, '<br/>') + trail;
  };
  for (const [g, n] of lines) {
    const f = file(g, n); if (!fs.existsSync(f)) continue;
    let html = fs.readFileSync(f, 'utf8');
    for (const [a, b] of R) html = html.split(a).join(b);
    html = segments(html).map(s => !s.tr ? s.t : s.t.replace(RUN, (all, x) => '>' + tr(x) + '<').replace(ATTR, (all, a, x, c) => a + tr(x) + c)).join('');
    html = html.replace('<html lang="es">', '<html lang="en">');
    fs.writeFileSync(file(g, n + '_EN'), html);
  }
  if (missing.size) { console.log('SIN TRADUCIR:', missing.size); for (const m of missing) console.log('  ' + m); }
  else console.log('OK', lines.length, 'composiciones en inglés');
}
