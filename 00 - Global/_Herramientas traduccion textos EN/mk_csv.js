// Genera un CSV de traducciones de Odoo (Ajustes → Traducciones → Importar traducción)
// a partir de un "Textos en INGLES - X.txt".
// src = término EN (texto base de la vista, pegado desde el -Odoo-EN.xml), value = término ES.
// Uso: node mk_csv.js <txt> <xmlid de la vista> <salida.csv>
const fs = require('fs');
const [txt, xmlid, out] = process.argv.slice(2);
const t = fs.readFileSync(txt, 'utf8').replace(/\r\n/g, '\n');
const entries = [...t.matchAll(/^(\d{3})([^\n]*)\nES: (.*)\nEN: (.*)$/gm)];
const q = s => '"' + s.replace(/"/g, '""') + '"';
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const rows = new Map();
for (const [, num, note, es, en] of entries) {
  if (es.trim() === en.trim()) continue;
  let src = en.trim(), val = es.trim();
  // el -Odoo-EN.xml lleva "&#160;→" igual que el ES
  if (/ →$/.test(val)) src = src.replace(/[\s ]+→$/, '  →');
  const isAttr = /texto alternativo|lectores de pantalla/.test(note);
  const pairs = isAttr ? [[unesc(src), unesc(val)]] : [[src, val]];
  for (const [s, v] of pairs) rows.set(s, v);
}
let csv = 'module,type,name,res_id,src,value,comments\n';
const [mod] = xmlid.split('.');
for (const [s, v] of rows) csv += [q(mod), q('model_terms'), q('ir.ui.view,arch_db'), q(xmlid), q(s), q(v), q('')].join(',') + '\n';
fs.writeFileSync(out, csv, 'utf8');
console.log('filas', rows.size);
