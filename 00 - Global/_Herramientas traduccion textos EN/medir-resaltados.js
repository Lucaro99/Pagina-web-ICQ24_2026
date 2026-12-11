// Mide los párrafos con resaltados (<strong style="color:...">) de cada página, a ancho de escritorio.
// Uso: node medir-resaltados.js <salida.json> <pagina1.html> [pagina2.html ...]
const PW = 'C:/Users/luisa/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright';
const { chromium } = require(PW);
const fs = require('fs'), path = require('path');
let [out, ...pages] = process.argv.slice(2);
if (pages.length === 1 && pages[0].endsWith(".txt")) pages = fs.readFileSync(pages[0], "utf8").split(String.fromCharCode(10)).map(s => s.trim()).filter(Boolean);

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const res = {};
  for (const f of pages) {
    await page.goto('file:///' + path.resolve(f).replace(/\\/g, '/'), { waitUntil: 'load', timeout: 60000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    res[f] = await page.evaluate(() => {
      // resaltados: estilo en línea con color, o clases text-slate-900 / text-icqBlue
      const SEL = 'strong[style*="color"], strong.text-slate-900, strong.text-icqBlue';
      const colorOf = s => {
        const m = (s.getAttribute('style') || '').match(/color:\s*(#[0-9a-fA-F]{3,6})/);
        if (m) return m[1];
        if (s.classList.contains('text-icqBlue')) return '#0263e2';
        if (s.classList.contains('text-slate-900')) return '#0f172a';
        return '?';
      };
      const blocks = new Set();
      document.querySelectorAll(SEL).forEach(s => {
        let b = s.parentElement;
        while (b && getComputedStyle(b).display.startsWith('inline')) b = b.parentElement;
        blocks.add(b);
      });
      return [...blocks].map(b => {
        const shown = [];
        for (let a = b; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).display === "none") { shown.push([a, a.style.display]); a.style.display = "block"; }
        // forzar visible para medir (carruseles, acordeones)
        const r = document.createRange(); r.selectNodeContents(b);
        const rects = [...r.getClientRects()].filter(x => x.width > 1);
        const tops = [];
        rects.forEach(x => { if (!tops.some(t => Math.abs(t - x.top) < 4)) tops.push(x.top); });
        tops.sort((a, c) => a - c);
        // palabras del último renglón
        let lastWords = 0;
        if (tops.length) {
          const lastTop = tops[tops.length - 1];
          const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
          let n; const words = [];
          while ((n = walker.nextNode())) {
            const re = /\S+/g; let m;
            while ((m = re.exec(n.data))) {
              const rr = document.createRange(); rr.setStart(n, m.index); rr.setEnd(n, m.index + m[0].length);
              const rc = rr.getClientRects()[0];
              if (rc && Math.abs(rc.top - lastTop) < 4) words.push(m[0]);
            }
          }
          lastWords = words.length;
        }
        const strongs = [...b.querySelectorAll(SEL)];
        const colors = [...new Set(strongs.map(colorOf))];
        const total = b.textContent.replace(/\s+/g, ' ').trim();
        const boldLen = strongs.reduce((a, s) => a + s.textContent.replace(/\s+/g, ' ').trim().length, 0);
        shown.forEach(([a, d]) => a.style.display = d);
        const prev = strongs.map(st => { const t = (st.previousSibling && st.previousSibling.nodeType === 3) ? st.previousSibling.data.trim().split(/\s+/).pop() : ""; return t; });
        return {
          prev, hidden: shown.length > 0,
          tag: b.tagName.toLowerCase(), cls: b.className, visible: !!rects.length,
          lines: tops.length, lastWords, colors, boldPct: Math.round(100 * boldLen / total.length),
          strongs: strongs.map(s => s.textContent.replace(/\s+/g, ' ').trim()),
          text: total,
        };
      });
    });
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  await browser.close();
})();
