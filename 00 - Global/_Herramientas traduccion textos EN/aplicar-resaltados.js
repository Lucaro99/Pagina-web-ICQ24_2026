// Aplica las reglas de resaltado (2026-12-07) a .html, -Odoo.xml y "Textos en INGLES" de cada página.
// Uso: node aplicar-resaltados.js <medida.json> <plan.json> [--dry]
// plan.json: { "<ruta html>": { "txt": "<ruta txt>", "xml": "<ruta xml>", "p": [ { "i": 0, "mode": "one|mix|none", "drop": [1] } ] } }
//   one  = un solo color (azul oscuro #0f172a; en fondo oscuro blanco #ffffff)
//   mix  = se mantienen los dos colores
//   none = se quita todo el resaltado del párrafo
//   drop = índices de resaltados que se quitan (para no tener párrafos casi enteros en negrita)
// En todos los modos, si justo antes del resaltado hay un artículo, entra al resaltado.
const fs = require('fs');
const [medidaF, planF, dry] = process.argv.slice(2);
const medida = JSON.parse(fs.readFileSync(medidaF, 'utf8'));
const plan = JSON.parse(fs.readFileSync(planF, 'utf8'));
const norm = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#160;| /g, ' ').replace(/\s+/g, ' ').trim();
// resaltado por estilo en línea (color:#...) o por clase (text-slate-900 / text-icqBlue)
const STRONG = /<strong (style|class)="([^"]*)"\s*>([\s\S]*?)<\/strong\s*>/g;
const ART_ES = /(^|[\s>(])(el|la|los|las|un|una|unos|unas)(\s+)$/i;
const ART_EN = /(^|[\s>(])(the|a|an)(\s+)$/i;
const report = [];

// op = { unwrap } | { color }
function applyOps(str, getOp, artRe) {
  let out = '', last = 0, m;
  STRONG.lastIndex = 0;
  const changes = [];
  let k = 0;
  while ((m = STRONG.exec(str))) {
    let before = str.slice(last, m.index);
    const op = getOp(norm(m[3]), k++);
    if (!op) { out += before + m[0]; last = STRONG.lastIndex; continue; }
    if (op.unwrap) { out += before + m[3]; changes.push('quitar: ' + norm(m[3])); last = STRONG.lastIndex; continue; }
    const attr = m[1]; let style = m[2], inner = m[3];
    const a = (out + before).match(artRe);
    if (a && before.length >= a[2].length + a[3].length) {
      before = before.slice(0, before.length - a[2].length - a[3].length);
      inner = a[2] + ' ' + inner;
      changes.push('artículo: ' + a[2] + ' ' + norm(m[3]));
    }
    if (op.color) {
      const ns = attr === 'style'
        ? style.replace(/color:\s*#[0-9a-fA-F]{3,6}/, 'color:' + op.color)
        : style.replace(/text-icqBlue|text-slate-900|text-white|text-blue-400/, op.color === '#ffffff' ? 'text-white' : 'text-slate-900');
      if (ns !== style) changes.push('color ' + op.color + ': ' + norm(m[3]));
      style = ns;
    }
    out += before + '<strong ' + attr + '="' + style + '">' + inner + '</strong>';
    last = STRONG.lastIndex;
  }
  return { text: out + str.slice(last), changes };
}

for (const [html, cfg] of Object.entries(plan)) {
  const blocks = medida[html];
  if (!blocks) { console.log('SIN MEDIDA', html); continue; }
  // mapa texto -> op
  const ops = new Map();
  // un mismo texto puede repetirse en párrafos distintos: las reglas se consumen en orden de aparición
  const setOp = (t, op) => { if (!ops.has(t)) ops.set(t, []); ops.get(t).push(op); };
  const getter = () => { const used = new Map(); return t => { const q = ops.get(t); if (!q) return null; const k = used.get(t) || 0; used.set(t, k + 1); return q[Math.min(k, q.length - 1)]; }; };
  for (const p of cfg.p) {
    const b = blocks[p.i];
    const dark = b.colors.some(c => /^#(ffffff|fff|60a5fa)$/i.test(c));
    b.strongs.forEach((s, j) => {
      const t = norm(s);
      if (p.mode === 'none' || (p.drop || []).includes(j)) setOp(t, { unwrap: true });
      else if (p.mode === 'one') setOp(t, { color: dark ? '#ffffff' : '#0f172a' });
      else setOp(t, { keep: true });
    });
  }
    for (const f of [html, cfg.xml]) {
    if (!f) continue;
    const src = fs.readFileSync(f, 'utf8');
    const r = applyOps(src, getter(), ART_ES);
    const missing = [...ops.keys()].filter(t => ![...src.matchAll(STRONG)].some(m => norm(m[3]) === t));
    report.push(`\n## ${f}\n  cambios: ${r.changes.length}` + (missing.length ? `\n  NO ENCONTRADOS: ${missing.join(' | ')}` : ''));
    if (f === html) report.push(r.changes.map(c => '   - ' + c).join('\n'));
    if (!dry) fs.writeFileSync(f, r.text);
  }
  if (cfg.txt) {
    const src = fs.readFileSync(cfg.txt, 'utf8');
    const nl = src.includes('\r\n') ? '\r\n' : '\n';
    const lines = src.split(/\r?\n/);
    let n = 0;
    const gTxt = getter();
    for (let i = 0; i < lines.length - 1; i++) {
      if (!lines[i].startsWith('ES: ') || !lines[i + 1].startsWith('EN: ')) continue;
      const esStrongs = [...lines[i].matchAll(STRONG)].map(m => norm(m[3]));
      if (!esStrongs.some(t => ops.has(t))) continue;
      const enCount = [...lines[i + 1].matchAll(STRONG)].length;
      if (enCount !== esStrongs.length) { report.push(`  TXT: distinto número de resaltados ES/EN en línea ${i + 1}`); continue; }
      const lineOps = esStrongs.map(t => gTxt(t));
      lines[i] = applyOps(lines[i], (t, k) => lineOps[k], ART_ES).text;
      lines[i + 1] = applyOps(lines[i + 1], (t, k) => lineOps[k], ART_EN).text;
      n++;
    }
    report.push(`  txt: ${n} entradas actualizadas (${cfg.txt.split('/').pop()})`);
    if (!dry) fs.writeFileSync(cfg.txt, lines.join(nl));
  }
}
console.log(report.join('\n'));
