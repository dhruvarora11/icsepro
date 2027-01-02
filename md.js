/* ICSE Pro: renders AI output as real maths (KaTeX), tables, graphs and diagrams.
   Self-contained, no network calls except loading the self-hosted KaTeX files. */
(function(){
"use strict";
var KX=null,KXLOAD=0,mcache={},fcache={};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function num(v,d){v=+v;return isFinite(v)?v:d}
function r2(v){return Math.round(v*100)/100}

/* ---------- files that load only when they are needed: useJS(file) ---------- */
/* A request can stay without any answer, and then a page would say "Loading..." for ever. So after 5 seconds without an answer this asks once more,
   on a new connection ("omit" makes the browser open one, "no-store" keeps it from waiting for the first request). The first whole file wins and runs once.
   No answer after 20 seconds: it gives up, and the page says so. A file that is coming in slowly gets a minute more. */
var FILES={};
window.useJS=function(f){return fetchFile(f,function(t){var s=document.createElement("script");s.textContent=t+"\n//# sourceURL="+f;document.head.appendChild(s)})};
/* the same for a file of words, such as the notes of a chapter: useText(file) gives its text */
window.useText=function(f){return fetchFile(f,function(t){return t})};
function fetchFile(f,use){
  return FILES[f]||(FILES[f]=new Promise(function(ok,no){
    var C=[],run=0,got=0,end=0,t1,t2;
    function stop(){end=1;clearTimeout(t1);clearTimeout(t2);C.forEach(function(c){c.abort()})}
    function fail(){if(end)return;stop();delete FILES[f];no(new Error("not loaded: "+f))}
    function ask(){
      if(end||C.length>1)return;
      var c=new AbortController(),o={signal:c.signal},my=0;
      if(C.length){o.credentials="omit";o.cache="no-store"}
      C.push(c);run++;
      fetch(f,o).then(function(r){if(!r.ok)throw new Error(r.status);my=1;got++;return r.text()}).then(function(t){
        if(end)return;stop();ok(use(t));
      }).catch(function(){if(end)return;run--;got-=my;if(C.length<2)ask();else if(!run)fail()});
    }
    ask();
    t1=setTimeout(function(){if(!got)ask()},5000);
    t2=setTimeout(function(){if(!got)return fail();ask();t2=setTimeout(fail,60000)},20000);
  }));
}

/* ---------- KaTeX lazy loader ---------- */
function loadKatex(){
  if(KX||KXLOAD)return;KXLOAD=1;
  var l=document.createElement("link");l.rel="stylesheet";l.href="vendor/katex/katex.min.css";document.head.appendChild(l);
  useJS("vendor/katex/katex.min.js").then(function(){KX=window.katex;refresh()},function(){KXLOAD=0;KX=null});
}
function texHTML(tex,disp){
  var k=(disp?"D":"I")+tex;if(mcache[k])return mcache[k];
  if(!KX)return null;
  try{
    /* C_4H_10 in a chemical formula: LaTeX would lower only the first digit */
    tex=tex.replace(/\\mathrm\{((?:[^{}]|\{[^{}]*\})*)\}/g,function(z){return z.replace(/_(\d{2,})/g,"_{$1}")});
    var h=KX.renderToString(tex,{displayMode:!!disp,throwOnError:false,strict:"ignore",trust:false,maxExpand:1000,maxSize:50,
      macros:{"\\degree":"^\\circ","\\R":"\\mathbb{R}","\\N":"\\mathbb{N}","\\Z":"\\mathbb{Z}","\\Q":"\\mathbb{Q}"}});
    if(Object.keys(mcache).length>800)mcache={};
    return mcache[k]=h;
  }catch(e){return null}
}
function mathSpan(tex,disp){
  var h=texHTML(tex,disp);
  return '<span class="mj'+(disp?" md-d":"")+'" data-t="'+esc(tex)+'" data-d="'+(disp?1:0)+'"'+(h?' data-r="1">'+h:'>'+esc(disp?"$$"+tex+"$$":"$"+tex+"$"))+'</span>';
}
function refresh(){
  if(!KX)return;
  var n=document.querySelectorAll(".mj:not([data-r])");
  for(var i=0;i<n.length;i++){var e=n[i],h=texHTML(e.getAttribute("data-t"),e.getAttribute("data-d")=="1");if(h){e.innerHTML=h;e.setAttribute("data-r","1")}}
}

/* ---------- safe expression parser for y = f(x) ---------- */
function compile(src){
  var s=String(src).toLowerCase().replace(/\s+/g,"").replace(/\*\*/g,"^").replace(/²/g,"^2").replace(/³/g,"^3").replace(/π/g,"pi");
  s=s.replace(/^y=|^f\(x\)=/,"");
  var p=0,F={sin:Math.sin,cos:Math.cos,tan:Math.tan,sqrt:Math.sqrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp,asin:Math.asin,acos:Math.acos,atan:Math.atan};
  function pk(){return s[p]}
  function expr(){var v=term();while(pk()=="+"||pk()=="-"){var o=s[p++],t=term();v=bin(v,o,t)}return v}
  function bin(a,o,b){return function(x){var l=a(x),r=b(x);return o=="+"?l+r:o=="-"?l-r:o=="*"?l*r:o=="/"?l/r:Math.pow(l,r)}}
  function term(){var v=unary();while(pk()=="*"||pk()=="/"||(pk()&&/[a-z(0-9.]/.test(pk()))){var o="*";if(pk()=="*"||pk()=="/")o=s[p++];var t=unary();v=bin(v,o,t)}return v}
  function unary(){if(pk()=="-"){p++;var u=unary();return function(x){return -u(x)}}if(pk()=="+"){p++;return unary()}return pow()}
  function pow(){var b=atom();if(pk()=="^"){p++;var e=unary();return bin(b,"^",e)}return b}
  function atom(){
    var c=pk();if(c===undefined)throw 0;
    if(c=="("){p++;var v=expr();if(pk()!=")")throw 0;p++;return v}
    if(/[0-9.]/.test(c)){var m=/^[0-9]*\.?[0-9]+/.exec(s.slice(p));if(!m)throw 0;p+=m[0].length;var k=+m[0];return function(){return k}}
    var w=/^[a-z]+/.exec(s.slice(p));if(!w)throw 0;w=w[0];
    if(w=="x"){p++;return function(x){return x}}
    if(w=="pi"){p+=2;return function(){return Math.PI}}
    if(w=="e"){p++;return function(){return Math.E}}
    if(F[w]){p+=w.length;if(pk()!="(")throw 0;p++;var a=expr();if(pk()!=")")throw 0;p++;var f=F[w];return function(x){return f(a(x))}}
    throw 0;
  }
  var f=expr();if(p<s.length)throw 0;return f;
}

/* ---------- graph DSL -> SVG ---------- */
function nice(span){var raw=span/8,m=Math.pow(10,Math.floor(Math.log10(raw))),n=raw/m;return (n<1.5?1:n<3.5?2:n<7.5?5:10)*m}
function svgWrap(w,h,body,title){return '<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(title||"Figure")+'">'+body+'</svg>'}
function lbl(x,y,t,a,extra){return '<text x="'+r2(x)+'" y="'+r2(y)+'" text-anchor="'+(a||"middle")+'" '+(extra||"")+'>'+esc(t)+'</text>'}
/* label text with _sub and ^sup (L_1, x_{12}, x^2) and a white halo so it stays readable over lines */
var HALO='style="stroke:#fff;stroke-width:3.2px;paint-order:stroke;stroke-linejoin:round"';
function rich(t){t=String(t==null?"":t).slice(0,60);var o="",re=/([_^])(\{([^{}]*)\}|([A-Za-z0-9′'+\-]))/g,last=0,m;
  while((m=re.exec(t))){o+=esc(t.slice(last,m.index));var v=m[3]!=null?m[3]:m[4];o+='<tspan baseline-shift="'+(m[1]=="_"?"sub":"super")+'" font-size="72%">'+esc(v)+'</tspan>';last=re.lastIndex}
  return o+esc(t.slice(last))}
function plainLen(t){return String(t).replace(/[_^]\{([^{}]*)\}/g,"$1").replace(/[_^]/g,"").length}
function lblR(x,y,t,a,cls){return '<text x="'+r2(x)+'" y="'+r2(y)+'" text-anchor="'+(a||"middle")+'" '+(cls?'class="'+cls+'" ':'')+HALO+'>'+rich(t)+'</text>'}
function dSeg(px,py,s){var ax=s[0],ay=s[1],bx=s[2],by=s[3],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,t=L?((px-ax)*dx+(py-ay)*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(ax+t*dx),py-(ay+t*dy))}
function clipBox(x0,y0,x1,y1,b){var t0=0,t1=1,dx=x1-x0,dy=y1-y0,P=[-dx,dx,-dy,dy],Q=[x0-b[0],b[2]-x0,y0-b[1],b[3]-y0];
  for(var i=0;i<4;i++){if(P[i]==0){if(Q[i]<0)return null}else{var r=Q[i]/P[i];if(P[i]<0){if(r>t1)return null;if(r>t0)t0=r}else{if(r<t0)return null;if(r<t1)t1=r}}}
  return [x0+t0*dx,y0+t0*dy,x0+t1*dx,y0+t1*dy]}

function drawCoord(g){
  var W=440,H=440,M=34,xr=g.x||[-6,6],yr=g.y||xr;
  var x0=num(xr[0],-6),x1=num(xr[1],6),y0=num(yr[0],-6),y1=num(yr[1],6);if(x1<=x0)x1=x0+1;if(y1<=y0)y1=y0+1;
  var pw=W-2*M,ph=H-2*M;
  /* points that must sit on a line: lines may name points ("p":["P","Q"]) and points may say "on":"L_1" (or a line index); the app then puts them exactly on the line */
  try{
    var PN={},pts=(g.points||[]).slice(0,40),lns=(g.lines||[]).slice(0,12);
    function key(t){return String(t==null?"":t).replace(/[\s{}]/g,"").replace(/\(.*$/,"").toLowerCase()}
    pts.forEach(function(q){if(q.on==null&&q.l)PN[key(q.l)]=[num(q.x,0),num(q.y,0)]});
    function res(l){if(!l||!l.p)return;l.p=l.p.map(function(q){return typeof q=="string"?(PN[key(q)]||null):q}).filter(Boolean)}
    lns.forEach(res);
    function findLine(on){if(typeof on=="number")return lns[on];var k=key(on);for(var i=0;i<lns.length;i++)if(key(lns[i].l)==k)return lns[i];return null}
    pts.forEach(function(q){if(q.on==null)return;var L=findLine(q.on);if(!L||!L.p||L.p.length<2)return;
      var a=L.p[0],z=L.p[L.p.length-1],ax=num(a[0],0),ay=num(a[1],0),zx=num(z[0],0),zy=num(z[1],0);
      if(Math.abs(zx-ax)<1e-9){q.x=ax}else if(q.x!=null&&isFinite(+q.x)){q.y=ay+(zy-ay)*(+q.x-ax)/(zx-ax)}else if(q.y!=null&&Math.abs(zy-ay)>1e-9){q.x=ax+(zx-ax)*(+q.y-ay)/(zy-ay)}
      if(q.l)PN[key(q.l)]=[num(q.x,0),num(q.y,0)]});
    lns.forEach(res);
  }catch(e){}
  function X(x){return M+(x-x0)/(x1-x0)*pw}function Y(y){return H-M-(y-y0)/(y1-y0)*ph}
  var sx=Math.max(1,nice(x1-x0)),sy=Math.max(1,nice(y1-y0));if(g.step){sx=sy=num(g.step,1)}
  var b='<defs><clipPath id="cp"><rect x="'+M+'" y="'+M+'" width="'+pw+'" height="'+ph+'"/></clipPath></defs>';
  b+='<rect x="'+M+'" y="'+M+'" width="'+pw+'" height="'+ph+'" fill="#fff" stroke="#bbb" stroke-width="1"/>';
  var gr="";
  for(var i=Math.ceil(x0/sx);i*sx<=x1+1e-9;i++){var xv=i*sx;gr+='<line x1="'+r2(X(xv))+'" y1="'+M+'" x2="'+r2(X(xv))+'" y2="'+(H-M)+'"/>'}
  for(i=Math.ceil(y0/sy);i*sy<=y1+1e-9;i++){var yv=i*sy;gr+='<line x1="'+M+'" y1="'+r2(Y(yv))+'" x2="'+(W-M)+'" y2="'+r2(Y(yv))+'"/>'}
  if(g.grid!==false)b+='<g stroke="#d9dee5" stroke-width="1">'+gr+'</g>';
  var ax=Math.min(Math.max(0,x0),x1),ay=Math.min(Math.max(0,y0),y1);
  b+='<g stroke="#111" stroke-width="1.6"><line x1="'+M+'" y1="'+r2(Y(ay))+'" x2="'+(W-M)+'" y2="'+r2(Y(ay))+'"/><line x1="'+r2(X(ax))+'" y1="'+M+'" x2="'+r2(X(ax))+'" y2="'+(H-M)+'"/></g>';
  b+='<g fill="#111" stroke="none"><polygon points="'+(W-M+7)+','+r2(Y(ay))+' '+(W-M)+','+(r2(Y(ay))-3.5)+' '+(W-M)+','+(r2(Y(ay))+3.5)+'"/><polygon points="'+r2(X(ax))+','+(M-7)+' '+(r2(X(ax))-3.5)+','+M+' '+(r2(X(ax))+3.5)+','+M+'"/></g>';
  var tk="",TKP=[];
  for(i=Math.ceil(x0/sx);i*sx<=x1+1e-9;i++){xv=r2(i*sx);if(xv!==0||ax!==0){tk+=lblR(X(xv),Math.min(H-M+14,Y(ay)+15),String(xv),"middle");TKP.push([X(xv),Math.min(H-M+14,Y(ay)+15)-4,String(xv).length*7])}}
  for(i=Math.ceil(y0/sy);i*sy<=y1+1e-9;i++){yv=r2(i*sy);if(yv!==0){tk+=lblR(X(ax)-5,Y(yv)+4,String(yv),"end");TKP.push([X(ax)-5-String(yv).length*3.5,Y(yv),String(yv).length*7])}}
  if(x0<=0&&0<=x1&&y0<=0&&0<=y1)tk+=lblR(X(0)-5,Y(0)+13,"O","end");
  b+='<g class="tk">'+tk+'</g>';
  b+=lblR(W-M+2,Y(ay)-9,g.xl||"x","end","ax")+lblR(X(ax)+9,M-4,g.yl||"y","start","ax");
  var BOX=[M,M,W-M,H-M],SEG=[[M,Y(ay),W-M,Y(ay)],[X(ax),M,X(ax),H-M]],d="",cols=["#d6336c","#1c7ed6","#2b8a3e","#e8590c","#7048e8"],ci=0;
  b+='<g clip-path="url(#cp)" fill="none" stroke-linejoin="round">';
  (g.fn||[]).slice(0,6).forEach(function(f){
    try{var fx=compile(f.expr||f.e||f),dom=f.dom||[x0,x1],a=num(dom[0],x0),z=num(dom[1],x1),N=320,pts=[],path="",pen=0;
      for(var k=0;k<=N;k++){var xx=a+(z-a)*k/N,yy=fx(xx);
        if(isFinite(yy)&&Math.abs(yy)<1e4){path+=(pen?"L":"M")+r2(X(xx))+" "+r2(Y(yy))+" ";pen=1}else pen=0}
      var c=f.c||cols[ci++%cols.length];
      b+='<path d="'+path+'" stroke="'+c+'" stroke-width="2.2"'+(f.dash?' stroke-dasharray="6 4"':"")+'/>';
      for(var k2=0;k2<N;k2+=8){var xa=a+(z-a)*k2/N,xb=a+(z-a)*Math.min(N,k2+8)/N,ya=fx(xa),yb=fx(xb);if(isFinite(ya)&&isFinite(yb)&&Math.abs(ya)<1e4&&Math.abs(yb)<1e4){var cs2=clipBox(X(xa),Y(ya),X(xb),Y(yb),BOX);if(cs2)SEG.push(cs2)}}
    }catch(e){}
  });
  (g.circles||[]).slice(0,8).forEach(function(c){var cc=c.c||[0,0],r=num(c.r,1);b+='<ellipse cx="'+r2(X(num(cc[0],0)))+'" cy="'+r2(Y(num(cc[1],0)))+'" rx="'+r2(r/(x1-x0)*pw)+'" ry="'+r2(r/(y1-y0)*ph)+'" stroke="#1c7ed6" stroke-width="2"/>'});
  (g.polys||[]).slice(0,10).forEach(function(p){
    var P=(p.p||[]).slice(0,30).map(function(q){return [num(q[0],0),num(q[1],0)]});if(P.length<2)return;
    var c=p.c||cols[ci++%cols.length];
    b+='<polygon points="'+P.map(function(q){return r2(X(q[0]))+","+r2(Y(q[1]))}).join(" ")+'" stroke="'+c+'" stroke-width="2.2" fill="'+c+'" fill-opacity="'+(p.fill===false?0:0.12)+'"'+(p.dash?' stroke-dasharray="6 4"':"")+'/>';
    for(var k=0;k<P.length;k++){var q1=P[k],q2=P[(k+1)%P.length];SEG.push([X(q1[0]),Y(q1[1]),X(q2[0]),Y(q2[1])])}
  });
  (g.lines||[]).slice(0,12).forEach(function(l){
    var P=(l.p||[]).slice(0,60).map(function(q){return [num(q[0],0),num(q[1],0)]});if(P.length<2)return;
    var c=l.c||cols[ci++%cols.length];
    if(l.inf&&P.length==2){var dx=P[1][0]-P[0][0],dy=P[1][1]-P[0][1],T=1000;P=[[P[0][0]-dx*T,P[0][1]-dy*T],[P[0][0]+dx*T,P[0][1]+dy*T]]}
    b+='<polyline points="'+P.map(function(q){return r2(X(q[0]))+","+r2(Y(q[1]))}).join(" ")+'" stroke="'+c+'" stroke-width="2.2"'+(l.dash?' stroke-dasharray="6 4"':"")+'/>';
    for(var k=1;k<P.length;k++){var cs=clipBox(X(P[k-1][0]),Y(P[k-1][1]),X(P[k][0]),Y(P[k][1]),BOX);if(cs)SEG.push(cs)}
    l._px=SEG.length?SEG[SEG.length-1]:null;
  });
  b+='</g>';
  var lt="";
  (g.polys||[]).slice(0,10).forEach(function(p){
    var P=(p.p||[]),n=p.names||[],cx=0,cy=0;P.forEach(function(q){cx+=num(q[0],0);cy+=num(q[1],0)});cx/=P.length||1;cy/=P.length||1;
    P.forEach(function(q,i){if(!n[i])return;var qx=X(num(q[0],0)),qy=Y(num(q[1],0)),vx=qx-X(cx),vy=qy-Y(cy),m=Math.hypot(vx,vy)||1;
      lt+='<circle cx="'+r2(qx)+'" cy="'+r2(qy)+'" r="3" fill="#111" stroke="none"/>'+lbl(qx+vx/m*13,qy+vy/m*13+4,n[i],"middle",'class="pl"')});
    if(p.l)lt+=lbl(X(cx),Y(cy)+4,p.l,"middle",'class="pl"');
  });
  var TAKEN=TKP.slice();
  function score(x,y,w,a){var cx=a=="start"?x+w/2:a=="end"?x-w/2:x,cy=y-4,m=1e9;SEG.forEach(function(sg){m=Math.min(m,dSeg(cx,cy,sg)-(w/2)*0.6)});
    TAKEN.forEach(function(t){m=Math.min(m,Math.hypot(cx-t[0],cy-t[1])-(w+t[2])/2.4)});
    if(cx-w/2<M+2||cx+w/2>W-M-2||cy-7<M+2||cy+7>H-M-2)m-=40;return m}
  function place(px,py,t,cands){var w=plainLen(t)*8+4,best=null;
    cands.forEach(function(o){var sc=score(px+o[0],py+o[1],w,o[2]);if(!best||sc>best[0])best=[sc,o]});
    var o=best[1],x=px+o[0],y=py+o[1];TAKEN.push([o[2]=="start"?x+w/2:o[2]=="end"?x-w/2:x,y-4,w]);return lblR(x,y,t,o[2],"pl")}
  (g.points||[]).slice(0,40).forEach(function(p){TAKEN.push([X(num(p.x,0)),Y(num(p.y,0)),8])});
  (g.lines||[]).slice(0,12).forEach(function(l){if(!l.l||!l._px)return;var sg=l._px,ex=sg[2],ey=sg[3],sx=sg[0],sy=sg[1];
    if(ex<sx||(ex==sx&&ey>sy)){ex=sg[0];ey=sg[1];sx=sg[2];sy=sg[3]}
    var L=Math.hypot(ex-sx,ey-sy)||1,ux=(ex-sx)/L,uy=(ey-sy)/L,nx=uy,ny=-ux;if(ny>0){nx=-nx;ny=-ny}
    var w=plainLen(l.l)*8+4,best=null;[0.85,0.72,0.6,0.45,0.3,0.15].forEach(function(f,fi){var bx=sx+(ex-sx)*f,by=sy+(ey-sy)*f;
      [[nx*14,ny*14+4,"middle"],[-nx*14,-ny*14+8,"middle"]].forEach(function(o){var sc=score(bx+o[0],by+o[1],w,o[2])-fi*1.5;if(!best||sc>best[0])best=[sc,bx+o[0],by+o[1],o[2]]})});
    TAKEN.push([best[1],best[2]-4,w]);lt+=lblR(best[1],best[2],l.l,best[3],"pl")});
  (g.fn||[]).slice(0,6).forEach(function(f){if(f.l){try{var fx=compile(f.expr||f.e||f),dom=f.dom||[x0,x1],da=Math.max(num(dom[0],x0),x0),dz=Math.min(num(dom[1],x1),x1),xx=null,yy;
    for(var k=0;k<=40;k++){var xt=dz-(dz-da)*(0.06+k*0.022),yt=fx(xt);if(isFinite(yt)&&yt>y0+(y1-y0)*0.08&&yt<y1-(y1-y0)*0.08){xx=xt;yy=yt;break}}
    if(xx!=null)lt+=place(X(xx),Y(yy),f.l,[[10,4,"start"],[-10,4,"end"],[0,-10,"middle"],[0,18,"middle"]])}catch(e){}}});
  (g.points||[]).slice(0,40).forEach(function(p){var px=X(num(p.x,0)),py=Y(num(p.y,0));
    lt+='<circle cx="'+r2(px)+'" cy="'+r2(py)+'" r="3.6" fill="#111" stroke="none"/>';if(p.l)lt+=place(px,py,p.l,[[7,-7,"start"],[-7,-7,"end"],[7,16,"start"],[-7,16,"end"],[0,-10,"middle"],[0,20,"middle"],[10,4,"start"],[-10,4,"end"]])});
  (g.texts||[]).slice(0,20).forEach(function(t){lt+=lblR(X(num(t.x,0)),Y(num(t.y,0)),t.t||"","middle","pl")});
  b+=lt;
  var tt=String(g.title||"").trim();if(/^(coordinate|co-ordinate|graph|figure|diagram|question|problem|plot)\b[\w\s-]{0,30}$/i.test(tt)&&!/[=:(\d]/.test(tt))tt="";
  if(tt)return svgWrap(W,H+26,lblR(W/2,18,tt,"middle","ft")+'<g transform="translate(0,26)">'+b+'</g>',tt);
  return svgWrap(W,H,b,"Graph");
}

function drawNumberLine(g){
  var W=460,H=96,M=30,a=num(g.min,-5),z=num(g.max,5);if(z<=a)z=a+1;
  function X(v){return M+(v-a)/(z-a)*(W-2*M)}
  var step=Math.max(1,num(g.step,Math.ceil((z-a)/14))),y=52,b="";
  b+='<line x1="'+(M-14)+'" y1="'+y+'" x2="'+(W-M+14)+'" y2="'+y+'" stroke="#111" stroke-width="1.6"/><polygon points="'+(W-M+20)+','+y+' '+(W-M+12)+','+(y-4)+' '+(W-M+12)+','+(y+4)+'" fill="#111" stroke="none"/><polygon points="'+(M-20)+','+y+' '+(M-12)+','+(y-4)+' '+(M-12)+','+(y+4)+'" fill="#111" stroke="none"/>';
  var t="";for(var v=Math.ceil(a/step)*step;v<=z+1e-9;v+=step){t+='<line x1="'+r2(X(v))+'" y1="'+(y-5)+'" x2="'+r2(X(v))+'" y2="'+(y+5)+'" stroke="#111" stroke-width="1.2"/>'+lbl(X(v),y+22,String(r2(v)),"middle")}
  b+=t;
  (g.segs||[]).slice(0,6).forEach(function(s){
    var lo=s.a==null?a-1:num(s.a,a),hi=s.b==null?z+1:num(s.b,z),c=s.c||"#d6336c";
    b+='<line x1="'+r2(X(lo))+'" y1="'+y+'" x2="'+r2(X(hi))+'" y2="'+y+'" stroke="'+c+'" stroke-width="5" stroke-linecap="butt"/>';
    if(s.a!=null)b+='<circle cx="'+r2(X(lo))+'" cy="'+y+'" r="5.5" fill="'+(s.ao?"#fff":c)+'" stroke="'+c+'" stroke-width="2.2"/>';
    if(s.b!=null)b+='<circle cx="'+r2(X(hi))+'" cy="'+y+'" r="5.5" fill="'+(s.bo?"#fff":c)+'" stroke="'+c+'" stroke-width="2.2"/>';
  });
  (g.points||[]).slice(0,20).forEach(function(p){var v=num(p.x!=null?p.x:p,0);b+='<circle cx="'+r2(X(v))+'" cy="'+y+'" r="4.5" fill="#111" stroke="none"/>'+(p.l?lbl(X(v),y-12,p.l,"middle",'class="pl"'):"")});
  if(g.title)b+=lbl(W/2,16,g.title,"middle",'class="ft"');
  return svgWrap(W,H,b,g.title||"Number line");
}

function drawBars(g){
  var xs=(g.x||[]).slice(0,24).map(String),ys=(g.y||[]).slice(0,24).map(function(v){return num(v,0)}),n=Math.min(xs.length,ys.length);
  if(!n)throw 0;
  var W=460,H=340,M=46,mt=34,mb=52,pw=W-M-16,ph=H-mt-mb,mx=Math.max.apply(null,ys.slice(0,n))||1,step=nice(mx*1.05)||1,top=Math.ceil(mx/step)*step||step;
  function Y(v){return mt+ph-v/top*ph}
  var b='<rect x="'+M+'" y="'+mt+'" width="'+pw+'" height="'+ph+'" fill="#fff" stroke="#bbb"/>',gr="",tk="";
  for(var v=0;v<=top+1e-9;v+=step){gr+='<line x1="'+M+'" y1="'+r2(Y(v))+'" x2="'+(M+pw)+'" y2="'+r2(Y(v))+'"/>';tk+=lbl(M-6,Y(v)+4,String(r2(v)),"end")}
  b+='<g stroke="#d9dee5">'+gr+'</g><g class="tk">'+tk+'</g>';
  var bw=pw/n,gap=g.kind=="bar"?bw*0.22:0;
  for(var i=0;i<n;i++){var x=M+i*bw+gap/2,w=bw-gap,h=ys[i]/top*ph;
    b+='<rect x="'+r2(x)+'" y="'+r2(Y(ys[i]))+'" width="'+r2(w)+'" height="'+r2(h)+'" fill="#1c7ed6" fill-opacity=".55" stroke="#111" stroke-width="1.3"/>';
    b+=lbl(x+w/2,H-mb+16,xs[i],"middle",'class="tk"');
    if(g.values!==false)b+=lbl(x+w/2,Y(ys[i])-5,String(r2(ys[i])),"middle",'class="pl"')}
  b+='<line x1="'+M+'" y1="'+mt+'" x2="'+M+'" y2="'+(mt+ph)+'" stroke="#111" stroke-width="1.6"/><line x1="'+M+'" y1="'+(mt+ph)+'" x2="'+(M+pw)+'" y2="'+(mt+ph)+'" stroke="#111" stroke-width="1.6"/>';
  b+=lbl(M+pw/2,H-8,g.xl||"","middle",'class="ax"')+'<text x="14" y="'+(mt+ph/2)+'" text-anchor="middle" class="ax" transform="rotate(-90 14 '+(mt+ph/2)+')">'+esc(g.yl||"")+'</text>';
  if(g.title)b+=lbl(W/2,18,g.title,"middle",'class="ft"');
  return svgWrap(W,H,b,g.title||"Bar graph");
}

function drawPie(g){
  var L=(g.labels||[]).slice(0,10).map(String),V=(g.values||[]).slice(0,10).map(function(v){return Math.max(0,num(v,0))}),n=Math.min(L.length,V.length),tot=0;
  for(var i=0;i<n;i++)tot+=V[i];if(!n||!tot)throw 0;
  var W=420,H=330,cx=210,cy=170,r=110,a=-Math.PI/2,b="",cols=["#4dabf7","#ff8787","#69db7c","#ffd43b","#b197fc","#ffa94d","#66d9e8","#f783ac","#a9e34b","#adb5bd"];
  for(i=0;i<n;i++){var th=V[i]/tot*Math.PI*2,a2=a+th,x1=cx+r*Math.cos(a),y1=cy+r*Math.sin(a),x2=cx+r*Math.cos(a2),y2=cy+r*Math.sin(a2);
    b+=n==1?'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+cols[0]+'" stroke="#111" stroke-width="1.3"/>':'<path d="M'+cx+' '+cy+' L'+r2(x1)+' '+r2(y1)+' A'+r+' '+r+' 0 '+(th>Math.PI?1:0)+' 1 '+r2(x2)+' '+r2(y2)+' Z" fill="'+cols[i%10]+'" stroke="#111" stroke-width="1.3"/>';
    var m=a+th/2;b+=lbl(cx+(r+16)*Math.cos(m),cy+(r+16)*Math.sin(m)+4,L[i]+(g.pct?" ("+Math.round(V[i]/tot*100)+"%)":g.values_show?" ("+V[i]+")":""),Math.cos(m)>0.2?"start":Math.cos(m)<-0.2?"end":"middle",'class="pl"');a=a2}
  if(g.title)b+=lbl(W/2,18,g.title,"middle",'class="ft"');
  return svgWrap(W,H,b,g.title||"Pie chart");
}


/* geometry figures: the app computes the construction, the AI only describes it */
function drawGeo(g){
  var P={},C=[],NM=[],S=[];
  Object.keys(g.pts||{}).forEach(function(k){P[k]=[num(g.pts[k][0],0),num(g.pts[k][1],0)];NM.push(k)});
  function pt(v){if(Array.isArray(v))return [num(v[0],0),num(v[1],0)];if(P[v])return P[v];throw 0}
  (g.circles||[]).slice(0,6).forEach(function(c){C.push({c:pt(c.c),r:Math.abs(num(c.r,1)),n:c.l})});
  function dirv(d){if(d.length==2&&typeof d[0]=="string"){var a=pt(d[0]),b=pt(d[1]);return [b[0]-a[0],b[1]-a[1]]}return [num(d[0],1),num(d[1],0)]}
  (g.ops||[]).slice(0,40).forEach(function(o){
   try{
    var k=o.op,c;
    if(k=="extp"){c=C[o.circle||0];P[o.name]=[c.c[0]+Math.abs(num(o.dist,c.r*2)),c.c[1]];NM.push(o.name)}
    else if(k=="tsec"){var t=Math.abs(num(o.t,6)),a=Math.abs(num(o.a,4)),b=Math.abs(num(o.b,0));if(!b||Math.abs(t*t-a*b)>0.02*t*t)b=t*t/a;if(a>b){var sw=a;a=b;b=sw}
      var r=Math.abs(num(o.r,0));if(!r||r<(b-a)/2*1.15)r=Math.max((b-a)/2*1.25,0.5);var d=Math.sqrt(r*r+t*t),m=(a+b)/2,ct=Math.min(1,m/d),st=Math.sqrt(1-ct*ct);
      if(!C.length)C.push({c:[0,0],r:r});else C[0]={c:[0,0],r:r};P[o.names[0]]=[d,0];var u=[-ct,st];P[o.names[2]]=[d+a*u[0],a*u[1]];P[o.names[3]]=[d+b*u[0],b*u[1]];var al=Math.acos(Math.min(1,r/d));P[o.names[1]]=[r*Math.cos(al),-r*Math.sin(al)];
      if(o.center){P[o.center]=[0,0];NM.push(o.center)}o.names.slice(0,4).forEach(function(n){NM.push(n)})}
    else if(k=="inter"){var A=C[o.circles[0]],B=C[o.circles[1]],dx=B.c[0]-A.c[0],dy=B.c[1]-A.c[1],d=Math.hypot(dx,dy),a=(A.r*A.r-B.r*B.r+d*d)/(2*d),h2=A.r*A.r-a*a;if(h2<0||!d)throw 0;var h=Math.sqrt(h2),ux=dx/d,uy=dy/d,mx=A.c[0]+a*ux,my=A.c[1]+a*uy;
      P[o.names[0]]=[mx-h*uy,my+h*ux];P[o.names[1]]=[mx+h*uy,my-h*ux];NM.push(o.names[0],o.names[1])}
    else if(k=="tangent"){c=C[o.circle];var F=pt(o.from),th=Math.atan2(F[1]-c.c[1],F[0]-c.c[0]),dd=Math.hypot(F[0]-c.c[0],F[1]-c.c[1]);if(dd<=c.r)throw 0;var al=Math.acos(c.r/dd)*(o.side<0?-1:1);
      P[o.name]=[c.c[0]+c.r*Math.cos(th+al),c.c[1]+c.r*Math.sin(th+al)];NM.push(o.name)}
    else if(k=="oncircle"){c=C[o.circle];var an=num(o.angle,0)*Math.PI/180;P[o.name]=[c.c[0]+c.r*Math.cos(an),c.c[1]+c.r*Math.sin(an)];NM.push(o.name)}
    else if(k=="linecircle"){c=C[o.circle];var F2=pt(o.from),dv=dirv(o.dir),dd2=dv[0]*dv[0]+dv[1]*dv[1],t=-2*((F2[0]-c.c[0])*dv[0]+(F2[1]-c.c[1])*dv[1])/dd2;P[o.name]=[F2[0]+t*dv[0],F2[1]+t*dv[1]];NM.push(o.name)}
    else if(k=="mid"){var a1=pt(o.of[0]),b1=pt(o.of[1]);P[o.name]=[(a1[0]+b1[0])/2,(a1[1]+b1[1])/2];NM.push(o.name)}
    else if(k=="online"){var a2=pt(o.a),b2=pt(o.b),tt=num(o.t,0.5);P[o.name]=[a2[0]+tt*(b2[0]-a2[0]),a2[1]+tt*(b2[1]-a2[1])];NM.push(o.name)}
   }catch(e){}
  });
  var all=[];C.forEach(function(c){all.push([c.c[0]-c.r,c.c[1]-c.r],[c.c[0]+c.r,c.c[1]+c.r])});NM.forEach(function(n){if(P[n])all.push(P[n])});
  var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;all.forEach(function(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])});
  if(!isFinite(x0))throw 0;
  var W=460,H=400,M=34,sc=Math.min((W-2*M)/((x1-x0)||1),(H-2*M)/((y1-y0)||1)),ox=(W-sc*(x1-x0))/2,oy=(H-sc*(y1-y0))/2;
  function X(x){return ox+(x-x0)*sc}function Y(y){return H-oy-(y-y0)*sc}
  var b="";
  C.forEach(function(c){b+='<circle cx="'+r2(X(c.c[0]))+'" cy="'+r2(Y(c.c[1]))+'" r="'+r2(c.r*sc)+'" stroke-width="2"/>'});
  (g.segs||[]).slice(0,40).forEach(function(s){var a,c2;try{a=pt(s[0]);c2=pt(s[1])}catch(e){return}b+='<line x1="'+r2(X(a[0]))+'" y1="'+r2(Y(a[1]))+'" x2="'+r2(X(c2[0]))+'" y2="'+r2(Y(c2[1]))+'" stroke-width="2"'+(s[2]=="dash"?' stroke-dasharray="6 4"':"")+'/>'});
  var cx=(x0+x1)/2,cy=(y0+y1)/2;
  NM.forEach(function(n){if(n[0]=="_"||!P[n])return;var q=P[n],qx=X(q[0]),qy=Y(q[1]),vx=qx-X(cx),vy=qy-Y(cy),m=Math.hypot(vx,vy)||1;
    b+='<circle cx="'+r2(qx)+'" cy="'+r2(qy)+'" r="3.4" fill="#111" stroke="none"/>'+lbl(qx+vx/m*14,qy+vy/m*14+4,n,"middle",'class="pl"')});
  (g.circles||[]).slice(0,6).forEach(function(c,i){if(c.cl){var q=C[i].c;b+='<circle cx="'+r2(X(q[0]))+'" cy="'+r2(Y(q[1]))+'" r="2.6" fill="#111" stroke="none"/>'+lbl(X(q[0])+8,Y(q[1])+16,c.cl,"start",'class="pl"')}});
  if(g.title)b+=lbl(W/2,18,g.title,"middle",'class="ft"');
  return svgWrap(W,H,b,g.title||"Geometry figure");
}

function drawGraph(src){
  var g;try{g=JSON.parse(src)}catch(e){return null}
  if(!g||typeof g!="object")return null;
  try{
    var t=String(g.type||"coord");
    if(t=="numberline")return drawNumberLine(g);
    if(t=="bars"||t=="hist")return drawBars(g);
    if(t=="pie")return drawPie(g);
    if(t=="geo")return drawGeo(g);
    if(t=="std"&&window.MDF)return MDF.std(g);
    if(t=="ray"&&window.MDF)return MDF.ray(g);
    if(t=="circuit"&&window.MDF)return MDF.circuit(g);
    return drawCoord(g);
  }catch(e){return null}
}

/* ---------- sanitiser for model-written SVG (geometry diagrams) ---------- */
var TAGS={svg:1,g:1,line:1,circle:1,ellipse:1,path:1,polygon:1,polyline:1,rect:1,text:1,tspan:1,defs:1,marker:1,title:1};
var ATTR={x:1,y:1,x1:1,y1:1,x2:1,y2:1,cx:1,cy:1,r:1,rx:1,ry:1,d:1,points:1,width:1,height:1,transform:1,fill:1,stroke:1,"stroke-width":1,"stroke-dasharray":1,"fill-opacity":1,"stroke-opacity":1,opacity:1,"stroke-linecap":1,"stroke-linejoin":1,"text-anchor":1,"font-size":1,"font-style":1,"font-weight":1,dx:1,dy:1,viewBox:1,id:1,"marker-end":1,"marker-start":1,markerWidth:1,markerHeight:1,refX:1,refY:1,orient:1,"dominant-baseline":1};
function okVal(k,v){
  v=String(v);if(/url\(|javascript:|expression|@import|data:|&#|<|>/i.test(v)&&!(/^url\(#[\w-]+\)$/.test(v)&&(k=="marker-end"||k=="marker-start")))return false;
  if(k=="d"&&!/^[MmLlHhVvCcSsQqTtAaZz0-9eE\s,.\-+]*$/.test(v))return false;
  if(k=="points"&&!/^[0-9eE\s,.\-+]*$/.test(v))return false;
  if(k=="transform"&&!/^(\s*(translate|rotate|scale|matrix|skewX|skewY)\([0-9eE\s,.\-+]*\))*\s*$/.test(v))return false;
  return v.length<2000;
}
function clean(node,out,depth){
  if(depth>8)return;
  for(var c=node.firstChild;c;c=c.nextSibling){
    if(c.nodeType==3){out.appendChild(document.createTextNode(c.nodeValue.slice(0,200)));continue}
    if(c.nodeType!=1)continue;
    var tg=c.localName.toLowerCase();if(!TAGS[tg])continue;
    var e=document.createElementNS("http://www.w3.org/2000/svg",tg);
    for(var i=0;i<c.attributes.length;i++){var a=c.attributes[i],k=a.name;if(ATTR[k]&&okVal(k,a.value))e.setAttribute(k,a.value)}
    out.appendChild(e);clean(c,e,depth+1);
  }
}
function safeSVG(src){
  try{
    var src2=src.replace(/<\?[\s\S]*?\?>/g,"");
    var d=new DOMParser().parseFromString(src2,"image/svg+xml");
    var root=d.documentElement;
    if(!root||root.localName.toLowerCase()!="svg"||d.getElementsByTagName("parsererror").length){
      var h=new DOMParser().parseFromString(src2.replace(/&(?!(?:[a-z]+|#\d+);)/gi,"&amp;"),"text/html");root=h.querySelector("svg");if(!root)return null}
    var o=document.createElementNS("http://www.w3.org/2000/svg","svg");
    var vb=root.getAttribute("viewBox");o.setAttribute("viewBox",vb&&/^[0-9.\s,\-]+$/.test(vb)?vb:"0 0 400 300");
    o.setAttribute("xmlns","http://www.w3.org/2000/svg");o.setAttribute("role","img");o.setAttribute("aria-label","Diagram");
    clean(root,o,0);
    return o.outerHTML;
  }catch(e){return null}
}
function figure(kind,src,done){
  if(!done)return '<div class="fig fig-wait">✎ Drawing figure…</div>';
  var k=kind+src;if(fcache[k])return fcache[k];
  var s=kind=="graph"?drawGraph(src):safeSVG(src);
  var wv=s&&/viewBox="-?[\d.]+ 0 ([\d.]+)/.exec(s);var h=s?'<div class="fig'+(wv&&+wv[1]>640?' wide':'')+'">'+s+'</div>':'<div class="fig fig-wait">[figure could not be drawn]</div>';
  if(Object.keys(fcache).length>200)fcache={};
  return fcache[k]=h;
}

/* ---------- markdown ---------- */
function inline(s){
  s=s.replace(/`([^`\n]+)`/g,"<code>$1</code>");
  s=s.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>");
  s=s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g,"$1<i>$2</i>");
  return s;
}
function cells(l){l=l.trim();if(l[0]=="|")l=l.slice(1);if(l[l.length-1]=="|")l=l.slice(0,-1);return l.split("|").map(function(c){return c.trim()})}


/* ---------- plain-text chemistry: arrows and formula subscripts ---------- */
var ELS="Li Be Ne Na Mg Al Si Cl Ar Ca Sc Ti Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Ag Cd Sn Sb Xe Cs Ba Au Hg Pb Bi Pt He H B C N O F P S K V I U".split(" ");
var EG="(?:"+ELS.join("|")+")\\d*",FRM=new RegExp("(^|[^A-Za-z\\u0002\\u0003])((?:"+EG+"|\\((?:"+EG+")+\\)\\d*)+)(?![A-Za-z\\u0002])","g"),DIA={H2:1,N2:1,O2:1,O3:1,F2:1,Cl2:1,Br2:1,I2:1,P4:1,S8:1};
function chemText(t){
  t=t.replace(/<==>|<=>|<-->|<->/g,"\u21CC").replace(/(\s)(?:-->|->)(\s)/g,"$1\u2192$2");
  return t.replace(FRM,function(m,p,tok){
    if(!/\d/.test(tok))return m;
    var n=(tok.match(new RegExp(EG,"g"))||[]).length;
    if(n<2&&!DIA[tok]&&tok.indexOf("(")<0)return m;
    return p+tok.replace(/(\d+)/g,"\u0003$1\u0004");
  });
}
function fmt(text){
  text=String(text==null?"":text).replace(/\r\n?/g,"\n");
  var figs=[],maths=[];
  /* figures first (their contents must not be treated as maths) */
  text=text.replace(/```(graph|svg)[ \t]*\n([\s\S]*?)```/g,function(_,k,s){figs.push(figure(k,s.trim(),true));return "\n\u0001"+(figs.length-1)+"\u0001\n"});
  text=text.replace(/```(graph|svg)[\s\S]*$/,function(_,k){figs.push(figure(k,"",false));return "\n\u0001"+(figs.length-1)+"\u0001\n"});
  text=text.replace(/^[ \t]*(\{"type"\s*:\s*"(?:coord|numberline|bars|hist|pie|geo|std|ray|circuit)"[^\n]*\})[ \t]*$/gm,function(_,j){try{JSON.parse(j)}catch(e){return _}figs.push(figure("graph",j,true));return "\n\u0001"+(figs.length-1)+"\u0001\n"});
  text=text.replace(/```[a-z]*\n?([\s\S]*?)```/g,function(_,c){return c});
  /* maths */
  function ceTex(t){return t.replace(/\\ce\{([^{}]*)\}/g,function(_,c){return "\\mathrm{"+c.replace(/<=>|<-->|<->/g," \\rightleftharpoons ").replace(/-->|->/g," \\rightarrow ").replace(/([A-Za-z\)\]])(\d+)/g,"$1_{$2}")+"}"})}
  function M(tex,d){tex=ceTex(tex.trim());if(!tex)return "";maths.push([tex,d]);return "\u0002"+(maths.length-1)+"\u0002"}
  text=text.replace(/\$\$([\s\S]+?)\$\$/g,function(_,t){return "\n"+M(t,1)+"\n"});
  text=text.replace(/\\\[([\s\S]+?)\\\]/g,function(_,t){return "\n"+M(t,1)+"\n"});
  text=text.replace(/\\\(([\s\S]+?)\\\)/g,function(_,t){return M(t,0)});
  /* the second half is for maths written straight after a number or unit, like 30$^\circ$C or kg$^{-1}$: a price such as 5$ is never followed by ^ _ or \ */
  text=text.replace(/(^|[^\\$\w])\$([^\s$][^$\n]*?[^\s$\\]|[^\s$\\])\$(?![\d$])|(\w)\$([\^_\\][^$\n]*?[^\s$\\])\$(?![\d$])/g,function(_,p,t,p2,t2){return t2?p2+M(t2,0):p+M(t,0)});
  text=text.replace(/\\begin\{(bmatrix|pmatrix|vmatrix|matrix|array|cases|aligned)\}[\s\S]*?\\end\{\1\}/g,function(m){return M(m,1)});
  text=chemText(text);
  /* unclosed math while streaming: leave as plain text */
  var lines=esc(text).replace(/&amp;(nbsp|ensp|emsp);/g," ").replace(/\u0003(\d+)\u0004/g,"<sub>$1</sub>").split("\n"),out=[],i=0;
  while(i<lines.length){
    var L=lines[i],T=L.trim();
    if(!T){out.push('<div class="sp"></div>');i++;continue}
    var fm=/^\u0001(\d+)\u0001$/.exec(T);if(fm){out.push(figs[+fm[1]]);i++;continue}
    if(/^(-{3,}|\*{3,}|_{3,})$/.test(T)){out.push("<hr>");i++;continue}
    var hm=/^(#{1,4})\s+(.*)$/.exec(T);if(hm){out.push('<div class="mh h'+hm[1].length+'">'+inline(hm[2])+"</div>");i++;continue}
    if(T[0]=="|"&&i+1<lines.length&&lines[i+1].trim()[0]=="|"){
      var head=cells(T),rows=[];i+=/^\|?\s*:?-{2,}/.test(lines[i+1].trim())?2:1;
      while(i<lines.length&&lines[i].trim()[0]=="|"){rows.push(cells(lines[i]));i++}
      out.push('<div class="tw"><table><thead><tr>'+head.map(function(c){return "<th>"+inline(c)+"</th>"}).join("")+"</tr></thead><tbody>"+rows.map(function(r){return "<tr>"+r.map(function(c){return "<td>"+inline(c)+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table></div>");continue}
    var ind=/^( *)/.exec(L)[1].length,bm=/^[-*•]\s+(.*)$/.exec(T);
    var body=bm?"• "+bm[1]:T;
    out.push('<div class="ln"'+(ind>=2?' style="padding-left:'+Math.min(ind,12)*.5+'em"':"")+">"+inline(body).replace(/&lt;br\s*\/?&gt;/g,"<br>")+"</div>");i++;
  }
  var html=out.join("");
  html=html.replace(/\u0002(\d+)\u0002/g,function(_,n){var m=maths[+n];return mathSpan(m[0],m[1])});
  if(maths.length)loadKatex();
  return '<div class="md">'+html+"</div>";
}

window.MD={fmt:fmt,refresh:refresh,compile:compile,drawGraph:drawGraph,safeSVG:safeSVG};
})();
