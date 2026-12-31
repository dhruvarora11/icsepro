/* ICSE Pro: instant paper generator.
   There is no stored question list. Every question is composed on the device at the moment of the request:
   the numbers, names and set-ups are chosen at random and the worked answer is computed by code, so the
   answer is always consistent with the question. Each question is fingerprinted and remembered on this
   device, and a question that has been shown before is never shown again. No AI and no key are used.
   Subject files (qgen-*.js) are loaded only when needed. */
(function(){
"use strict";
var DB={},LOADED={},LOADING={},ID={};
var FILES={"Physics":"qgen-physics.js","Mathematics":"qgen-maths.js","Chemistry":"qgen-chem.js"};
/* raw template tag for LaTeX-heavy text: keeps backslashes, but a backslash-n is a line break and a backslash-backtick is a backtick */
var T=function(s){var v=Array.prototype.slice.call(arguments,1),o=s.raw[0],i;for(i=0;i<v.length;i++)o+=v[i]+s.raw[i+1];return o.replace(/\\`/g,"`").replace(/\\n/g,"\n")};

/* ---------- random numbers (new every time) ---------- */
function sfc32(a,b,c,d){return function(){a>>>=0;b>>>=0;c>>>=0;d>>>=0;var t=(a+b)|0;a=b^(b>>>9);b=(c+(c<<3))|0;c=(c<<21)|(c>>>11);d=(d+1)|0;t=(t+d)|0;c=(c+t)|0;return(t>>>0)/4294967296}}
function mkRng(s){var f=sfc32(s[0],s[1],s[2],s[3]),i;for(i=0;i<15;i++)f();
  var r={f:f,int:function(a,b){return a+Math.floor(f()*(b-a+1))},pick:function(a){return a[Math.floor(f()*a.length)]},p:function(x){return f()<x},
    shuf:function(a){var b=a.slice(),i,j,t;for(i=b.length-1;i>0;i--){j=Math.floor(f()*(i+1));t=b[i];b[i]=b[j];b[j]=t}return b}};
  return r}
function newRng(seed){var a=new Uint32Array(4),i;if(seed!=null){for(i=0;i<4;i++)a[i]=(seed*2654435761+i*40503)>>>0}else{try{crypto.getRandomValues(a)}catch(e){for(i=0;i<4;i++)a[i]=Math.floor(Math.random()*4294967296)}}return mkRng(a)}

/* ---------- helpers handed to every generator ---------- */
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t}return a}
function mkU(r){var u={r:r,int:r.int,pick:r.pick,shuf:r.shuf,p:r.p,gcd:gcd};
  u.n=function(x,dp){dp=dp==null?2:dp;var m=Math.pow(10,dp),s=(Math.round(x*m)/m).toFixed(dp);if(s.indexOf(".")>=0)s=s.replace(/0+$/,"").replace(/\.$/,"");return s=="-0"?"0":s};
  u.fr=function(a,b){var g=gcd(a,b)||1;a/=g;b/=g;if(b<0){a=-a;b=-b}return b==1?String(a):(a<0?"-":"")+"\\frac{"+Math.abs(a)+"}{"+b+"}"};
  u.rs=function(x){var s=String(Math.round(x*100)/100),p=s.split("."),i=p[0],o="";var neg=i[0]=="-";if(neg)i=i.slice(1);if(i.length>3){o=","+i.slice(-3);i=i.slice(0,-3);while(i.length>2){o=","+i.slice(-2)+o;i=i.slice(0,-2)}}return(neg?"-":"")+"₹"+i+o+(p[1]?"."+(p[1]+"0").slice(0,2):"")};
  u.sg=function(x){return x<0?"-":"+"};
  u.poly=function(c,v){v=v||"x";var d=c.length-1,s="",i;for(i=0;i<c.length;i++){var k=c[i],e=d-i;if(!k)continue;var a=Math.abs(k),t;if(e==0)t=String(a);else{t=(a==1?"":String(a))+v+(e>1?"^{"+e+"}":"")}s+=(s===""?(k<0?"-":""):(k<0?"-":"+"))+t}return s||"0"};
  u.lin=function(a,b,v){return u.poly([a,b],v)};
  return u}

/* ---------- why a wrong choice is wrong ----------
   pairs: [value, sentence]. Gives {text of the choice: sentence}. A sentence is written only where the cause is certain: the value really is
   what that slip gives. It never changes a choice or a random number, so papers and shared links stay the same. */
var YG="You get this if you ";
function why(f,pairs,ans){var y={},a=f(ans);pairs.forEach(function(p){if(typeof p[0]=="number"&&!isFinite(p[0]))return;var s=f(p[0]),o=y[s],n=p[1];if(s===a||!n)return;
    if(!o)y[s]=n;else if(o!=n&&o.indexOf(YG)==0&&n.indexOf(YG)==0&&!/\. |, or if you /.test(o+n))y[s]=o.replace(/\.$/,"")+", or if you "+n.slice(YG.length)});return y}

/* ---------- registry of question makers ---------- */
function h32(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
function reg(sub,chap,it){(DB[sub]=DB[sub]||{});(DB[sub][chap]=DB[sub][chap]||[]).push(it)}
/* maker: fn(u) returns {q, x?, a} ; for type mcq returns {q, a (correct text), w:[wrong texts]}
   type: mcq (1 mark) | s (short) | n (numerical / problem) | l (long, construction) */
function gen(sub,chap,id,type,m,d,fn){reg(sub,chap,{type:type,m:m,d:d,fn:fn,chap:chap,sub:sub,id:sub.slice(0,3)+"~"+id})}

/* ---------- memory: topics used lately (so the mix rotates) and a fingerprint of every question shown ---------- */
var LU=null,MEM=[],SEEN={},SC=0,SKEY="icse_seen_v3",SUSER="x",FPK="icse_qfp_v1",FPL=[],FPS={},FPMAX=20000;
function seenLoad(){try{var o=JSON.parse(localStorage.getItem(SKEY+"_"+SUSER)||"{}");SEEN=o.s||{};SC=o.c||0}catch(e){SEEN={};SC=0}
  try{var l=JSON.parse(localStorage.getItem(FPK+"_"+SUSER)||"[]");FPL=Array.isArray(l)?l.filter(function(x){return typeof x=="string"}):[]}catch(e){FPL=[]}
  FPS={};FPL.forEach(function(x){FPS[x]=1});
  /* if the browser refuses to store anything (private mode), still remember what was shown in this visit */
  if(LU===SUSER)MEM.forEach(function(x){if(!FPS[x]){FPS[x]=1;FPL.push(x)}});LU=SUSER}
function seenSave(){try{var ks=Object.keys(SEEN);if(ks.length>1500){ks.sort(function(a,b){return SEEN[a]-SEEN[b]});ks.slice(0,ks.length-1200).forEach(function(k){delete SEEN[k]})}localStorage.setItem(SKEY+"_"+SUSER,JSON.stringify({s:SEEN,c:SC}))}catch(e){}
  try{if(FPL.length>FPMAX)FPL=FPL.slice(FPL.length-FPMAX);localStorage.setItem(FPK+"_"+SUSER,JSON.stringify(FPL))}catch(e){}}
function recency(id){var s=SEEN[id];if(s==null)return 1;var age=SC-s;return age<30?.1:age<90?.4:1}
function fpOf(res){return h32(String(res.q+"|"+res.x).replace(/\s+/g,""))}
function fpNote(fp){if(!FPS[fp]){FPS[fp]=1;FPL.push(fp);MEM.push(fp);if(MEM.length>FPMAX)MEM=MEM.slice(MEM.length-FPMAX)}}
function clearSeen(){try{localStorage.removeItem(SKEY+"_"+SUSER);localStorage.removeItem(FPK+"_"+SUSER)}catch(e){}SEEN={};SC=0;FPL=[];FPS={};MEM=[];LU=null}

/* ---------- chapter matching (the student types chapters in their own words) ---------- */
var STOP={and:1,of:1,the:1,in:1,to:1,a:1,for:1,on:1,at:1,with:1,chapter:1,study:1,compounds:1,compound:1,unit:1};
function toks(s){return String(s).toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9\u0900-\u097f ]+/g," ").split(/\s+/).filter(function(w){return w&&!STOP[w]&&!/^\d+$/.test(w)}).map(function(w){return w.length>3?w.replace(/(es|s)$/,""):w})}
function matchChaps(sub,text){var names=Object.keys(DB[sub]||{}),found=[],miss=[];
  String(text||"").split(/[,;\n]+/).map(function(x){return x.trim()}).filter(Boolean).forEach(function(piece){
    var P=toks(piece),hit=[];if(!P.length)return;
    names.forEach(function(n){var C=toks(n),inter=P.filter(function(w){return C.indexOf(w)>=0}).length;
      if(!inter)return;var allP=inter==P.length,allC=C.every(function(w){return P.indexOf(w)>=0});
      if(allP||allC)hit.push([n,allC&&allP?2:1]);});
    var best=hit.reduce(function(m,h){return Math.max(m,h[1])},0);
    hit=hit.filter(function(h){return h[1]==best}).map(function(h){return h[0]});
    if(hit.length){hit.forEach(function(n){if(found.indexOf(n)<0)found.push(n)})}else miss.push(piece)});
  return{found:found,miss:miss}}

/* ---------- links: send a finished paper to a friend ----------
   Nothing is stored anywhere. The numbers of every question come from the paper's own code (ms), the name of its maker and the try number,
   so a link only carries those, and the friend's browser makes exactly the same paper and answers.
   A link is letters and digits only and can only choose question makers that exist here: no text from a link is ever shown. */
var B62="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",LS={P:"Physics",M:"Mathematics",C:"Chemistry"};
function enc(n,w){var s="";for(;w>0;w--){s=B62[n%62]+s;n=Math.floor(n/62)}return s}
function dec(s){var n=0,i;for(i=0;i<s.length;i++)n=n*62+B62.indexOf(s[i]);return n}
function hn(s){return parseInt(h32(s),36)}
/* short codes: 3 letters for every question maker, 2 for every chapter. If two would get the same code, the later one takes the next free one. */
var CODES={};
function codesOf(sub){var n=0,names=Object.keys(DB[sub]||{}),c=CODES[sub];names.forEach(function(x){n+=DB[sub][x].length});if(c&&c.n==n)return c;
  c=CODES[sub]={n:n,by:{},of:{},ch:{},cn:{}};
  function free(s,m,w,t){var h=hn(s)%m;while(t[enc(h,w)])h=(h+1)%m;return enc(h,w)}
  names.forEach(function(x){var a=free(x,3844,2,c.ch);c.ch[a]=x;c.cn[x]=a;DB[sub][x].forEach(function(it){var k=mkey(it),b;if(c.of[k])return;b=free(k,238328,3,c.by);c.by[b]=it;c.of[k]=b})});return c}
function mkey(it){return it.chap+"|"+it.type+"|"+it.id}
function sumOf(res){return enc(hn(res.paper+"\n"+res.key)%238328,3)}
function partRng(ms,id,t){return mkRng([0,1,2,3].map(function(i){return hn(i+"|"+ms+"|"+id+"|"+t)}))}
function isMock(m){return m=="a"||m=="b"||m=="f"}
function mkLink(sub,M,k,code0,ms,chaps,g,res){var C=codesOf(sub),mock=isMock(M),s="1"+sub[0]+M+enc(mock?0:k,2)+code0+ms+(mock?"0":enc(chaps.length,1)+chaps.map(function(c){return C.cn[c]}).join("")),i,j,p,o;
  if(LS[sub[0]]!=sub||chaps.length>61&&!mock)return"";
  for(i=0;i<g.length;i++){p=g[i][1].parts;if(p.length>61)return"";s+=enc(g[i][0],1)+enc(p.length,1);for(j=0;j<p.length;j++){if(p[j].t>61)return"";s+=C.of[mkey(p[j])]+enc(p[j].t,1)}}
  s+=sumOf(res);o=openLink(s);return o&&o.same?s:""}/* a link is offered only if opening it really gives this same paper */
function linkSub(s){return/^1[PMC][qptabf][0-9A-Za-z]{16,1200}$/.test(s||"")?LS[s[1]]:null}
/* corrections: a link also carries a check of the paper and key it was made from, so a corrected answer would make every older link look altered.
   So a maker that was corrected gives its former answer in old (and in rev the revision that corrected it, 1 if left out), and a pattern its former time in was.
   openLink tries today's words first and then the former ones. The former words are only for that check and are never shown. Raise REV for the next round of corrections. */
var REV=1;
function aOf(p,v){if(v!=null&&v<(p.rev||1)&&p.old!=null)return p.old;return p.a+((v==null||v>=1)&&p.fair&&p.fair.length?". Also right: "+p.fair.map(function(i){return"("+alp(i)+")"}).join(", "):"")}
/* the paper behind a link, or null if the link is damaged. The subject file must be loaded first. */
function openLink(s){var sub=linkSub(s);if(!sub||!DB[sub])return null;
  try{var M=s[2],k=dec(s.slice(3,5)),code0=s.slice(5,9),ms=s.slice(9,15),nc=dec(s[15]),i=16,end=s.length-3,mock=isMock(M),names=Object.keys(DB[sub]),C=codesOf(sub),by=C.by,chaps=[],g=[],j,n;
    if(mock)chaps=names;else{if(!nc||k<5||k>80)return null;for(j=0;j<nc;j++,i+=2){var c=C.ch[s.substr(i,2)];if(!c)return null;chaps.push(c)}}
    while(i<end){var sec=dec(s[i]),q={kind:"mix",m:0,parts:[]};n=dec(s[i+1]);i+=2;if(!n||i+n*4>end)return null;
      for(j=0;j<n;j++,i+=4){var it=by[s.substr(i,3)];if(!it)return null;var p=realize(it,partRng(ms,it.chap+it.type+it.id,dec(s[i+3])));q.parts.push(p);q.m+=p.m}
      g.push([sec,q])}
    var pat=PAT[SUBPAT[sub]||"sci"],now,same,v;
    function make(v){var h=headOf(M,k,chaps,pat,v),blocks=[],keys=[],marks=h.marks,x=0;
    if(mock){if(g.length!=(M!="b"?pat.A.length:0)+(M!="a"?pat.B.n:0))return null;
      if(M!="b"){blocks.push(SA[0]);keys.push(SA[1]);pat.A.forEach(function(a){var q=g[x++][1];q.n=a.q;q.kind=a.kind;blocks.push(qTxt(q));keys.push(kTxt(q,v))})}
      if(M!="a"){blocks.push(SB(pat));keys.push("**SECTION B**");for(j=0;j<pat.B.n;j++){var q2=g[x++][1];q2.n=pat.B.first+j;blocks.push(qTxt(q2));keys.push(kTxt(q2,v))}}
    }else if(M=="q"){if(g.length!=1)return null;marks=g[0][1].m;flat(g[0][1].parts,blocks,keys,v)}
    else{if(!g.length||g.length>3)return null;g.forEach(function(e,y){var t=PT[e[0]],q=e[1];q.n=y+1;q.kind=e[0]?"mix":"obj";blocks.push("**"+t+" ("+q.m+" Marks)**");keys.push("**"+t.split(":")[0]+"**");blocks.push(qTxt(q));keys.push(kTxt(q,v))})}
    var res=pack(h.title,sub,h.tmin,marks,h.note,blocks,keys,code0);return{paper:res.paper,key:res.key,title:h.title,marks:marks}}
    now=make();if(!now)return null;same=sumOf(now)==s.slice(-3);for(v=REV-1;v>=0&&!same;v--)same=sumOf(make(v))==s.slice(-3);
    return{ok:true,same:same,sub:sub,mode:M,paper:now.paper,key:now.key,title:now.title,marks:now.marks,chaps:mock?[]:chaps,set:code0,link:s,qs:shape(M,g,pat),pick:pickN(M,pat)}
  }catch(e){return null}}

/* ---------- picking questions ---------- */
function rom(n){var a=["i","ii","iii","iv","v","vi","vii","viii","ix","x","xi","xii","xiii","xiv","xv","xvi","xvii","xviii","xix","xx"];return a[n]||String(n+1)}
function alp(n){return String.fromCharCode(97+n)}
/* tidy maths text: sign clashes, a lone coefficient 1, a trailing +0, an exponent of 1 (only inside $...$, so tables are untouched) */
function tidyM(s){return s.replace(/\^\{1\}(?![\d])/g,"").replace(/\-\-/g,"+").replace(/\+\-|\-\+/g,"-").replace(/(^|[^\w.{\\^])1([a-zA-Z])(?![a-zA-Z])/g,"$1$2").replace(/([+\-])0(?![\d.])(?=\s*(?:=|\)|$))/g,"")}
function tidy(s){return typeof s=="string"?s.replace(/\$([^$]+)\$/g,function(m,i){return"$"+tidyM(i)+"$"}):s}
function realize(it,r){var o,k;for(k=0;k<200;k++){try{o=it.fn(mkU(r));break}catch(e){if(k==199)throw e}}var y=o.y&&o.w?o.w.map(function(t){return Object.prototype.hasOwnProperty.call(o.y,t)?o.y[t]:""}):[];o.q=tidy(o.q);o.a=tidy(o.a);if(o.old!=null)o.old=tidy(o.old);o.x=tidy(o.x);if(o.w)o.w=o.w.map(tidy);
  var res={id:it.id,type:it.type,m:it.m,chap:it.chap,q:o.q,x:o.x||"",a:o.a};if(o.old!=null){res.old=o.old;res.rev=o.rev}
  if(it.type=="mcq"){var all=[o.a].concat(o.w||[]),tail=[],body=[],sn={};all.forEach(function(z){sn[z]=1});if(Object.keys(sn).length<4)throw new Error("dup");all.forEach(function(t,i){(/^(All of these|None of these|Both )/.test(t)?tail:body).push([t,i==0,i?y[i-1]||"":"",o.fair&&i?o.fair.indexOf(t)>=0:false])});
    var sh=r.shuf(body).concat(tail),k=sh.findIndex(function(z){return z[1]});res.opts=sh.map(function(z){return z[0]});res.ai=k;res.a="("+alp(k)+") "+o.a;if(o.old!=null)res.old="("+alp(k)+") "+o.old;
    /* why[i]: what goes wrong if choice i is picked ("" when the code does not know). fair: other choices that are also right */
    res.why=sh.map(function(z){return z[2]});res.fair=[];sh.forEach(function(z,i){if(z[3])res.fair.push(i)})}
  return res}
function wt(it,ctx){var w=[1,.5,.18,.07][Math.min(3,Math.abs(it.d-ctx.d))];w*=recency(it.id);var u=ctx.used[it.id]||0;if(u)w*=.05;if(it.fb)w*=.03;return w}
/* the "kind" of a question, from its opening words with the numbers and formulae taken out: used so one paper does not ask the same kind twice */
function skel(rr){return rr.type+"|"+String(rr.q).replace(/\$[^$]*\$/g," ").toLowerCase().replace(/[^a-z\s]/g," ").replace(/\s+/g," ").trim().split(" ").slice(0,6).join(" ")}
var CW={};/* sub -> {chapter: weight} */
var GCAP={};/* sub -> {group: most questions of that group in one paper} */
/* a question that must not go into a new paper: a JavaScript glitch in the text (formulae such as NaNO3 are not glitches, so chemical formulae are ignored),
   a number that was not rounded (3.5999999999999996), or an equation 0x = 0, which every x satisfies. Older links do not ask, so they still open as they were. */
function glitch(rr){var s=(rr.q+" "+rr.a+" "+rr.x+" "+(rr.opts||[]).join(" ")).replace(/\\mathrm\{[^}]*\}/g,"");return /NaN|undefined|Infinity|\[object|\d\.\d*?(?:0{6,}|9{6,})\d|\$0x=/.test(s)}
/* make one brand-new question of the wanted kind. Returns null only if every maker for it is used up. */
function draw(ctx,o){/* o: chaps[], types[], m */
  var cap,c,i,j,ch,list;
  for(cap=1;cap<=(ctx.cap||4);cap++){
    c=[];
    for(i=0;i<o.chaps.length;i++){ch=o.chaps[i];list=(DB[ctx.sub]||{})[ch]||[];for(j=0;j<list.length;j++){var it=list[j];if(it.gone)continue;if(o.m!=null&&it.m!=o.m)continue;if(o.types.indexOf(it.type)<0)continue;if(ctx.noL&&it.type=="l")continue;if((ctx.used[it.id]||0)>=cap)continue;if(ctx.dead[it.id])continue;
        if(it.fb&&(ctx.lvl==0||(o.chaps.length==1&&ctx.lvl<3)))continue;if(it.g&&ctx.gl&&ctx.gl[it.g]!=null&&(ctx.gn[it.g]||0)>=ctx.gl[it.g])continue;c.push(it)}}
    while(c.length){
      var ws=c.map(function(it){return wt(it,ctx)}),tot=ws.reduce(function(a,b){return a+b},0),x=ctx.r.f()*tot,k;
      for(k=0;k<c.length-1;k++){x-=ws[k];if(x<=0)break}
      var pick=c[k],tries,res=null;
      for(tries=0;tries<14+(ctx.used[pick.id]||0);tries++){
        try{var rr=realize(pick,partRng(ctx.ms,pick.chap+pick.type+pick.id,tries));rr.t=tries;if(glitch(rr))continue;
          var fp=fpOf(rr);if(FPS[fp]||ctx.fp[fp])continue;
          var sk=skel(rr);if(ctx.skc&&(ctx.sk[sk]||0)>=ctx.skc)continue;
          res=rr;res.fp=fp;res.sk=sk;break}catch(e){}}
      if(res){ctx.used[pick.id]=(ctx.used[pick.id]||0)+1;ctx.fp[res.fp]=1;ctx.sk[res.sk]=(ctx.sk[res.sk]||0)+1;if(pick.g)ctx.gn[pick.g]=(ctx.gn[pick.g]||0)+1;SEEN[pick.id]=++SC;return res}
      ctx.dead[pick.id]=1;c.splice(k,1)}
  }
  return null}
function marksAvail(ctx,chaps,types){var out={};chaps.forEach(function(ch){((DB[ctx.sub]||{})[ch]||[]).forEach(function(it){if(!it.gone&&types.indexOf(it.type)>=0)out[it.m]=(out[it.m]||0)+1})});return out}
/* split a mark total into part sizes using only sizes we have questions for */
function compose(total,allowed,r){var al=allowed.filter(function(x){return x<=total}).sort(function(a,b){return a-b});if(!al.length)return[total];
  var t,out,rem,tries,opts;for(tries=0;tries<60;tries++){rem=total;out=[];while(rem>0){opts=al.filter(function(x){return x<=rem&&(rem-x==0||rem-x>=al[0])});if(!opts.length){out=null;break}var m=r.pick(opts);out.push(m);rem-=m}if(out)return out}
  return[total]}

/* ---------- paper patterns ---------- */
var PAT={
 sci:{title:"Theory paper",marks:80,min:120,A:[{q:1,m:15,kind:"obj"},{q:2,m:10,kind:"mix"},{q:3,m:15,kind:"mix"}],B:{first:4,n:6,m:10,any:4}},
 maths:{title:"Mathematics paper",marks:80,min:180,was:150,A:[{q:1,m:15,kind:"mcq"},{q:2,m:10,kind:"mix"},{q:3,m:10,kind:"mix"},{q:4,m:5,kind:"mix"}],B:{first:5,n:7,m:10,any:4}}
};
var SUBPAT={"Physics":"sci","Chemistry":"sci","Biology":"sci","Mathematics":"maths"};
function fmtMin(n){n=Math.max(5,Math.round(n/5)*5);var h=Math.floor(n/60),m=n%60;return(h?h+(h>1?" hours":" hour"):"")+(h&&m?" ":"")+(m?m+" minutes":"")}
function code(r){var s="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",o="",i;for(i=0;i<4;i++)o+=s[r.int(0,s.length-1)];return o}

/* fill a question: returns {n, m, parts:[realized...]} or null */
function fillQ(ctx,n,total,kind,chaps,nextChap){
  var parts=[],i,p;
  if(kind=="obj"||kind=="mcq"){
    for(i=0;i<total;i++){var ch=nextChap(),types=(kind=="mcq"||ctx.r.p(.7))?["mcq"]:["s"];
      p=draw(ctx,{chaps:[ch],types:types,m:1})||draw(ctx,{chaps:chaps,types:["mcq","s"],m:1});
      if(!p)p=draw(ctx,{chaps:chaps,types:["mcq","s","n"],m:1});
      if(!p)return null;parts.push(p)}
    return{n:n,m:total,kind:kind,parts:parts}}
  var tp=ctx.types||["s","n","l"],av=marksAvail(ctx,chaps,tp),allowed=Object.keys(av).map(Number).filter(function(x){return x>=2||total<=2});
  var plan=compose(total,allowed.length?allowed:[2,3,4,5],ctx.r),sum=0;
  for(i=0;i<plan.length;i++){var m=plan[i],ch2=nextChap(),pref=m>=4?["n","l","s"]:m==3?["s","n"]:["s","n"];
    p=null;for(var k=0;k<pref.length&&!p;k++)p=draw(ctx,{chaps:[ch2],types:[pref[k]],m:m});
    if(!p)for(k=0;k<pref.length&&!p;k++)p=draw(ctx,{chaps:chaps,types:[pref[k]],m:m});
    if(!p)return null;parts.push(p);sum+=m}
  return{n:n,m:sum,kind:kind,parts:parts}}
function copy(o){var r={},k;for(k in o)r[k]=o[k];return r}
function fillRetry(ctx,n,total,kind,chaps,nextChap){var q,i,su,sf,sk,sg;for(i=0;i<25;i++){su=copy(ctx.used);sf=copy(ctx.fp);sk=copy(ctx.sk);sg=copy(ctx.gn);q=fillQ(ctx,n,total,kind,chaps,nextChap);if(q&&q.m==total)return q;ctx.used=su;ctx.fp=sf;ctx.sk=sk;ctx.gn=sg}return null}

/* ---------- writing the paper and the key as text the app already renders ---------- */
function partTxt(p,lab,showM){var s=lab+" "+p.q+(showM?" ["+p.m+"]":""),o="";
  if(p.opts)o+="\n"+p.opts.map(function(t,i){return "    ("+alp(i)+") "+t}).join("\n");
  if(p.x)o+="\n"+p.x;return s+o}
function qTxt(q,sty){var all1=q.parts.every(function(p){return p.m==1}),h="**Question "+q.n+"** ["+q.m+"]";
  if(q.kind=="mcq")h+="  *(Choose the correct answer for each part.)*";else if(q.kind=="obj")h+="  *(Answer all parts. Each part carries 1 mark.)*";
  var lines=[h];q.parts.forEach(function(p,i){lines.push(partTxt(p,"("+(q.kind=="obj"||q.kind=="mcq"?rom(i):alp(i))+")",!all1))});return lines.join("\n")}
function kTxt(q,v){var lines=["**Question "+q.n+"**"],all1=q.parts.every(function(p){return p.m==1});
  q.parts.forEach(function(p,i){var lab="("+(q.kind=="obj"||q.kind=="mcq"?rom(i):alp(i))+")";lines.push(lab+" "+aOf(p,v)+(all1?"":" ["+p.m+"]"))});return lines.join("\n")}
function pack(title,sub,tmin,marks,note,blocks,keyBlocks,code0,extraKey){
  var head=["# ICSE Class 10 · "+sub,"**"+title+"** · Set "+code0,"**Suggested time:** "+tmin+"   **Maximum marks:** "+marks,"_"+note+"_","---"].join("\n");
  var paper=head+"\n"+blocks.join("\n\n");
  var key=["# Answer key · "+sub,"**"+title+"** · Set "+code0,"_Model answers. Accept any other correct method or wording that earns the marks._","---"].join("\n")+"\n"+keyBlocks.join("\n\n");
  return{paper:paper,key:key}}

/* title, time and note of a paper (shared by new papers and papers opened from a link). M: q questions | p paper | t test | a, b, f mocks */
var SA=["**SECTION A (40 Marks)**","**SECTION A**"],PT=["PART A: Objective and very short answers","PART B: Short answers","PART C: Long answers and numericals"];
function SB(pat){return"**SECTION B (40 Marks)**\n_Attempt any "+pat.B.any+" questions from this section._"}
function headOf(M,k,chaps,pat,v){var m,min=v!=null&&v<1&&pat.was||pat.min;
  if(isMock(M)){m=(M!="b"?40:0)+(M!="a"?40:0);return{title:M=="f"?"Full mock paper":M=="a"?"Mock · Section A":"Mock · Section B",marks:m,tmin:fmtMin(min*m/pat.marks),
    note:M=="f"?"Section A is compulsory. In Section B attempt any "+pat.B.any+" questions. The marks for each question or part are given in brackets [ ].":M=="a"?"This section is compulsory. Attempt all questions. The marks are given in brackets [ ].":"Attempt any "+pat.B.any+" questions from this section. The marks for each question or part are given in brackets [ ]."}}
  return{title:M=="t"?"Chapter test":M=="q"?"Practice questions":"Practice paper",marks:k,tmin:fmtMin(Math.ceil(k*1.5/5)*5),
    note:M!="q"?"Attempt all questions. The marks for each question or part are given in brackets [ ]. Chapters: "+chaps.join(", ")+".":"Chapters: "+chaps.join(", ")+". The marks for each question are given in brackets [ ]."}}
function flat(qs,blocks,keys,v){blocks.push(qs.map(function(p,i){return partTxt(p,"**Question "+(i+1)+".**",true)}).join("\n\n"));keys.push(qs.map(function(p,i){return "**Question "+(i+1)+".** "+aOf(p,v)+" ["+p.m+"]"}).join("\n\n"))}

/* the same questions as objects, for answering on the screen. The text of the paper and of the key is made without them.
   qs: [{n, sec, m, kind, parts:[{id, type, m, chap, q, x, a, opts, ai, why, fair}]}]  pick: how many of the "sec B" questions a student attempts (0 = all) */
function shape(M,g,pat){var out=[],nA=M=="b"||!isMock(M)?0:pat.A.length;
  if(M=="q")g[0][1].parts.forEach(function(p,i){out.push({n:i+1,sec:"",m:p.m,kind:"one",parts:[pub(p)]})});
  else g.forEach(function(e,i){var q=e[1];out.push({n:q.n,sec:isMock(M)?(i<nA?"A":"B"):PT[e[0]].split(":")[0].slice(-1),m:q.m,kind:q.kind,parts:q.parts.map(pub)})});
  return out}
function pub(p){var o={id:p.id,type:p.type,m:p.m,chap:p.chap,q:p.q,x:p.x,a:p.a};if(p.opts){o.opts=p.opts;o.ai=p.ai;o.why=p.why;o.fair=p.fair}return o}
function pickN(M,pat){return M=="b"||M=="f"?pat.B.any:0}

/* ---------- public: build ---------- */
function buildX(o){
  /* o: sub, mode (c practice | t chapter test | a | b | f), chaps (text), marks, diff (0-3), qm (q|p) */
  var sub=o.sub;if(!DB[sub]||!Object.keys(DB[sub]).length)return{ok:false,why:"nosub"};
  var lvl=o._lvl||0,r=o.seed!=null?newRng(o.seed):newRng(),ctx={sub:sub,r:r,d:o.diff==null?1:o.diff,used:{},dead:{},fp:{},sk:{},gn:{},lvl:lvl,skc:[1,2,3,0][lvl]||0,gl:null,ms:""},rec=[],mode=o.mode||"c",all=Object.keys(DB[sub]),chaps,miss=[];
  if(!o._probe)seenLoad();for(var mi=0;mi<6;mi++)ctx.ms+=B62[r.int(0,61)];
  if(mode=="a"||mode=="b"||mode=="f"){chaps=all}
  else{var mt=matchChaps(sub,o.chaps);chaps=mt.found;miss=mt.miss;if(!chaps.length)return{ok:false,why:"nochap",miss:miss,have:all}}
  ctx.cap=(mode=="a"||mode=="b"||mode=="f"||chaps.length>2)?4:8;
  if(lvl<3&&GCAP[sub]){ctx.gl={};Object.keys(GCAP[sub]).forEach(function(g){ctx.gl[g]=GCAP[sub][g]*(lvl+1)})}
  var order=r.shuf(chaps),oi=0,cused={},useW=(mode=="a"||mode=="b"||mode=="f")&&CW[sub];
  /* the chapters are visited in turn, but the ones that carry more marks in the real paper come up more often */
  function nextChap(){if(!useW){var c0=order[oi%order.length];oi++;return c0}
    var best=order[0],bs=-1,i;for(i=0;i<order.length;i++){var c=order[i],w=CW[sub][c]!=null?CW[sub][c]:1,s=w/Math.pow(1+(cused[c]||0),1.4)*(.75+.5*r.f());if(s>bs){bs=s;best=c}}
    cused[best]=(cused[best]||0)+1;return best}
  var code0=code(r),pat=PAT[SUBPAT[sub]||"sci"],blocks=[],keys=[],note,title,tmin,marks,k;
  if(mode=="a"||mode=="b"||mode=="f"){
    var wantA=mode!="b",wantB=mode!="a",qn=0;
    var hd=headOf(mode,0,chaps,pat);title=hd.title;marks=hd.marks;tmin=hd.tmin;note=hd.note;
    if(wantA){blocks.push(SA[0]);keys.push(SA[1]);
      for(var i=0;i<pat.A.length;i++){var s=pat.A[i];qn=s.q;ctx.noL=true;var q=fillRetry(ctx,qn,s.m,s.kind,chaps,nextChap);ctx.noL=false;if(!q)return{ok:false,why:"short",chaps:chaps};rec.push([0,q]);blocks.push(qTxt(q));keys.push(kTxt(q))}}
    if(wantB){blocks.push(SB(pat));keys.push("**SECTION B**");
      for(var j=0;j<pat.B.n;j++){var q2=fillRetry(ctx,pat.B.first+j,pat.B.m,"mix",chaps,nextChap);if(!q2)return{ok:false,why:"short",chaps:chaps};rec.push([0,q2]);blocks.push(qTxt(q2));keys.push(kTxt(q2))}}
    if(mode=="b")marks=40;
  }else{
    k=Math.max(5,Math.min(80,+o.marks||20));var a1,b1,c1;
    var isT=mode=="t",plain=!isT&&o.qm!="p";
    var h2=headOf(isT?"t":plain?"q":"p",k,chaps,pat);title=h2.title;marks=k;tmin=h2.tmin;note=h2.note;
    if(plain){/* a flat list of questions that adds up to k marks */
      var rem=k,qs=[],n=0,tpAll=["mcq","s","n","l"],av=marksAvail(ctx,chaps,tpAll),al=Object.keys(av).map(Number);if(!al.length)return{ok:false,why:"short",chaps:chaps};
      var sizes=compose(k,al.length?al:[1,2,3,4,5],r),ordd=sizes.slice().sort(function(a,b){return a-b});
      ordd.forEach(function(m){var ty=m==1?["mcq","s"]:m<=3?["s","n"]:["n","l","s"],p=null,t2;for(t2=0;t2<ty.length&&!p;t2++)p=draw(ctx,{chaps:[nextChap()],types:[ty[t2]],m:m});
        for(t2=0;t2<ty.length&&!p;t2++)p=draw(ctx,{chaps:chaps,types:[ty[t2]],m:m});if(p)qs.push(p)});
      if(!qs.length)return{ok:false,why:"short",chaps:chaps};
      var tot=qs.reduce(function(a,p){return a+p.m},0);if(tot<Math.ceil(k*.7))return{ok:false,why:"short",chaps:chaps};marks=tot;
      rec.push([0,{parts:qs}]);flat(qs,blocks,keys);
    }else{
      var splits=[[.25,.35],[.12,.38],[0,.4]],okS=false,si;
      for(si=0;si<splits.length&&!okS;si++){
        var su=copy(ctx.used),sf=copy(ctx.fp),sd=copy(ctx.dead),ssk=copy(ctx.sk),sgn=copy(ctx.gn),bad=false,qn2=0;blocks.length=0;keys.length=0;rec.length=0;
        a1=Math.round(k*splits[si][0]);b1=Math.round(k*splits[si][1]);c1=k-a1-b1;if(c1<3&&k>=10){c1=3;b1=k-a1-c1}
        var secs=[[PT[0],a1,"obj"],[PT[1],b1,"mix2"],[PT[2],c1,"mix3"]];
        secs.forEach(function(sc,sn){if(sc[1]<=0||bad)return;blocks.push("**"+sc[0]+" ("+sc[1]+" Marks)**");keys.push("**"+sc[0].split(":")[0]+"**");
          var q=null;qn2++;ctx.types=sc[2]=="mix3"?["n","l","s"]:["s","n","l"];
          q=fillRetry(ctx,qn2,sc[1],sc[2]=="obj"?"obj":"mix",chaps,nextChap);if(!q){ctx.types=null;q=fillRetry(ctx,qn2,sc[1],sc[2]=="obj"?"obj":"mix",chaps,nextChap)}
          ctx.types=null;if(!q){bad=true;return}rec.push([sn,q]);blocks.push(qTxt(q));keys.push(kTxt(q))});
        if(!bad)okS=true;else{ctx.used=su;ctx.fp=sf;ctx.dead=sd;ctx.sk=ssk;ctx.gn=sgn}}
      if(!okS)return{ok:false,why:"short",chaps:chaps}}
  }
  if(!o._probe){Object.keys(ctx.fp).forEach(fpNote);seenSave()}
  var res=pack(title,sub,tmin,marks,note,blocks,keys,code0);
  var M=mode=="c"?(plain?"q":"p"):mode;
  return{ok:true,sub:sub,mode:M,paper:res.paper,key:res.key,title:title,marks:marks,chaps:chaps,miss:miss,set:code0,link:o._probe?"":mkLink(sub,M,k||0,code0,ctx.ms,chaps,rec,res),qs:shape(M,rec,pat),pick:pickN(M,pat)}}


/* when a selection cannot be filled, say why: "used" (the student has already seen most of it) or "thin" (not enough question types for it yet) */
function build(o){var r,lv,o1;for(lv=0;lv<4;lv++){o1=copy(o);o1._lvl=lv;r=buildX(o1);if(r.ok||r.why!="short")break}if(r.ok)r.lvl=lv;
  if(!r.ok&&r.why=="short"&&!o._probe){var sf=FPS,sl=FPL,p,o2=copy(o);o2._probe=true;o2._lvl=3;FPS={};FPL=[];try{p=buildX(o2)}catch(e){p={ok:false}}FPS=sf;FPL=sl;r.why=p&&p.ok?"used":"thin"}
  return r}

/* ---------- relation families: one formula, any variable asked, brand-new numbers every time ----------
   spec: {L:"W", k:1, kd:"", R:{F:1,d:1}, v:{W:{nm,sy,un,pre?},F:{nm,sy,un,g},...}, law:"work done = force x displacement",
          dp:2, ok:function(vals,L), note:"(Take g = 10 m/s^2.)", ask:[...]}   meaning  L = k * product(R^power)
   The numbers of the "right-hand" variables are drawn, the left-hand value is computed, then one variable is asked. */
function rg(lo,hi,st){var n=Math.round((hi-lo)/st);return function(u){return Math.round((lo+st*u.int(0,n))*1e6)/1e6}}
function family(sub,chap,id,sp,dn){
  var Rk=Object.keys(sp.R),dp=sp.dp||2;
  function fac(s,p){return p>1?s+"^{"+p+"}":s}
  function frac(n,d){var a=n.length?n.join("\\times "):"1";return d.length?"\\frac{"+a+"}{"+d.join("\\times ")+"}":a}
  function ltx(tg,m){var num=[],den=[],kd=sp.kd||(sp.k==1?"":String(sp.k));
    if(tg==sp.L){if(kd)num.push(kd);Rk.forEach(function(r2){(sp.R[r2]>0?num:den).push(fac(m(r2),Math.abs(sp.R[r2])))});return frac(num,den)}
    num.push(m(sp.L));if(kd)den.push(kd);
    Rk.forEach(function(r2){if(r2==tg)return;if(sp.R[r2]>0)den.push(fac(m(r2),sp.R[r2]));else num.push(fac(m(r2),-sp.R[r2]))});
    var p=sp.R[tg];if(p<0){var tmp=num;num=den;den=tmp}
    var e=frac(num,den);return p==2||p==-2?"\\sqrt{"+e+"}":e}
  function mk(u){var v={},L,tg;
    Rk.forEach(function(r){v[r]=sp.v[r].g(u)});
    L=sp.k;Rk.forEach(function(r){L*=Math.pow(v[r],sp.R[r])});L=Math.round(L*1e9)/1e9;
    var f=Math.pow(10,dp);if(!(L>0)||Math.abs(L*f-Math.round(L*f))>1e-6||L>1e7)throw new Error("x");
    if(sp.ok&&!sp.ok(v,L))throw new Error("x");
    v[sp.L]=L;var all=sp.ask||Object.keys(sp.v);tg=u.p(.5)?sp.L:u.pick(all.filter(function(x){return x!=sp.L}).concat([sp.L]));
    return{v:v,tg:tg,L:L}}
  function val(x,k,u){var q=sp.v[k],s=u.n(x,Math.max(dp,3));return(q.pre||"")+s+(q.un?" "+q.un:"")}
  function given(d,u){var keys=Object.keys(d.v).filter(function(k){return k!=d.tg}),parts=keys.map(function(k){return "the "+sp.v[k].nm+" is "+val(d.v[k],k,u)});
    return parts.length>1?parts.slice(0,-1).join(", ")+" and "+parts[parts.length-1]:parts[0]}
  function nm(r){return"the "+sp.v[r].nm}
  /* the value the target would have if a student made a common slip: used for the wrong choices of a one-mark question */
  function slip(d){var out=[],tg=d.tg,pt=sp.R[tg],add=function(x,why){out.push([x,why||""])};
    function calc(flip,drop){var val2={},k;for(k in d.v)val2[k]=d.v[k];
      function pw(r){var p=sp.R[r];return flip==r?-p:p}
      if(tg==sp.L){var x=sp.k;Rk.forEach(function(r){if(r!=drop)x*=Math.pow(val2[r],pw(r))});return x}
      var x2=d.v[sp.L]/sp.k;Rk.forEach(function(r){if(r!=tg&&r!=drop)x2/=Math.pow(val2[r],pw(r))});return Math.pow(x2,1/pt)}
    /* the sentence for a quantity that was multiplied where it should divide, or the other way round. up: the right working multiplies by it */
    function turned(r,up,root){var n=(Math.abs(sp.R[r])==2?"the square of ":"")+nm(r);return YG+(up?"divide by "+n+" instead of multiplying by it":"multiply by "+n+" instead of dividing by it")+(root?", before taking the square root":"")+"."}
    var hasNeg=Rk.some(function(r){return sp.R[r]<0});
    if(tg==sp.L){
      if(hasNeg)Rk.forEach(function(r){if(sp.R[r]<0)add(calc(r,null),turned(r,false))});/* a ratio turned upside down */
      else{var sm=0;Rk.forEach(function(r){sm+=d.v[r]});if(Rk.length==2)add(sm,sp.k==1&&Rk.every(function(r){return sp.R[r]==1})?YG+"add the two numbers instead of multiplying them.":"");
        add(d.v[sp.L]*10,"This is 10 times the right answer. Check the decimal point.");add(d.v[sp.L]/10,"This is one-tenth of the right answer. Check the decimal point.")}
      if(Rk.length>2)Rk.forEach(function(r){add(calc(null,r),YG+"leave out "+nm(r)+".")})}/* a quantity left out */
    else{Rk.forEach(function(r){if(r!=tg)add(calc(r,null),turned(r,-sp.R[r]/pt>0,Math.abs(pt)==2))});/* multiplied where it should have been divided, or the other way round */
      if(Math.abs(pt)==2){var x0=d.v[sp.L]/sp.k,o=Rk.filter(function(r){return r!=tg});/* the square root forgotten */
        add(x0,pt!=2||o.length!=1?"":Math.abs(x0-d.v[tg]*d.v[tg])<1e-9?YG+"forget the square root.":sp.k==1?"This is only "+nm(sp.L)+" given in the question.":
          YG+"stop before "+(sp.R[o[0]]>0?"dividing":"multiplying")+" by "+nm(o[0])+" and taking the square root.")}}
    return out}
  /* slips that are only looked up, in case one of the nearby numbers happens to be exactly that */
  function also(d){var tg=d.tg,x=d.v[tg],pt=sp.R[tg],out=[];
    if(sp.k==.5)out.push([tg==sp.L?x*2:x*Math.pow(.5,1/pt),YG+"forget the \u00bd in the formula."]);
    if(sp.k==10&&/m g h/.test(sp.law))out.push([tg==sp.L?x/10:x*10,YG+"leave out g."]);
    if(pt==2)out.push([x*x,YG+"forget the square root."]);
    if(tg==sp.L)Rk.forEach(function(r){if(sp.R[r]==2)out.push([x/d.v[r],YG+"forget to square "+nm(r)+"."])});
    return out}
  function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
  gen(sub,chap,id+"q","mcq",1,sp.d1==null?1:sp.d1,function(u){var d=mk(u),t=sp.v[d.tg],ans=d.v[d.tg],g=given(d,u);
    var f=function(x){return val(x,d.tg,u)},fix=Math.pow(10,Math.max(dp,2)),w=[],seen={};seen[f(ans)]=1;
    var sl=slip(d);u.shuf(sl).forEach(function(z){var x=z[0],xr=Math.round(x*fix)/fix;if(w.length>=2||!isFinite(x)||xr<=0)return;var s=f(xr);if(!seen[s]&&Math.abs(x-ans)>1e-9){seen[s]=1;w.push(s)}});
    dn(u,ans,f).forEach(function(s){if(w.length<3&&!seen[s]){seen[s]=1;w.push(s)}});
    var q=u.pick(["Given that "+g+", the "+t.nm+" is","When "+g+", the "+t.nm+" is","If "+g+", the "+t.nm+" is"]);
    return{q:q,a:f(ans),w:w,y:why(f,also(d).concat(sl).map(function(z){return[Math.round(z[0]*fix)/fix,z[1]]}),ans)}});
  gen(sub,chap,id+"s","s",2,sp.d2==null?1:sp.d2,function(u){var d=mk(u),t=sp.v[d.tg],ans=d.v[d.tg],note=sp.note?" "+sp.note:"",g=given(d,u);
    var sm=function(r){return sp.v[r].sy},vm=function(r){return u.n(d.v[r],Math.max(dp,3))};
    var q=u.pick(["Calculate the "+t.nm+" when "+g+".","Find the "+t.nm+" if "+g+".","If "+g+", find the "+t.nm+"."])+note;
    var an=u.n(ans,Math.max(dp,3));return{q:q,a:"Using "+sp.law+":\n$"+t.sy+"="+ltx(d.tg,sm)+"$\n"+(t.pre?"$"+t.sy+"="+ltx(d.tg,vm)+"$ = "+t.pre+an:"$"+t.sy+"="+ltx(d.tg,vm)+"="+an+"$"+(t.un?" "+t.un:""))}});
  tag(sub,[id+"q",id+"s"],{fb:1});
  function propWhy(cand,tx,f,p,g,sn,tn){var y={},n1="the "+sn,n2="the "+tn;cand.forEach(function(x){var t=tx(x);if(t==tx(g))return;
      if((x-1)*(g-1)<0)y[t]=(p>0?"When "+n1+" goes up, "+n2+" goes up too.":"When "+n1+" goes up, "+n2+" goes down.")+" This choice goes the other way.";
      else if(Math.abs(p)==2&&Math.abs(x-Math.pow(f,p/2))<1e-6)y[t]=YG+"forget the square: "+n2+" depends on the square of "+n1+"."});return y}
  /* what happens to the unknown if one quantity is changed: reasoning, not arithmetic */
  var Rv=Rk.filter(function(r){return sp.v[r]&&sp.v[r].g&&sp.R[r]!==0});
  if(!sp.noprop&&Rv.length){
    var FS=[[2,"doubled"],[3,"tripled"],[4,"made four times as large"],[.5,"halved"]],NM={2:"half of its value",3:"one-third of its value",4:"one-fourth of its value",5:"one-fifth of its value",6:"one-sixth of its value",8:"one-eighth of its value",9:"one-ninth of its value",16:"one-sixteenth of its value"};
    var tx=function(x){x=Math.round(x*1e6)/1e6;if(x>=1)return(Math.round(x*100)/100)+" times";var d=Math.round(1/x);return Math.abs(1/x-d)<1e-6&&NM[d]?NM[d]:(Math.round(x*100)/100)+" times"};
    gen(sub,chap,id+"p","mcq",1,1,function(u){var r=u.pick(Rv),f=u.pick(FS),p=sp.R[r],g=Math.pow(f[0],p),tg=sp.v[sp.L],src=sp.v[r],
      others=Object.keys(sp.R).filter(function(x){return x!=r&&sp.v[x]&&sp.v[x].nm}).map(function(x){return sp.v[x].nm});
      var cand=[1/g,g*g,g/2,g*2,1/(g*g),g+1,g-1,Math.pow(f[0],-p),f[0],1/f[0]].map(function(x){return Math.round(x*1e6)/1e6}).filter(function(x,i,a){return x>0&&isFinite(x)&&Math.abs(x-g)>1e-9&&Math.abs(x-1)>1e-9&&a.indexOf(x)==i&&(x>=1||NM[Math.round(1/x)])});
      var w=u.shuf(cand).map(tx).filter(function(x,i,a){return a.indexOf(x)==i&&x!=tx(g)}).slice(0,3);if(w.length<3)throw new Error("few");
      var tail=others.length?", the "+(others.length>1?others.slice(0,-1).join(", the ")+" and the "+others[others.length-1]+" remaining the same":others[0]+" remaining the same"):"";
      return{q:"If the "+src.nm+" is "+f[1]+tail+", the "+tg.nm.replace(/^gain in /,"")+" becomes",a:tx(g),w:w,y:propWhy(cand,tx,f[0],p,g,src.nm,tg.nm.replace(/^gain in /,""))}});
    tag(sub,[id+"p"],{g:"prop"})}
}

/* ---------- loading subject files on demand ---------- */
function load(sub){if(DB[sub]&&Object.keys(DB[sub]).length)return Promise.resolve(true);var f=FILES[sub];if(!f)return Promise.resolve(false);
  if(LOADING[sub])return LOADING[sub];
  LOADING[sub]=window.useJS?useJS(f+"?v=9").then(function(){return !!(DB[sub]&&Object.keys(DB[sub]).length)},function(){delete LOADING[sub];return false}):new Promise(function(res){var s=document.createElement("script");s.src=f+"?v=9";s.onload=function(){res(!!(DB[sub]&&Object.keys(DB[sub]).length))};s.onerror=function(){delete LOADING[sub];res(false)};document.head.appendChild(s)});
  return LOADING[sub]}

/* mark makers: fallback (only used when the careful choice runs dry) and groups (most per paper) */
function tag(sub,ids,props){var set={};ids.forEach(function(i){set[sub.slice(0,3)+"~"+i]=1});Object.keys(DB[sub]||{}).forEach(function(ch){DB[sub][ch].forEach(function(it){if(set[it.id])Object.keys(props).forEach(function(k){it[k]=props[k]})})})}
function tagRe(sub,re,props){Object.keys(DB[sub]||{}).forEach(function(ch){DB[sub][ch].forEach(function(it){if(re.test(it.id.slice(4)))Object.keys(props).forEach(function(k){it[k]=props[k]})})})}
function gcap(sub,o){GCAP[sub]=o}
function cw(sub,o){CW[sub]=o}
window.QGEN={why:why,openLink:openLink,linkSub:linkSub,cw:cw,tag:tag,tagRe:tagRe,gcap:gcap,T:T,gen:gen,family:family,rg:rg,build:build,load:load,has:function(s){return!!FILES[s]},subjects:function(){return Object.keys(FILES)},chapters:function(s){return Object.keys(DB[s]||{})},
  match:matchChaps,setUser:function(u){u=String(u||"x");if(u!==SUSER){SUSER=u;MEM=[];LU=null}},clearSeen:clearSeen,shown:function(){seenLoad();return FPL.length},db:DB,newRng:newRng,mkU:mkU,realize:realize,glitch:glitch,
  count:function(s){var n=0;Object.keys(DB[s]||{}).forEach(function(c){n+=DB[s][c].length});return n}};
})();
