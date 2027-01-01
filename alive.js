/* ICSE Pro: the living background. One design, the same on every page: dots that join into constellations, faint maths and
   science marks, and a soft light. It sits behind the page, never takes a click and holds nothing a student needs, so every page
   works without this file.

   It answers the mouse, a finger, the Tab key, clicks and scrolling:
   - dots near the pointer move away, those a little further off come closer, and a fast move leaves a wake
   - a click on empty space draws a ring and a figure, with one side more each time (triangle, square ... circle)
   - a double click, or a quiet moment, gathers some dots into a figure from the syllabus
   - a mark can be picked up and thrown, and a click on it says what it is
   - holding down pulls the dots together

   It stops when the tab is hidden, does less on phones, slow devices and low batteries, and stands still for people who asked
   their device for less motion. Everything adjustable is in C and LV.

   The app keeps the choices (Colours and background) in icse_ui: bg on/off, lvl low/medium/high, snd on/off.
   window.LIVE is how the app talks to it: set(), pulse(), topic(), snd(), info(). */
(function(){
"use strict";
if(window.LIVE||!window.requestAnimationFrame||!document.body)return;
var C={area:12500,max:110,touchArea:13000,touchMax:34, /* one dot per so many square pixels, and the most there can be */
 link:122,line:.1,lineNear:.3,                        /* joining lines: length, strength, extra strength near the pointer */
 reach:210,close:70,push:.11,pull:.022,wake:.0055,    /* pointer: how far it is felt; nearer than "close" pushes, further away pulls; what a fast move drags along */
 depth:15,                                            /* how far the nearest dots shift when the pointer crosses the screen */
 speed:.17,dot:.5,glow:.11,grid:42,gridR:190,gridO:.36,
 mark:.085,markNear:.19,marks:12,well:330,sparks:70,dpr:1.5,
 quiet:7000,hold:6500,pause:15000,sleep:180000};      /* when nobody does anything: first figure, how long it stays, the gap to the next one, and when to stop making them */
/* n how many dots, v how fast, a how strongly it answers */
var LV={low:{n:.5,v:.65,a:.6},medium:{n:.85,v:1,a:1},high:{n:1.2,v:1.2,a:1.35}};
var R=document.documentElement,APP=!!window.uiPref,mq=function(q){return matchMedia(q)},rm=mq('(prefers-reduced-motion:reduce)'),fine=mq('(hover:hover) and (pointer:fine)');
var weak=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2),low=0;
var box=null,cv,cx,gl,am,w=0,h=0,D=1,O=LV.medium,P=[],M=[],W=[],F=[],SP={},FG=null,LB=null,DG=null,
 m={x:0,y:0,sx:0,sy:0,vx:0,vy:0,on:0,a:0,t:-1e5,act:0,lx:0,ly:0,over:0,dim:1,px:0,py:0},g={on:0,a:0,t:0,id:0,x:0,y:0},
 col='#a78bfa',col2='#7cc4e8',tcol='#a6a2bb',light=0,raf=0,tries=0,last=0,cost=0,gap=0,frames=0,lean=0,good=0,back=0,born=0,sy=0,sv=0,seen=0,side=0,corners=2,figs=0,next=0,TO='',cur='',skip=0,tab=0;
function rnd(a,b){return a+Math.random()*(b-a)}
function now(){return performance.now()}
function saved(){try{return JSON.parse(localStorage.getItem('icse_ui')||'{}')||{}}catch(e){return{}}}
function pref(){return APP?R.dataset:saved()}
/* nobody has to choose: without a choice it is medium, or low on a slow device and on a nearly empty battery */
function level(){var s=pref();return s.bg=='off'||s.lite=='on'?'off':LV[s.lvl]?s.lvl:weak||low?'low':'medium'}

/* ---------- the marks: what each one looks like, what it is, and which subject it belongs to ---------- */
function atom(c){c.ellipse(0,0,19,7,0,0,6.283);c.moveTo(9.5,16.45);c.ellipse(0,0,19,7,Math.PI/3,0,6.283);c.moveTo(-9.5,16.45);c.ellipse(0,0,19,7,-Math.PI/3,3.1416,9.424);c.moveTo(2.5,0);c.arc(0,0,2.5,0,6.283)}
var K=[{s:'π',n:'Pi: circumference ÷ diameter',u:'M'},{s:'√',n:'Square root',u:'M'},{s:'Σ',n:'Sigma: add them all up',u:'M'},{s:'θ',n:'Theta: an angle',u:'MP'},
 {s:'Δ',n:'Delta: a change',u:'PC'},{s:'∞',n:'Infinity',u:''},{s:'λ',n:'Lambda: wavelength',u:'P'},{s:'Ω',n:'Ohm: the unit of resistance',u:'P'},
 {d:function(c){c.moveTo(-16,12);c.lineTo(18,12);c.lineTo(-16,-14);c.closePath();c.moveTo(-10,12);c.lineTo(-10,6);c.lineTo(-16,6)},n:'Right-angled triangle',u:'M'},
 {d:function(c){for(var i=0;i<7;i++){var a=i*Math.PI/3+Math.PI/6;c[i?'lineTo':'moveTo'](17*Math.cos(a),17*Math.sin(a))}c.moveTo(10,0);c.arc(0,0,10,0,6.283)},n:'Regular hexagon: every angle is 120°',u:'M'},
 {d:function(c){c.arc(0,0,17,0,6.283);c.moveTo(-17,0);c.lineTo(17,0);c.moveTo(0,0);c.lineTo(9,-14.4)},n:'Circle, with its diameter and a radius',u:'M'},
 {d:function(c){c.moveTo(-20,0);c.lineTo(22,0);c.moveTo(-20,-15);c.lineTo(-20,15);for(var i=0;i<=40;i++)c[i?'lineTo':'moveTo'](-20+i,-11*Math.sin(i/40*6.283))},n:'A wave',u:'P'},
 {d:atom,n:'An atom',u:'PC'},
 {d:function(c){c.moveTo(0,-18);c.quadraticCurveTo(10,0,0,18);c.quadraticCurveTo(-10,0,0,-18);c.moveTo(-20,-8);c.lineTo(0,-8);c.lineTo(22,0);c.moveTo(-20,8);c.lineTo(0,8);c.lineTo(22,0)},n:'A convex lens brings light to a focus',u:'P'},
 {d:function(c){c.moveTo(-4,-17);c.lineTo(-4,-6);c.lineTo(-14,13);c.quadraticCurveTo(-15,17,-11,17);c.lineTo(11,17);c.quadraticCurveTo(15,17,14,13);c.lineTo(4,-6);c.lineTo(4,-17);c.moveTo(-7,-17);c.lineTo(7,-17);c.moveTo(-10,6);c.lineTo(10,6)},n:'Conical flask',u:'C'},
 {d:function(c){var i,y;for(i=0;i<=24;i++)c[i?'lineTo':'moveTo'](9*Math.sin(i/24*6.283),-19+i*1.58);for(i=0;i<=24;i++)c[i?'lineTo':'moveTo'](-9*Math.sin(i/24*6.283),-19+i*1.58);for(i=2;i<24;i+=4){y=-19+i*1.58;c.moveTo(9*Math.sin(i/24*6.283),y);c.lineTo(-9*Math.sin(i/24*6.283),y)}},n:'DNA: a double helix',u:'B'},
 {d:function(c){c.moveTo(-15,15);c.quadraticCurveTo(-16,-14,15,-15);c.quadraticCurveTo(15,14,-15,15);c.lineTo(8,-8);c.moveTo(-5,5);c.lineTo(-6,-5);c.moveTo(1,-1);c.lineTo(9,1)},n:'A leaf: it makes food by photosynthesis',u:'B'},
 {d:function(c){c.moveTo(-8,-18);c.lineTo(8,-18);c.moveTo(-6,-18);c.lineTo(-6,11);c.arc(0,11,6,3.1416,0,true);c.lineTo(6,-18);c.moveTo(-6,2);c.lineTo(6,2)},n:'Test tube',u:'C'},
 {d:function(c){c.moveTo(-18,-9);c.lineTo(-9,-16);c.lineTo(11,-16);c.lineTo(18,-7);c.lineTo(17,10);c.lineTo(8,16);c.lineTo(-12,15);c.lineTo(-18,6);c.closePath();c.moveTo(-3,-6);c.arc(-8,-6,5,0,6.283);c.moveTo(12,4);c.ellipse(4,4,8,7,0,0,6.283)},n:'A plant cell, with a wall, a nucleus and a vacuole',u:'B'},
 {d:function(c){c.moveTo(0,15);c.bezierCurveTo(-26,-2,-13,-19,0,-7);c.bezierCurveTo(13,-19,26,-2,0,15)},n:'The heart: four chambers, two pumps',u:'B'},
 {e:'V = IR',n:'Ohm’s law',u:'P'},{e:'a² + b² = c²',n:'Pythagoras’ theorem',u:'M'},{e:'F = ma',n:'Newton’s second law',u:'P'},{e:'sin²θ + cos²θ = 1',n:'True for every angle',u:'M'},{e:'v = fλ',n:'Speed of a wave',u:'P'},
 {e:'CH₄',n:'Methane',u:'C'},{e:'NH₃',n:'Ammonia',u:'C'},{e:'H₂O',n:'Water',u:'CB'},{e:'CO₂',n:'Carbon dioxide',u:'CB'},{e:'C₆H₁₂O₆',n:'Glucose',u:'BC'}];
var SU={Mathematics:'M',Physics:'P',Chemistry:'C',Biology:'B'};
/* which mark goes in place i: a mix, or first the ones of the subject the student is looking at. No mark is there twice. */
function pick(i,eq){var u=SU[TO],L=[],Z=[],j;for(j=0;j<K.length;j++)if(!K[j].e==!eq)(!u||K[j].u.indexOf(u)>=0?L:Z).push(j);if(!u)for(Z=L,L=[],j=0;j<Z.length;j++)L.push(Z[(j*7+2)%Z.length]);else L=L.concat(Z);return L[i%L.length]}
/* each mark is drawn once and after that only moved */
function sprite(k){if(SP[k])return SP[k];var q=K[k],t=q.s||q.e,f=q.e?'italic 19px Georgia,"Cambria Math",serif':'300 38px "Cambria Math",Georgia,serif',c=document.createElement('canvas'),x=c.getContext('2d'),a=56,b=q.e?34:56;
 if(t){x.font=f;a=Math.ceil(Math.max(q.e?0:56,x.measureText(t).width+16))}c.width=Math.ceil(a*D);c.height=Math.ceil(b*D);x.setTransform(D,0,0,D,a*D/2,b*D/2);x.fillStyle=x.strokeStyle=col;x.lineWidth=1.3;x.lineJoin='round';x.font=f;x.textAlign='center';x.textBaseline='middle';
 if(t)x.fillText(t,0,0);else{x.beginPath();q.d(x);x.stroke()}return SP[k]={c:c,w:a,h:b}}
/* never cut off at the edge of the screen */
function inside(k,x){var u=sprite(k).w*.6;return Math.max(u,Math.min(w-u,x))}
/* wide screens: mostly in the side margins, where nothing covers them. Smaller ones: loose cells, so they never bunch up. */
function place(){var n=Math.min(C.marks,Math.max(3,Math.round(w*h/110000))),s=11,i,x,y,e=0,q,k;function r(){s=(s*16807)%2147483647;return s/2147483647}r();M=[];n=Math.round(n*(O===LV.low?.6:1));
 var cols=Math.max(2,Math.round(Math.sqrt(n*w/h))),rows=Math.ceil(n/cols);
 for(i=0;i<n;i++){if(side>90){q=APP&&i%5==4;x=q?w/2+(r()-.5)*900:side*(.18+r()*.64)+(i%2?w-side:0);y=(Math.floor(i/2)+.25+r()*.5)*h/Math.ceil(n/2)}else{x=(i%cols+.2+r()*.6)*w/cols;y=(Math.floor(i/cols)+.2+r()*.6)*h/rows}
  q=w>900&&i%4==2;k=pick(q?e++:i,q);x=inside(k,x);M.push({k:k,e:q?1:0,i:q?e-1:i,nk:-1,f:1,x:x,y:y,X:x,Y:y,ox:0,oy:0,tx:0,ty:0,vx:0,vy:0,sp:0,rt:0,r:(r()-.5)*(q?.24:.5),s:r()*6.283,z:.8+r()*.45,b:0})}}

/* ---------- figures some dots can gather into: lines through points between -1 and 1, and what they show ---------- */
function arc(x,y,r,a,b,n){for(var L=[],i=0;i<=n;i++)L.push([x+r*Math.cos(a+(b-a)*i/n),y+r*Math.sin(a+(b-a)*i/n)]);return L}
function curve(f,n){for(var L=[],i=0;i<=n;i++)L.push(f(i/n));return L}
var FI=[{n:'A tangent meets the radius at 90°',l:[arc(-.15,.1,.72,0,6.283,20),[[-.15,.1],[.57,.1]],[[.57,-.95],[.57,1]]]},
 {n:'Pythagoras: a² + b² = c²',l:[[[-.9,.7],[.9,.7],[-.9,-.8],[-.9,.7]],[[-.62,.7],[-.62,.42],[-.9,.42]]]},
 {n:'A convex lens brings light to a focus',l:[curve(function(t){return[.24*Math.sin(t*3.1416)-.1,t*1.8-.9]},8),curve(function(t){return[-.24*Math.sin(t*3.1416)-.1,t*1.8-.9]},8),[[-1,-.5],[-.1,-.5],[1,0]],[[-1,.5],[-.1,.5],[1,0]]]},
 {n:'DNA: a double helix',l:[curve(function(t){return[.38*Math.sin(t*9.42),t*2-1]},16),curve(function(t){return[-.38*Math.sin(t*9.42),t*2-1]},16)]},
 {n:'Methane: carbon makes four bonds',l:[[[0,0],[0,-.9]],[[0,0],[.9,0]],[[0,0],[0,.9]],[[0,0],[-.9,0]],arc(0,0,.2,0,6.283,6)]},
 {n:'Wavelength: from crest to crest',l:[curve(function(t){return[t*2-1,-.5*Math.sin(t*12.566)]},24),[[-1,0],[1,0]]]},
 {n:'Cone: one third of the cylinder around it',l:[curve(function(t){return[.75*Math.cos(t*6.283),.65+.2*Math.sin(t*6.283)]},16),[[-.75,.65],[0,-.9],[.75,.65]],[[0,-.9],[0,.65]]]},
 {n:'An atom',l:[0,1,2].map(function(i){var a=i*Math.PI/3;return curve(function(t){var x=.95*Math.cos(t*6.283),y=.34*Math.sin(t*6.283);return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]},14)})}];
/* the nearest dots take the corners; the lines are drawn through them as they arrive */
function gather(x,y,r,keep){if(!box||rm.matches||FG&&!FG.end)return 0;var f=FI[figs++%FI.length],T=[],E=[],i,j,L,n,d,b,A=[];
 f.l.forEach(function(l){var s=0,k;L=[];for(i=1;i<l.length;i++)s+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);L.len=s;for(k=0;k<l.length;k++)L.push(T.push([x+l[k][0]*r,y+l[k][1]*r])-1);E.push(L)});
 /* more corners than dots: curves keep every second or third corner, straight lines keep both ends */
 n=Math.floor(P.length*.62);d=Math.ceil(T.length/Math.max(6,n));if(d>1){b=[];E=E.map(function(l){var q=[];for(i=0;i<l.length;i++)if(i%d==0||i==l.length-1||l.length<5)q.push(b.push(T[l[i]])-1);return q});T=b}
 if(T.length>P.length*.9)return 0;FG={T:T,E:E,d:[],k:0,end:0,t:now(),s:keep,x:x,y:y,r:r};
 T.forEach(function(c,i){b=1e9;j=-1;for(n=0;n<P.length;n++){if(A[n])continue;d=(P[n].X-c[0])*(P[n].X-c[0])+(P[n].Y-c[1])*(P[n].Y-c[1]);if(d<b){b=d;j=n}}A[j]=1;P[j].g=c;FG.d[i]=P[j]});
 label(f.n,x,y+r+20,keep-500,700);return 1}
/* they fly apart, and join up with each other again only once they are spread out */
function scatter(){if(!FG||FG.end)return;var t=FG.end=now();FG.d.forEach(function(p){var a=Math.atan2(p.Y-FG.y,p.X-FG.x)+rnd(-.9,.9),v=rnd(2.5,9);p.g=null;p.u=t;p.dx+=Math.cos(a)*v;p.dy+=Math.sin(a)*v})}
/* somewhere nothing covers it: a side margin, or a gap in the page */
function spot(){var r,x,y,i,k,C2=[[.5,.5],[.25,.3],[.75,.7],[.25,.75],[.75,.3],[.5,.85],[.5,.2]];if(side>130){r=Math.min(side*.34,96);k=figs%2;return[k?w-side/2:side/2,innerHeight*rnd(.34,.62),r]}
 r=Math.min(w,innerHeight)*.12;for(i=0;i<C2.length;i++){x=C2[i][0]*w;y=C2[i][1]*innerHeight;if([[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,1.6]].every(function(o){return empty(document.elementFromPoint(x+o[0]*r,y+o[1]*r))}))return[x,y,r]}return null}
function label(t,x,y,d,wait){LB={t:t,x:x,y:y,d:d,t0:now()+(wait||0),l:null}}

/* ---------- setting up ---------- */
/* the first screen lies over the page, so there the background lives inside it */
function host(){var b=document.getElementById('boot');return b&&!b.classList.contains('out')&&getComputedStyle(b).display!='none'?b:document.body}
function settle(){if(!box)return;var b=host();if(box.parentNode!==b)b.insertBefore(box,b.firstChild)}
function start(){if(box)return;box=document.createElement('div');box.id='amb';box.className='noprint';box.setAttribute('aria-hidden','true');box.style.cssText='position:fixed;inset:0;z-index:'+(APP?0:-1)+';pointer-events:none;overflow:hidden;contain:strict';
 am=document.createElement('div');am.style.cssText='position:absolute;left:50%;top:50%;width:1400px;height:1400px;margin:-700px 0 0 -700px;opacity:0;transition:opacity 1.2s;will-change:transform';
 gl=document.createElement('div');gl.style.cssText='position:absolute;left:0;top:0;width:760px;height:760px;margin:-380px 0 0 -380px;opacity:0;will-change:transform,opacity';
 cv=document.createElement('canvas');cv.style.cssText='position:absolute;left:0;top:0;width:100%';cx=cv.getContext('2d');if(!cx){box=null;if(tries++<3)setTimeout(sync,1500);return}
 box.appendChild(am);box.appendChild(gl);box.appendChild(cv);settle();sy=scrollY;seen=born=now();next=seen+C.quiet}
function stop(){if(!box)return;cancelAnimationFrame(raf);raf=0;letGo(1);FG=LB=DG=null;box.remove();box=null;P=[];M=[];W=[];F=[];cursor('')}
/* colours follow the theme, whatever it is */
function paint(){var s=getComputedStyle(R),v=function(n,d){return s.getPropertyValue(n).trim()||d},c=v('--ac',col),q=/(\d+)\D+(\d+)\D+(\d+)/.exec(getComputedStyle(document.body).backgroundColor),l=q&&+q[1]+ +q[2]+ +q[3]>384?1:0;if(c!==col||l!==light)SP={};
 col=c;col2=v('--ac3',c);tcol=v('--mu',c);light=l;gl.style.background='radial-gradient(closest-side,'+col+',transparent)';am.style.background='radial-gradient(closest-side,'+col2+',transparent)';am.style.opacity=light?.035:.045}
function dot(i){var z=i%3==0?rnd(.3,.5):i%3==1?rnd(.5,.78):rnd(.78,1),x=Math.random()*w,y=Math.random()*h;return {x:x,y:y,X:x,Y:y,z:z,r:.6+z*1.15,o:.3+z*.7,c:i%7==3?1:0,s:Math.random()*6.283,f:rnd(.5,1.5),dx:0,dy:0,q:0,g:null}}
function size(force){if(!box)return;var W1=innerWidth,H1=innerHeight,n,mn;if(!force&&W1===w&&Math.abs(H1-h)<120&&P.length)return;w=W1;h=fine.matches?H1:Math.max(H1,Math.min(screen.height||H1,H1+120));
 mn=document.querySelector('main');side=(w-(APP?1080:Math.min(w,mn?mn.offsetWidth:820)))/2;
 var d=Math.min(devicePixelRatio||1,C.dpr);if(d!==D){D=d;SP={}}cv.width=Math.round(w*D);cv.height=Math.round(h*D);cv.style.height=h+'px';
 n=Math.round(Math.min(fine.matches?C.max:C.touchMax,w*h/(fine.matches?C.area:C.touchArea))*O.n/(lean?2:1));FG=null;P.forEach(function(p){p.g=null});while(P.length>n)P.pop();while(P.length<n)P.push(dot(P.length));place();draw(0,now())}
/* text lies over the middle of the page, so dots and lines are fainter there. The reading pages have no cards under most of it. */
function mid(x){return APP?(w>1200&&x>side&&x<w-side?.55:1):side>40?(x>side&&x<w-side?.22:1):.34}

/* ---------- one frame ---------- */
function shape(x,y,r,n,a){var i,b;if(!n){cx.moveTo(x+r,y);cx.arc(x,y,r,0,6.283);return}for(i=0;i<=n;i++){b=a+i/n*6.283;cx[i?'lineTo':'moveTo'](x+r*Math.cos(b),y+r*Math.sin(b))}}
function draw(dt,t){var i,j,k,n,v,p,q,d,x,y,z,e,u,A,Z,ma=m.a,ga=g.a,L=C.link,B=[[],[],[],[],[],[]],top=C.line+C.lineNear,um=light?1.35:1,cell={},nx=Math.ceil(w/L)+3,nb=[0,1,nx-1,nx,nx+1],am_=O.a,px=m.px*C.depth*am_,py=m.py*C.depth*.7*am_,st=Math.max(-14,Math.min(14,sv*.42*am_)),far=t-seen>C.quiet?1.45:1;
 cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,w,h);cx.fillStyle=cx.strokeStyle=col;cx.lineCap='round';
 /* graph paper shows only around the pointer */
 if(ma>.03&&!lean){z=C.grid;e=C.gridR;for(x=Math.ceil((m.sx-e)/z)*z;x<m.sx+e;x+=z)for(y=Math.ceil((m.sy-e)/z)*z;y<m.sy+e;y+=z){d=Math.hypot(x-m.sx,y-m.sy)/e;if(d<1){cx.globalAlpha=Math.min(1,(1-d)*(1-d)*C.gridO*ma*um*am_*m.dim*(APP?1:mid(x)));if((x/z+y/z)%4==0){cx.fillRect(x-3,y-.5,6,1);cx.fillRect(x-.5,y-3,1,6)}else cx.fillRect(x-.8,y-.8,1.6,1.6)}}}
 for(i=0;i<P.length;i++){p=P[i];
  if(dt){/* a slow, always changing current carries each dot its own way */
   if(p.g){p.dx*=Math.pow(.86,dt);p.dy*=Math.pow(.86,dt);p.dx+=(p.g[0]-p.X)*.011*dt;p.dy+=(p.g[1]-p.Y)*.011*dt;v=0}
   else{k=Math.sin(p.x*.0021+t*.00011+p.s)*1.9+Math.cos(p.y*.0026-t*.00009+p.s*1.7)*1.9+p.s;v=C.speed*O.v*far*(.45+p.z*.75);p.dx*=Math.pow(.945,dt);p.dy*=Math.pow(.945,dt);
    x=p.X-m.sx;y=p.Y-m.sy;d=Math.hypot(x,y)||1;
    if(ma>.01&&d<C.reach){q=1-d/C.reach;e=(d<C.close?C.push*(1-d/C.close):-C.pull*(1-(d-C.close)/(C.reach-C.close))*m.act)*ma*(1-ga)*dt*am_;p.dx+=x/d*e+m.vx*q*C.wake*ma*dt*am_;p.dy+=y/d*e+m.vy*q*C.wake*ma*dt*am_}
    if(ga>.01&&d<C.well){e=(1-d/C.well)*ga*dt;q=d<44?.2:-.085;p.dx+=(x/d*q-y/d*.075)*e;p.dy+=(y/d*q+x/d*.075)*e}}
   for(j=0;j<W.length;j++){q=W[j];if(!q.f||t<q.t)continue;x=p.X-q.x;y=p.Y-q.y;z=Math.hypot(x,y)||1;e=Math.abs(z-q.r0);if(e<34){e=(1-e/34)*q.f*(1-q.k)*dt*am_;p.dx+=x/z*e;p.dy+=y/z*e}}
   p.x+=(v?Math.cos(k)*v:0)*dt+p.dx*dt;p.y+=(v?Math.sin(k)*v:0)*dt+p.dy*dt;if(!p.g){if(p.x<-20)p.x=w+20;else if(p.x>w+20)p.x=-20;if(p.y<-20)p.y=h+20;else if(p.y>h+20)p.y=-20}}
  p.X=p.x+px*p.z;p.Y=p.y+py*p.z;p.q=0;if(ma>.02){d=Math.hypot(p.X-m.sx,p.Y-m.sy);if(d<C.reach)p.q=(1-d/C.reach)*ma*m.dim}
  if(p.g)p.q=Math.max(p.q,FG.k*.7);
  cx.globalAlpha=Math.min(1,p.o*C.dot*(.78+.22*Math.sin(t*.001*p.f*far+p.s))*um*(1+p.q*.9)*mid(p.X));if(p.c)cx.fillStyle=cx.strokeStyle=col2;cx.beginPath();
  /* a fast scroll draws the near dots out a little */
  if(Math.abs(st*p.z)>1.5&&!p.g){cx.lineWidth=p.r*1.5;cx.moveTo(p.X,p.Y-st*p.z/2);cx.lineTo(p.X,p.Y+st*p.z/2);cx.stroke()}else{cx.arc(p.X,p.Y,p.r*(1+p.q*.35),0,6.283);cx.fill()}
  if(p.c)cx.fillStyle=cx.strokeStyle=col;
  if(lean<2){k=(Math.floor(p.Y/L)+1)*nx+Math.floor(p.X/L)+1;(cell[k]=cell[k]||[]).push(p)}}
 /* lines: only neighbouring squares are compared, and lines of about the same strength are drawn together */
 for(k in cell){A=cell[k];for(n=0;n<5;n++){Z=cell[+k+nb[n]];if(!Z)continue;for(i=0;i<A.length;i++)for(v=n?0:i+1;v<Z.length;v++){p=A[i];q=Z[v];if(p.g&&q.g)continue;u=p.u&&q.u?Math.min(1,(t-p.u)/5000):1;x=p.X-q.X;y=p.Y-q.Y;d=x*x+y*y;if(d>=L*L)continue;z=p.q+q.q;if(lean&&!z)continue;
   e=(1-Math.sqrt(d)/L)*(C.line+C.lineNear*Math.min(1,z*(.75+ga*.5))*Math.min(1.15,am_))*(APP?1:mid((p.X+q.X)/2))*u;if(e>.008)B[Math.min(5,Math.floor(e/top*6))].push(p.X,p.Y,q.X,q.Y)}}}
 if(ma>.05)for(i=0;i<P.length;i++){p=P[i];if(p.q>.3&&!p.g)B[Math.max(0,Math.min(5,Math.floor((p.q-.3)*.24/top*6)))].push(p.X,p.Y,m.sx,m.sy)}
 cx.lineWidth=1;for(i=0;i<6;i++){q=B[i];if(!q.length)continue;cx.globalAlpha=Math.min(1,(i+.6)/6*top*um);cx.beginPath();for(j=0;j<q.length;j+=4){cx.moveTo(q[j],q[j+1]);cx.lineTo(q[j+2],q[j+3])}cx.stroke()}
 /* the figure: a line is as strong as the dots at its ends are near their corners */
 if(FG){if(dt){FG.k+=((FG.end?0:1)-FG.k)*(1-Math.pow(FG.end?.93:.972,dt));if(!FG.end&&t-FG.t>FG.s)scatter()}
  for(i=0;i<FG.E.length;i++)for(j=1;j<FG.E[i].length;j++){p=FG.d[FG.E[i][j-1]];q=FG.d[FG.E[i][j]];if(!p||!q)continue;e=1;[[p,FG.T[FG.E[i][j-1]]],[q,FG.T[FG.E[i][j]]]].forEach(function(o){e*=Math.max(0,1-Math.hypot(o[0].X-o[1][0],o[0].Y-o[1][1])/70)});
   e*=.42*FG.k*um;if(e>.01){cx.globalAlpha=Math.min(1,e);cx.beginPath();cx.moveTo(p.X,p.Y);cx.lineTo(q.X,q.Y);cx.stroke()}}
  if(FG.end&&FG.k<.02)FG=null}
 for(i=0;i<M.length;i++){p=M[i];x=p.X-m.sx;y=p.Y-m.sy;d=Math.hypot(x,y)||1;k=Math.max(0,1-d/240)*ma*m.dim;n=DG&&DG.m===p;
  if(dt){e=1-Math.pow(.93,dt);p.b+=((n?1:k)-p.b)*e;if(n)k=0;p.ox+=(x/d*k*22*am_-p.ox)*e;p.oy+=(y/d*k*22*am_-p.oy)*e;
   /* thrown: it flies, slows down and comes home */
   if(!n&&(p.tx||p.ty||p.vx||p.vy)){p.vx=(p.vx-p.tx*.0016*dt)*Math.pow(.972,dt);p.vy=(p.vy-p.ty*.0016*dt)*Math.pow(.972,dt);p.tx+=p.vx*dt;p.ty+=p.vy*dt;if(Math.abs(p.tx)+Math.abs(p.ty)+Math.abs(p.vx)+Math.abs(p.vy)<.3)p.tx=p.ty=p.vx=p.vy=0}
   p.sp*=Math.pow(.965,dt);p.rt+=p.sp*dt;p.rt+=-p.rt*.006*dt;p.rt+=sv*.0009*am_*dt;
   if(p.nk>=0){p.f-=.05*dt;if(p.f<=0){p.f=0;p.k=p.nk;p.nk=-1;p.x=inside(p.k,p.x)}}else if(p.f<1)p.f=Math.min(1,p.f+.035*dt)}
  q=sprite(p.k);p.X=p.x+p.ox+p.tx+px*p.z*1.5+Math.sin(t*.00013+p.s)*6*O.v;p.Y=p.y+p.oy+p.ty+py*p.z*1.5-sv*p.z*.5*am_+Math.cos(t*.00017+p.s)*7*O.v;d=p.r+p.rt+Math.sin(t*.00011+p.s*2)*.07*O.v+p.b*.12;
  cx.globalAlpha=Math.min(1,(C.mark+C.markNear*p.b)*(light?1.5:1)*p.f*(APP?1:mid(p.X)*1.1));k=Math.cos(d)*p.z*D;d=Math.sin(d)*p.z*D;cx.setTransform(k,d,-d,k,D*p.X,D*p.Y);cx.drawImage(q.c,-q.w/2,-q.h/2,q.w,q.h)}
 cx.setTransform(D,0,0,D,0,0);
 for(j=W.length-1;j>=0;j--){q=W[j];q.k=Math.min(1,(t-q.t)/q.d);if(q.k>=1){W.splice(j,1);continue}if(t<q.t)continue;q.r0=q.r*(1-Math.pow(1-q.k,2.4));cx.globalAlpha=Math.min(1,q.o*Math.pow(1-q.k,1.6)*um);cx.lineWidth=1.3;cx.beginPath();shape(q.x,q.y,q.r0,q.n,q.a+q.k*.9);cx.stroke()}
 for(j=F.length-1;j>=0;j--){q=F[j];k=Math.max(0,(t-q.t)/q.d);if(k>=1){F.splice(j,1);continue}e=Math.pow(q.e,dt);q.vx*=e;q.vy*=e;q.x+=q.vx*dt;q.y+=q.vy*dt;cx.globalAlpha=Math.min(1,q.o*(1-k)*(1-k)*um);cx.beginPath();cx.arc(q.x,q.y,q.r*(1-k*.6),0,6.283);cx.fill()}
 if(LB){k=(t-LB.t0)/LB.d;if(k>=1)LB=null;else if(k>0){cx.font='13px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';cx.textAlign='center';cx.fillStyle=tcol;
   if(!LB.l){d=side>90&&(LB.x<side||LB.x>w-side)?side-18:Math.min(260,w-24);LB.l=[''];LB.t.split(' ').forEach(function(o){var n=LB.l.length-1,s=LB.l[n]?LB.l[n]+' '+o:o;if(cx.measureText(s).width>d&&LB.l[n])LB.l.push(o);else LB.l[n]=s});e=0;LB.l.forEach(function(s){e=Math.max(e,cx.measureText(s).width)});
    LB.x=side>90&&LB.x<side?Math.max(e/2+8,Math.min(side-e/2-8,LB.x)):side>90&&LB.x>w-side?Math.max(w-side+e/2+8,Math.min(w-e/2-8,LB.x)):Math.max(e/2+8,Math.min(w-e/2-8,LB.x));LB.y=Math.min(innerHeight-18*LB.l.length,LB.y)}
   cx.globalAlpha=Math.min(1,k*6,(1-k)*5);LB.l.forEach(function(s,i){cx.fillText(s,LB.x,LB.y+i*18)})}}}

function tick(t){raf=0;if(!box||document.hidden||rm.matches)return;raf=requestAnimationFrame(tick);
 /* half the frames are plenty for slow dots, and while the mouse is over a card that hides them; full speed only while something visible is answering */
 var busy=W.length||F.length||DG||g.a>.02||Math.abs(sv)>.6||FG&&(FG.end||t-FG.t<1800)||(!m.over&&t-m.t<2200),d=t-last,dt,s,k,i;if(last&&d<(busy?11:t-seen>C.sleep?60:fine.matches?27:40))return;
 dt=last?Math.min(4,d/16.7):1;s=now();last=t;
 if(m.kb&&t>m.kb){m.kb=0;m.on=0}
 k=1-Math.pow(.86,dt);var ox=m.sx,oy=m.sy;m.sx+=(m.x-m.sx)*k;m.sy+=(m.y-m.sy)*k;k=1-Math.pow(.8,dt);m.vx+=(Math.max(-60,Math.min(60,(m.sx-ox)/dt))-m.vx)*k;m.vy+=(Math.max(-60,Math.min(60,(m.sy-oy)/dt))-m.vy)*k;
 m.a+=((m.on?1:0)-m.a)*(1-Math.pow(.92,dt));m.act+=((t-m.t<1500?1:0)-m.act)*(1-Math.pow(.95,dt));m.dim+=((m.over?.6:1)-m.dim)*(1-Math.pow(.9,dt));g.a+=((g.on?1:0)-g.a)*(1-Math.pow(g.on?.93:.88,dt));
 k=1-Math.pow(.955,dt);m.px+=((m.on?-(m.x/w-.5)*2:0)-m.px)*k;m.py+=((m.on?-(m.y/h-.5)*2:0)-m.py)*k;
 if(m.a>.002){k=Math.hypot(m.vx,m.vy);gl.style.opacity=Math.min(.5,m.a*C.glow*(.65+.35*m.act+.6*g.a)*(light?.75:1)*m.dim*(.55+.45*O.a)*(APP?1:.8)).toFixed(3);gl.style.transform='translate3d('+m.sx.toFixed(1)+'px,'+m.sy.toFixed(1)+'px,0) rotate('+(k>.5?Math.atan2(m.vy,m.vx):0).toFixed(3)+'rad) scale('+(1+Math.min(.3,k*.008)).toFixed(3)+',1)'}
 /* the background follows a scroll a little, nearer dots more than far ones, and the wide light moves down the page with it */
 k=scrollY-sy;if(k){sy=scrollY;if(Math.abs(k)<1500){sv+=(k/dt-sv)*.3;for(i=0;i<P.length;i++)if(!P[i].g){P[i].y-=k*.09*P[i].z*O.a;if(P[i].y<-20)P[i].y+=h+40;else if(P[i].y>h+20)P[i].y-=h+40}}seen=t;if(FG)scatter()}
 sv*=Math.pow(.88,dt);if(Math.abs(sv)<.02)sv=0;
 k=Math.max(1,R.scrollHeight-innerHeight);if(frames%3==0)am.style.transform='translate3d('+(w*(.34-.62*Math.min(1,sy/k))+m.px*-26).toFixed(0)+'px,'+(h*(-.36+.7*Math.min(1,sy/k))+m.py*-18).toFixed(0)+'px,0)';
 /* a quiet moment: some dots draw something. Never while somebody is answering questions or the study timer runs: then nothing starts by itself. */
 if(t-seen>C.quiet&&t>next&&t-seen<C.sleep&&!lean){next=t+C.hold+C.pause;i=LIVE.rest()?null:spot();if(i)gather(i[0],i[1],i[2],C.hold)}
 draw(dt,t);cost+=now()-s;gap+=busy?d:16;
 /* too slow here: first fewer dots and no graph paper, then no lines. If it was only a busy moment, the detail comes back, twice at most. */
 if(++frames==90){if(t-born>4000){if(cost/frames>4||gap/frames>42){good=0;if(lean<2){lean++;size(1)}}else if(lean&&back<2&&cost/frames<2&&gap/frames<36){if(++good>5){good=0;back++;lean--;size(1)}}else good=0}cost=gap=frames=0}}
function wake(){if(box&&!raf&&!document.hidden&&!rm.matches){last=0;cost=gap=frames=0;raf=requestAnimationFrame(tick)}}

/* ---------- what people do ---------- */
function wave(x,y,r,d,o,f,w8,n,a){if(W.length>6)W.shift();W.push({x:x,y:y,r:r,d:d,o:o*Math.min(1.2,.5+O.a*.5),f:f,t:now()+(w8||0),k:0,r0:0,n:n||0,a:a||0})}
function burst(x,y,n,v){for(var i=0;i<n&&F.length<C.sparks;i++){var a=i/n*6.283+rnd(-.25,.25),s=rnd(.45,1)*v;F.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:rnd(1,2.1),o:.55,e:.94,d:rnd(520,900),t:now()})}}
/* only bare page background counts: never a card, button, link, field, menu, dialog or text */
function empty(t){return !!(t&&t.matches&&(t===R||t===document.body||t.matches('main,.pg,.ph,.ph>div:first-child,.hg,#ial,footer,#boot')))}
function active(){var t=now();if(t-seen>C.quiet&&FG&&FG.s==C.hold)scatter();seen=t;next=t+C.quiet}
function at(x,y){var i,p,q,d,b=null,e=34;for(i=0;i<M.length;i++){p=M[i];q=sprite(p.k);d=Math.max(Math.abs(x-p.X)-(p.e?q.w/2-8:0),Math.abs(y-p.Y));if(d<(p.e?18:26)&&d<e){e=d;b=p}}return b}
function cursor(c){if(c!==cur){cur=c;document.body.style.cursor=c}}
function pick_(v){document.body.style.userSelect=document.body.style.webkitUserSelect=v?'none':''}
function letGo(quiet){clearTimeout(g.id);if(!g.on)return;g.on=0;pick_(0);if(!quiet&&box)wave(m.x,m.y,150,900,.2,.12)}
function live(){return box&&!rm.matches}
document.addEventListener('pointermove',function(e){if(!box||e.pointerType=='touch')return;var t=now(),k;active();m.kb=0;if(!m.on&&m.a<.02){m.sx=e.clientX;m.sy=e.clientY}m.x=e.clientX;m.y=e.clientY;m.on=1;m.t=t;m.over=!empty(e.target);if(rm.matches)return;
 /* a press that moves is somebody selecting text, not holding */
 if(!g.on&&g.id&&Math.hypot(m.x-g.x,m.y-g.y)>6){clearTimeout(g.id);g.id=0}
 if(DG){k=DG.m;DG.vx=DG.vx*.6+(e.clientX-DG.x)*.4;DG.vy=DG.vy*.6+(e.clientY-DG.y)*.4;k.tx+=e.clientX-DG.x;k.ty+=e.clientY-DG.y;DG.x=e.clientX;DG.y=e.clientY;DG.t=t;DG.d+=Math.abs(DG.vx)+Math.abs(DG.vy);return}
 cursor(!m.over&&fine.matches&&at(e.clientX,e.clientY)?'grab':'');
 if(Math.hypot(m.x-m.lx,m.y-m.ly)>24){if(!lean&&F.length<26)F.push({x:m.x+rnd(-4,4),y:m.y+rnd(-4,4),vx:(m.x-m.lx)*.012+rnd(-.2,.2),vy:(m.y-m.ly)*.012+rnd(-.2,.2),r:rnd(.8,1.7),o:.42,e:.97,d:rnd(450,800),t:t});m.lx=m.x;m.ly=m.y}},{passive:true});
R.addEventListener('pointerleave',function(){m.on=0;drop();letGo(1);cursor('')});addEventListener('blur',function(){m.on=0;drop();letGo(1)});
/* a finger: the same light and the same dots, also while the page scrolls under it */
['touchstart','touchmove'].forEach(function(n){document.addEventListener(n,function(e){var q=e.touches[0];if(!box||!q)return;active();if(n=='touchstart'&&m.a<.3){m.sx=q.clientX;m.sy=q.clientY;m.vx=m.vy=0}m.x=q.clientX;m.y=q.clientY;m.on=1;m.t=now();m.over=0},{passive:true})});
['touchend','touchcancel'].forEach(function(n){document.addEventListener(n,function(e){if(!e.touches.length){m.on=0;letGo()}},{passive:true})});
function drop(){if(!DG)return;var k=DG.m,f=now()-DG.t<90?.9:0;k.vx=Math.max(-26,Math.min(26,DG.vx*f));k.vy=Math.max(-26,Math.min(26,DG.vy*f));k.sp=k.vx*.004;if(DG.d>6)skip=now();else say(k);DG=null;pick_(0);cursor('')}
function say(k){k.sp=.16;label(K[k.k].n,k.X,k.Y+44,3200);snd('tap',corners)}
document.addEventListener('pointerdown',function(e){g.t=0;if(!live()||e.button||!empty(e.target))return;active();clearTimeout(g.id);var t=e.pointerType=='touch',k=t?null:at(e.clientX,e.clientY);
 if(k){DG={m:k,x:e.clientX,y:e.clientY,vx:0,vy:0,d:0,t:0};pick_(1);cursor('grabbing');return}
 g.x=e.clientX;g.y=e.clientY;g.id=setTimeout(function(){g.on=1;g.t=now();m.t=g.t+6e4;if(t)pick_(1)},t?380:190)},{passive:true});
/* with a mouse, selecting text always wins, also for somebody who presses, waits and only then drags */
document.addEventListener('selectionchange',function(){if(g.on&&!DG&&String(getSelection()))letGo(1)});
function up(){if(DG)return drop();if(g.on)m.t=now();letGo()}
document.addEventListener('pointerup',up,{passive:true});document.addEventListener('pointercancel',up,{passive:true});document.addEventListener('dragstart',function(){DG=null;letGo(1)});
document.addEventListener('click',function(e){if(!live()||!e.isTrusted||!(e.clientX||e.clientY)||!empty(e.target))return;if(now()-skip<60||String(getSelection()))return;if(g.t){g.t=0;return}var x=e.clientX,y=e.clientY,k;m.t=now();
 /* a tap has no pointer to pick a mark up with, so it asks here what it is */
 if(!fine.matches&&(k=at(x,y)))say(k);
 corners=corners>7?3:corners+1;wave(x,y,104,900,.3,.14);wave(x,y,70,1050,.34,0,60,corners>7?0:corners,-1.571+(corners%2?0:3.1416/corners));burst(x,y,lean||!fine.matches?7:12,2.6);snd('tap',corners)},{passive:true});
/* a double click beside the text would mark the nearest word */
document.addEventListener('mousedown',function(e){if(e.detail>1&&live()&&empty(e.target))e.preventDefault()});
document.addEventListener('dblclick',function(e){if(!live()||!empty(e.target)||at(e.clientX,e.clientY))return;var x=e.clientX,y=e.clientY,r=Math.min(92,w*.2,x-14,w-x-14);wave(x,y,230,1300,.3,.2);
 if(FG){scatter();FG=null}if(side>90&&(x<side||x>w-side)){r=Math.min(r,side*.4);x=x<side?Math.max(r+10,Math.min(side-r-10,x)):Math.max(w-side+r+10,Math.min(w-r-10,x))}if(r<36)r=36;y=Math.max(r+10,Math.min(innerHeight-r-50,y));if(gather(x,y,r,4200))snd('figure');else burst(x,y,18,4.2)},{passive:true});
/* the Tab key moves the light too, so the next place is easy to find */
document.addEventListener('keydown',function(e){if(e.key=='Tab')tab=now()},true);
document.addEventListener('focusin',function(e){if(!box||now()-tab>400||!e.target.getBoundingClientRect)return;var r=e.target.getBoundingClientRect();if(!r.width)return;active();if(m.a<.05){m.sx=r.left+r.width/2;m.sy=r.top+r.height/2}m.x=r.left+r.width/2;m.y=r.top+r.height/2;m.on=1;m.over=0;m.t=now();m.kb=m.t+2400;if(!rm.matches)wave(m.x,m.y,Math.min(190,r.width/2+46),760,.2,.05)});
document.addEventListener('visibilitychange',wake);
var rs=0;addEventListener('resize',function(){clearTimeout(rs);rs=setTimeout(function(){size()},160)},{passive:true});

/* ---------- small sounds: off until a student switches them on. Made here, so nothing is downloaded. ---------- */
var AC=null,ls=0,NO=[0,2,4,7,9,12,14,16];
function snd(n,i){if(pref().snd!='on'||document.hidden)return;var t=now();if(t-ls<70&&n!='done')return;ls=t;try{var X=window.AudioContext||window.webkitAudioContext;if(!X)return;AC=AC||new X();if(AC.state=='suspended')AC.resume();
  var L=n=='tap'?[[NO[(i||0)%8],0]]:n=='tick'?[[7,0],[12,.07]]:n=='done'?[[0,0],[4,.08],[7,.16],[12,.24]]:n=='figure'?[[0,0],[7,.09],[14,.18]]:[[4,0],[9,.06]],v=.032;
  L.forEach(function(q){var o=AC.createOscillator(),a=AC.createGain(),s=AC.currentTime+q[1];o.type='sine';o.frequency.value=523.25*Math.pow(2,q[0]/12);a.gain.setValueAtTime(0,s);a.gain.linearRampToValueAtTime(v,s+.008);a.gain.exponentialRampToValueAtTime(.0001,s+.28);o.connect(a);a.connect(AC.destination);o.start(s);o.stop(s+.3)});LIVE.played=n}catch(e){}}

/* ---------- a thin line along the top: how far down a long page you are ---------- */
(function(){var s=document.createElement('style'),l=document.createElement('i'),css=window.CSS&&CSS.supports('animation-timeline','scroll()'),q=0,B=document.querySelector('link[href*="pages.css"]')?'.btn,button':'.p';/* the main buttons of this page */
 s.textContent='#rdl{position:fixed;left:0;right:0;top:0;height:2px;z-index:7;pointer-events:none;background:var(--ac);transform:scaleX(0);transform-origin:0 50%}#rdl[hidden]{display:none}@keyframes rdl{to{transform:scaleX(1)}}@supports(animation-timeline:scroll()){#rdl{animation:rdl 1s linear both;animation-timeline:scroll(root)}}@media print{#rdl,#amb{display:none!important}}'
 /* the pages outside the app have small style sheets of their own: the same light on their cards and the same feel under the finger */
 +(APP?'':'.card,.btn,button{position:relative}.btn,button{transition:transform .12s,filter .15s,border-color .15s,box-shadow .2s}.btn:active,button:active{transform:scale(.975)}@media(hover:hover) and (prefers-reduced-motion:no-preference){.card::after{content:"";position:absolute;inset:-1px;padding:1px;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(280px circle at var(--mx,50%) var(--my,0%),var(--ac),transparent 72%);-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}.card:hover::after{opacity:.75}a.card{transition:transform .2s cubic-bezier(.22,1,.36,1)}a.card:hover{transform:translateY(-2px)}'+B+'{background-image:linear-gradient(105deg,transparent 42%,rgba(255,255,255,.3) 50%,transparent 58%);background-size:250% 100%;background-position:130% 0;background-repeat:no-repeat}'+B.replace(/,|$/g,':hover$&')+'{background-position:-60% 0;transition:background-position .8s cubic-bezier(.22,1,.36,1),transform .12s,filter .15s,border-color .15s}}');
 /* on those pages a part that was below the screen arrives with one short move, the first time it is seen. Nothing stays on it afterwards, so the letters are as sharp as before. */
 if(!APP&&window.IntersectionObserver&&document.body.animate){var first=1,io=new IntersectionObserver(function(L){L.forEach(function(x){if(!x.isIntersecting)return;io.unobserve(x.target);if(!first&&!rm.matches)x.target.animate([{opacity:.25,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'})});first=0},{rootMargin:'0px 0px -3% 0px'});[].forEach.call(document.querySelectorAll('main>*'),function(e){io.observe(e)})}
 document.head.appendChild(s);l.id='rdl';l.className='noprint';l.setAttribute('aria-hidden','true');l.hidden=true;document.body.appendChild(l);
 function fit(){l.hidden=R.scrollHeight<innerHeight*1.7;if(!css&&!l.hidden)put()}
 function put(){q=0;l.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,R.scrollHeight-innerHeight)).toFixed(4)+')'}
 if(!css)addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(put)},{passive:true});
 if(window.ResizeObserver)new ResizeObserver(function(){requestAnimationFrame(fit)}).observe(document.body);else fit();
 if(!APP){var c=0,z=null;document.addEventListener('pointermove',function(e){z=e;if(c||e.pointerType=='touch')return;c=setTimeout(function(){c=0;var t=z.target.closest&&z.target.closest('.card');if(!t)return;var r=t.getBoundingClientRect();t.style.setProperty('--mx',Math.round(z.clientX-r.left)+'px');t.style.setProperty('--my',Math.round(z.clientY-r.top)+'px')},32)},{passive:true})}})();

/* ---------- on, off, and how much ---------- */
var was='';
function sync(){var k=level(),n=k+(fine.matches?1:0);if(k=='off')stop();else{O=LV[k];start();if(box){paint();size(n!==was);if(rm.matches){m.a=m.on=0;gl.style.opacity=0;draw(0,0)}wake()}}was=k=='off'?'':n}
window.LIVE={set:sync,level:level,snd:snd,
 /* something really happened at x, y (a task ticked, a subject finished): it passes through the background once */
 pulse:function(x,y,big){if(!live())return;wave(x,y,big?620:360,big?1700:1200,big?.34:.24,big?.3:.18);if(big)wave(x,y,420,1600,.22,0,140);burst(x,y,big?16:6,big?4:2)},
 /* the marks lean towards the subject on the screen */
 topic:function(s){s=SU[s]?s:'';if(s===TO)return;TO=s;if(!box)return;if(rm.matches){place();draw(0,0);return}M.forEach(function(p){var k=pick(p.i,p.e);if(k!==p.k)p.nk=k;else p.nk=-1})},
 gather:gather,
 /* is somebody concentrating? The app puts its own answer here. */
 rest:function(){return /(daily|paper|challenge)(\.html)?$/.test(location.pathname)},
 info:function(){return {level:level(),dots:P.length,marks:M.map(function(p){return{n:K[p.nk<0?p.k:p.nk].n,x:Math.round(p.X),y:Math.round(p.Y),far:Math.round(Math.abs(p.tx)+Math.abs(p.ty))}}),rings:W.length,sides:corners,sparks:F.length,well:+g.a.toFixed(2),pointer:+m.a.toFixed(2),light:[Math.round(m.sx),Math.round(m.sy)],shift:+m.px.toFixed(2),figure:FG&&!FG.end?+FG.k.toFixed(2):0,says:LB?LB.t:'',scroll:+sv.toFixed(2),lean:lean,running:!!raf,topic:TO}}};
if(APP)new MutationObserver(sync).observe(R,{attributes:true,attributeFilter:['data-bg','data-lvl','data-lite','data-theme','style']});else addEventListener('storage',function(e){if(e.key=='icse_ui')sync()});
(function(){var b=document.getElementById('boot');if(!b)return;new MutationObserver(settle).observe(b,{attributes:true,attributeFilter:['class','style']});new MutationObserver(settle).observe(document.body,{childList:true});new MutationObserver(settle).observe(R,{attributes:true,attributeFilter:['class']})})();
[rm,fine,mq('(prefers-color-scheme:light)')].forEach(function(q){if(q.addEventListener)q.addEventListener('change',sync)});
if(navigator.getBattery)navigator.getBattery().then(function(q){function f(){var v=!q.charging&&q.level<=.2?1:0;if(v!==low){low=v;sync()}}q.addEventListener('levelchange',f);q.addEventListener('chargingchange',f);f()}).catch(function(){});
sync();
})();
