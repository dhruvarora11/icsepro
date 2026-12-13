/* ICSE Pro: standard textbook diagrams (drawn by hand, not by the AI) and computed lens ray diagrams */
(function(){
"use strict";
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function r2(v){return Math.round(v*100)/100}
var L="abcdefghijklmnop".toUpperCase();

/* ---------- mirror helper for symmetric shapes ---------- */
function mirrorPath(pts,cx){return pts.map(function(p){return [2*cx-p[0],p[1]]})}

/* ========== DIAGRAMS: body (svg string), parts{id:{n:name,a:[x,y] anchor,t:[x,y] label spot}} ========== */
var D={};

/* ---- Reflex arc (T.S. of spinal cord) ---- */
(function(){
  var cx=330,cy=205;
  var lw="M330,176 C318,174 306,164 300,150 C297,142 294,134 288,130 C282,128 278,134 281,144 C285,156 290,170 296,180 C282,182 262,188 258,200 C256,212 270,218 290,222 C285,238 277,254 273,266 C271,274 279,279 285,273 C295,263 307,246 315,234 C320,228 325,225 330,225";
  // build butterfly: left path + mirrored right path reversed
  var b=lw+" L330,225";
  // right side by mirroring numbers manually
  function mir(s){return s.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g,function(_,x,y){return (2*cx-parseFloat(x))+","+y})}
  // right half goes from bottom centre back up: reverse segments is complex, so use two closed halves joined by a central bridge
  var left="M330,176 C318,174 306,164 300,150 C297,142 294,134 288,130 C282,128 278,134 281,144 C285,156 290,170 296,180 C282,182 262,188 258,200 C256,212 270,218 290,222 C285,238 277,254 273,266 C271,274 279,279 285,273 C295,263 307,246 315,234 C320,228 325,225 330,225 Z";
  var right=mir(left);
  var body=
  '<ellipse cx="'+cx+'" cy="'+cy+'" rx="112" ry="92" fill="#fff" stroke-width="2.4"/>'+
  '<ellipse cx="'+cx+'" cy="'+cy+'" rx="104" ry="84" fill="none" stroke-width="1" stroke="#999" stroke-dasharray="3 3"/>'+
  '<g fill="#d8d8d8" stroke-width="1.8"><path d="'+left+'"/><path d="'+right+'"/><rect x="316" y="176" width="28" height="49" stroke="none"/></g>'+
  '<path d="M316,176H344M316,225H344" stroke="#d8d8d8" stroke-width="3"/>'+
  '<circle cx="'+cx+'" cy="'+cy+'" r="5" fill="#fff" stroke-width="1.5"/>'+
  /* skin + receptor */
  '<path d="M20,40 q15,-8 30,0 t30,0 t30,0 t30,0" stroke-width="2.2"/><path d="M20,52 q15,-8 30,0 t30,0 t30,0 t30,0" stroke-width="1" stroke="#999"/>'+
  '<circle cx="84" cy="58" r="6" fill="#fff" stroke-width="2"/>'+
  /* sensory neuron: receptor -> ganglion -> dorsal horn -> synapse */
  '<path d="M84,64 L84,98 Q84,112 110,112 L200,112 Q245,112 262,96" stroke="#c0392b" stroke-width="2.4"/>'+
  '<circle cx="272" cy="90" r="12" fill="#ffd6d6" stroke="#c0392b" stroke-width="2"/>'+
  '<path d="M279,99 Q290,112 292,134 Q296,160 318,186" stroke="#c0392b" stroke-width="2.4"/>'+
  /* relay neuron */
  '<path d="M318,186 Q326,198 322,210" stroke="#555" stroke-width="2.2"/><circle cx="318" cy="186" r="3.5" fill="#c0392b" stroke="none"/>'+
  '<path d="M322,210 Q318,224 306,238" stroke="#555" stroke-width="2.2"/>'+
  /* motor neuron: cell body, ventral root, effector */
  '<circle cx="300" cy="246" r="9" fill="#d6e6ff" stroke="#1f5fbf" stroke-width="2"/>'+
  '<path d="M296,254 Q286,270 280,284 Q268,320 200,330 L150,334" stroke="#1f5fbf" stroke-width="2.4"/>'+
  '<path d="M306,238 L303,238" stroke="#555" stroke-width="2.2"/>'+
  /* effector muscle */
  '<path d="M60,334 Q100,306 150,334 Q100,364 60,334 Z" fill="#f4b6b6" stroke-width="2"/><path d="M80,326 Q100,334 80,344M100,322 Q120,334 100,348M120,326 Q140,334 120,342" stroke-width="1" stroke="#a33"/>'+
  /* arrows for direction */
  '<path d="M170,112 l-8,-5 v10z M250,70 l0,0" fill="#c0392b" stroke="none"/>';
  D.reflex_arc={vb:[560,390],body:body,parts:{
    receptor:{n:"Receptor (skin)",a:[84,58],t:[30,100]},
    sensory:{n:"Sensory neuron",a:[150,112],t:[120,150]},
    ganglion:{n:"Dorsal root ganglion",a:[272,90],t:[250,40]},
    whitematter:{n:"White matter",a:[430,205],t:[480,150]},
    greymatter:{n:"Grey matter",a:[352,200],t:[470,215]},
    relay:{n:"Relay neuron",a:[322,205],t:[470,262]},
    synapse:{n:"Synapse",a:[318,186],t:[420,100]},
    canal:{n:"Central canal",a:[330,205],t:[440,310]},
    motor:{n:"Motor neuron",a:[260,318],t:[200,372]},
    effector:{n:"Effector (muscle)",a:[100,334],t:[50,372]}
  }};
})();

/* ---- Neuron ---- */
(function(){
  var b='';
  // dendrites
  var dn=[[[88,130],[60,100],[36,92]],[[88,130],[62,120],[30,124]],[[90,150],[50,150],[20,152]],[[90,168],[60,190],[30,196]],[[100,180],[84,214],[64,240]],[[100,120],[86,86],[70,60]]];
  dn.forEach(function(d){b+='<path d="M'+d[0]+' Q'+d[1]+' '+d[2]+'" stroke-width="2.2"/>'});
  b+='<path d="M60,100 L46,70M60,100 L30,104M50,150 L24,136M50,150 L22,168M60,190 L36,214M84,214 L84,240M86,86 L100,60M86,86 L62,70" stroke-width="1.6"/>';
  // cell body
  b+='<path d="M92,118 Q120,100 150,118 Q172,150 150,182 Q120,200 92,182 Q72,150 92,118Z" fill="#fff" stroke-width="2.4"/>';
  b+='<circle cx="122" cy="150" r="20" fill="#e6e6e6" stroke-width="2"/><circle cx="127" cy="147" r="5" fill="#555" stroke="none"/>';
  // axon
  b+='<path d="M158,150 L436,150" stroke-width="2.4"/>';
  [[185,236],[246,297],[307,358]].forEach(function(s){b+='<rect x="'+s[0]+'" y="136" width="'+(s[1]-s[0])+'" height="28" rx="12" fill="#f3e3b3" stroke-width="2"/>'});
  b+='<path d="M436,150 L470,118 M436,150 L478,150 M436,150 L470,184" stroke-width="2.2"/>';
  [[480,112],[490,150],[480,190]].forEach(function(c){b+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="9" fill="#fff" stroke-width="2"/>'});
  b+='<path d="M372,150 L436,150" stroke-width="2.4"/><rect x="372" y="136" width="0" height="0"/>';
  D.neuron={vb:[560,290],body:b,parts:{
    dendrite:{n:"Dendrite",a:[36,92],t:[30,40]},
    cellbody:{n:"Cell body (cyton)",a:[132,184],t:[130,250]},
    nucleus:{n:"Nucleus",a:[122,150],t:[150,60]},
    axon:{n:"Axon",a:[170,150],t:[190,100]},
    myelin:{n:"Myelin sheath",a:[270,140],t:[270,80]},
    node:{n:"Node of Ranvier",a:[241,150],t:[240,220]},
    terminal:{n:"Axon terminal",a:[490,150],t:[440,230]}
  }};
})();

/* ---- Human eye (horizontal section) ---- */
(function(){
  var cx=310,cy=180;
  function arc(r,a1,a2,sw,col,dash){
    var p1=[cx-r*Math.cos(a1*Math.PI/180),cy-r*Math.sin(a1*Math.PI/180)],p2=[cx-r*Math.cos(a2*Math.PI/180),cy+r*Math.sin(a2*Math.PI/180)];
    return '<path d="M'+r2(p1[0])+','+r2(p1[1])+' A'+r+','+r+' 0 1 1 '+r2(p2[0])+','+r2(p2[1])+'" fill="none" stroke-width="'+sw+'" '+(col?'stroke="'+col+'" ':'')+(dash?'stroke-dasharray="'+dash+'"':'')+'/>'}
  var b='';
  b+=arc(130,32,32,3.6)+arc(123,34,34,2.4,"#7a4a2a")+arc(116,36,36,2,"#d8742a");
  b+='<path d="M196,117 Q140,180 196,243" stroke-width="3.6" fill="#e9f4ff"/>';
  // iris and pupil gap
  b+='<path d="M206,126 L216,150 L222,152 L214,124Z M206,234 L216,210 L222,208 L214,236Z" fill="#6a5a3a" stroke-width="1.6"/>';
  // ciliary body & ligaments
  b+='<path d="M214,118 Q226,128 236,140 L228,146 Q216,134 206,126Z M214,242 Q226,232 236,220 L228,214 Q216,226 206,234Z" fill="#c9b27a" stroke-width="1.6"/>';
  b+='<path d="M236,140 L244,152M236,220 L244,208" stroke-width="1.2"/>';
  // lens
  b+='<ellipse cx="248" cy="180" rx="14" ry="34" fill="#dff0ff" stroke-width="2.2"/>';
  // retina fovea & blind spot
  b+='<circle cx="426" cy="180" r="3.4" fill="#222" stroke="none"/>';
  b+='<path d="M424,206 L426,214 L500,232 L500,206 L428,196Z" fill="#f3e3b3" stroke-width="2"/><path d="M426,206 L498,218" stroke-width="1" stroke="#999"/>';
  b+='<path d="M424,198 L430,214" stroke="#fff" stroke-width="6"/>';
  D.eye={vb:[560,360],body:b,parts:{
    cornea:{n:"Cornea",a:[160,180],t:[60,70]},
    sclera:{n:"Sclera",a:[310,50],t:[330,18]},
    choroid:{n:"Choroid",a:[417,120],t:[470,70]},
    retina:{n:"Retina",a:[426,150],t:[500,150]},
    iris:{n:"Iris",a:[214,134],t:[160,30]},
    pupil:{n:"Pupil",a:[214,180],t:[50,215]},
    lens:{n:"Lens",a:[250,162],t:[250,300]},
    ciliary:{n:"Ciliary muscle",a:[222,128],t:[210,322]},
    ligament:{n:"Suspensory ligament",a:[240,146],t:[300,18]},
    aqueous:{n:"Aqueous humour",a:[200,186],t:[60,260]},
    vitreous:{n:"Vitreous humour",a:[330,196],t:[330,300]},
    yellowspot:{n:"Yellow spot (fovea)",a:[426,180],t:[500,100]},
    blindspot:{n:"Blind spot",a:[426,206],t:[430,300]},
    opticnerve:{n:"Optic nerve",a:[470,219],t:[500,272]}
  }};
})();

/* ---- Human ear ---- */
(function(){
  var b='';
  b+='<path d="M64,104 Q18,92 24,156 Q30,214 76,208 Q96,204 100,184 Q72,190 66,160 Q64,132 86,128 Q76,108 64,104Z" fill="#fff" stroke-width="2.4"/>';
  b+='<path d="M98,148 L190,142 M98,178 L190,186" stroke-width="2.2"/>';
  b+='<path d="M190,138 L194,190" stroke-width="4" stroke="#c0392b"/>';
  b+='<path d="M194,100 Q194,96 200,96 L296,96 Q304,96 304,104 L304,206 Q304,214 296,214 L200,214 Q194,214 194,208 Z" fill="#faf4e3" stroke-width="2.2"/>';
  b+='<path d="M194,100 L194,138 M194,190 L194,208" stroke="#faf4e3" stroke-width="3.4"/>';
  // ossicles
  b+='<path d="M196,150 L226,134" stroke-width="4" stroke="#8a6a2a"/><circle cx="232" cy="132" r="8" fill="#e7d3a2" stroke-width="2"/>';
  b+='<circle cx="252" cy="140" r="7" fill="#e7d3a2" stroke-width="2"/><path d="M254,146 L262,176" stroke-width="4" stroke="#8a6a2a"/>';
  b+='<path d="M262,176 L296,168" stroke-width="3" stroke="#8a6a2a"/><path d="M286,160 L296,168 L286,178Z" fill="#e7d3a2" stroke-width="2"/>';
  b+='<ellipse cx="306" cy="168" rx="4" ry="11" fill="#fff" stroke-width="2"/>';
  // eustachian tube
  b+='<path d="M236,214 L266,214 L352,284 L330,300Z" fill="#f1f1f1" stroke-width="2.2"/>';
  // vestibule + semicircular canals
  [[336,62,30],[390,66,26],[420,112,24]].forEach(function(c){b+='<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="none" stroke-width="2.2"/><circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+(c[2]-8)+'" fill="none" stroke-width="2.2"/>'});
  b+='<ellipse cx="354" cy="132" rx="26" ry="18" fill="#fff" stroke-width="2.4"/>';
  // cochlea spiral
  var pts=[],cx=372,cy=200;for(var t=0;t<=1;t+=0.01){var ang=t*3.1*2*Math.PI,r=44-34*t;pts.push((cx+r*Math.cos(ang+Math.PI)).toFixed(1)+","+(cy+r*Math.sin(ang+Math.PI)).toFixed(1))}
  b+='<polyline points="'+pts.join(" ")+'" fill="none" stroke-width="3"/>';
  b+='<path d="M316,168 Q320,150 340,148" fill="none" stroke-width="2.2"/>';
  // auditory nerve
  b+='<path d="M412,190 Q452,184 488,168 L528,156 M410,214 Q456,208 492,188 L532,172 M528,156 Q538,164 532,172" fill="none" stroke-width="2.4"/>';
  D.ear={vb:[560,330],body:b,parts:{
    pinna:{n:"Pinna",a:[38,150],t:[0,0]},
    canal:{n:"Ear canal",a:[140,146],t:[0,0]},
    eardrum:{n:"Ear drum",a:[192,164],t:[0,0]},
    malleus:{n:"Malleus (hammer)",a:[214,142],t:[0,0]},
    incus:{n:"Incus (anvil)",a:[252,140],t:[0,0]},
    stapes:{n:"Stapes (stirrup)",a:[290,168],t:[0,0]},
    ovalwindow:{n:"Oval window",a:[306,168],t:[0,0]},
    semicircular:{n:"Semicircular canals",a:[400,48],t:[0,0]},
    cochlea:{n:"Cochlea",a:[372,236],t:[0,0]},
    auditorynerve:{n:"Auditory nerve",a:[470,180],t:[0,0]},
    eustachian:{n:"Eustachian tube",a:[300,262],t:[0,0]}
  }};
})();

/* ---------- render a standard diagram: labels are laid out in two tidy columns ---------- */
function drawStd(g){
  var d=D[g.name];if(!d)throw 0;
  var ids=(g.ask&&g.ask.length?g.ask:Object.keys(d.parts)).filter(function(k){return d.parts[k]}).slice(0,10),named=g.mode=="named";
  var W=d.vb[0],H=d.vb[1],pad=named?175:30,items=ids.map(function(k,i){var p=d.parts[k];return {k:k,i:i,p:p,left:p.a[0]<W*0.46}});
  var lab='';
  [true,false].forEach(function(side){
    var col=items.filter(function(x){return x.left==side}).sort(function(x,y){return x.p.a[1]-y.p.a[1]}),prev=-1e9,gap=named?24:26;
    col.forEach(function(x){x.y=Math.max(x.p.a[1],prev+gap);prev=x.y});
    var over=prev-(H-10);if(over>0)col.forEach(function(x){x.y-=over});
    col.forEach(function(x){
      var a=x.p.a,ex=side?-6:W+6,tx=side?-12:W+12,L1=L[x.i];
      lab+='<line x1="'+ex+'" y1="'+r2(x.y)+'" x2="'+a[0]+'" y2="'+a[1]+'" stroke="#222" stroke-width="1"/><circle cx="'+a[0]+'" cy="'+a[1]+'" r="2.6" fill="#222" stroke="none"/>';
      if(named)lab+='<text x="'+tx+'" y="'+r2(x.y+4)+'" text-anchor="'+(side?"end":"start")+'" class="pl" style="font-size:13px">'+L1+'. '+esc(x.p.n)+'</text>';
      else lab+='<circle cx="'+(side?-16:W+16)+'" cy="'+r2(x.y)+'" r="11" fill="#fff" stroke="#222" stroke-width="1.3"/><text x="'+(side?-16:W+16)+'" y="'+r2(x.y+4.5)+'" text-anchor="middle" class="pl">'+L1+'</text>';
    });
  });
  if(!named)lab=lab.replace(/x1="-6"/g,'x1="-5"');
  return '<svg viewBox="'+(-pad)+' 0 '+(W+2*pad)+' '+H+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(g.name.replace("_"," "))+' diagram"><g class="std">'+d.body+'</g>'+lab+'</svg>';
}

/* ---------- lens ray diagram (computed) ---------- */
function drawRay(g){
  var convex=g.lens!="concave",f=Math.abs(+g.f||10),u=-Math.abs(+g.u||25),h=Math.abs(+g.h||3);
  var fs=convex?f:-f,v=1/(1/fs+1/u);                 // 1/v - 1/u = 1/f  =>  1/v = 1/f + 1/u
  var hi=h*v/u;                                       // image height (negative = inverted)
  var span=Math.max(Math.abs(u),Math.abs(v),2*f)*1.15,W=560,H=300,cx=W/2,cy=H/2,sc=(W/2-30)/span,sy=Math.min(sc,(H/2-30)/Math.max(h,Math.abs(hi),1)*1.0);
  function X(x){return cx+x*sc}function Y(y){return cy-y*sc}
  var b='<line x1="12" y1="'+cy+'" x2="'+(W-12)+'" y2="'+cy+'" stroke="#111" stroke-width="1.4"/>';
  var lh=Math.max(h,Math.abs(hi),f*0.4)*1.25*sc;lh=Math.min(lh,H/2-14);
  b+='<line x1="'+cx+'" y1="'+(cy-lh)+'" x2="'+cx+'" y2="'+(cy+lh)+'" stroke="#111" stroke-width="2.2"/>';
  var s=convex?1:-1;
  b+='<path d="M'+(cx-9)+','+(cy-lh+(convex?9:0))+' L'+cx+','+(cy-lh)+' L'+(cx+9)+','+(cy-lh+(convex?9:0))+' M'+(cx-9)+','+(cy+lh-(convex?9:0))+' L'+cx+','+(cy+lh)+' L'+(cx+9)+','+(cy+lh-(convex?9:0))+'" fill="none" stroke="#111" stroke-width="2.2"/>';
  if(!convex)b=b.replace(/M[^"]*" fill="none" stroke="#111" stroke-width="2.2"\/>$/,'M'+(cx-9)+','+(cy-lh-8)+' L'+cx+','+(cy-lh)+' L'+(cx+9)+','+(cy-lh-8)+' M'+(cx-9)+','+(cy+lh+8)+' L'+cx+','+(cy+lh)+' L'+(cx+9)+','+(cy+lh+8)+'" fill="none" stroke="#111" stroke-width="2.2"/>');
  // F, 2F, O
  [[-2*f,"2F"],[-f,"F"],[f,"F'"],[2*f,"2F'"]].forEach(function(p){b+='<line x1="'+r2(X(p[0]))+'" y1="'+(cy-4)+'" x2="'+r2(X(p[0]))+'" y2="'+(cy+4)+'" stroke="#111" stroke-width="1.4"/><text x="'+r2(X(p[0]))+'" y="'+(cy+20)+'" text-anchor="middle" class="pl">'+p[1]+'</text>'});
  b+='<text x="'+(cx+8)+'" y="'+(cy+20)+'" class="pl">O</text>';
  function arrow(x,y1,y2,col,dash){var d=y2>=0?1:-1;return '<line x1="'+r2(X(x))+'" y1="'+r2(Y(y1))+'" x2="'+r2(X(x))+'" y2="'+r2(Y(y2))+'" stroke="'+col+'" stroke-width="2.4"'+(dash?' stroke-dasharray="5 3"':"")+'/><path d="M'+r2(X(x)-5)+','+r2(Y(y2)+d*9)+' L'+r2(X(x))+','+r2(Y(y2))+' L'+r2(X(x)+5)+','+r2(Y(y2)+d*9)+'" fill="none" stroke="'+col+'" stroke-width="2.4"/>'}
  var virt=v<0||!isFinite(v),bl=g.mode=="blank";
  // ray tracing in screen units
  var ox=u,oy=h,lx=0;
  function seg(x1,y1,x2,y2,col,dash,arr){var s='<line x1="'+r2(X(x1))+'" y1="'+r2(Y(y1))+'" x2="'+r2(X(x2))+'" y2="'+r2(Y(y2))+'" stroke="'+col+'" stroke-width="1.8"'+(dash?' stroke-dasharray="5 4"':"")+'/>';return s}
  var xe=span*0.98,col1="#c0392b",col2="#1f5fbf",col3="#2b8a3e";
  // image tip
  var ix=v,iy=hi;
  // ray 1: parallel to axis then through/away from F'
  var y1=oy;b+=seg(ox,oy,lx,y1,col1);
  // after lens: line through (lx,y1) and tip image (ix,iy)
  function ext(x1,y1,x2,y2,xx){var k=(y2-y1)/(x2-x1);return y1+k*(xx-x1)}
  if(!bl){b+=seg(lx,y1,xe,ext(lx,y1,ix,iy,xe),col1);if(virt)b+=seg(lx,y1,ix,iy,col1,1)}
  // ray 2: through optical centre
  var k2=oy/ox;b+=seg(ox,oy,bl?0:xe,bl?0:k2*xe,col2);if(virt&&!bl)b+=seg(0,0,ix,iy,col2,1);
  // ray 3: convex: through F on the object side, emerges parallel; concave: aimed at F' on far side, emerges parallel
  var y3=convex?oy*f/(ox+f):oy*f/(f-ox);
  b+=seg(ox,oy,0,y3,col3);if(!bl){b+=seg(0,y3,xe,y3,col3);if(virt||!convex)b+=seg(0,y3,ix,iy,col3,1)}
  // object & image
  b+=arrow(ox,0,oy,"#111");
  if(!bl)b+=arrow(ix,0,iy,"#111",virt);
  b+='<text x="'+r2(X(ox)-14)+'" y="'+(cy+36)+'" class="pl">'+(g.objname||"Object")+'</text>';
  if(!bl)b+='<text x="'+r2(X(ix)-4)+'" y="'+(cy+(iy>0?36:-(Math.abs(iy)*sc)-18))+'" class="pl">'+(g.imgname||"Image")+'</text>';
  return '<svg viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ray diagram for a '+(convex?"convex":"concave")+' lens">'+b+'</svg>';
}

/* ---------- circuit diagrams (computed layout) ---------- */
function drawCircuit(g){
  var items=(g.items||[]).slice(0,8),cellL=g.cell||"",rr=g.r||"";
  var X0=70,top=70,STEP=96,svg='',x=X0,maxBr=1;
  function lbl(x,y,t,a){return '<text x="'+r2(x)+'" y="'+r2(y)+'" text-anchor="'+(a||"middle")+'" class="pl" style="font-size:12px">'+esc(t)+'</text>'}
  function sym(it,cx,cy){ // draws element centred at cx,cy on a horizontal wire; returns svg
    var k=String(it),t="",n=k.indexOf(":");if(n>0){t=k.slice(n+1);k=k.slice(0,n)}
    var w=26,o='<line x1="'+(cx-STEP/2+8)+'" y1="'+cy+'" x2="'+(cx-w)+'" y2="'+cy+'"/><line x1="'+(cx+w)+'" y1="'+cy+'" x2="'+(cx+STEP/2-8)+'" y2="'+cy+'"/>';
    if(k=="res")o+='<polyline points="'+(cx-w)+','+cy+' '+(cx-w+5)+','+(cy-8)+' '+(cx-w+14)+','+(cy+8)+' '+(cx-w+23)+','+(cy-8)+' '+(cx-w+32)+','+(cy+8)+' '+(cx-w+41)+','+(cy-8)+' '+(cx+w)+','+cy+'" fill="none"/>'+lbl(cx,cy-16,t);
    else if(k=="lamp")o+='<circle cx="'+cx+'" cy="'+cy+'" r="14" fill="#fff"/><path d="M'+(cx-10)+','+(cy-10)+'L'+(cx+10)+','+(cy+10)+'M'+(cx+10)+','+(cy-10)+'L'+(cx-10)+','+(cy+10)+'"/><line x1="'+(cx-w)+'" y1="'+cy+'" x2="'+(cx-14)+'" y2="'+cy+'"/><line x1="'+(cx+14)+'" y1="'+cy+'" x2="'+(cx+w)+'" y2="'+cy+'"/>'+lbl(cx,cy-22,t);
    else if(k=="amm"||k=="volt")o+='<circle cx="'+cx+'" cy="'+cy+'" r="14" fill="#fff"/>'+lbl(cx,cy+5,k=="amm"?"A":"V")+'<line x1="'+(cx-w)+'" y1="'+cy+'" x2="'+(cx-14)+'" y2="'+cy+'"/><line x1="'+(cx+14)+'" y1="'+cy+'" x2="'+(cx+w)+'" y2="'+cy+'"/>'+lbl(cx,cy-22,t);
    else if(k=="sw")o+='<circle cx="'+(cx-w+3)+'" cy="'+cy+'" r="3" fill="#111"/><circle cx="'+(cx+w-3)+'" cy="'+cy+'" r="3" fill="#111"/><line x1="'+(cx-w+3)+'" y1="'+cy+'" x2="'+(cx+w-6)+'" y2="'+(cy-16)+'"/>'+lbl(cx,cy+22,t||"S");
    else if(k=="fuse")o+='<rect x="'+(cx-w)+'" y="'+(cy-6)+'" width="'+(2*w)+'" height="12" fill="#fff"/><line x1="'+(cx-w)+'" y1="'+cy+'" x2="'+(cx+w)+'" y2="'+cy+'"/>'+lbl(cx,cy-14,t||"fuse");
    else if(k=="rheo")o+='<rect x="'+(cx-w)+'" y="'+(cy-7)+'" width="'+(2*w)+'" height="14" fill="#fff"/><path d="M'+(cx-8)+','+(cy-24)+'L'+(cx+8)+','+(cy-24)+'L'+(cx+8)+','+(cy-8)+'M'+(cx+8)+','+(cy-8)+'l-4,-6M'+(cx+8)+','+(cy-8)+'l4,-6" fill="none"/>'+lbl(cx,cy+24,t||"rheostat");
    else o+='<rect x="'+(cx-w)+'" y="'+(cy-8)+'" width="'+(2*w)+'" height="16" fill="#fff"/>'+lbl(cx,cy-14,t||k);
    return o}
  var wire='<g stroke-width="1.8">',cur=x;
  var seq=[];items.forEach(function(it){seq.push(it)});
  var xs=[],xx=X0+30;
  seq.forEach(function(it){var br=(it&&it.par)?it.par.length:1;maxBr=Math.max(maxBr,br);xs.push(xx+STEP/2);xx+=STEP+((it&&it.par)?24:0)});
  var X1=xx+10,bottom=top+Math.max(130,(maxBr-1)*58+70);
  // main wires
  wire+='<polyline points="'+X0+','+top+' '+X1+','+top+' '+X1+','+bottom+' '+X0+','+bottom+'" fill="none"/>';
  // cell on left wire
  var cy=(top+bottom)/2;
  wire+='<line x1="'+X0+'" y1="'+top+'" x2="'+X0+'" y2="'+(cy-14)+'"/><line x1="'+X0+'" y1="'+(cy+14)+'" x2="'+X0+'" y2="'+bottom+'"/>';
  wire+='<line x1="'+(X0-16)+'" y1="'+(cy-14)+'" x2="'+(X0+16)+'" y2="'+(cy-14)+'" stroke-width="2.6"/><line x1="'+(X0-9)+'" y1="'+(cy+14)+'" x2="'+(X0+9)+'" y2="'+(cy+14)+'" stroke-width="4"/>';
  wire+=lbl(X0-14,cy-18,"+","end")+lbl(X0-14,cy+22,"−","end")+lbl(X0+22,cy+4,cellL,"start");
  if(rr)wire+=lbl(X0+22,cy+20,"r = "+rr.replace(/^r\s*=\s*/,""),"start");
  // items
  seq.forEach(function(it,i){var cx=xs[i];
    if(it&&it.par){var br=it.par,ix0=cx-STEP/2-4,ix1=cx+STEP/2+4,ys=br.map(function(_,j){return top+j*58});
      wire+='<line x1="'+(cx-STEP/2-12)+'" y1="'+top+'" x2="'+ix0+'" y2="'+top+'"/><line x1="'+ix1+'" y1="'+top+'" x2="'+(cx+STEP/2+12)+'" y2="'+top+'"/>';
      wire+='<line x1="'+ix0+'" y1="'+top+'" x2="'+ix0+'" y2="'+ys[ys.length-1]+'"/><line x1="'+ix1+'" y1="'+top+'" x2="'+ix1+'" y2="'+ys[ys.length-1]+'"/>';
      br.forEach(function(b,j){wire+='<g>'+sym(b,cx,ys[j]).replace(new RegExp('x1="'+(cx-STEP/2+8)+'"','g'),'x1="'+ix0+'"').replace(new RegExp('x2="'+(cx+STEP/2-8)+'"','g'),'x2="'+ix1+'"')+'</g>';if(j>0||br.length>1)wire+='<circle cx="'+ix0+'" cy="'+ys[j]+'" r="2.6" fill="#111"/><circle cx="'+ix1+'" cy="'+ys[j]+'" r="2.6" fill="#111"/>'});
    }else wire+=sym(it,cx,top)});
  wire+='</g>';
  var W=X1+40,H=bottom+30;
  return '<svg viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Circuit diagram"><g stroke="#111" fill="none" stroke-width="1.8">'+wire+'</g></svg>';
}
window.MDF={std:drawStd,ray:drawRay,circuit:drawCircuit,parts:function(n){return D[n]?Object.keys(D[n].parts):null}};
})();
