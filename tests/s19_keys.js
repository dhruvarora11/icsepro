/* An answer checker that does not trust the question makers.
   It reads a question the way a student does, works the answer out from the numbers in its text, and compares that with the printed key.
   Nothing here is copied from qgen-*.js: the formulae, the periodic table, the valencies and the reactivity series are written again.
   checkKeys(QGEN, seeds, ids or null, subject or null) -> {makers, solved:[ids], unsolved:[ids], bad:[{id,seed,why,q,a}], repeats:[type+id used twice], weak:[ids]} */
(function(G){
"use strict";
var NA=6e23,PI=22/7,abs=Math.abs,sq=Math.sqrt,R3=sq(3);

/* ---------- reading text ---------- */
function strip(t){return String(t).replace(/```graph[\s\S]*?```/g," ").replace(/−/g,"-").replace(/\\left|\\right/g,"").replace(/\\dfrac/g,"\\frac").replace(/\$/g,"").replace(/\\[ ,;]/g," ")}
var NUM="-?\\d+(?:\\.\\d+)?";
function plain(t){t=strip(t).replace(/-₹/g,"-").replace(/\d{1,3}(?:,\d{2,3})*,\d{3}(?!\d)/g,function(m){return m.replace(/,/g,"")});
  t=t.replace(new RegExp("\\\\frac\\{("+NUM+")\\}\\{("+NUM+")\\}","g"),function(m,a,b){return +b?String(+(a/b).toPrecision(15)):m});
  return t.replace(/(\d)\s*\\times\s*10\^\{?(-?\d+)\}?/g,"$1e$2")}
/* every number, with what stands before it and how far off a printed (rounded) number may be */
function toks(t){t=plain(t);var o=[],re=/-?\d+(?:\.\d+)?(?:e-?\d+)?/g,m;while(m=re.exec(t)){var s=m[0],i=m.index,b=t.slice(0,i),c=b.slice(-1);b=b.replace(/\s+$/,"");if(s[0]=="-"&&/[\w)}°]/.test(c)){s=s.slice(1);b+="-"}
  var e=/e(-?\d+)$/.exec(s),man=s.replace(/e.*/,""),d=(man.split(".")[1]||"").length;o.push({v:+s,tol:.5*Math.pow(10,(e?+e[1]:0)-d)*1.0001,d:d,b:b.slice(-14)})}return o}
/* the numbers of a question, in order, without the powers of units and letters or the small numbers of formulae */
function N(q){return toks(strip(q).replace(/([a-zA-Z])\^\{?-?\d+\}?/g,"$1").replace(/([a-zA-Z])_\{?\d+\}?/g,"$1").replace(/([A-Za-z)])[\^_]\{?\d+\}?/g,"$1")).map(function(x){return x.v})}
/* printed exactly, or rounded: rounding is only believed when the number has no short exact form, or when two places are printed */
function near(x,t,r){var d=abs(x-t.v),s=abs(x)>1e6?x/Math.pow(10,Math.floor(Math.log10(abs(x)))):x;return d<=1e-7*abs(x)+1e-12||(r||0)&&d<=r*abs(x)||d<=t.tol&&(t.d>=2||t.d>=1&&abs(s*1000-Math.round(s*1000))>1e-6)}
/* a printed result: a number that comes after "=", ":", "is", "so"... */
function resultOf(t){return /(=|:|\bis|\bare|\babout|₹|\bso|\band|\bor|approximately|the|\{|,|\()$/.test(t.b)}
var W={half:.5,"one-half":.5,"one-third":1/3,"one-fourth":.25,"one-ninth":1/9,"one-sixteenth":1/16,"one-eighth":1/8};
function optVal(o){var k=/^([a-z-]+) of its value/.exec(o);if(k&&W[k[1]])return{v:W[k[1]],tol:1e-9,w:1};k=/^(\d+)\/(\d+) of its value/.exec(o);if(k)return{v:k[1]/k[2],tol:1e-9,w:1};var t=toks(o);return t.length?t[0]:null}
/* all \mathrm{...} pieces, braces matched */
function rm(t){var o=[],i=0;t=String(t);while((i=t.indexOf("\\mathrm{",i))>=0){var d=1,j=i+8;while(j<t.length&&d){if(t[j]=="{")d++;if(t[j]=="}")d--;j++}o.push(t.slice(i+8,j-1));i=j}return o}
function fx(s){return s.replace(/\\mathrm|\$|[{}_\s]/g,"")}
function squash(s){return strip(s).replace(/\s+/g," ").trim()}

/* ---------- a small calculator for the formulae in a question: ev("3x^{2}-5", {x:2}) ---------- */
var TR={"\\sin":Math.sin,"\\cos":Math.cos,"\\tan":Math.tan,"\\cot":function(a){return Math.cos(a)/Math.sin(a)},"\\sec":function(a){return 1/Math.cos(a)},"\\cosec":function(a){return 1/Math.sin(a)}};
function ev(s,V){V=V||{};s=strip(s).replace(/\\operatorname\{cosec\}/g,"\\cosec").replace(/\^\\circ/g,"°");
  var T=s.match(/\\[a-zA-Z]+|\d+(?:\.\d+)?|[a-zA-Z]|[-+(){}^°=]/g)||[],i=0;
  function grp(){if(T[i]=="{"||T[i]=="("){i++;var v=ex();i++;return v}return fac()}
  function atom(){var t=T[i++];if(t=="("||t=="{"){var v=ex();i++;return v}if(/^\d/.test(t)){v=+t;if(T[i]=="°"){i++;v=v*Math.PI/180}return v}
    if(t=="\\frac"){var a=grp(),b=grp();return a/b}if(t=="\\sqrt")return sq(grp());if(t=="-")return -fac();
    if(TR[t]){var p=1;if(T[i]=="^"){i++;p=grp()}return Math.pow(TR[t](atom()),p)}
    if(V[t]!=null)return V[t];throw new Error("cannot read "+t+" in "+s)}
  function fac(){var v=atom();if(T[i]=="^"){i++;v=Math.pow(v,grp())}return v}
  function term(){var v=fac();for(;;){var t=T[i];if(t=="\\times"||t=="\\cdot"){i++;v*=fac()}else if(t!=null&&!/^[-+)}=]$/.test(t))v*=fac();else return v}}
  function ex(){var v=T[i]=="-"?(i++,-term()):term();while(T[i]=="+"||T[i]=="-"){var o=T[i++],w=term();v=o=="+"?v+w:v-w}return v}
  var r=ex();if(i<T.length)throw new Error("left over in "+s);return r}
/* does the equation hold for these values? */
function holds(e,V){var p=e.split("=");return p.length==2&&abs(ev(p[0],V)-ev(p[1],V))<1e-6}

/* ---------- Chemistry, written again ---------- */
var SY="H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca".split(" ");
function Z(s){return SY.indexOf(s)+1}
function conf(z){var c=[];[2,8,8,2].forEach(function(k){if(z>0){c.push(Math.min(k,z));z-=k}});return c}
function group(z){var c=conf(z),v=c[c.length-1];return z==2||v==8?18:v<3?v:v+10}
function val(z){var c=conf(z),v=c[c.length-1];return z==2||v==8?0:z==1?1:v<5?v:8-v}
function metal(z){return [3,4,11,12,13,19,20].indexOf(z)>=0}
function gcd(a,b){return b?gcd(b,a%b):a}
function ionic(a,va,b,vb){var g=gcd(va,vb),x=vb/g,y=va/g,P=function(s,n){return n==1?s:/[A-Z].*[A-Z]|\d/.test(s)?"("+s+")"+n:s+n};return P(a,x)+P(b,y)}
var ION={sodium:["Na",1],potassium:["K",1],ammonium:["NH4",1],calcium:["Ca",2],magnesium:["Mg",2],zinc:["Zn",2],"iron(II)":["Fe",2],"iron(III)":["Fe",3],"copper(II)":["Cu",2],aluminium:["Al",3],lead:["Pb",2],
  chloride:["Cl",1],nitrate:["NO3",1],hydroxide:["OH",1],sulphate:["SO4",2],carbonate:["CO3",2],oxide:["O",2],sulphide:["S",2],phosphate:["PO4",3]};
function salt(name){var k=name.trim().split(" "),a=ION[k[0]],b=ION[k[1]];return a&&b?ionic(a[0],a[1],b[0],b[1]):null}
function count(f){f=fx(f).replace(/\((g|s|l|aq|conc|dil)\.?\)/g,"");var st=[{}],m,re=/([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/g;while(m=re.exec(f)){if(m[1])st[st.length-1][m[1]]=(st[st.length-1][m[1]]||0)+(+m[2]||1);else if(m[3])st.push({});else{var t=st.pop(),k=+m[4]||1;for(var e in t)st[st.length-1][e]=(st[st.length-1][e]||0)+t[e]*k}}return st[0]}
function masses(q){var o={},m,re=/([A-Z][a-z]?) = (\d+(?:\.\d+)?)/g;while(m=re.exec(q))o[m[1]]=+m[2];return o}
function M(f,am){var c=count(f),s=0;for(var e in c){if(am[e]==null)throw new Error("no mass for "+e);s+=c[e]*am[e]}return s}
function eqn(s){s=s.replace(/\\xrightarrow\{[^}]*\}|\\rightarrow/,"→");var p=s.split("→");if(p.length!=2)return null;return p.map(function(h){return h.split(/\s\+\s/).map(function(x){var m=/^(\d*)(.*)$/.exec(fx(x));return{n:+m[1]||1,f:m[2]}})})}
function atoms(side,ns){var o={};side.forEach(function(t,i){var c=count(t.f);for(var e in c)o[e]=(o[e]||0)+c[e]*(ns?ns[i]:t.n)});return JSON.stringify(Object.keys(o).sort().map(function(k){return[k,o[k]]}))}
function balanced(s){var e=eqn(s);return !!e&&atoms(e[0])==atoms(e[1])}
var BAL={};
/* the smallest whole numbers that balance an equation, by trying them all */
function balance(s){if(BAL[s])return BAL[s];var e=eqn(s),L=e[0].length,k=L+e[1].length,n=[],best=null;(function go(i,sum){if(best&&sum>=best.sum)return;if(i==k){if(atoms(e[0],n.slice(0,L))==atoms(e[1],n.slice(L)))best={sum:sum,n:n.slice(),e:e};return}for(var j=1;j<=(k>4?6:8);j++){n[i]=j;go(i+1,sum+j)}n.length=i})(0,0);return BAL[s]=best}
/* "[equation] mass or volume of X that goes with so much of Y" */
function stoich(q){var F=rm(q),e=eqn(F[0]),am=masses(q),x=fx(F[1]),y=fx(F[2]),rest=q.slice(q.indexOf(F[0])+F[0].length),g=/(\d+(?:\.\d+)?) (g|litres) of \$?\\mathrm/.exec(rest),all=e[0].concat(e[1]);
  var c=function(f){for(var i=0;i<all.length;i++)if(all[i].f.replace(/\((g|s|l|aq)\)/,"")==f)return all[i].n;throw new Error("not in the equation: "+f)};
  var mol=+g[1]/(g[2]=="g"?M(y,am):22.4),wantVol=/^[\s\S]*?(mass|volume) of/i.exec(rest)[1].toLowerCase()=="volume";var r=mol*c(x)/c(y);return r*(wantVol?22.4:M(x,am))}
var STEM="meth eth prop but pent hex hept oct non dec".split(" ");
function chain(s,n){return s=="alkane"?2*n+2:s=="alkene"?2*n:2*n-2}
function cname(s,n){return STEM[n-1]+(s=="alkane"?"ane":s=="alkene"?"ene":"yne")}
function hc(n,h){return "C"+(n>1?n:"")+"H"+h}
function burn(F){var c=count(F);return[c.C+c.H/4,c.C]}
var ACT="potassium sodium calcium magnesium aluminium zinc iron lead hydrogen copper mercury silver gold".split(" ");
function act(x){return -ACT.indexOf(x)}
var IE={H:1312,Li:520,Be:900,B:801,C:1086,N:1402,O:1314,F:1681,Na:496,Mg:738,Al:578,Si:786,P:1012,S:1000,Cl:1251,K:419,Ca:590},EN={H:2.2,Li:.98,Be:1.57,B:2.04,C:2.55,N:3.04,O:3.44,F:3.98,Na:.93,Mg:1.31,Al:1.61,Si:1.9,P:2.19,S:2.58,Cl:3.16,K:.82,Ca:1};IE.Cs=376;IE.Ba=503;IE.Br=1140;IE.I=1008;EN.Cs=.79;EN.Ba=.89;EN.Br=2.96;EN.I=2.66;
/* heavier elements: [shells, group] */
var HEAVY={Cs:[6,1],Ba:[6,2],Br:[4,17],I:[5,17]};
/* how large a property is: size and metallic character grow down a group and to the left */
function prop(what){if(/ionisation/.test(what))return function(s){return IE[s]};if(/electroneg/.test(what))return function(s){return EN[s]};return function(s){var h=HEAVY[s];return h?h[0]*100-h[1]:conf(Z(s)).length*100-group(Z(s))}}
function pickBy(l,f,top){return l.slice().sort(function(a,b){return top?f(b)-f(a):f(a)-f(b)})[0]}
/* molecules: [shared pairs, lone pairs on the middle atom] */
var MOL={H2:[1],Cl2:[1],HCl:[1,3],H2O:[2,2],NH3:[3,1],CH4:[4,0],CO2:[4,0],O2:[2],N2:[3]};
var COV=/^(H2|Cl2|O2|N2|HCl|HF|H2O|H2S|NH3|CH4|CO2|SO2|SO3|CO)$/;

/* ---------- Physics: name^power * ... = constant ---------- */
var LAW={
 fa1:[1,{"moment of the force":1,"force":-1,"perpendicular distance of the force from the pivot":-1}],
 fa2:[1,{"moment of the couple":1,"magnitude of each force of the couple":-1,"perpendicular distance between the two forces":-1}],
 fa3:[1,{"work done":1,"force":-1,"displacement in the direction of the force":-1}],
 fa4:[1,{"power":1,"time taken":1,"work done":-1}],
 fa5:[.5,{"kinetic energy":1,"mass":-1,"speed":-2}],
 fa6:[10,{"gain in potential energy":1,"potential energy":1,"mass":-1,"height through which it is raised":-1}],
 fa7:[100,{"efficiency":1,"total work input":1,"useful work output":-1}],
 fa8:[1,{"mechanical advantage":1,"effort":1,"load":-1}],
 fa9:[1,{"velocity ratio":1,"distance moved by the load":1,"distance moved by the effort":-1}],
 fa10:[100,{"efficiency":1,"velocity ratio":1,"mechanical advantage":-1}],
 fa11:[1,{"effort":1,"effort arm":1,"load":-1,"load arm":-1}],
 fa12:[3e8,{"refractive index of the medium":1,"speed of light in the medium":1}],
 fa13:[1,{"refractive index of the liquid":1,"apparent depth":1,"real depth":-1}],
 fa14:[1,{"magnification":1,"height of the object":1,"height of the image":-1}],
 fa15:[1,{"speed of the wave":1,"frequency":-1,"wavelength":-1}],
 fa16:[1,{"frequency":1,"time taken":1,"number of vibrations":-1}],
 fa17:[.5,{"distance of the reflecting surface":1,"speed of sound":-1,"time between the sound and its echo":-1}],
 fa18:[1,{"potential difference":1,"current":-1,"resistance":-1}],
 fa19:[1,{"charge that flows":1,"current":-1,"time":-1}],
 fa20:[1,{"electric power":1,"potential difference":-1,"current":-1}],
 fa21:[1,{"power dissipated":1,"current":-2,"resistance":-1}],
 fa22:[1,{"power dissipated":1,"resistance":1,"potential difference":-2}],
 fa23:[1,{"electrical energy used":1,"power":-1,"time":-1}],
 fa24:[1,{"work done":1,"charge moved":-1,"potential difference":-1}],
 fa25:[1,{"electrical energy consumed":1,"power of the appliance":-1,"time for which it is used":-1}],
 fa26:[1,{"total cost":1,"energy consumed":-1,"cost per kWh":-1}],
 fa27:[1,{"current drawn":1,"supply voltage":1,"power rating of the appliance":-1}],
 fa28:[1,{"heat energy absorbed":1,"mass":-1,"specific heat capacity":-1,"rise in temperature":-1}],
 fa29:[1,{"thermal capacity":1,"mass":-1,"specific heat capacity":-1}],
 gl1:[1,{"initial pressure":1,"initial volume":1,"final pressure":-1,"final volume":-1}],
 gl2:[1,{"initial volume":1,"final temperature":1,"final volume":-1,"initial temperature":-1}]};
var TIMES={doubled:2,halved:.5,tripled:3};
function times(w){return TIMES[w]||({two:2,three:3,four:4,five:5}[(/made (\w+) times/.exec(w)||[])[1]])||({"one-third":1/3,"one-fourth":.25}[(/(one-\w+)/.exec(w)||[])[1]])}
function law(id,q){var L=LAW[id],P=L[1],m=/^If the (.+?) is (doubled|halved|tripled|made [\w-]+(?: times(?: as large)?| of its value)?), .*, the ([^,]+) becomes$/.exec(q);
  if(m){if(P[m[1]]==null||P[m[3]]==null)throw new Error("unknown name: "+m[1]+" / "+m[3]);return[Math.pow(times(m[2]),-P[m[1]]/P[m[3]])]}
  q=q.replace(/ \([^()]*(\([^()]*\))?[^()]*\)\.?$/,"").replace(/\(kg \$\^\\circ\$C\)/g,"").replace(/^(Given that|When|If|Calculate|Find) /,"");var ln=Math.log(L[0]),u=null;
  q.split(/, | and (?=the )| when | if /).forEach(function(s){var y=/^(?:find |calculate )?(?:the )?(.+?)(?: is(?: (₹?[\d.].*))?)?\.?$/.exec(s.trim());if(!y||P[y[1]]==null)throw new Error("unknown name: "+s);if(y[2])ln-=P[y[1]]*Math.log(toks(y[2])[0].v);else u=y[1]});
  return[Math.exp(ln/P[u])]}

/* ---------- Maths helpers ---------- */
function pts(q){var o=[],m,re=/\((-?\d+),\s*(-?\d+|k)\)/g;q=strip(q);while(m=re.exec(q))o.push([+m[1],m[2]=="k"?null:+m[2]]);return o}
function mats(t){var o=[],m,re=/\\begin\{bmatrix\}([\s\S]*?)\\end\{bmatrix\}/g;while(m=re.exec(t))o.push(m[1].split(/\\\\/).map(function(r){return r.split("&").map(function(c){return c.trim()})}));return o}
function num2(m){return m.map(function(r){return r.map(Number)})}
function mm(f){return[[f(0,0),f(0,1)],[f(1,0),f(1,1)]]}
function roots(a,b,c){var D=b*b-4*a*c;return D<0?[]:[(-b+sq(D))/(2*a),(-b-sq(D))/(2*a)]}
/* a, b, c of a quadratic given as text, from its values at 0, 1 and -1 */
function quad(s){var f=function(x){return ev(s,{x:x})},c=f(0),p=f(1),m=f(-1);return[(p+m)/2-c,(p-m)/2,c]}
function qtext(q){return /\$([^$]*x\^[^$]*)=0\$/.exec(q)[1]}
function rat(a,b){var g=gcd(abs(a),abs(b));return(a/g)+":"+(b/g)}
function root3(x){var k=x/R3;return abs(x-Math.round(x*1000)/1000)<1e-7?x:k*1.73}
function setOf(dom,ok){var o=[],lo=dom=="N"?1:dom=="W"?0:-60;for(var i=lo;i<60;i++)if(ok(i))o.push(i);return{dom:dom,s:o}}
function rel(o){return{"<":function(a,b){return a<b},"\\le":function(a,b){return a<=b},">":function(a,b){return a>b},"\\ge":function(a,b){return a>=b}}[o]}
/* a printed solution set: {1, 2, 3} or {..., -1, 0, 1}, the last one of the answer */
function sameSet(S){return function(t){t=strip(t);var a=t.replace(/\\\{/g,"⟦").replace(/\\\}/g,"⟧").replace(/\{(?=[-\d]|\\dots|\\ldots)/g,"⟦").replace(/⟦([^⟦⟧}]*)\}/g,"⟦$1⟧"),m,re=/⟦([^⟦⟧:]*)⟧/g,l=null;while(m=re.exec(a))l=m[1];if(l==null)return false;
  var n=toks(l).map(function(x){return x.v}),open=S.s[0]==-60;if(!n.length)return !S.s.length;if(open!=/dots/.test(l))return false;var e=open?S.s.slice(-n.length):S.s;return n.join()==e.join()}}
function table(x){var r=x.split("\n").map(function(l){return l.split("|").map(function(c){return c.trim()}).filter(Boolean)});return{x:r[0].slice(1).map(function(c){var p=c.split("-");return(+p[0]+ +p[1])/2}),f:r[2].slice(1).map(function(c){return/x/.test(c)?null:+c})}}
function mean(l){return l.reduce(function(a,b){return a+b},0)/l.length}
function prime(n){if(n<2)return false;for(var i=2;i*i<=n;i++)if(n%i==0)return false;return true}
/* an event in words -> a test for one outcome */
function event(w){var m;w=w.replace(/^(a|an|the) /,"").replace(/^number (on it )?(that )?(is )?/,"").replace(/^(a|an) /,"");
  if(/^not (?!6)/.test(w)){var f=event(w.slice(4));return function(n){return !f(n)}}
  if(w=="not 6")return function(n){return n!=6};if(/perfect square/.test(w))return function(n){return sq(n)%1==0};if(/prime/.test(w))return prime;if(/odd/.test(w))return function(n){return n%2==1};
  if(m=/even number greater than (\d+)/.exec(w))return function(n){return n%2==0&&n>+m[1]};if(/even/.test(w))return function(n){return n%2==0};
  if(m=/(?:multiple of|divisible by) (\d+) or (\d+)/.exec(w))return function(n){return n%m[1]==0||n%m[2]==0};if(m=/(?:multiple of|divisible by) (\d+)/.exec(w))return function(n){return n%m[1]==0};
  if(m=/factor of (\d+)/.exec(w))return function(n){return m[1]%n==0};if(m=/less than (\d+)/.exec(w))return function(n){return n<+m[1]};if(m=/greater than (\d+)/.exec(w))return function(n){return n>+m[1]};throw new Error("event? "+w)}
function chance(S,f){return S.filter(f).length/S.length}
function upto(n){var o=[];for(var i=1;i<=n;i++)o.push(i);return o}
var DICE=[];upto(6).forEach(function(a){upto(6).forEach(function(b){DICE.push([a,b])})});
function dice(w){var n=+(/(\d+)/.exec(w)||[])[1];return function(d){var s=d[0]+d[1];return/less than/.test(w)?s<n:/at least/.test(w)?s>=n:/product/.test(w)?d[0]*d[1]==n:/difference/.test(w)?abs(d[0]-d[1])==n:/doublet/.test(w)?d[0]==d[1]:s==n}}
var CARDS=[];["heart","diamond","spade","club"].forEach(function(s){"ace 2 3 4 5 6 7 8 9 10 jack queen king".split(" ").forEach(function(v){CARDS.push({s:s,v:v,red:s=="heart"||s=="diamond",face:/jack|queen|king/.test(v)})})});
function card(w){var m;if(/^not /.test(w)){var f=card(w.slice(4));return function(c){return !f(c)}}if(/face card/.test(w))return function(c){return c.face};if(m=/number (\d+)/.exec(w))return function(c){return c.v==m[1]};
  if(m=/(diamond|heart|spade|club) or an? (diamond|heart|spade|club)/.exec(w))return function(c){return c.s==m[1]||c.s==m[2]};if(m=/(king|queen|jack|ace) of (\w+)s$/.exec(w))return function(c){return c.v==m[1]&&c.s==m[2]};
  if(m=/(red|black) (king|queen|jack|ace)/.exec(w))return function(c){return c.v==m[2]&&c.red==(m[1]=="red")};if(m=/(red|black) card/.exec(w))return function(c){return c.red==(m[1]=="red")};if(m=/(king|queen|jack|ace)/.exec(w))return function(c){return c.v==m[1]};if(m=/(diamond|heart|spade|club)/.exec(w))return function(c){return c.s==m[1]};throw new Error("card? "+w)}
function coins(k){var o=[];for(var i=0;i<1<<k;i++)o.push(i.toString(2).replace(/0/g,"").length);return o}
var NW={no:0,one:1,two:2,three:3};
function heads(k,w){var m=/(at least|at most|exactly)? ?(no|one|two|three) (head|tail)/.exec(w);return function(h){var n=m[3]=="tail"?k-h:h,x=NW[m[2]];return m[1]=="at least"?n>=x:m[1]=="at most"?n<=x:n==x}}
function part(w,p,i){return{e:p,k:i}}
function parts(q){return q.replace(/^[\s\S]*?(?=\(i\))/,"").split(/,? ?\((?:i|ii|iii|iv)\) /).filter(Boolean).map(function(s){return s.replace(/[.,]\s*$/,"")})}

/* ---------- one solver for each maker. It gets the numbers, the text and the question, and returns what the answer must hold:
   a number, {n:number, r:how far a rounded middle step may move it}, a piece of text, {f:formula}, a pattern, or a test ---------- */
var P={
 f1:function(n){return[50+n[1]*(50-n[2])/n[3]]},f2:function(n){return[n[0]*n[1]/100,n[0]*n[1]/n[2]]},f3:function(n){return[n[0]*n[1]/100,n[0]*n[1]/n[2]]},f4:function(n){return[n[0]*(50-n[1])/(n[1]-n[2])]},f5:function(n){return[n[0]*n[1]/100]},f6:function(n){return[n[0]*n[1]/n[2]]},
 w1:function(n){return[n[0]*n[1]*10,n[0]*n[1]*10/n[2]]},w2:function(n){return[n[0]*n[1]*10,sq(20*n[1])]},w3:function(n){return[n[0]*n[1]/6,n[0]*n[1]/6/746]},w4:function(n){return[n[0]*n[1]*n[1]/2,n[1]*n[1]/20]},
 w5:function(n){var k=n[0]*n[1]*n[1]/2;return[k,k/n[2]]},w6:function(n){return[n[0]*n[1]*n[1]/2]},w7:function(n){return[n[0]/n[1],n[0]/n[1]/1000]},w8:function(n){return[n[0]*n[1]*10]},w9:function(n){return[n[0]*n[1]*n[1]/2]},
 uc1:function(n,q){return[/appliance/.test(q)?n[0]*n[1]/1000:/h\.p\./.test(q)?n[0]*746:/expressed in joule/.test(q)?n[0]*3.6e6:n[0]/3.6e6]},
 we1:function(n,q){return[/upwards/.test(q)?n[0]*n[0]/20:sq(20*n[0])]},we2:function(n){return[n[0]*10*(n[1]-n[2])]},we3:function(n){return[n[0]*n[1]*n[1]/2,n[1]*n[1]/20]},
 m1:function(n){var v=n[1]/n[0],a=n[2]/n[3];return[v,a,a/v*100]},m2:function(n){var a=n[2]*n[0]/100;return[a,n[1]/a,n[1]/n[0]]},m3:function(n){var e=(n[0]+n[1])/2;return[e,n[1]/e,{n:n[1]/e/2*100,r:3e-3}]},m4:function(n){return[n[1]/n[2],n[1]/n[2]/n[0]*100]},m5:function(n){return[n[1]/n[0]]},
 lv1:function(n,q){var o=(/order \w+, (\w+), \w+/.exec(q)||/the (\w+) lies between/.exec(q))[1];return[{fulcrum:"first",load:"second",effort:"third"}[o]+" class"]},lv2:function(n,q){return[lever(q)+" class"]},
 lv3:function(n,q){var k=lever(q);return["a "+k+" class lever",{first:"The fulcrum lies between the load and the effort",second:"The load lies between the fulcrum and the effort",third:"The effort lies between the fulcrum and the load"}[k],{first:"greater than, equal to or less than 1",second:"always greater than 1",third:"always less than 1"}[k]]},
 r1:function(n){return[n[0]/n[1],{n:3e8/(n[0]/n[1]),r:1e-3}]},r2:function(n){return[3e8/n[0],n[0]]},r3:function(n,q){return/appears to be/.test(q)?[n[0]/n[1]]:[n[1]/n[0]]},
 r4:function(n,q){return/critical angle of/.test(q)?[{n:1/Math.sin(n[0]*Math.PI/180),r:1e-3}]:[{n:Math.asin(1/n[0])*180/Math.PI,r:2e-3},"denser to a rarer","greater than the critical angle"]},
 r5:function(n){return[3e8/n[0]]},r6:function(n){return[3e8/n[0]]},r7:function(n){return[n[0]/n[1]]},
 l1:function(n){return[n[1]/n[0],n[1]>n[0]?"is enlarged":"is diminished"]},l2:function(n){return[n[0]/n[1]]},
 le1:function(n,q){var k=lens(/placed (.*?) of a convex/.exec(q)[1]);return[k[1]+", "+k[2]]},le2:function(n,q){var w=/forms a (.*?) image that is (.*?)\. The/.exec(q);return[function(o){var k=lens(o);return k[1]==w[1]&&k[2]==w[2]}]},
 le3:function(n,q){var k=lens(/placed (.*?)\.$/.exec(q)[1]);return["Position: "+k[0],"Nature: "+k[1],"Size: "+k[2]]},
 le4:function(n,q){return[/concave/.test(q)?"virtual, erect and diminished":/virtual/.test(q)?"between the optical centre and the focus":"at 2F"]},
 so1:function(n){return[n[0]*n[1]/2,n[2]*n[1]/2,(n[2]-n[0])*n[1]/2+" m farther"]},so2:function(n){return[n[0]*n[1],1/n[0],n[0]*n[1]*n[2]]},so3:function(n){return[n[0]*n[1]/2,"SONAR"]},so4:function(n){return[n[0]*n[1]/2]},so5:function(n){return[n[0]/n[1],n[1]/n[0]]},so6:function(n){return[n[0]*n[1]]},so7:function(n){return[n[0]*n[1]/2]},
 sd1:function(n){return[n[0]*n[1]/2]},sd2:function(n){return[n[0]<20?"infrasonic sound":n[0]>20000?"ultrasonic sound":"audible sound"]},sd3:function(n){return[n[0]*n[1]/2]},
 c1:function(n){var R=n[0]+n[1],I=n[2]/R;return[R,{n:I,r:1e-3},{n:I*n[0],r:3e-3},{n:I*n[1],r:3e-3}]},c2:function(n){return[n[0]*n[1]/(n[0]+n[1]),n[2]/n[0],n[2]/n[1],{n:n[2]/n[0]+n[2]/n[1],r:3e-3}]},
 c3:function(n){var p=n[1]*n[2]/(n[1]+n[2]),R=n[0]+p;return[p,R,{n:n[3]/R,r:1e-3},{n:n[3]*p/R,r:4e-3}]},c4:function(n){return[n[0]/n[1],n[0]*n[2]/1000,n[0]*n[2]/1000*n[4]]},c5:function(n){return[n[0]*n[1]/(n[2]*1e-6)]},
 c6:function(n){var I=n[0]/(n[1]+n[2]);return[{n:I,r:1e-3},{n:n[0]-I*n[1],r:3e-3},{n:I*I*n[1],r:8e-3}]},c7:function(n){return[n[0]*n[1]]},c8:function(n){return[n[0]/n[1],n[0]*n[1]]},c9:function(n){return[n[0]+n[1]]},c10:function(n){return[n[0]*n[1]/(n[0]+n[1])]},c11:function(n){return[n[1]*n[1]/n[0]]},
 ce1:function(n,q){return[/series/.test(q)?n[0]+n[1]:n[0]*n[1]/(n[0]+n[1])]},ce2:function(n,q){return[/series/.test(q)?n[0]*n[1]:n[1]/n[0]]},ce3:function(n,q){var m=/length of a wire is (doubled|halved|tripled|made \w+ times) and its radius is (doubled|halved|tripled|made \w+ times)/.exec(q),r=times(m[2]);return[times(m[1])/r/r]},
 ce4:function(n){return[n[0]*n[0]*n[1]*n[2]]},ce5:function(n){var I=n[0]/(n[1]+n[2]);return[{n:I,r:1e-3},{n:I*n[2],r:3e-3}]},
 h1:function(n){var I=n[0]/n[1];return[I,"the "+[1,5,10,20].filter(function(x){return x>I})[0]+" A fuse"]},h2:function(n){var e=n[0]*n[1]*n[2]/1000*n[3];return[e,e*n[n.length-1]]},h3:function(n){return[Math.floor(n[0]*n[1]/n[2])]},h4:function(n){return[n[0]/n[1]]},h5:function(n){return[n[0]*n[1]/1000]},
 fu1:function(n,q,p){var I=n[0]/n[1];return[Math.min.apply(null,p.opts.map(function(o){return toks(o)[0].v}).filter(function(x){return x>I}))]},fu2:function(n){var I=n[0]/n[1];return[I,"Suitable fuse: "+[1,2,3,5,10,15].filter(function(x){return x>I})[0]+" A"]},
 k1:function(n){return[n[0]*n[3]*(n[2]-n[1])]},k2:function(n){return[(n[0]*n[1]+n[2]*n[3])/(n[0]+n[2])]},k3:function(n){return[n[0]*336,n[0]*4.2*n[2],n[0]*(336+4.2*n[2])]},k4:function(n){return[{n:n[2]*4.2*(n[4]-n[3])/(n[0]*(n[1]-n[4])),r:1e-3}]},k5:function(n){return[n[0]*n[1]]},k6:function(n){return[n[0]*n[n.length-1]]},k7:function(n){return[n[0]*n[1]*4200]},
 ca2:function(n){return[n[0]*336]},ca3:function(n){return[n[0]*2260]},ca4:function(n){return[(n[0]*n[1]+n[2]*n[3])/(n[0]+n[2])]},
 "ra1:n":function(n){return["Mass number =="+(n[0]-4*n[2]),"Atomic number =="+(n[1]-2*n[2]+n[3])]},"ra2:n":function(n){var a=(n[0]-n[2])/4;return["alpha particles ="+a,"beta particles ="+(n[3]-n[1]+2*a)]},
 ra3:function(n,q){var a=/alpha/.test(q);return["^{"+(a?n[0]-4:n[0])+"}_{"+(a?n[1]-2:n[1]+1)+"}"]},ra4:function(n){return["Mass number =="+(n[0]-4*n[2]),"Atomic number =="+(n[1]-2*n[2])]},
 "ra1:mcq":function(n,q){var b=/beta/.test(q)?n[3]:0;return[/The mass number/.test(q)?n[0]-4*n[2]:n[1]-2*n[2]+b]},
 "ra2:mcq":function(n,q){if(/charge/.test(q))return/alpha/.test(q)?[/^(positive|twice that of an electron)$/]:[/beta/.test(q)?"negative":"no charge"];return[/greatest penetrating|least ionising/.test(q)?"gamma rays":"alpha particles"]}
};
function lever(q){var T={first:/scissors|see-saw|crowbar|pliers|claw hammer|beam balance|handle of a (water|hand) pump/,second:/nut-?cracker|wheel-?barrow|bottle opener|lemon crusher|paper cutter|oar/,third:/tongs|forceps|fishing rod|forearm|knife|spade|broom|treadle/};for(var k in T)if(T[k].test(q))return k;throw new Error("lever? "+q)}
/* a convex lens: where the object is -> where the image is, what it is like, how big */
function lens(o){o=squash(o);var T={"between F and 2F":["beyond 2F on the other side","real and inverted","magnified"],"beyond 2F":["between F and 2F on the other side","real and inverted","diminished"],"at the focus F":["at infinity","real and inverted","highly magnified"],"at infinity":["at the focus F on the other side","real and inverted","highly diminished (point-sized)"],"at 2F":["at 2F on the other side","real and inverted","of the same size as the object"],"between F and the optical centre":["on the same side as the object","virtual and erect","magnified"]};if(!T[o])throw new Error("lens? "+o);return T[o]}

var C={
 pt1:function(n){var z=n[0];return[conf(z).join(", "),"period "+conf(z).length,"group "+group(z),new RegExp("\\(iii\\)[^\\n]*(is|=) ?"+val(z)+"\\b")]},pt2:function(n){var z=n.reduce(function(a,b){return a+b},0);return[z,"the period is "+conf(z).length,"the group is "+group(z)]},pt3:function(n,q){var z=/atomic number/.test(q)?n[0]:n.reduce(function(a,b){return a+b},0);return[/period$/.test(q)?conf(z).length:/group$/.test(q)?group(z):/valence electrons/.test(q)?conf(z).pop():/valency/.test(q)?val(z):NaN]},
 pt4:function(n,q){return parts(q).map(function(w){return/configuration/.test(w)?conf(n[0]).join(", "):/mass number/.test(w)?n[0]+n[1]:/valence/.test(w)?conf(n[0]).pop():/electrons/.test(w)?n[0]:NaN})},pt5:function(n,q){return[/of neutrons/.test(q)?n[1]-n[0]:n[0]]},pt6:function(n,q){if(/charge on the ion/.test(q))return[(/losing/.test(q)?"+":"-")+n[1]];var c=/\^\{(\d?)([+-])\}/.exec(q),k=(+c[1]||1)*(c[2]=="+"?-1:1);return[N(q.replace(/\$[^$]*\$/,""))[0]+k]},
 tr1:trend,tr2:trend,tr1b:trend,tr2b:trend,tr3:function(n,q){var l=/Arrange (.*?) in the order of increasing (.*?)\. /.exec(q),f=prop(l[2]);return[l[1].split(", ").sort(function(a,b){return f(a)-f(b)}).join(" < ")]},
 tr4:function(n){var z=n.reduce(function(a,b){return a+b},0);return[z==2||n[n.length-1]==8?"noble gas":metal(z)?"metal":"non-metal"]},
 pt7:function(n,q){var z=n[0],s=/symbol (\w+) for/.exec(q)[1],v=val(z);if(SY[z-1]!=s)throw new Error("symbol");return metal(z)?[conf(z).join(", "),"valency is "+v,{f:ionic(s,v,"O",2)},{f:ionic(s,v,"Cl",1)}]:[conf(z).join(", "),"valency is "+v,{f:hydride(s,v)},"covalent"]},
 cb1:function(n){var a=n[0],b=n[1];return[conf(a).join(", "),conf(b).join(", "),"ionic (electrovalent)",{f2:ionic("A",val(a),"B",val(b)),f:ionic(SY[a-1],val(a),SY[b-1],val(b))}]},
 cb2:function(n,q){var z=n[0],s=/symbol (\w+) for/.exec(q)[1];return[conf(z).join(", "),{f:hydride(s,val(z))},"covalent",new RegExp("shared pairs = "+val(z)+"\\b")]},
 cb3:function(n,q){var s=/symbols (\w+) and (\w+)\)/.exec(q);return[{f:ionic(s[1],val(Z(s[1])),s[2],val(Z(s[2])))}]},cb4:function(n,q){var a=metal(n[0])?n[0]:n[1],b=a==n[0]?n[1]:n[0];return["ionic (electrovalent)",{f:ionic(SY[a-1],val(a),SY[b-1],val(b))}]},cb5:function(n){return[{f:ionic(SY[n[0]-1],val(n[0]),SY[n[1]-1],val(n[1]))}]},
 cb6:function(n){return[metal(n[0])!=metal(n[1])?"ionic (electrovalent)":metal(n[0])?"metallic":"covalent"]},
 fn1:function(n,q){return[{f:salt(/formula of (.*) is/.exec(q)[1])}]},fn2:function(n,q){return[function(o){return salt(o)==fx(rm(q)[0])}]},fn3:function(n,q){return/\(i\) (.*), \(ii\) (.*)\./.exec(q).slice(1).map(function(s){return{f:salt(s)}})},fn4:function(n,q){return[{f:salt(/formula of (.*?) and name/.exec(q)[1])},"ionic"]},
 sp1:function(n,q){return[MOL[fx(rm(q)[0])][0]]},sp2:function(n,q){return[MOL[fx(rm(q)[0])][1]]},sp3:function(n,q){return[COV.test(fx(rm(q)[0]))?"covalent":"ionic (electrovalent)"]},
 cb7:function(n,q){var k=fx(rm(q)[0]),m=MOL[k],lone={CO2:/2 on each oxygen/,O2:/2 on each/,N2:/1 each on/,Cl2:/3 on each/}[k],d=/^(O2|CO2)$/.test(k)?"double":k=="N2"?"triple":"single";return[m[0],d].concat(/lone pairs/.test(q)?[lone||m[1]||/Lone pairs: (none|0)/]:[])},
 mc1:function(n,q){var m=M(rm(q)[0],masses(q)),g=/in (\d+(?:\.\d+)?) g/.exec(q)[1];return[m,g/m,g/m*NA]},mc2:function(n,q){var m=M(rm(q)[0],masses(q)),k=n[0]/22.4;return[k*m,k*NA]},
 mc3:function(n,q){var F=rm(q)[0],am=masses(q),c=count(F),m=M(F,am);return Object.keys(c).map(function(e){return c[e]*am[e]/m*100})},
 mc4:function(n,q){var am=masses(q),r=/molecular mass is (\d+(?:\.\d+)?)/.exec(q),c={},b={},re=/(\d+(?:\.\d+)?)% (\w+)/g,m,k=1;while(m=re.exec(q))b[m[2]]=m[1]/am[m[2]];var lo=Math.min.apply(null,Object.keys(b).map(function(e){return b[e]}));
   for(;k<13;k++){for(var e in b)c[e]=Math.round(b[e]/lo*k);if(Object.keys(b).every(function(e){return abs(b[e]/lo*k-c[e])<.03*k}))break}if(r){var u=0;for(e in c)u+=c[e]*am[e];u=Math.round(r[1]/u);for(e in c)c[e]*=u}var g=0;for(var e in c)g=gcd(c[e],g);
   var same=function(k){return function(a){return rm(a).some(function(f){var t=count(f),ok=Object.keys(t).length==Object.keys(c).length;for(var e in c)if(t[e]!=c[e]/k)ok=false;return ok})}};return r?[same(1),same(g)]:[same(g)]},
 mc6:function(n,q){var F=rm(q),e=eqn(F[0]),a=e[0].concat(e[1]).map(function(t){return{n:t.n,f:t.f.replace(/\([gsl]\)/,"")}}),c=function(f){return a.filter(function(t){return t.f==fx(f).replace(/\([gsl]\)/,"")})[0].n},v=+/(\d+(?:\.\d+)?) litres of/.exec(q)[1];return[v*c(F[1])/c(F[2]),v*c(F[3])/c(F[2])]},
 mc7:function(n,q){if(/STP/.test(q))return[n[0]*n[2]/760*273/(n[1]+273)];if(/temperature remaining/.test(q))return[n[0]*n[1]/n[2],"Boyle"];return[n[0]*(n[2]+273)/(n[1]+273),"Charles"]},
 mc8:rmm,mc12:rmm,mc9:function(n,q){return[/mass of 1 litre/.test(q)?rmm(n,q)[0]/22.4:rmm(n,q)[0]/2]},mc14:function(n,q){return[rmm(n,q)[0]/2]},mc28:function(n,q){return[rmm(n,q)[0]/2]},
 mc10:moles,mc16:moles,mc23:moles,mc11:function(n){return[n[0]/22.4]},mc13:function(n,q){return[moles(n,q)[0]*22.4]},mc18:function(n,q){var v=/mass of (\d+(?:\.\d+)?) litres/.exec(q);return[v?v[1]/22.4*rmm(n,q)[0]:moles(n,q)[0]*22.4]},mc26:function(n,q){return[moles(n,q)[0]*22.4]},
 mc15:function(n){return[n[0]*NA]},mc17:function(n,q){return[n[0]*rmm(n,q)[0]]},mc24:function(n,q){return[n[0]*rmm(n,q)[0]]},mc19:function(n,q){return[moles(n,q)[0]*NA]},mc27:function(n,q){return[moles(n,q)[0]*NA]},mc20:pct,mc25:pct,
 mc21:function(n){return[2*n[0],n[1]/(2*n[0])*22.4]},mc22:function(n,q){return[/(\d+(?:\.\d+)?) (?:g|kg) of/.exec(q)[1]*pct(n,q)[0]/100]},
 mc29:function(n,q){var c=count(rm(q)[0]),k=n[0]/n[1],t=0;for(var e in c)t+=c[e];return[k,k*22.4,k*NA,k*NA*t]},mc30:function(n,q){var e=/atoms of (\w+)/.exec(q)[1],k=n[0]/n[1];return[k,k*NA,k*NA*count(rm(q)[0])[e]]},
 mc31:function(n,q){var am=masses(q),F=rm(q)[0],m=M(F,am),p=count(F).N*am.N/m*100;return[m,p,{n:/(\d+(?:\.\d+)?) kg of/.exec(q)[1]*p/100,r:4e-4}]},
 mc32:function(n,q){var am=masses(q),F=rm(q).slice(0,2),p=F.map(function(f){return count(f).N*am.N/M(f,am)*100}),nm=/fertilisers are (.*?) \(.*?\) and (.*?) \(/.exec(q);return[p[0],p[1],new RegExp((p[0]>p[1]?nm[1]:nm[2])+"[^.]*richer","i")]},
 ab1:function(n,q){return[stoich(q),"neutralisation"]},ab2:function(n,q){return[stoich(q)]},
 bl1:function(n,q){var b=balance(rm(q)[0]);return[function(a){var e=eqn(rm(a)[0]);return balanced(rm(a)[0])&&e[0].concat(e[1]).map(function(t){return t.n}).join()==b.n.join()}]},
 bl2:function(n,q){var b=balance(rm(q)[0]),m=/coefficient of/.test(q)?fx(rm(q)[1]):0;return[m?b.n[b.e[0].concat(b.e[1]).findIndex(function(t){return t.f==m})]:b.sum]},
 bl3:function(n,q){return react(q).concat([allBalanced(1)])},bl4:function(n,q){return[gasOf(q)]},bl5:function(n,q){return[saltOf(q)]},bl6:function(){return[allBalanced(3)]},bl7:function(){return[allBalanced(4)]},
 ph1:function(n,q,p){var acid=/blue litmus red/.test(q);return[function(o){var v=toks(o)[0].v;return acid?v<7:v>7}]},ph2:function(n,q){return[(/acidic/.test(q)?Math.min:Math.max).apply(null,n)]},ph3:function(n,q){var a=/in an acid/.test(q);return[/litmus/.test(q)?a?"red":"blue":/phenol/.test(q)?a?"colourless":"pink":a?"pink":"yellow"]},
 ph4:function(n,q){var f=fx(rm(q)[0]);return[{H3PO4:3,H2SO4:2,HCl:1,HNO3:1,CH3COOH:1,H2CO3:2}[f]]},
 ph5:function(n){var L=["A","B","C"],ac=L.filter(function(x,i){return n[i]<7}),ba=L.filter(function(x,i){return n[i]>7});return[function(a){a=strip(a);var A=/Acidic: ([ABC, and]*)/i.exec(a),B=/Basic: ([ABC, and]*)/i.exec(a),l=function(m){return m?(m[1].match(/[ABC]/g)||[]).sort().join(""):""};return l(A)==ac.join("")&&l(B)==ba.join("")},
   ["(ii)",Math.min],["(iii)",Math.max]].map(function(x){return typeof x=="function"?x:new RegExp("\\("+x[0].slice(1,-1)+"\\)[^\\n]*solution "+L[n.indexOf(x[1].apply(null,n.slice(0,3)))]+"\\b")})},
 me1:function(n,q){var p=ore(q),pure=/contains (\d+)%/.exec(q),kg=/(\d+(?:\.\d+)?) kg of/.exec(q)[1];return[p,{n:kg*(pure?pure[1]/100:1)*p/100,r:4e-4}]},me2:function(n,q){return[ore(q)]},me3:function(n,q){return[ore(q)]},me4:function(n,q){return[{n:/(\d+(?:\.\d+)?) kg of/.exec(q)[1]*(/containing (\d+)%/.exec(q)||[0,100])[1]/100*ore(q)/100,r:1e-4}]},me5:function(n,q){return[/(\d+(?:\.\d+)?) kg of/.exec(q)[1]*ore(q)/100]},
 rs1:function(){return[function(o){return act(o)>act("copper")}]},rs4:function(){return[function(o){return act(o)>act("hydrogen")}]},rs2:function(n,q){var l=/metals (.*), the (most|least)/.exec(q);return[pickBy(l[1].split(", "),act,l[2]=="most")]},
 rs3:function(n,q){var m=/piece of (\w+) is placed in a solution of (\w+)/.exec(q);return act(m[1])>act(m[2])?["displaces "+m[2],allBalanced(1)]:["No reaction takes place"]},
 rs5:function(n,q){var l=/metals (.*) are considered/.exec(q)[1].split(", ").sort(function(a,b){return act(b)-act(a)}),low=l.filter(function(x){return act(x)<act("hydrogen")}),up=l.filter(function(x){return act(x)>act("copper")});return["(i) "+l.join(" > "),low.length?new RegExp("\\(ii\\)[^\\n]*: "+low.join(", ")+"\\b"):/\(ii\)/,up.length?new RegExp("\\(iii\\)[^\\n]*: "+up.join(", ")+"\\b"):/\(iii\)/]},
 or1:function(n,q){var s=/(alkane|alkene|alkyne)/.exec(q)[1],k=n[0],h=chain(s,k);return[{f:hc(k,h)},cname(s,k),12*k+h]},or2:function(n,q){var s=/(alkane|alkene|alkyne)/.exec(q)[1],k=n[0];return[{f:hc(k,chain(s,k))},"Name: "+cname(s,k)]},
 or3:burned,or6:burned,or7:function(n,q){return[burned(n,q)[/volume of carbon dioxide/.test(q)?1:0]]},or4:function(n,q){return[chain(/(alkane|alkene|alkyne)/.exec(q)[1],n[0])]},or5:function(n,q){var m=/of the (alkane|alkene|alkyne) (\w+)/.exec(q),k=nOf(m[2]);return[12*k+chain(m[1],k)]},or8:function(n,q){return[M(rm(q)[0],{C:12,H:1})]},
 og1:function(n,q){return[series(rm(q)[0])+"s"]},og2:function(n){var s=series("C"+n[0]+"H"+n[1]);return["Series: "+s,cname(s,n[0])]},
 og3:function(n,q){var w=/formula of (.*?) is/.exec(q)[1],k=nOf(w.split(" ")[0]);return[{f:/anol$/.test(w)?hc(k,2*k+1)+"OH":/anoic acid/.test(w)?(k==1?"H":hc(k-1,2*k-1))+"COOH":/anal$/.test(w)?(k==1?"H":hc(k-1,2*k-1))+"CHO":hc(k,chain(/ane$/.test(w)?"alkane":/ene$/.test(w)?"alkene":"alkyne",k))}]},
 og4:function(n,q){var w=/molecule of (\w+)/.exec(q)[1],k=nOf(w),s=/ane$/.test(w)?"alkane":/ene$/.test(w)?"alkene":"alkyne",h=chain(s,k);return[{f:hc(k,h)},h+k-1+{alkane:0,alkene:1,alkyne:2}[s]]},
 og5:function(n,q){var s=/(alkane|alkene|alkyne)/.exec(q)[1],k=n[0],h=chain(s,k);return[{f:hc(k,h)},cname(s,k),h+k-1+{alkane:0,alkene:1,alkyne:2}[s]]},
 og6:function(n,q){var s=/(alkane|alkene|alkyne)/.exec(q)[1],k=n[0];return[{f:hc(k,chain(s,k))},cname(s,k),s=="alkane"?/no (effect|reaction|change)|does not/i:/decolouri[sz]/i]}
};
for(var f in LAW)(function(f){["q","s","p"].forEach(function(t){(f[0]=="g"?C:P)[f+t]=function(n,q){return law(f,q)}})})(f);
["mc5","mc5b","mc5s","mc5m","ab3s","ab3m"].concat([].concat.apply([],["hc","am","ni","su"].map(function(k){return[k+"1",k+"2",k+"3s",k+"3m"]}))).forEach(function(k){C[k]=function(n,q){return[stoich(q)]}});
function trend(n,q){var m=/Among (.*), the element with the (\w+) (.*) is/.exec(q);return[pickBy(m[1].split(", "),prop(m[3]),/highest|largest|greatest/.test(m[2]))]}
function hydride(s,v){var h=v>1?"H"+v:"H";return Z(s)==6||Z(s)==14||Z(s)==7||Z(s)==15?s+h:h+s}
function rmm(n,q){return[M(rm(q)[0],masses(q))]}
function moles(n,q){return[/(\d+(?:\.\d+)?) g of/.exec(q)[1]/M(rm(q)[0],masses(q))]}
function pct(n,q){var e=/(?:percentage|mass) of (\w+)/.exec(q)[1],F=rm(q)[0],am=masses(q);return[count(F)[e]*am[e]/M(F,am)*100]}
var METAL={lead:"Pb",zinc:"Zn",iron:"Fe",copper:"Cu",aluminium:"Al"};
function ore(q){var F=rm(q)[0],am=masses(q),e=METAL[/(lead|zinc|iron|copper|aluminium)/.exec(q)[1]];return count(F)[e]*am[e]/M(F,am)*100}
function burned(n,q){var b=burn(rm(q)[0]),v=/(\d+(?:\.\d+)?) litres of/.exec(q)[1];return[v*b[0],v*b[1]]}
function nOf(w){for(var i=STEM.length;i--;)if(w.indexOf(STEM[i])==0&&/^(ane|ene|yne|anol|anoic|anal)/.test(w.slice(STEM[i].length)))return i+1;throw new Error("name? "+w)}
function series(F){var c=count(F),d=c.H-2*c.C;return d==2?"alkane":d==0?"alkene":"alkyne"}
function allBalanced(k){return function(a){var e=rm(a).filter(function(s){return/arrow/.test(s)});return e.length>=k&&e.every(balanced)}}
/* what a reaction in words gives */
function acidOf(q){return/hydrochloric/.test(q)?"chloride":/nitric/.test(q)?"nitrate":/sulphuric/.test(q)?"sulphate":null}
function saltOf(q){var m=/(sodium|potassium|calcium|magnesium|zinc|iron|copper|aluminium|ammonium)/.exec(q.replace(/The salt formed in /,"")),a=acidOf(q)||(/ammonium chloride/.test(q)?"chloride":/ammonium sulphate/.test(q)?"sulphate":null);if(/ammonium (chloride|sulphate|nitrate) with/.test(q))m=/with (?:sodium|potassium|calcium)/.exec(q)&&/with (\w+)/.exec(q);var k=m[1];return(k=="iron"?"iron(II)":k=="copper"?"copper(II)":k)+" "+a}
function gasOf(q){return/ammonium .* with|ammonium .* and .* hydroxide/.test(q)?"ammonia":/carbonate/.test(q)?"carbon dioxide":/sulphite/.test(q)?"sulphur dioxide":/sulphide/.test(q)?"hydrogen sulphide":/dilute .* on (magnesium|zinc|iron|aluminium)\b/.test(q)?"hydrogen":(function(){throw new Error("gas? "+q)})()}
function react(q){var o=[];if(acidOf(q))o.push("Salt formed: "+saltOf(q));if(/carbonate/.test(q))o.push("Gas evolved: carbon dioxide");else if(/ammonium/.test(q)&&!acidOf(q))o.push("ammonia");else if(/acid on (magnesium|zinc|iron|aluminium)\b/.test(q))o.push("Gas evolved: hydrogen");return o}

var A={
 gst1:function(n){var g=n[0]*n[1]/100;return[g,g/2,n[0]+g]},gst2:function(n){var a=n[0]*n[2]/100,b=n[1]*n[2]/100;return[a,b,b-a,(b-a)/2]},gst3:function(n){var g=n[0]*n[1]/100;return["IGST",g,n[0]+g]},gst4:function(n){var p=n[0]*100/(100+n[1]);return[p,(n[0]-p)/2]},gst5:function(n){return[n[0]*n[1]/100]},gst6:function(n){return[n[0]/2]},gs7:function(n){return[n[0]*n[1]/200]},gs8:function(n){return[n[0]*(1+n[1]/100)]},
 rd1:function(n){var i=rdi(n[0],n[1],n[2]);return[i,n[0]*n[1]+i]},rd2:function(n){return[n[0]*n[1],n[2]*2400/(n[0]*n[1]*(n[1]+1)),n[0]*n[1]+n[2]]},rd3:function(n){var p=n[2]/(n[0]+n[0]*(n[0]+1)/24*n[1]/100);return[p,n[2]-p*n[0]]},rd4:function(n){return[rdi(n[0],n[1],n[2])]},rd5:function(n){return[rdi(n[0],n[1],n[2])]},rd6:function(n){return[n[0]*n[1]]},
 sh1:function(n){var k=n[0]/n[2];return[k,k*n[1]*n[3]/100]},sh2:function(n){return[n[0]*n[2],n[0]*n[1]*n[3]/100,n[1]*n[3]/n[2]]},sh3:function(n){var a=n[0]*n[1]/n[2],b=n[3]*n[4]/n[5];return[a,b,a>b?/first (investment )?is (the )?better|first .*better/i:b>a?/second .*better/i:/equal|same/i]},sh4:function(n){return[n[0]*n[1]*n[2]/100]},sh5:function(n){return[n[0]*n[1]/n[2]]},sh6:function(n,q){return[n[0]*(n[1]+(/discount/.test(q)?-1:1)*n[2])]},sh7:function(n){return[n[0]*n[1]*n[2]/100]},
 li1:ineq,li4:ineq,li5:ineq,li2:function(n,q){var m=/inequation \$(-?\d+) (<|\\le) (.*?) (<|\\le) (-?\d+)\$/.exec(q),d=/x\\in (\w)/.exec(q)[1],a=ev(m[3],{x:1})-ev(m[3],{x:0}),b=ev(m[3],{x:0});if(d=="R")return[(+m[1]-b)/a+" "+m[2]+" x "+m[4]+" "+(+m[5]-b)/a];return[sameSet(setOf(d,function(x){return rel(m[2])(+m[1],a*x+b)&&rel(m[4])(a*x+b,+m[5])}))]},
 li3:function(n,q){var m=/\$(\d+)-(\d*)x (\\ge|>|<|\\le) (-?\d+)\$/.exec(q);return[sameSet(setOf("Z",function(x){return rel(m[3])(m[1]-(m[2]||1)*x,+m[4])}))]},
 qe1:function(n,q){return Q2(q)},qe8:function(n,q){return Q2(q)},qe2:function(n,q){return Q2(q)},qe3:function(n,q){var c=/\$(\d*)x\^2\+kx\+(\d+)=0/.exec(q),k=2*sq((c[1]||1)*c[2]);return[new RegExp("k=\\\\pm "+k+"(?!\\d)")]},qe4:function(n){var b=roots(1,n[0],-n[1])[0];return[b,b+n[0]]},qe5:function(n){var b=roots(1,1,-n[0])[0];return["integers are "+b+" and "+(b+1)]},
 qe6:function(n,q){var c=quad(qtext(q));return[/product/.test(q)?c[2]/c[0]:-c[1]/c[0]]},qe7:function(n,q){return[nature(q)]},qe9:function(n,q){var c=quad(qtext(q)),D=c[1]*c[1]-4*c[0]*c[2];return[D,D>0?"real and distinct":D==0?"equal":"not real"]},
 rp1:function(n){return[sq(n[0]*n[1])]},rp5:function(n){return[sq(n[0]*n[1])]},rp7:function(n,q){return[/mean/.test(q)?sq(n[0]*n[1]):/third/.test(q)?n[1]*n[1]/n[0]:/fourth/.test(q)?n[1]*n[2]/n[0]:NaN]},rp3:function(n){return[n[1]*n[1]/n[0]]},rp2:function(n,q){var m=/value of \$\((.*?)\) : \((.*?)\)\$/.exec(q),V={x:n[0],y:n[1]};return["ratio is "+rat(ev(m[1],V),ev(m[2],V)).replace(":"," : ")]},
 rp4:function(n,q){var m=/x\+(\d+)[\s\S]*=(\d+)\$/.exec(q),k=+m[2],r=Math.pow((k+1)/(k-1),2);return[m[1]*(r+1)/(r-1)]},rp6:function(n,q){var c=/then (\d+)([ab])/.exec(q);return[function(o){var m=/^(\d+)([ab])$/.exec(o),v=function(k,l){return k*(l=="a"?n[0]:n[1])};return !!m&&v(m[1],m[2])==v(c[1],c[2])}]},rp8:function(n){return[(n[0]+1)/(n[0]-1)]},
 fp1:rem,fp5:rem,fp6:rem,fp2:function(n,q){var a=-toks(/\(x([+-]\d+)\)/.exec(q)[1])[0].v,f=/factor of \$(.*?)\$/.exec(q)[1],c=ev(f,{x:a,k:0}),d=ev(f,{x:a,k:1})-c;return[-c/d]},
 fp3:function(n,q){var f=/factorise \$(.*?)\$/.exec(q)[1];return[function(a){var l=strip(a).trim().split("\n").pop().split("=").pop();return(l.match(/\(x[+-]\d+\)/g)||[]).length+(/^x\(|^x\^|\)x$/.test(l)?1:0)==3&&[-3,-1,2,5].every(function(x){return abs(ev(f,{x:x})-ev(l,{x:x}))<1e-6})}]},
 fp4:function(n,q){var f=/polynomial \$(.*?)\$/.exec(q)[1],r=/remainders (-?\d+) and (-?\d+)/.exec(q),a=[],m,re=/\(x([+-]\d+)\)/g;while(m=re.exec(q))a.push(-m[1]);var g=function(i,p,k){return ev(f,{x:a[i],p:p,q:k})},e=[0,1].map(function(i){var c=g(i,0,0);return[g(i,1,0)-c,g(i,0,1)-c,r[i+1]-c]}),D=e[0][0]*e[1][1]-e[1][0]*e[0][1],p=(e[0][2]*e[1][1]-e[1][2]*e[0][1])/D,k=(e[0][0]*e[1][2]-e[1][0]*e[0][2])/D;return[new RegExp("p="+p+"\\b"),new RegExp("q="+k+"\\b")]},
 mx1:lin,mx7:lin,mx2:function(n,q){var m=mats(q).map(num2);return[{m:mm(function(i,j){return m[0][i][0]*m[1][0][j]+m[0][i][1]*m[1][1][j]})}]},mx3:function(n,q){var m=mats(q).map(num2);var k=/\$(\d*)A\+X=B\$/.exec(q)[1]||1;return[{m:mm(function(i,j){return m[1][i][j]-k*m[0][i][j]})}]},
 mx4:function(n,q){var m=mats(q),x=/^(-?\d*)x([+-]\d+)$/.exec(m[0][0][0]),y=/^y([+-]\d+)$/.exec(m[0][1][1]);return[new RegExp("x="+(m[2][0][0]-m[1][0][0]-x[2])/(x[1]||1)+"\\b"),new RegExp("y="+(m[2][1][1]-m[1][1][1]-y[1])+"(?!\\d)")]},
 mx5:function(n,q){var a=num2(mats(q)[0]);return[new RegExp("p="+(a[0][0]+a[1][1])+"(?!\\d)"),new RegExp("q="+(a[0][1]*a[1][0]-a[0][0]*a[1][1])+"(?!\\d)")]},mx6:function(n){return[n[0]+" × "+n[1]]},mx8:function(n,q){var a=num2(mats(q)[0]),k=/then \$(-?\d*)A\$/.exec(q)[1];k=k=="-"?-1:+k||1;return[{m:mm(function(i,j){return k*a[i][j]||0})}]},
 ag1:AP(function(a,d,n){return a+(n-1)*d}),ag5:AP(function(a,d,n){return a+(n-1)*d}),ag2:AP(function(a,d,n){return n/2*(2*a+(n-1)*d)}),ag3:function(n){var d=(n[3]-n[1])/(n[2]-n[0]),a=n[1]-(n[0]-1)*d;return[d,a,a+(n[4]-1)*d]},
 ag4:function(n){var d=n[1]-n[0],k=1,s=0;for(;k<200;k++){s+=n[0]+(k-1)*d;if(s==n[3])break}return["n="+k]},gp1:GP(function(a,r,n){return a*Math.pow(r,n-1)}),gp2:GP(function(a,r,n){return a*(Math.pow(r,n)-1)/(r-1)}),gp3:function(n){var r=n[1]/n[0],a=n[0]/r;return[r,a,a*Math.pow(r,n[2]-1)]},gp5:function(n){return[n[1]/n[0]]},
 ag6:function(n,q){return(/G\.P/.test(q)?GP(function(a,r,k){return a*Math.pow(r,k-1)}):/sum/.test(q)?AP(function(a,d,k){return k/2*(2*a+(k-1)*d)}):AP(function(a,d,k){return a+(k-1)*d}))(n,q)},
 cg1:function(n,q){var p=pts(q),m=/ratio \$(\d+) : (\d+)\$/.exec(q),a=+m[1],b=+m[2];return[0,1].map(function(i){return(a*p[1][i]+b*p[0][i])/(a+b)})},cg2:function(n,q){var p=pts(q);return[pt(2*p[1][0]-p[0][0],2*p[1][1]-p[0][1])]},cg3:function(n,q){var p=pts(q);if(/centroid of a triangle \$ABC\$ is/.test(q))return[pt(3*p[0][0]-p[1][0]-p[2][0],3*p[0][1]-p[1][1]-p[2][1])];return[pt((p[0][0]+p[1][0]+p[2][0])/3,(p[0][1]+p[1][1]+p[2][1])/3)]},
 cg4:function(n,q){var p=pts(q);return[lineThrough([p[0],p[1]])]},cg5:function(n,q){var p=pts(q)[0],e=/line \$(.*?)=0\$/.exec(q)[1],c=ev(e,{x:0,y:0}),a=ev(e,{x:1,y:0})-c,b=ev(e,{x:0,y:1})-c;return[lineThrough([p,/parallel/.test(q)?[p[0]+b,p[1]-a]:[p[0]+a,p[1]+b]])]},
 cg6:function(n,q){var p=pts(q),m=(p[1][1]-p[0][1])/(p[1][0]-p[0][0]);return["k="+(p[1][1]+m*(p[2][0]-p[1][0]))]},cg7:function(n,q){var e=/\$y=(.*?)\$/.exec(q)[1],c=ev(e,{x:0}),m=ev(e,{x:1})-c;return["m="+m,"c="+c,pt(-c/m,0)]},cg8:function(n,q){var p=pts(q);return[(p[1][1]-p[0][1])/(p[1][0]-p[0][0])]},
 cg9:mid,cg10:mid,cg11:function(n,q){var e=/line \$(.*?)=0\$/.exec(q)[1],c=ev(e,{x:0,y:0}),m=-(ev(e,{x:1,y:0})-c)/(ev(e,{x:0,y:1})-c);return[m,-1/m]},cg12:function(n,q){var p=pts(q)[0],m=n[0];return[lineThrough([p,[p[0]+1,p[1]+m]])]},
 sm1:function(n){return[n[2]*n[1]*n[1]/n[0]/n[0]]},sm2:function(n){return[n[2]*sq(n[1]/n[0])]},sm3:function(n){var k=n[1]/1e5;return[n[2]*k,n[3]*k*k,n[4]/k]},sm4:function(n){var k=n[1];return[n[2]*k,n[3]/k/k,n[4]*k*k*k]},sm5:function(n,q){return[ratio(n[0]*n[0],n[1]*n[1])]},sm6:function(n){return[function(a){return ratio(n[0]*n[0],n[1]*n[1])(strip(a).split("=").pop())}]},sm7:function(n){return[ratio(sq(n[0]/n[1]),1)]},
 lo1:function(n){return[{n:n[0]/2/Math.cos(n[2]*Math.PI/360),r:3e-3}]},co1:function(n){var a=n[0],b=n[1],c=n[2],s=(a+b+c)/2,K=sq(s*(s-a)*(s-b)*(s-c));return[{n:a*b*c/4/K,r:1e-3}]},co2:function(n){var s=(n[0]+n[1]+n[2])/2;return[sq((s-n[0])*(s-n[1])*(s-n[2])/s)]},co3:function(n){return[sq(n[1]*n[1]-n[0]*n[0])]},
 ci1:function(n){return[n[0]/2]},ci2:function(n){return[180-n[0],180-n[1]]},ci3:function(n){return[sq(n[0]*n[0]-n[1]*n[1])]},ci4:function(n){return[180-n[0],n[0]/2]},ci5:function(n){return[n[0]+"^\\circ","lternate segment"]},ci6:function(n){return[n[0]*n[1]/n[2]]},ci7:function(n){var b=n[0]*n[0]/n[1];return[b,b-n[1]]},ci8:function(n){return[90-n[0]]},ci9:function(n){return[n[0]/2]},ci10:function(n,q){return[/cyclic/.test(q)?180-n[0]:n[0]/2]},
 me1:function(n){var l=sq(n[0]*n[0]+n[1]*n[1]);return[l,PI*n[0]*l,PI*n[0]*n[0]*n[1]/3]},me2:function(n){var r=n[0];return[2/3*PI*r*r*r/1000,2*PI*r*r]},me3:function(n){return[n[0]*n[0]*n[1]*3/4/Math.pow(n[2],3)]},me4:function(n){return[PI*(n[1]*n[1]-n[2]*n[2])*n[0]]},me5:function(n){var r=n[0],h=n[1],l=sq(r*r+h*h);return[PI*r*l+2*PI*r*r,PI*r*r*h/3+2/3*PI*r*r*r]},
 me6:function(n){var r=n[0],h=n[1];return[2*PI*r*h,2*PI*r*(r+h),PI*r*r*h]},me7:function(n){var r=sq(n[0]/4/PI);return[r,4/3*PI*r*r*r]},me8:function(n){return[2*PI*n[0]*n[1]]},me9:function(n){return[4/3*PI*Math.pow(n[0],3)]},me10:function(n,q){var r=n[0];return[/curved surface area of a cylinder/.test(q)?2*PI*r*n[1]:/sphere/.test(q)?4/3*PI*r*r*r:/cone/.test(q)?PI*r*r*n[1]/3:NaN]},
 tr1:trv,tr2:trv,tr7:trv,tr10:trv,tr12:function(n,q){return[ev(/Simplify: \$(.*)\$/.exec(q)[1],{x:.7,"\\theta":.7,"\\alpha":.7,A:.7})]},tr3:function(n,q){var d=ev(/ground, (.*?) m from/.exec(q)[1]),a=n[n.length-1]==1.73?n[n.length-2-(/sqrt\{3\} ?=/.test(strip(q))?1:0)]:n[n.length-1];a=+/is \$(\d+)\^/.exec(q)[1];return[root3(d*Math.tan(a*Math.PI/180))]},
 tr4:function(n,q){var m=/is \$(\d+)\^\\circ\$\. On walking (\d+)[\s\S]*?becomes \$(\d+)\^/.exec(q),c=function(a){return 1/Math.tan(a*Math.PI/180)},h=m[2]/(c(m[1])-c(m[3]));return[root3(h),root3(h*c(m[1]))]},tr5:function(n){return[root3(n[0]*Math.sin(n[1]*Math.PI/180)),root3(n[0]*Math.cos(n[1]*Math.PI/180))]},
 tr6:tri,tr9:tri,tr8:function(n){return[n[0]/sq(1-n[0]*n[0])]},tr11:function(n,q){var e=/Prove that \$(.*)\$/.exec(q)[1];if(!holds(e,{x:.7,"\\theta":.7,A:.7,"\\alpha":.7}))throw new Error("the identity to prove is false");return[/RHS/]},
 st1:stm,st2:stm,st3:function(n){return[mean(n)]},st5:function(n){return[mean(n)]},st6:function(n,q){return[/removed/.test(q)?(n[0]*n[1]-n[2])/(n[0]-1):(n[0]*n[1]+n[2])/(n[0]+1)]},st4:function(n,q,p){var t=table(p.x),m=n[0],a=0,b=0,z;t.x.forEach(function(x,i){if(t.f[i]==null)z=x;else{a+=t.f[i];b+=t.f[i]*x}});if(z==m)throw new Error("every value of x gives this mean");return["x="+(m*a-b)/(z-m)]},
 pb1:function(n,q){return parts(q).map(function(w,i){return part(w,chance(upto(6),event(w)),i)})},pb2:function(n,q){return parts(q).map(function(w,i){return part(w,chance(DICE,dice(w)),i)})},pb3:function(n,q){return parts(q).map(function(w,i){return part(w,chance(CARDS,card(w)),i)})},
 pb4:balls,pb5:function(n,q){var k=+/1 to (\d+)/.exec(q)[1];return parts(q).map(function(w,i){return part(w,chance(upto(k),event(w)),i)})},pb6:function(n,q){var k={Two:2,Three:3}[/(Two|Three)/.exec(q)[1]];return parts(q).map(function(w,i){return part(w,chance(coins(k),heads(k,w)),i)})},
 pb7:function(n,q){var m=/that an? (.*?) is (obtained|drawn)/.exec(q)[1];return[/die/.test(q)?chance(upto(6),event(m)):/cards/.test(q)?chance(CARDS,card(m)):3/4]},
 pb8:function(n,q){return[/event \$E\$ is/.test(q)?1-n[0]:/die/.test(q)?chance(upto(6),event(/getting (.*)\.$/.exec(q)[1])):(function(){var c=/not (\w+)\.$/.exec(q)[1],o=["red","white","blue"].indexOf(c);return 1-n[o]/(n[0]+n[1]+n[2])})()]}
};
function rdi(p,n,r){return p*n*(n+1)/24*r/100}
function ineq(n,q){var m=/\$([^$]*?x[^$]*?) ?(<|\\le|>|\\ge) ?(-?\d+)\$/.exec(q),d=/x\\in (\w)/.exec(q)[1];return[sameSet(setOf(d,function(x){return rel(m[2])(ev(m[1],{x:x}),+m[3])}))]}
function Q2(q){var c=quad(qtext(q));return roots(c[0],c[1],c[2])}
function nature(q){var c=quad(/of \$(.*?)=0\$/.exec(q)[1]),D=c[1]*c[1]-4*c[0]*c[2];return D>0?"real and distinct":D==0?"equal":"not real"}
function rem(n,q){var f=/when \$(.*?)\$/.exec(q)[1],a=-(/\(x([+-]\d+)\)/.exec(q)||[0,0])[1];return[ev(f,{x:a})]}
function lin(n,q){var m=mats(q).map(num2),k=/find \$(-?\d*)A([+-]\d*)B\$/.exec(q),c=function(s){return s=="+"||s==""?1:s=="-"?-1:+s};return[{m:mm(function(i,j){return c(k[1])*m[0][i][j]+c(k[2])*m[1][i][j]})}]}
function AP(f){return function(n){return[f(n[1],n[2]-n[1],n[0])]}}
function GP(f){return function(n){return[f(n[1],n[2]/n[1],n[0])]}}
function pt(x,y){return function(t){return strip(t).replace(/\s/g,"").indexOf("("+(x||0)+","+(y||0)+")")>=0}}
function mid(n,q){var p=pts(q);return[pt((p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2)]}
/* the last equation in the text goes through these points */
function lineThrough(l){return function(t){var e=(String(t).match(/\$[^$]*=[^$]*\$/g)||[]).pop();if(!e||!/[xy]/.test(e))return false;e=e.replace(/\$/g,"");return l.every(function(p){return holds(e,{x:p[0],y:p[1]})})&&!holds(e,{x:l[0][0]+1.37,y:l[0][1]-2.11})}}
function ratio(a,b){return function(o){var m=/^(\d+) ?: ?(\d+)$/.exec(strip(o).trim());return !!m&&abs(m[1]/m[2]-a/b)<1e-9}}
function trv(n,q){var e=/(?:valuate: |value of )\$([\s\S]*)\$/.exec(q)[1];return[ev(e)]}
function tri(n,q){var g=/If \$\\(sin|cos|tan) (A|\\theta)/.exec(q)[1],s=g=="sin"?n[0]:g=="cos"?sq(1-n[0]*n[0]):n[0]/sq(1+n[0]*n[0]),c=sq(1-s*s),v={sin:s,cos:c,tan:s/c};
  return["sin","cos","tan"].filter(function(k){return k!=g}).map(function(k){return function(a){return plain(a).split(new RegExp("\\\\"+k+" (?:A|\\\\theta)=")).slice(1).some(function(x){var l=toks(x.split(/\n| and |,/)[0].split("=").pop())[0];return !!l&&abs(l.v-v[k])<1e-9})}})}
function stm(n,q,p){var t=table(p.x),a=0,b=0;t.x.forEach(function(x,i){a+=t.f[i];b+=t.f[i]*x});return[b/a]}
function balls(n,q){var c={red:n[0],white:n[1],blue:n[2]},t=n[0]+n[1]+n[2];return parts(q).map(function(w,i){var m;return part(w,/^not /.test(w)?1-c[w.slice(4)]/t:(m=/(\w+) or (\w+)/.exec(w))?(c[m[1]]+c[m[2]])/t:c[w]/t,i)})}
var SOLVE={Phy:P,Che:C,Mat:A};
function solver(it){var s=SOLVE[it.id.slice(0,3)],k=it.id.slice(4);return s[k+":"+it.type]||(s[k+":n"]||s[k+":mcq"]?null:s[k])}

/* ---------- comparing ---------- */
/* one choice of an MCQ against what is wanted */
function fits(o,w,tol){if(typeof w=="number")w={n:w};if(typeof w=="function")return !!w(o);if(w instanceof RegExp)return w.test(squash(o));if(typeof w=="string")return squash(o)==squash(w)||squash(o).indexOf(squash(w))>=0&&/[{^]/.test(w);
  if(w.f)return fx(o)==w.f;if(w.m)return mats(o).some(function(m){return JSON.stringify(num2(m))==JSON.stringify(w.m)});var v=optVal(o);return !!v&&abs(v.v-w.n)<=Math.max(1e-7*abs(w.n)+1e-12,Math.min(tol==null?1/0:tol,v.tol)+(w.r||0)*abs(w.n))}
/* a written answer against one thing wanted */
function has(a,w){if(typeof w=="number")w={n:w};if(typeof w=="function")return !!w(a);var s=squash(a);if(w instanceof RegExp)return w.test(strip(a));
  if(typeof w=="string"){if(/==/.test(w)){var k=w.split("==");return s.split(k[0]).slice(1).some(function(x){var l=x.split(/ ?Atomic| ?Mass/)[0].split("=").pop();return +l==+k[1]})}w=squash(w);return s.replace(/\\(alpha|beta)/g,"$1").replace(/ /g,"").replace(/^/," ").indexOf(w.replace(/ /g,""))>=0}
  if(w.f){return rm(a).some(function(x){return fx(x)==w.f||fx(x)==w.f2})}if(w.m)return mats(a).some(function(m){return m.every(function(r){return r.every(function(c){return /^-?\d+$/.test(c)})})&&JSON.stringify(num2(m))==JSON.stringify(w.m)});
  if(w.e!=null)return toks(w.k==null?a:a.split(/\((?:i|ii|iii|iv)\) /)[w.k+1]||"").some(function(t){return resultOf(t)&&abs(t.v-w.e)<1e-9});
  return toks(a).some(function(t){return resultOf(t)&&near(w.n,t,w.r)})}
function wants(it,p){var f=solver(it);return f?f(N(p.q),p.q,p):null}
function show(w){return typeof w=="number"?String(+w.toPrecision(6)):typeof w=="string"?w:w instanceof RegExp?String(w):w&&w.n!=null?String(+w.n.toPrecision(6)):typeof w=="function"?"(a worked test)":JSON.stringify(w)}
/* what is wrong with this question, or "" */
function judge(it,p,w){if(it.type=="mcq"){var tol=Math.min.apply(null,p.opts.map(function(o){var v=optVal(o);return v&&!v.w?v.tol:1/0}));if(!fits(p.opts[p.ai],w[0],tol))return"the right choice should be "+show(w[0]);for(var i=0;i<4;i++)if(i!=p.ai&&fits(p.opts[i],w[0],tol)&&(p.fair||[]).indexOf(i)<0)return"choice "+(i+1)+" is right too";return""}
  for(i=0;i<w.length;i++)if(!has(p.a,w[i]))return"the answer should hold "+show(w[i]);return""}
/* rules for every maker, solver or not */
function general(p){var t=[p.q,p.a,p.x].concat(p.opts||[]).join("\n").replace(/\\mathrm\{(?:[^{}]|\{[^{}]*\})*\}/g,"");if(!String(p.q).trim()||!String(p.a).trim())return"empty text";if(/undefined|\bNaN\b|Infinity|\[object/.test(t))return"a glitch in the text: "+/undefined|\bNaN\b|Infinity|\[object/.exec(t)[0];
  if(/\d\.\d*?(0{6,}|9{6,})\d/.test(t))return"a number was not rounded: "+/\d+\.\d*?(0{6,}|9{6,})\d*/.exec(t)[0];if(!(p.m>0))return"marks are not above 0";
  if(p.type=="mcq"){if(!p.opts||p.opts.length!=4)return"not four choices";var s={};p.opts.forEach(function(o){s[squash(o)]=1});if(Object.keys(s).length<4)return"two choices are the same";if(!(p.ai>=0&&p.ai<4))return"no right choice";if(!String(p.opts[p.ai]).trim())return"empty choice";if(p.a.indexOf(p.opts[p.ai])<0)return"the key does not quote the right choice"}return""}

function checkKeys(Q,seeds,only,sub){var o={makers:0,questions:0,solved:[],unsolved:[],bad:[],repeats:[],weak:[]},seen={};
  Object.keys(Q.db).filter(function(s){return !sub||s==sub}).forEach(function(sub){Object.keys(Q.db[sub]).forEach(function(ch){Q.db[sub][ch].forEach(function(it){var id=it.id,k=it.type+" "+id;if(only&&only.indexOf(id)<0)return;if(seen[id]){o.repeats.push(id)}seen[id]=1;o.makers++;
    var name=id+(o.repeats.indexOf(id)>=0?" ("+it.type+")":""),f=solver(it),kept=[],fails=0,skipped=0;(f?o.solved:o.unsolved).push(name);
    for(var s=1;s<=seeds;s++){var p,w=null,why="";try{p=Q.realize(it,Q.newRng(s*7919+13))}catch(e){if(e.message=="dup")continue;/* the engine then asks again */why="could not be made: "+e.message;p={q:"",a:""}}
      if(!why&&Q.glitch&&Q.glitch(p)){skipped++;continue}/* never put into a paper */
      if(!why)why=general(p);if(!why&&f){try{w=wants(it,p);why=judge(it,p,w)}catch(e){why="the checker cannot read it: "+e.message}}
      o.questions++;if(why){if(++fails<=2)o.bad.push({id:name,seed:s,why:why,q:p.q.slice(0,400),a:(p.opts?p.opts.map(function(x,i){return(i==p.ai?"*":"")+x}).join(" ; "):p.a).slice(0,500)})}else if(w&&kept.length<14)kept.push([p,w])}
    if(skipped>seeds/2)o.bad.push({id:name,seed:0,why:skipped+" of "+seeds+" are refused",q:"",a:""});
    if(fails>2)o.bad.push({id:name,seed:0,why:fails+" of "+seeds+" are wrong",q:"",a:""});
    /* is the solver awake? A key moved to the next choice, or the answer to another question, must be caught */
    if(f&&kept.length){var tries=0,caught=0;kept.forEach(function(x,i){if(it.type=="mcq"){for(var j=0;j<4;j++)if(j!=x[0].ai&&(x[0].fair||[]).indexOf(j)<0){tries++;if(judge(it,Object.assign({},x[0],{ai:j}),x[1]))caught++}}else kept.forEach(function(y){if(x[0].q+x[0].x!=y[0].q+y[0].x&&x[1].map(show).join()!=y[1].map(show).join()){tries++;if(judge(it,Object.assign({},x[0],{a:y[0].a}),x[1]))caught++}})});
      if(tries&&caught<tries*.7)o.weak.push(name+" "+caught+"/"+tries)}
  })})});return o}
G.checkKeys=checkKeys;G.keysOf={wants:wants,judge:judge,general:general,balanced:balanced,ev:ev};
})(typeof window=="undefined"?globalThis:window);
