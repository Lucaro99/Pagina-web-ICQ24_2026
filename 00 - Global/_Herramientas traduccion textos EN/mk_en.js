const fs = require('fs');
const [txt, src, out] = process.argv.slice(2);
const t = fs.readFileSync(txt, 'utf8').replace(/\r\n/g, '\n');
const entries = [...t.matchAll(/^(\d{3})[^\n]*\nES: (.*)\nEN: (.*)$/gm)].map(m => [m[1], m[2], m[3]]);
let x = fs.readFileSync(src, 'utf8');
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const WS = '(?:\\s|&#160;|&nbsp;|\\u00a0)';
function tagPat(tag) {
  if (/^<\/\w+>$/.test(tag)) return esc(tag.slice(0, -1)) + '\\s*>';
  let selfClose = tag.endsWith('/>');
  let inner = tag.slice(1, selfClose ? -2 : -1).trim();
  let r = '<' + inner.split(/\s+/).map(esc).join('\\s+');
  if (selfClose) {
    const name = inner.split(/\s+/)[0];
    return r + '\\s*(?:/>|>\\s*</' + name + '\\s*>)';
  }
  return r + '\\s*>';
}
function pat(es) {
  return es.trim().split(/(<[^>]+>)/).map(p => {
    if (p.startsWith('<')) return tagPat(p);
    if (p === '') return '';
    const words = p.split(/[\s\u00a0]+/).filter(Boolean);
    if (!words.length) return WS + '+';
    const lead = /^[\s\u00a0]/.test(p) ? WS + '+' : '';
    const trail = /[\s\u00a0]$/.test(p) ? WS + '+' : '';
    return lead + words.map(esc).join(WS + '+') + trail;
  }).join('');
}
const missing = [];
let total = 0;
entries.sort((a, b) => b[1].length - a[1].length);
for (const [num, es, en] of entries) {
  if (es === en) continue;
  const p = pat(es);
  let n = 0;
  x = x.replace(new RegExp('(>\\s*)(' + p + ')(\\s*<)', 'g'), (m, a, body, c) => {
    n++;
    let e = en.trim();
    if (/>\s*<\/i/.test(body)) e = e.replace(/(<i [^>]*?)\s*\/>/g, '$1></i>');
    if (body.includes('&#160;')) e = e.replace(/\s+→$/, ' &#160;→');
    return a + e + c;
  });
  x = x.replace(new RegExp('(=")(' + p + ')(")', 'g'), (m, a, b, c) => { n++; return a + en.trim() + c; });
  if (!n) missing.push(num + ' | ' + es);
  total += n;
}
fs.writeFileSync(out, x);
console.log('entries', entries.length, 'replacements', total, 'missing', missing.length);
missing.forEach(m => console.log(m));
