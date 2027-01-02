import fs from 'fs';import * as mupdf from 'mupdf';import {fileOf} from './lines.mjs';
const W='C:/pyq-source/site/pyq/',J=JSON.parse(fs.readFileSync(W+'papers.json')),R='C:/pyq-source/src/rep/';
const open=f=>mupdf.Document.openDocument(fs.readFileSync(f),'application/pdf'),lines=(d,i)=>{const o=[];for(const b of JSON.parse(d.loadPage(i).toStructuredText().asJSON()).blocks)for(const l of b.lines||[])o.push([l.bbox.y+l.bbox.h/2,l.text]);return o},tok=s=>s.toLowerCase().normalize('NFC').split(/[^\p{L}\p{M}\p{N}]+/u).filter(x=>x.length>2);
for(const c of new Set(J.papers.map(p=>p.c))){const f=W+c+'.json',D=JSON.parse(fs.readFileSync(f));for(const p of J.papers.filter(p=>p.c==c&&/zip$/.test(p.f)&&J.keys[p.a])){const d=open(fileOf(p.id)),r=open(R+p.a+'.pdf'),n=r.countPages(),T=[...Array(n)].map((_,i)=>new Set(tok(lines(r,i).map(x=>x[1]).join(' ')))),L={};let ok=0,bad=[],gap={};
for(const q of D.p[p.id].q){const w=[...new Set(q[6].flatMap(([pg,a,b])=>(L[pg]??=lines(d,pg-1)).filter(l=>l[0]>=a&&l[0]<=b).flatMap(l=>tok(l[1]))))].slice(0,40),k=q[7][0]?q[7][0][0]:0;let best=0,at=0;for(let i=k?Math.max(1,k-7):1;i<=(k?k:n);i++){const s=w.filter(x=>T[i-1].has(x)).length/(w.length||1);if(s>best+.06||(s>best&&!at)){best=s;at=i}}
if(best>=.6&&w.length>3){q[9]=at;ok++;const g=k-at;gap[g]=(gap[g]||0)+1}else{q[9]=k||1;bad.push(q[0]+':'+best.toFixed(2)+'/'+w.length)}}
console.log(p.id,n+'p',ok+'/'+D.p[p.id].q.length,JSON.stringify(gap),bad.slice(0,7).join(' '))}
fs.writeFileSync(f,JSON.stringify(D))}
