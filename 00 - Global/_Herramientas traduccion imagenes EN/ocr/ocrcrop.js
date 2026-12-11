// node ocrcrop.js key src x y w h up   -> OCR a zoomed crop and append lines (in prepared-scale coords) to key.tsv
const {execFileSync}=require('child_process');const fs=require('fs'),path=require('path');
const sharp=require('C:/Users/luisa/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const [,,K,SRC,X,Y,W,H,UP]=process.argv;const D=__dirname;
const SC=+fs.readFileSync(path.join(D,'scales.txt'),'utf8').split('\n').find(l=>l.startsWith(K+' ')).split(' ')[1];
(async()=>{const tmp=path.join(D,K+'_crop.png');
await sharp(SRC).extract({left:+X,top:+Y,width:+W,height:+H}).flatten({background:'#fff'}).resize(Math.round(W*UP),null,{kernel:'lanczos3'}).png().toFile(tmp);
const out=execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(D,'ocr.ps1'),'-Path',tmp],{encoding:'utf8'});
const ls=out.split(/\r?\n/).filter(Boolean);if(!ls[0].startsWith('ANGLE\t0')&&ls[0].startsWith('ANGLE'))console.log('  angulo',ls[0]);
const add=ls.filter(l=>!l.startsWith('ANGLE')).map(l=>{const [t,w]=l.split('\t');return t+'\t'+(w||'').split('|').filter(Boolean).map(s=>{const p=s.split(',');const c=p.slice(0,4).map(Number);
return [(+X+c[0]/UP)*SC,(+Y+c[1]/UP)*SC,(+X+c[2]/UP)*SC,(+Y+c[3]/UP)*SC].map(v=>Math.round(v)).join(',')+','+p.slice(4).join(',')}).join('|')});
fs.appendFileSync(path.join(D,K+'.tsv'),add.join('\n')+'\n');add.forEach(a=>console.log(a.split('\t')[0]));})();
