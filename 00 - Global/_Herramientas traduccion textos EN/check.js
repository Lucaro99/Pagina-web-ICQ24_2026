const fs = require('fs');
const f = process.argv[2];
let x = fs.readFileSync(f, 'utf8');
let body = x.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
const attrs = [...body.matchAll(/\s(alt|title|placeholder|aria-label|value)="([^"]*)"/g)].map(m => m[1] + '="' + m[2] + '"');
const texts = body.replace(/<[^>]+>/g, '\n').split('\n').map(s => s.trim()).filter(Boolean);
const sp = /[áéíóúñ¿¡ÁÉÍÓÚÑ]|\b(de|la|las|los|tu|tus|con|para|una|del|y|nuestro|nuestras|conoce)\b/i;
for (const s of [...texts, ...attrs]) if (sp.test(s)) console.log('ES?', s.slice(0, 150));
// well-formedness: tag balance
const stack = [];
const voids = new Set(['br','img','input','meta','link','hr','source','path','circle','rect','line','polyline','polygon','stop','use','col','wbr','area','base','embed','param','track']);
let bad = 0;
for (const m of x.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<script[\s\S]*?<\/script>/g,'').replace(/<!--[\s\S]*?-->/g,'').matchAll(/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g)) {
  const [, close, name, , self] = m;
  if (self) continue;
  if (close) { const top = stack.pop(); if (top !== name) { bad++; if (bad < 5) console.log('mismatch', top, name); } }
  else if (!voids.has(name.toLowerCase())) stack.push(name);
}
console.log('open left:', stack.length, 'mismatches:', bad);
