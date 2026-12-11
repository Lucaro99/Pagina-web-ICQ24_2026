// Captura los cuadros de un slide animado con Chrome headless (protocolo DevTools, sin dependencias).
// Uso: node anim-capturar.js <Nombre> <ancho> <alto> <fps> <carpeta-salida>
// Requiere que el HTML incluya anim.js (se activa con ?anim).
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const [, , NAME, W, H, FPS, OUTDIR] = process.argv;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9300 + Math.floor(Math.random() * 500);
const url = 'file:///' + path.resolve(__dirname, NAME + '.html').replace(/\\/g, '/') + '?white&anim';
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'cap-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${prof}`, `--window-size=${W},${H}`, '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });

  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(250);
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch {}
  }
  if (!target) throw new Error('Chrome no respondió');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pend = new Map(); const waiters = [];
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    else if (m.method) waiters.filter(w => w.ev === m.method).forEach(w => w.r(m));
  });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const once = ev => new Promise(r => waiters.push({ ev, r }));
  const evalJs = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: false });
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url });
  await loaded;
  for (let i = 0; i < 100 && !(await evalJs('!!window.__ready')); i++) await sleep(100);
  await sleep(400);

  const total = await evalJs('window.__total');
  const step = 1000 / +FPS;
  const n = Math.round(total / step);
  for (let f = 0; f < n; f++) {
    await evalJs(`new Promise(r => { __seek(${f * step}); requestAnimationFrame(() => requestAnimationFrame(r)); })`);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUTDIR, String(f).padStart(4, '0') + '.png'), Buffer.from(shot.result.data, 'base64'));
  }
  console.log(NAME, n, 'cuadros a', FPS, 'fps');
  ws.close(); chrome.kill();
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
})().catch(e => { console.error(e); process.exit(1); });
