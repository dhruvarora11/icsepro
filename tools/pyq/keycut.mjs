// official answers: node keycut.mjs  -> cuts/keys.json, cuts/banks.json
import fs from 'fs';import {pages,units,CODE} from './cut.mjs';
import {parseRows,read} from 'file:///C:/pyq-source/report/04%20Calculations/parse.mjs';
const SC=1.5,K=l=>l.p*1e4+l.y;
function prep(id){const P=pages(id);for(const g of P){g.top=15;g.bot=g.H-36;for(const l of g.L){if(l.y<46&&l.h<30&&/20\d\d|ICSE|Class X|^Physics|^Chem|^Bio|^Math/.test(l.t))g.top=Math.max(g.top,l.y+Math.min(l.h,15));if(l.y>g.H-75&&/^\d{1,3}$|^Page|©|SPECIMEN/.test(l.t))g.bot=Math.min(g.bot,l.y-1)}}
 if(id[0]=='R')for(const g of P){const tl=g.L.filter(l=>l.h<30&&l.x<545&&l.x>45&&l.y<g.H-44&&!/^\d{1,3}$/.test(l.t)).map(l=>l.y+l.h);g.bot=Math.min(g.bot,g.H-34,Math.max(g.H-54,...tl.map(y=>y+3)));const w=g.st,a=Math.round(50*SC),b=Math.min(g.w,Math.round(545*SC));g.row=new Uint16Array(g.h);for(let y=0;y<g.h;y++){let c=0;for(let x=a;x<b;x++)if(g.px[y*w+x]<225)c++;g.row[y]=c;g.ink[y]=c>255?255:c}}
 const all=P.flatMap(g=>g.L.filter(l=>l.y>=g.top-3&&l.y<g.bot).map(l=>({...l,p:g.p})));
 const lo=g=>g.row?0:2;const clip=(g,a,b)=>{let i=Math.max(0,Math.round(a*SC)),j=Math.min(g.h-1,Math.round(b*SC));while(i<j&&!g.ink[i])i++;while(j>i&&!g.ink[j])j--;return j-i<5?null:[g.p,Math.round((i/SC-lo(g))*10)/10,Math.round((j/SC+(g.row?.6:2.5))*10)/10]};
 const top=(g,y)=>{if(g.row){let b=-1,m=520;for(let r=Math.max(0,Math.round((y-3-13)*SC));r<=Math.round((y-3+5)*SC);r++)if(g.row[r]>m){b=r}if(b>=0)return (b+.5)/SC}let r=Math.round(y*SC);for(let k=0;k<16&&r>1;k++,r--)if(!g.ink[r]&&!g.ink[r-1])return r/SC;return y-1};
 const span=(s,e)=>{const c=[];for(let p=s.p;p<=(e?e.p:P.length);p++){const g=P[p-1],a=p==s.p?top(g,s.y+3):g.top,b=e&&p==e.p?top(g,e.y+3):g.bot;if(b-a>4){const k=clip(g,a,b);if(k)c.push(k)}}return c};
 const x0=Math.min(...P.slice(4).map(g=>g.x0).filter(x=>x<200)),x1=Math.max(...P.slice(4).map(g=>g.x1));
 return {P,all,span,x:id[0]=='R'?[50,Math.min(571,Math.max(545,...P.slice(3).flatMap(g=>g.L.filter(l=>l.h<30&&l.x<560&&l.t.length>12).map(l=>Math.round(l.x+l.w+4)))))]:[Math.max(0,Math.round(x0-3)),Math.round(x1+3)]}}
function marks(seg,us,e,span,start){const pos=[];let at=-1;for(const u of us){if(!u.k)continue;const ok=l=>{const m=l.t.replace(/\s/g,'').match(/^\(?([a-z]+)[\)\.]/i);return m&&m[1].toLowerCase()==u.k&&l.x<(u.rom?112:100)};let i=seg.findIndex((l,i)=>i>at&&ok(l));if(i>=0){at=i;pos.push({id:u.id,...seg[i]})}}
 // a mark with nothing but space above it on the line keeps the tallest line beside it
 for(const a of pos){const near=seg.filter(l=>l.p==a.p&&l!==a&&l.y<a.y&&l.y>a.y-14&&l.y+l.h>a.y+6&&l.h<30);if(near.length)a.y=Math.min(a.y,...near.map(l=>l.y))}
 const o={};pos.forEach((a,i)=>o[a.id]=span(a,pos[i+1]||e));return o}
const KEYS={},rep=[];
const arg=process.argv[2];for(const [s,c] of Object.entries(CODE)){if(!arg.split(',').includes(s))continue;const {rows}=parseRows(read(`rows/${s}.txt`));
 for(const y of ['2023','2024','2025','2026','S2026','S2027']){const spec=y[0]=='S',id=spec?y+'_'+c:'R'+y+'_'+c;if(id=='R2024_051')continue;if(!spec&&!fs.existsSync(`../src/rep/${id}.pdf`))continue;
 const R=rows.filter(r=>r.paper==y);if(!R.length){rep.push(id+' no rows');continue}
 const U=units(R),{P,all,span,x}=prep(id);const clips={},whole={};
 const qs=all.filter(l=>/^(Question|प्रश्न|QUESTION|Answer) ?\d+/i.test(l.t)).map(l=>({...l,q:+l.t.match(/\d+/)[0]}));
 let sec=[];
 if(spec){const a=all.find(l=>l.p>6&&/MARKING SCHEME|ANSWER KEY/i.test(l.t));if(a){const Q=qs.filter(l=>K(l)>K(a));sec=Q.map((q,i)=>({q:q.q,s:{p:q.p,y:q.y+q.h-2},e:Q[i+1]}))}}
 else{const H=all.filter(l=>/^MARKING SCHE/.test(l.t)&&l.t.length<22&&l.h>=15);const stop=all.filter(l=>/^(Comments? of Examiners|Suggestions? for Teachers|GENERAL COMMENTS|TOPICS? FOUND|Note: For)/i.test(l.t));
  H.forEach((h,i)=>{const nx=qs.find(q=>K(q)>=K(h)-2&&K(q)<K(h)+75);const pv=qs.filter(q=>K(q)<K(h)).at(-1);const q=nx?nx.q:pv?pv.q:i+1;const s=nx?{p:nx.p,y:nx.y+nx.h-4}:{p:h.p,y:h.y+h.h-3};const e=[...qs.filter(z=>K(z)>K(s)+2&&z.q!=q),...stop.filter(z=>K(z)>K(s)),...H.slice(i+1,i+2)].sort((a,b)=>K(a)-K(b))[0];sec.push({q,s,e})})}
 for(const z of sec){if(whole[z.q])continue;whole[z.q]=span(z.s,z.e);const seg=all.filter(l=>K(l)>=K(z.s)-1&&(!z.e||K(l)<K(z.e)));Object.assign(clips,marks(seg,U.filter(u=>u.n==z.q),z.e,span,z.s))}
 const ns=[...new Set(U.map(u=>u.n))];KEYS[id]={n:P.length,x,W:P[0].W,H:P[0].H,clips,whole};
 const noq=ns.filter(n=>!whole[n]?.length),un=U.filter(u=>u.k&&!clips[u.id]&&whole[u.n]);rep.push(`${id} units ${U.length} own clip ${U.length-un.length-U.filter(u=>!whole[u.n]).length} whole ${un.length} no answer Q${noq.join(',')||'-'}`)}}
if(arg!='bank')fs.writeFileSync('cuts/keys_'+arg.replace(/,/g,'-')+'.json',JSON.stringify(KEYS));
const BK={};
if(arg=='bank')for(const f of fs.readdirSync('../src/bank')){const id=f.slice(0,-4),{P,all,span,x}=prep(id);const nums=all.filter(l=>/^\d{1,3}\. *$|^\d{1,3}\. /.test(l.t)&&l.x<(l.p>12?118:id=="B2024_011"?96:85)&&l.p>2).map(l=>({...l,n:+l.t.match(/\d+/)[0]}));
 const ka=all.find(l=>l.p>6&&/^(ANSWER KEY|Expected Answer)/i.test(l.t));const seq=L=>{const o=[];let w=1;for(const l of L)if(l.n==w||(l.n==w+1)){o.push(l);w=l.n+1}return o};
 const Q=seq(nums.filter(l=>!ka||K(l)<K(ka))),A=seq(nums.filter(l=>ka&&K(l)>K(ka)));const big=all.filter(l=>l.p>2&&/(MULTIPLE CHOICE|VERY SHORT|SHORT ANSWER|LONG ANSWER|^ANSWER KEY|^SECTION)/i.test(l.t));
 const end=(l,nx)=>[nx,...big.filter(b=>K(b)>K(l)+5)].filter(Boolean).sort((a,b)=>K(a)-K(b))[0];
 const adj=l=>{const t=all.filter(z=>z.p==l.p&&/^\[/.test(z.t)&&Math.abs(z.y-l.y)<9);return{...l,y:Math.min(l.y,...t.map(z=>z.y))}};
 const Qa=Q.map(adj);const items=Qa.map((l,i)=>{const e=end(l,Qa[i+1]);const seg=all.filter(z=>K(z)>=K(l)-2&&(!e||K(z)<K(e)));const tp=(seg.slice(0,5).map(z=>z.t).join(' ').match(/\[([^\]]{3,90})\]/)||[])[1]||'';const kd=big.filter(b=>K(b)<K(l)).at(-1)?.t||'';const k=A.find(a=>a.n==l.n);const ki=A.indexOf(k);return{n:l.n,tp,kd,c:span(l,e),k:k?span(k,end(k,A[ki+1])):[],t:seg.map(z=>z.t).join(' ')}});
 BK[id]={n:P.length,x,W:P[0].W,H:P[0].H,items};rep.push(`${id} items ${items.length} last ${items.at(-1)?.n} keys ${items.filter(i=>i.k.length).length} topics ${new Set(items.map(i=>i.tp)).size} none ${items.filter(i=>!i.tp).length} kinds ${[...new Set(items.map(i=>i.kd.slice(0,22)))].join('/')}`)}
if(arg=='bank')fs.writeFileSync('cuts/banks.json',JSON.stringify(BK));console.log(rep.join('\n'));
