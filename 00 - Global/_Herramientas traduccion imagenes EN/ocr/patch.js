// Replaces Spanish text baked into an image with English text (Montserrat), using OCR boxes.
// node patch.js <key> <src-image> <scale> <out.webp>
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const sharp = require('C:/Users/luisa/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const [, , KEY, SRC, SC, OUT] = process.argv;
const DIR = __dirname;
const spec = JSON.parse(fs.readFileSync(path.join(DIR, 'spec.json'), 'utf8'))[KEY];
const ICON = /^(C\)|@|e|Q|III|O,?|«e)$/;
const raw = fs.readFileSync(path.join(DIR, KEY + '.tsv'), 'utf8').split(/\r?\n/).filter(Boolean);
const ang = raw[0].startsWith('ANGLE') ? (parseFloat(raw[0].split('\t')[1]) || 0) * Math.PI / 180 : 0;
let IW, IH; // filled in before use
const lines = () => raw.filter(l => !l.startsWith('ANGLE')).map(l => {
  const [text, w] = l.split('\t');
  let words = (w || '').split('|').filter(Boolean).map(s => {
    const p = s.split(',').map(Number); let [x0, y0, x1, y1] = p.slice(0, 4).map(v => v / SC);
    if (ang) { // OCR deskewed the image: rotate the word center back into the original frame
      const cx = (x0 + x1) / 2 - IW / 2, cy = (y0 + y1) / 2 - IH / 2, c = Math.cos(ang), sn = Math.sin(ang);
      const nx = cx * c - cy * sn + IW / 2, ny = cx * sn + cy * c + IH / 2;
      const w0 = x1 - x0, h0 = Math.max((y1 - y0) * 0.6, (y1 - y0) - w0 * Math.abs(sn));
      x0 = nx - w0 / 2; x1 = nx + w0 / 2; y0 = ny - h0 / 2; y1 = ny + h0 / 2;
    }
    return { x0, y0, x1, y1, t: s.split(',').slice(4).join(',') };
  });
  return { text, words };
});
const items = [];
const used = new Set();
const buildItems = LINES => { for (const [es, en0] of Object.entries(spec)) {
  if (es.startsWith('@')) { // manual box: "@x0,y0,x1,y1|texto en español" in original pixels
    const [bx, esT] = es.slice(1).split('|'); const [x0, y0, x1, y1] = bx.split(',').map(Number);
    items.push({ es: esT, en: en0.replace(/^\^/, ''), center: en0.startsWith('^'), x0, y0, x1, y1 }); continue;
  }
  const lns = LINES.filter(l => l.text === es);
  if (!lns.length) { console.log('  no encontrado en OCR:', es); continue; }
  for (const ln of lns) {
  let words = ln.words; if (words.length > 1 && ICON.test(words[0].t)) words = words.slice(1);
  const center = en0.startsWith('^'); const en = en0.replace(/^\^/, '');
  const b = { x0: Math.min(...words.map(w => w.x0)), y0: Math.min(...words.map(w => w.y0)), x1: Math.max(...words.map(w => w.x1)), y1: Math.max(...words.map(w => w.y1)) };
  items.push({ es: words.map(w => w.t).join(' '), en, center, ...b });
} } };

const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const png = await sharp(SRC).png().toBuffer();
  const meta = await sharp(SRC).metadata();
  IW = meta.width; IH = meta.height; buildItems(lines());
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet"></head>
<body style="margin:0;background:transparent"><canvas id="c"></canvas><script>
window.run = async (items, ang) => { window.ANG = ang;
  for (const w of [400,500,600,700,800]) await document.fonts.load(w + ' 40px Montserrat');
  const img = new Image(); img.src = 'data:image/png;base64,${png.toString('base64')}'; await img.decode();
  const c = document.getElementById('c'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const W = img.width, H = img.height, D = g.getImageData(0, 0, W, H).data;
  const px = (x, y) => { x = Math.max(0, Math.min(W - 1, x|0)); y = Math.max(0, Math.min(H - 1, y|0)); const i = (y * W + x) * 4; return [D[i], D[i+1], D[i+2], D[i+3]]; };
  const dist = (a, b) => Math.abs(a[0]-b[0]) + Math.abs(a[1]-b[1]) + Math.abs(a[2]-b[2]);
  const med = arr => { const o = [0,1,2,3].map(k => arr.map(p => p[k]).sort((a,b)=>a-b)[arr.length>>1]); return o; };
  const log = [];
  // pass 1: measure everything on the untouched image
  const plan = items.map(it0 => {
    const it = { ...it0 };
    // tighten the OCR box to the real glyph pixels
    { const e = Math.max(3, (it.y1 - it.y0) * 0.25), x0 = it.x0 - e, x1 = it.x1 + e, y0 = it.y0 - (window.ANG ? e : 1), y1 = it.y1 + (window.ANG ? e : 1);
      const r = []; for (let x = x0; x <= x1; x++) r.push(px(x, y0), px(x, y1)); for (let y = y0; y <= y1; y++) r.push(px(x0, y), px(x1, y));
      const b0 = med(r); let mx = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) mx = Math.max(mx, dist(px(x, y), b0));
      let a = 1e9, b = 1e9, cc = -1, d = -1;
      for (let y = y0 | 0; y < y1; y++) for (let x = x0 | 0; x < x1; x++) if (dist(px(x, y), b0) > mx * 0.45) { a = Math.min(a, x); b = Math.min(b, y); cc = Math.max(cc, x + 1); d = Math.max(d, y + 1); }
      if (cc > a && d > b && (d - b) > (it.y1 - it.y0) * 0.5) { it.x0 = a; it.y0 = b; it.x1 = cc; it.y1 = d; } }
    const h = it.y1 - it.y0, pad = Math.max(2, Math.round(h * 0.2));
    const ring = [];
    for (let x = it.x0 - pad - 2; x <= it.x1 + pad + 2; x += 1) { ring.push(px(x, it.y0 - pad - 1), px(x, it.y1 + pad + 1)); }
    for (let y = it.y0 - pad; y <= it.y1 + pad; y += 1) { ring.push(px(it.x0 - pad - 2, y), px(it.x1 + pad + 2, y)); }
    const bg = med(ring);
    const inside = []; for (let y = it.y0; y < it.y1; y++) for (let x = it.x0; x < it.x1; x++) inside.push(px(x, y));
    const sorted = inside.map(p => [dist(p, bg), p]).sort((a, b) => b[0] - a[0]);
    const top = sorted.slice(0, Math.max(1, sorted.length * 0.06 | 0)).map(s => s[1]);
    const fg = med(top);
    const ink = sorted.filter(s => s[0] > dist(fg, bg) * 0.5).length / inside.length;
    // font size from the Spanish string's real glyph bounds
    let weight = ink > 0.30 ? 700 : ink > 0.22 ? 600 : 500;
    g.font = weight + ' 100px Montserrat';
    const m = g.measureText(it.es);
    const size = h / ((m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 100);
    const asc = m.actualBoundingBoxAscent * size / 100;
    // horizontal: match the Spanish width to pick weight more precisely
    weight = it.weight || (ink >= 0.33 ? 700 : ink >= 0.26 ? 600 : 500);
    g.font = weight + ' ' + size + 'px Montserrat';
    let fs = size, enW = g.measureText(it.en).width; const esW = it.x1 - it.x0;
    const maxW = Math.max(esW * 1.25, esW + h * 2);
    if (enW > maxW) { fs = size * maxW / enW; g.font = weight + ' ' + fs + 'px Montserrat'; enW = g.measureText(it.en).width; }
    const base = it.y0 + asc;
    const left = it.center ? (it.x0 + it.x1) / 2 - enW / 2 : it.x0;
    const rx0 = Math.min(it.x0, left) - pad, rx1 = Math.max(it.x1, left + enW) + pad;
    log.push(it.en + ' | ' + weight + ' ' + fs.toFixed(1) + 'px ink=' + ink.toFixed(2) + ' bg=' + bg.slice(0,3) + ' fg=' + fg.slice(0,3));
    return { it, bg, fg, weight, fs, base, left, rx0, ry0: it.y0 - pad, rx1, ry1: it.y1 + pad };
  });
  for (const p of plan) { g.fillStyle = 'rgba(' + p.bg.slice(0,3).join(',') + ',' + (p.bg[3] / 255) + ')'; g.fillRect(p.rx0, p.ry0, p.rx1 - p.rx0, p.ry1 - p.ry0); }
  for (const p of plan) { g.font = p.weight + ' ' + p.fs + 'px Montserrat'; g.fillStyle = 'rgb(' + p.fg.slice(0,3).join(',') + ')'; g.textBaseline = 'alphabetic'; g.fillText(p.it.en, p.left, p.base); }
  return { log, data: c.toDataURL('image/png') };
};
window.__ready = true;
</script></body></html>`;
  const tmpHtml = path.join(os.tmpdir(), 'patch-' + KEY + '.html'); fs.writeFileSync(tmpHtml, html);
  const PORT = 9500 + Math.floor(Math.random() * 400);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-'));
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch {} }
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pend = new Map(); ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result;
  await send('Page.navigate', { url: 'file:///' + tmpHtml.replace(/\\/g, '/') });
  for (let i = 0; i < 100; i++) { await sleep(150); const r = await ev('!!window.__ready'); if (r.result && r.result.value) break; }
  const r = await ev('run(' + JSON.stringify(items) + ',' + (ang ? 1 : 0) + ')');
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500));
  const { log, data } = r.result.value;
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  await sharp(Buffer.from(data.split(',')[1], 'base64')).webp({ quality: 88 }).toFile(OUT);
  console.log(KEY, items.length, 'textos →', OUT); log.forEach(l => console.log('   ' + l));
  ws.close(); chrome.kill(); try { fs.rmSync(prof, { recursive: true, force: true }); fs.rmSync(tmpHtml); } catch {}
})().catch(e => { console.error(e); process.exit(1); });
