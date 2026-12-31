(function(){
"use strict";
var B=QGEN,T=B.T,S="Chemistry";
function G(c,id,t,m,d,fn){B.gen(S,c,id,t,m,d,fn)}
function dn(u,v,f){var seen={},out=[],i,c;
 c=u.shuf([v*2,v/2,v+1,v-1,v*1.5,v*3,v+2,v-2,v*.8,v*1.2,v*.25,v*4,v*1.1,v*.9]);
 seen[f(v)]=1;for(i=0;i<c.length&&out.length<3;i++){if(!isFinite(c[i])||c[i]<=0)continue;var s=f(c[i]);if(!seen[s]){seen[s]=1;out.push(s)}}
 var k=2;while(out.length<3){var s2=f(v*(1+k++*.35));if(!seen[s2]){seen[s2]=1;out.push(s2)}}return out}
function need(c){if(!c)throw new Error("x")}
function mr(s){return"$\\mathrm{"+s+"}$"}
function sci(x){if(x==0)return"0";var e=Math.floor(Math.log(Math.abs(x))/Math.LN10+1e-12),m=x/Math.pow(10,e);return(Math.round(m*1000)/1000)+"\\times 10^{"+e+"}"}

/* ---- atomic masses used in ICSE Class 10 problems, and a small formula reader ---- */
var AM={H:1,C:12,N:14,O:16,F:19,Na:23,Mg:24,Al:27,P:31,S:32,Cl:35.5,K:39,Ca:40,Mn:55,Fe:56,Cu:63.5,Zn:65,Ag:108,Pb:207};
function parse(s){var i=0;
 function num(){if(s[i]=="_"){i++;var b=false;if(s[i]=="{"){b=true;i++}var d="";while(i<s.length&&/\d/.test(s[i])){d+=s[i];i++}if(b&&s[i]=="}")i++;return +d||1}return 1}
 function grp(){var o={},k;while(i<s.length){var ch=s[i];
  if(ch=="("){i++;var inner=grp();if(s[i]==")")i++;var n=num();for(k in inner)o[k]=(o[k]||0)+inner[k]*n}
  else if(ch==")")return o;
  else if(/[A-Z]/.test(ch)){var e=ch;i++;if(i<s.length&&/[a-z]/.test(s[i])){e+=s[i];i++}var n2=num();o[e]=(o[e]||0)+n2}
  else i++}return o}
 return grp()}
function Mof(s){var c=parse(s),t=0,k;for(k in c){if(AM[k]==null)throw new Error("el "+k);t+=AM[k]*c[k]}return t}
function massLine(s){var c=parse(s),parts=[],k;for(k in c)parts.push(c[k]>1?c[k]+"\\times "+AM[k]:""+AM[k]);return parts.join("+")}
function amList(forms,u){var els={},o=[];forms.forEach(function(f){var c=parse(f),k;for(k in c)els[k]=1});Object.keys(els).forEach(function(k){o.push(k+" = "+AM[k])});return"["+o.join(", ")+"]"}
function eq(rx){return"$\\mathrm{"+rx.l+"}$"}

/* ================= elements 1-20 : electrons, groups, periods ================= */
var SY=["","H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar","K","Ca"];
function shells(Z){var caps=[2,8,8,8],o=[],r=Z,i;for(i=0;i<4&&r>0;i++){var t=Math.min(caps[i],r);o.push(t);r-=t}return o}
function info(Z){var sh=shells(Z),v=sh[sh.length-1],per=sh.length,grp=v<=2?v:10+v;if(Z==2)grp=18;
 var valency=v<=4?v:8-v;if(v==8)valency=0;var metal=Z<=2?false:(v<=3&&Z!=5);return{Z:Z,sh:sh,v:v,per:per,grp:grp,valency:valency,metal:metal}}
var OKZ=[3,4,6,7,8,9,10,11,12,13,15,16,17,18,19,20];
var METALS=[3,4,11,12,13,19,20],NONMETALS=[7,8,9,15,16,17];
G("Periodic Table and Periodicity","pt1","n",3,1,function(u){var Z=u.pick(OKZ),e=info(Z),conf=e.sh.join(", "),val;
 if(e.v<=4)val="Valency = number of valence electrons = "+e.v;else if(e.v==8)val="The outer shell is complete (an octet), so the valency is 0";else val="Valency = 8 - "+e.v+" = "+e.valency+" (it needs "+e.valency+" more electron"+(e.valency>1?"s":"")+" to complete its octet)";
 return{q:"An element $X$ has atomic number "+Z+". Write (i) its electronic configuration, (ii) the period and the group to which it belongs, (iii) its valency.",
 a:"(i) Electronic configuration of $X$: "+conf+" (a total of "+Z+" electrons)\n(ii) Number of shells = "+e.per+", so it is in period "+e.per+". Number of valence electrons = "+e.v+", so it is in group "+e.grp+".\n(iii) "+val}});
G("Periodic Table and Periodicity","pt2","s",2,0,function(u){var Z=u.pick(OKZ),e=info(Z);
 return{q:"The electronic configuration of an atom is "+e.sh.join(", ")+". Find its atomic number, its period and its group.",a:"Atomic number = "+e.sh.join(" + ")+" = "+Z+"\nNumber of shells = "+e.per+", so the period is "+e.per+".\nValence electrons = "+e.v+", so the group is "+e.grp+"."}});
G("Periodic Table and Periodicity","pt3","mcq",1,1,function(u){var Z=u.pick(OKZ),e=info(Z),ask=u.pick(["group","period","valence"]),pool,cor;
 if(ask=="group"){cor=String(e.grp);pool=["1","2","13","14","15","16","17","18"]}
 else if(ask=="period"){cor=String(e.per);pool=["1","2","3","4","5"]}
 else{cor=String(e.v);pool=["1","2","3","4","5","6","7","8"]}
 var w=u.shuf(pool.filter(function(x){return x!=cor})).slice(0,3);
 var q=ask=="group"?"An element has the electronic configuration "+e.sh.join(", ")+". It belongs to group":ask=="period"?"The element with atomic number "+Z+" is in period":"The number of valence electrons in an atom of atomic number "+Z+" is";
 return{q:q,a:cor,w:w}});

/* ================= Chemical bonding ================= */
function ionic(a,b){var ea=info(a),eb=info(b),x=ea.v,y=8-eb.v,g=function g(p,q){return q?g(q,p%q):p}(x,y),ca=y/g,cb=x/g;
 var f=SY[a]+(ca>1?"_"+ca:"")+SY[b]+(cb>1?"_"+cb:"");return{f:f,x:x,y:y,ca:ca,cb:cb}}
G("Chemical Bonding","cb1","n",3,1,function(u){var a=u.pick(METALS),b=u.pick(NONMETALS),ea=info(a),eb=info(b),io=ionic(a,b);
 return{q:"Two elements $A$ and $B$ have atomic numbers "+a+" and "+b+". (i) Write the electronic configuration of each. (ii) State the type of bond formed when they combine. (iii) Write the formula of the compound formed.",
 a:"(i) $A$: "+ea.sh.join(", ")+"  and  $B$: "+eb.sh.join(", ")+"\n(ii) $A$ is a metal with "+ea.v+" valence electron"+(ea.v>1?"s":"")+" to lose, and $B$ is a non-metal that needs "+(8-eb.v)+" electron"+(8-eb.v>1?"s":"")+" to complete its octet. Electrons are transferred, so the bond is an ionic (electrovalent) bond.\n(iii) $A$ forms $A^{"+ea.v+"+}$ and $B$ forms $B^{"+(8-eb.v)+"-}$. Formula: $\\mathrm{A"+(io.ca>1?"_"+io.ca:"")+"B"+(io.cb>1?"_"+io.cb:"")+"}$"}});
var COV=[[7,"N"],[8,"O"],[9,"F"],[17,"Cl"],[15,"P"],[16,"S"],[6,"C"]];
G("Chemical Bonding","cb2","n",3,1,function(u){var p=u.pick(COV),Z=p[0],e=info(Z),bonds=e.v>=4?8-e.v:e.v,lone;if(Z==6)bonds=4;lone=(e.v-bonds)/2;if(Z==6)lone=0;
 var f=(Z==7||Z==15||Z==6)?p[1]+"H"+(bonds>1?"_"+bonds:""):"H"+(bonds>1?"_"+bonds:"")+p[1];
 return{q:"An element $X$ has atomic number "+Z+". It combines with hydrogen (atomic number 1) to form a compound. (i) Write the electronic configuration of $X$. (ii) Write the formula of the compound, using the symbol "+p[1]+" for $X$. (iii) State the type of bond and the number of shared pairs of electrons in one molecule of the compound.",
 a:"(i) $X$: "+e.sh.join(", ")+"\n(ii) $X$ has "+e.v+" valence electrons and needs "+bonds+" more to complete its octet; each hydrogen atom supplies one electron. So $X$ combines with "+bonds+" hydrogen atom"+(bonds>1?"s":"")+". Formula: $\\mathrm{"+f+"}$\n(iii) Both are non-metals and they share electrons, so the bond is covalent. Number of shared pairs = "+bonds+"."+(lone>0?" The atom $X$ also has "+lone+" lone pair"+(lone>1?"s":"")+" of electrons.":"")}});
G("Chemical Bonding","cb3","mcq",1,1,function(u){var a=u.pick(METALS),b=u.pick(NONMETALS),io=ionic(a,b),f=function(x,y){return T`$\mathrm{${SY[a]}${x>1?"_"+x:""}${SY[b]}${y>1?"_"+y:""}}$`},ea=info(a),eb=info(b);
 var good=f(io.ca,io.cb),opts=[f(io.cb,io.ca),f(1,1),f(io.ca+1,io.cb),f(io.ca,io.cb+1),f(2,1),f(1,2),f(3,1)].filter(function(x,i,arr){return x!=good&&arr.indexOf(x)==i});
 return{q:T`An element $A$ with electronic configuration ${ea.sh.join(", ")} combines with an element $B$ having electronic configuration ${eb.sh.join(", ")}. The compound formed has the formula (with $A$ and $B$ replaced by their symbols ${SY[a]} and ${SY[b]})`,a:good,w:u.shuf(opts).slice(0,3),y:QGEN.why(String,[[f(io.cb,io.ca),"The two small numbers are the wrong way round."],[f(1,1),"This leaves out the valencies, so the charges do not balance."]],good)}});


/* more bonding: bond type and formula from atomic numbers */
var NM2=NONMETALS.concat([1]);
function bondOf(a,b){var A=info(a),B=info(b),am=a>2&&A.metal,bm=b>2&&B.metal;return am!=bm?"ionic":"covalent"}
G("Chemical Bonding","cb4","s",2,1,function(u){var a=u.pick(METALS),b=u.pick(NONMETALS),io=ionic(a,b),ea=info(a),eb=info(b),sw=u.p(.5),x=sw?b:a,y=sw?a:b;
 return{q:"Two elements have atomic numbers "+x+" and "+y+". State the type of bond formed when they combine and write the formula of the compound, using the symbols "+SY[a]+" and "+SY[b]+" for the elements.",
 a:"The element of atomic number "+a+" has the configuration "+ea.sh.join(", ")+" and is a metal; the element of atomic number "+b+" has "+eb.sh.join(", ")+" and is a non-metal.\nElectrons are transferred, so the bond is ionic (electrovalent).\nFormula: "+mr(io.f)}});
G("Chemical Bonding","cb5","mcq",1,1,function(u){var a=u.pick(METALS),b=u.pick(NONMETALS),io=ionic(a,b),f=function(x,y){return"$\\mathrm{"+SY[a]+(x>1?"_"+x:"")+SY[b]+(y>1?"_"+y:"")+"}$"},cor=f(io.ca,io.cb);
 var cand=[f(io.cb,io.ca),f(1,1),f(io.ca+1,io.cb),f(io.ca,io.cb+1),f(2,1),f(1,2),f(3,1),f(1,3),f(2,3),f(3,2)].filter(function(x,i,ar){return x!=cor&&ar.indexOf(x)==i});
 return{q:"The compound formed between the element of atomic number "+a+" and the element of atomic number "+b+" has the formula (use the symbols "+SY[a]+" and "+SY[b]+")",a:cor,w:u.shuf(cand).slice(0,3),y:QGEN.why(String,[[f(io.cb,io.ca),"The two small numbers are the wrong way round."],[f(1,1),"This leaves out the valencies, so the charges do not balance."]],cor)}});
G("Chemical Bonding","cb6","mcq",1,0,function(u){var ion=u.p(.5),a=ion?u.pick(METALS):u.pick(NM2),b=ion?u.pick(NONMETALS):u.pick(NM2),sw=u.p(.5);need(a!=b);if(sw){var tmp=a;a=b;b=tmp}var k=ion?"ionic":"covalent",
 cor=k=="ionic"?"ionic (electrovalent)":"covalent",opts=["ionic (electrovalent)","covalent","metallic","co-ordinate (dative)"].filter(function(x){return x!=cor});
 return{q:"The type of bond formed between an atom of atomic number "+a+" and an atom of atomic number "+b+" is",a:cor,w:opts,y:BNY}});

var BNY={"ionic (electrovalent)":"An ionic bond forms between a metal and a non-metal.","covalent":"A covalent bond forms between two non-metals.","metallic":"A metallic bond is found inside a metal."};

/* ================= Mole concept ================= */
var CMP=["H_2O","CO_2","NH_3","CH_4","HCl","H_2SO_4","HNO_3","NaCl","NaOH","KOH","CaCO_3","MgO","CuO","ZnO","Na_2CO_3","CaO","Ca(OH)_2","Al_2O_3","Fe_2O_3","MgCl_2","KCl","CuSO_4","(NH_4)_2SO_4","Al_2(SO_4)_3","Mg(NO_3)_2","Ca_3(PO_4)_2","NH_4Cl","KNO_3","Na_2SO_4","CaCl_2","ZnSO_4","SO_2","N_2O","C_2H_6","C_2H_4","C_2H_2","C_3H_8"];
var MAXMASS=1500;
G("Mole Concept and Stoichiometry","mc1","n",3,1,function(u){var f=u.pick(CMP),M=Mof(f),n=u.pick([0.25,0.5,1,1.5,2,2.5,3,4,5]),m=M*n;need(m>1&&m<MAXMASS&&Math.abs(m*100-Math.round(m*100))<1e-6);
 return{q:T`Calculate (i) the relative molecular mass of ${mr(f)}, (ii) the number of moles in ${u.n(m,2)} g of ${mr(f)}, (iii) the number of molecules in ${u.n(m,2)} g of ${mr(f)}. ${amList([f])}, Avogadro's number $=6\times 10^{23}$.`,
 a:T`(i) RMM of ${mr(f)} $=${massLine(f)}=${u.n(M,2)}$\n(ii) Number of moles $=\frac{\text{mass}}{\text{molar mass}}=\frac{${u.n(m,2)}}{${u.n(M,2)}}=${u.n(n,3)}$\n(iii) Number of molecules $=${u.n(n,3)}\times 6\times 10^{23}=${sci(n*6e23)}$`}});
G("Mole Concept and Stoichiometry","mc2","n",3,1,function(u){var g=u.pick(["O_2","N_2","H_2","CO_2","NH_3","CH_4","SO_2","Cl_2","HCl","C_2H_4"]),M=Mof(g),V=u.pick([2.8,5.6,11.2,22.4,33.6,44.8,67.2,1.12,0.56]),n=V/22.4,m=n*M;
 return{q:T`Find (i) the mass of ${u.n(V,2)} litres of ${mr(g)} at STP, (ii) the number of molecules present in it. ${amList([g])}; molar volume at STP $=22.4$ litres; Avogadro's number $=6\times 10^{23}$.`,
 a:T`(i) Number of moles $=\frac{${u.n(V,2)}}{22.4}=${u.n(n,4)}$\nMolar mass of ${mr(g)} $=${u.n(M,2)}$ g/mol\nMass $=${u.n(n,4)}\times ${u.n(M,2)}=${u.n(m,3)}$ g\n(ii) Number of molecules $=${u.n(n,4)}\times 6\times 10^{23}=${sci(n*6e23)}$`}});
G("Mole Concept and Stoichiometry","mc3","n",4,2,function(u){var f=u.pick(["H_2O","CO_2","NH_3","CH_4","H_2SO_4","HNO_3","CaCO_3","Na_2CO_3","(NH_4)_2SO_4","Al_2O_3","Fe_2O_3","KNO_3","NaOH","Ca(OH)_2","MgSO_4"].filter(function(x){return x!="MgSO_4"})),c=parse(f),M=Mof(f),els=Object.keys(c);
 var lines=els.map(function(e){var p=c[e]*AM[e]/M*100;return"% of "+e+" $=\\frac{"+c[e]*AM[e]+"}{"+u.n(M,2)+"}\\times 100="+u.n(p,2)+"\\%$"}).join("\n");
 return{q:T`Find the percentage composition of each element in ${mr(f)}. ${amList([f])}.`,a:T`Relative molecular mass of ${mr(f)} $=${massLine(f)}=${u.n(M,2)}$\n${lines}\nCheck: the percentages add up to $100\%$.`}});
var EMP=[["CH_2","C",1,"H",2],["CH_3","C",1,"H",3],["CH","C",1,"H",1],["NO_2","N",1,"O",2],["CH_2O","C",1,"H",2,"O",1],["HO","H",1,"O",1],["C_2H_5","C",2,"H",5],["P_2O_5","P",2,"O",5],["Fe_2O_3","Fe",2,"O",3],["Na_2SO_4","Na",2,"S",1,"O",4],["CH_4","C",1,"H",4],["C_2H_4O","C",2,"H",4,"O",1],["NaCl","Na",1,"Cl",1],["CaCO_3","Ca",1,"C",1,"O",3]];
var KOK={"CH_2":[1,2,3,4,6],"CH_3":[2],"CH":[2,6],"NO_2":[1,2],"CH_2O":[1,2,6],"HO":[2],"C_2H_5":[2],"P_2O_5":[2],"C_2H_4O":[1,2],"CH_4":[1]},ION={"Fe_2O_3":1,"Na_2SO_4":1,"NaCl":1,"CaCO_3":1};
G("Mole Concept and Stoichiometry","mc4","n",4,3,function(u){var e=u.pick(EMP),f=e[0],c=parse(f),els=Object.keys(c),Me=Mof(f),k=ION[f]?1:u.pick(KOK[f]||[1]),perc=els.map(function(x){return c[x]*AM[x]/Me*100}),vd=Me*k/2;
 need(Math.abs(vd*2-Math.round(vd*2))<1e-9);
 var mo=els.map(function(x,i){return perc[i]/AM[x]}),mn=Math.min.apply(null,mo),rat=mo.map(function(r){return r/mn}),good=true;
 rat.forEach(function(r){if(Math.abs(r-Math.round(r))>0.03)good=false});need(good);
 var molf="";els.forEach(function(x){molf+=x+(c[x]*k>1?"_"+c[x]*k:"")});
 var steps=els.map(function(x,i){return x+": "+u.n(perc[i],2)+" / "+AM[x]+" = "+u.n(mo[i],3)}).join(";  ");
 var given=ION[f]?"":k>1?"Its vapour density is "+u.n(vd,1)+".":"Its relative molecular mass is "+u.n(Me,2)+".";
 return{q:"A compound contains "+els.map(function(x,i){return u.n(perc[i],2)+"% "+x}).join(", ")+" by mass. "+given+" "+(ION[f]?"Find its empirical formula.":"Find its empirical formula and its molecular formula.")+" "+amList([f]),
 a:"Divide each percentage by the atomic mass:\n"+steps+"\nDivide by the smallest value: ratio = "+rat.map(function(r){return Math.round(r)}).join(" : ")+"\nEmpirical formula = "+mr(f)+" (empirical formula mass = "+u.n(Me,2)+")\n"+(k>1?"Molecular mass = 2 x vapour density = "+u.n(vd*2,1)+", so n = "+u.n(vd*2,1)+" / "+u.n(Me,2)+" = "+k+"\nMolecular formula = "+mr(molf):"The molecular mass equals the empirical formula mass, so n = 1 and the molecular formula is "+mr(f))}});
/* stoichiometry from balanced equations */
function sp(c,f,gas){return{c:c,f:f,g:!!gas,M:Mof(f)}}
function rx(l,sps,react){return{l:l,sp:sps,r:react}}
var RX_MC=[
 rx("CaCO_3 \\xrightarrow{\\Delta} CaO + CO_2",[sp(1,"CaCO_3"),sp(1,"CaO"),sp(1,"CO_2",1)],1),
 rx("2KClO_3 \\xrightarrow{\\Delta} 2KCl + 3O_2",[sp(2,"KClO_3"),sp(2,"KCl"),sp(3,"O_2",1)],1),
 rx("Zn + 2HCl \\rightarrow ZnCl_2 + H_2",[sp(1,"Zn"),sp(2,"HCl"),sp(1,"ZnCl_2"),sp(1,"H_2",1)],2),
 rx("Mg + 2HCl \\rightarrow MgCl_2 + H_2",[sp(1,"Mg"),sp(2,"HCl"),sp(1,"MgCl_2"),sp(1,"H_2",1)],2),
 rx("CaCO_3 + 2HCl \\rightarrow CaCl_2 + H_2O + CO_2",[sp(1,"CaCO_3"),sp(2,"HCl"),sp(1,"CaCl_2"),sp(1,"H_2O"),sp(1,"CO_2",1)],2),
 rx("2Al + 6HCl \\rightarrow 2AlCl_3 + 3H_2",[sp(2,"Al"),sp(6,"HCl"),sp(2,"AlCl_3"),sp(3,"H_2",1)],2),
 rx("CuO + H_2 \\rightarrow Cu + H_2O",[sp(1,"CuO"),sp(1,"H_2",1),sp(1,"Cu"),sp(1,"H_2O")],2),
 rx("2Mg + O_2 \\rightarrow 2MgO",[sp(2,"Mg"),sp(1,"O_2",1),sp(2,"MgO")],2),
 rx("2H_2O_2 \\rightarrow 2H_2O + O_2",[sp(2,"H_2O_2"),sp(2,"H_2O"),sp(1,"O_2",1)],1),
 rx("Fe + S \\rightarrow FeS",[sp(1,"Fe"),sp(1,"S"),sp(1,"FeS")],2),
 rx("Na_2CO_3 + 2HCl \\rightarrow 2NaCl + H_2O + CO_2",[sp(1,"Na_2CO_3"),sp(2,"HCl"),sp(2,"NaCl"),sp(1,"H_2O"),sp(1,"CO_2",1)],2)];
function amt(s,n){return s.g?{v:22.4*n,u:" litres"}:{v:s.M*n,u:" g"}}
function stoich(u,RX){
 var R=u.pick(RX),A=u.pick(R.sp.slice(0,R.r)),Bs=u.pick(R.sp.filter(function(s){return s!==A})),k=u.pick([0.05,0.1,0.2,0.25,0.5,1,2,4,5,10]),
  a1=amt(A,k*A.c),b1=amt(Bs,k*Bs.c),a0=amt(A,A.c),b0=amt(Bs,Bs.c),forms=R.sp.map(function(s){return s.f}),rev=!A.g&&!Bs.g&&R.sp.indexOf(Bs)>=R.r&&u.p(.25),n2=function(x){return u.n(x,2)};
 need(a1.v>=0.1&&a1.v<=3000&&b1.v>0.05&&b1.v<3000&&Math.abs(a1.v*1000-Math.round(a1.v*1000))<1e-6&&Math.abs(b1.v*1000-Math.round(b1.v*1000))<1e-6);
 var head=eq(R)+"\n",tail=" "+amList(forms)+(A.g||Bs.g?"; molar volume at STP = 22.4 litres.":"."),
  step1="From the equation: "+A.c+" mol of "+mr(A.f)+(R.sp.indexOf(Bs)>=R.r?" gives ":" reacts with ")+Bs.c+" mol of "+mr(Bs.f)+".\n",
  step2=A.c+" mol of "+mr(A.f)+" = "+n2(a0.v)+a0.u+" and "+Bs.c+" mol of "+mr(Bs.f)+" = "+n2(b0.v)+b0.u+".\n";
 if(rev)return{q:head+"Calculate the mass of "+mr(A.f)+" required to obtain "+u.n(b1.v,3)+" g of "+mr(Bs.f)+" according to the equation above."+tail,
  a:step1+step2+"Mass of "+mr(A.f)+" needed = $\\frac{"+n2(a0.v)+"}{"+n2(b0.v)+"}\\times "+u.n(b1.v,3)+"="+u.n(a1.v,3)+"$ g",_v:a1.v,_u:" g"};
 var givenTxt=A.g?u.n(a1.v,3)+" litres of "+mr(A.f)+" at STP":u.n(a1.v,3)+" g of "+mr(A.f),askTxt=Bs.g?"the volume of "+mr(Bs.f)+" at STP":"the mass of "+mr(Bs.f),isProd=R.sp.indexOf(Bs)>=R.r;
 return{q:head+"Calculate "+askTxt+(isProd?" obtained when ":" required to react completely with ")+givenTxt+(isProd?" reacts completely":"")+" according to the equation above."+tail,
  a:step1+step2+givenTxt+(R.sp.indexOf(Bs)>=R.r?" gives":" reacts with")+" $\\frac{"+n2(b0.v)+"}{"+n2(a0.v)+"}\\times "+u.n(a1.v,3)+"="+u.n(b1.v,3)+"$"+b1.u+" of "+mr(Bs.f)+".",_v:b1.v,_u:b1.u}}
G("Mole Concept and Stoichiometry","mc5","n",4,2,function(u){return stoich(u,RX_MC)});
G("Mole Concept and Stoichiometry","mc5b","n",3,1,function(u){return stoich(u,RX_MC)});
/* gas volume relations */
var GV=[["N_2 + 3H_2 \\rightarrow 2NH_3",[["N_2",1],["H_2",3],["NH_3",2]]],["H_2 + Cl_2 \\rightarrow 2HCl",[["H_2",1],["Cl_2",1],["HCl",2]]],["2CO + O_2 \\rightarrow 2CO_2",[["CO",2],["O_2",1],["CO_2",2]]],["2SO_2 + O_2 \\rightarrow 2SO_3",[["SO_2",2],["O_2",1],["SO_3",2]]],["2H_2 + O_2 \\rightarrow 2H_2O(g)",[["H_2",2],["O_2",1],["H_2O",2]]]];
G("Mole Concept and Stoichiometry","mc6","n",3,1,function(u){var R=u.pick(GV),k=u.pick([5,10,15,20,25,30,40,50,60,100]),sp0=R[1],A=sp0[0],Bq=sp0[1],C=sp0[2];
 var vB=k*Bq[1]/A[1],vC=k*C[1]/A[1];need(vB%1===0||Math.abs(vB*10-Math.round(vB*10))<1e-9);
 return{q:T`$$\mathrm{${R[0]}}$$ All gases are measured at the same temperature and pressure. Using Gay-Lussac's law, find the volume of ${mr(Bq[0])} needed to react completely with ${k} litres of ${mr(A[0])}, and the volume of ${mr(C[0])} formed.`,
 a:T`By Gay-Lussac's law, gases react in simple whole-number ratios of volumes. The volume ratio ${mr(A[0])} : ${mr(Bq[0])} : ${mr(C[0])} $=${A[1]} : ${Bq[1]} : ${C[1]}$\nVolume of ${mr(Bq[0])} needed $=${k}\times\frac{${Bq[1]}}{${A[1]}}=${u.n(vB,2)}$ litres\nVolume of ${mr(C[0])} formed $=${k}\times\frac{${C[1]}}{${A[1]}}=${u.n(vC,2)}$ litres`}});
G("Mole Concept and Stoichiometry","mc7","n",3,2,function(u){var kind=u.pick(["boyle","charles","stp"]);
 if(kind=="boyle"){var P1=u.pick([380,500,600,700,760,800,900,1000]),P2=u.pick([380,500,600,760,1000,1140,1520]),V1=u.pick([100,150,200,250,300,400,500]);need(P1!=P2);var V2=P1*V1/P2;need(Math.abs(V2*100-Math.round(V2*100))<1e-6);
  return{q:T`A gas occupies ${V1} cm$^3$ at a pressure of ${P1} mm of Hg. What volume will it occupy at a pressure of ${P2} mm of Hg, the temperature remaining constant? State the law used.`,
  a:T`Boyle's law: at constant temperature, the volume of a given mass of gas is inversely proportional to its pressure, so $P_1V_1=P_2V_2$.\n$${P1}\times ${V1}=${P2}\times V_2$\n$V_2=\frac{${P1*V1}}{${P2}}=${u.n(V2,2)}$ cm$^3$`}}
 if(kind=="charles"){var t1=u.pick([0,27,47,87,127,-23]),t2=u.pick([27,57,127,177,227,327,-73,100]),V=u.pick([100,150,200,240,300,360,500]);need(t1!=t2);var V2c=V*(t2+273)/(t1+273);need(Math.abs(V2c*100-Math.round(V2c*100))<1e-6);
  return{q:T`A gas occupies ${V} cm$^3$ at ${t1}$^\circ$C. What volume will it occupy at ${t2}$^\circ$C if the pressure does not change? State the law used.`,
  a:T`Charles's law: at constant pressure, the volume of a given mass of gas is directly proportional to its absolute temperature, so $\frac{V_1}{T_1}=\frac{V_2}{T_2}$.\n$T_1=${t1}+273=${t1+273}$ K and $T_2=${t2}+273=${t2+273}$ K\n$V_2=${V}\times\frac{${t2+273}}{${t1+273}}=${u.n(V2c,2)}$ cm$^3$`}}
 var P=u.pick([700,720,740,800,900,1000,1140,1520]),t=u.pick([0,27,47,87,127,-23]),V3=u.pick([200,250,300,500,1000]),V0=V3*P*273/(760*(t+273));
  return{q:T`${V3} cm$^3$ of a gas is collected at ${t}$^\circ$C and ${P} mm of Hg pressure. Find its volume at STP (0$^\circ$C and 760 mm of Hg), correct to 2 decimal places.`,
  a:T`$\frac{P_1V_1}{T_1}=\frac{P_0V_0}{T_0}$ with $T_1=${t}+273=${t+273}$ K and $T_0=273$ K\n$V_0=\frac{${P}\times ${V3}\times 273}{760\times ${t+273}}=${u.n(V0,2)}$ cm$^3$`}});
G("Mole Concept and Stoichiometry","mc8","s",2,0,function(u){var f=u.pick(CMP),M=Mof(f);
 return{q:T`Calculate the relative molecular mass of ${mr(f)}. ${amList([f])}.`,a:T`RMM of ${mr(f)} $=${massLine(f)}=${u.n(M,2)}$`}});
G("Mole Concept and Stoichiometry","mc9","s",2,1,function(u){var g=u.pick(["CO_2","NH_3","CH_4","SO_2","Cl_2","O_2","N_2","HCl","C_2H_6"]),M=Mof(g),kind=u.pick(["vd","v1"]);
 if(kind=="vd")return{q:T`Find the vapour density of ${mr(g)}. ${amList([g])}.`,a:T`Relative molecular mass $=${massLine(g)}=${u.n(M,2)}$\nVapour density $=\frac{\text{RMM}}{2}=\frac{${u.n(M,2)}}{2}=${u.n(M/2,2)}$`};
 return{q:T`Find the mass of 1 litre of ${mr(g)} at STP, correct to 2 decimal places. ${amList([g])}; molar volume at STP $=22.4$ litres.`,a:T`22.4 litres of ${mr(g)} at STP has a mass equal to its molar mass $=${u.n(M,2)}$ g.\nMass of 1 litre $=\frac{${u.n(M,2)}}{22.4}=${u.n(M/22.4,2)}$ g`}});
G("Mole Concept and Stoichiometry","mc10","mcq",1,1,function(u){var f=u.pick(CMP),M=Mof(f),n=u.pick([0.5,1,2,3,0.25,5]),m=M*n;need(Math.abs(m*100-Math.round(m*100))<1e-6);
 return{q:T`The number of moles in ${u.n(m,2)} g of ${mr(f)} is ${amList([f])}`,a:u.n(n,3),w:dn(u,n,function(x){return u.n(x,3)})}});
G("Mole Concept and Stoichiometry","mc11","mcq",1,1,function(u){var V=u.pick([5.6,11.2,22.4,44.8,67.2,2.24,1.12]),n=V/22.4;
 return{q:T`The number of moles of a gas present in ${u.n(V,2)} litres of it at STP is`,a:u.n(n,3),w:dn(u,n,function(x){return u.n(x,3)})}});
G("Mole Concept and Stoichiometry","mc12","mcq",1,1,function(u){var f=u.pick(CMP),M=Mof(f);
 return{q:T`The relative molecular mass of ${mr(f)} is ${amList([f])}`,a:u.n(M,2),w:dn(u,M,function(x){return u.n(x,2)})}});

/* ================= Acids, Bases and Salts : neutralisation ================= */
var RX_AB=[rx("NaOH + HCl \\rightarrow NaCl + H_2O",[sp(1,"HCl"),sp(1,"NaOH"),sp(1,"NaCl"),sp(1,"H_2O")],2),
 rx("2NaOH + H_2SO_4 \\rightarrow Na_2SO_4 + 2H_2O",[sp(1,"H_2SO_4"),sp(2,"NaOH"),sp(1,"Na_2SO_4"),sp(2,"H_2O")],2),
 rx("KOH + HNO_3 \\rightarrow KNO_3 + H_2O",[sp(1,"HNO_3"),sp(1,"KOH"),sp(1,"KNO_3"),sp(1,"H_2O")],2),
 rx("Ca(OH)_2 + 2HCl \\rightarrow CaCl_2 + 2H_2O",[sp(2,"HCl"),sp(1,"Ca(OH)_2"),sp(1,"CaCl_2"),sp(2,"H_2O")],2),
 rx("2KOH + H_2SO_4 \\rightarrow K_2SO_4 + 2H_2O",[sp(1,"H_2SO_4"),sp(2,"KOH"),sp(1,"K_2SO_4"),sp(2,"H_2O")],2)];
G("Acids, Bases and Salts","ab1","n",3,2,function(u){var R=u.pick(RX_AB),A=R.sp[0],Bs=R.sp[1],k=u.pick([0.05,0.1,0.25,0.5,1,2,5]),mA=A.c*k*A.M,mB=Bs.c*k*Bs.M;need(Math.abs(mA*100-Math.round(mA*100))<1e-6&&Math.abs(mB*100-Math.round(mB*100))<1e-6);
 return{q:T`${eq(R)}\nWhat mass of ${mr(Bs.f)} is needed to neutralise exactly ${u.n(mA,2)} g of ${mr(A.f)}? Name the type of reaction. ${amList([A.f,Bs.f])}.`,
 a:T`From the equation, ${A.c} mol of ${mr(A.f)} reacts with ${Bs.c} mol of ${mr(Bs.f)}.\n${u.n(A.c*A.M,2)} g of ${mr(A.f)} reacts with ${u.n(Bs.c*Bs.M,2)} g of ${mr(Bs.f)}.\nMass of ${mr(Bs.f)} needed $=\frac{${u.n(Bs.c*Bs.M,2)}}{${u.n(A.c*A.M,2)}}\times ${u.n(mA,2)}=${u.n(mB,2)}$ g\nThis is a neutralisation reaction: an acid reacts with a base to form a salt and water.`}});

/* ================= Metallurgy : metal in an ore ================= */
var ORE=[["Al_2O_3","bauxite","aluminium","Al"],["Fe_2O_3","haematite","iron","Fe"],["Fe_3O_4","magnetite","iron","Fe"],["ZnO","zincite","zinc","Zn"],["Cu_2O","cuprite","copper","Cu"],["ZnS","zinc blende","zinc","Zn"],["PbS","galena","lead","Pb"]];
G("Metallurgy","me1","n",3,2,function(u){var o=u.pick(ORE),M=Mof(o[0]),c=parse(o[0]),pm=c[o[3]]*AM[o[3]]/M*100,m=u.pick([100,200,250,500,1000]),pure=u.pick([100,80,75,50,60,90]);
 var got=m*pure/100*pm/100;
 return{q:T`${pure<100?"An ore of "+o[2]+" contains "+pure+"% of pure "+o[1]+" ("+mr(o[0])+"). ":"The chief ore of "+o[2]+" is "+o[1]+", "+mr(o[0])+". "}Find (i) the percentage of ${o[2]} in pure ${mr(o[0])}, (ii) the mass of ${o[2]} that can be obtained from ${m} kg of the ${pure<100?"ore":"ore"}. ${amList([o[0]])}.`,
 a:T`(i) RMM of ${mr(o[0])} $=${massLine(o[0])}=${u.n(M,2)}$\nPercentage of ${o[3]} $=\frac{${c[o[3]]*AM[o[3]]}}{${u.n(M,2)}}\times 100=${u.n(pm,2)}\%$\n(ii) Mass of pure ${mr(o[0])} in ${m} kg of ore $=${m}\times\frac{${pure}}{100}=${u.n(m*pure/100,2)}$ kg\nMass of ${o[2]} $=${u.n(m*pure/100,2)}\times\frac{${u.n(pm,2)}}{100}=${u.n(got,2)}$ kg`}});
G("Metallurgy","me2","s",2,1,function(u){var o=u.pick(ORE),M=Mof(o[0]),c=parse(o[0]),pm=c[o[3]]*AM[o[3]]/M*100;
 return{q:T`Calculate the percentage of ${o[2]} in the ore ${o[1]}, ${mr(o[0])}. ${amList([o[0]])}.`,a:T`RMM $=${massLine(o[0])}=${u.n(M,2)}$\nPercentage of ${o[3]} $=\frac{${c[o[3]]*AM[o[3]]}}{${u.n(M,2)}}\times 100=${u.n(pm,2)}\%$`}});

/* ================= Study of compounds : stoichiometry with the prescribed reactions ================= */
var RX_HCL=[rx("NaCl + H_2SO_4 \\xrightarrow{\\Delta} NaHSO_4 + HCl",[sp(1,"NaCl"),sp(1,"H_2SO_4"),sp(1,"NaHSO_4"),sp(1,"HCl",1)],2),
 rx("MnO_2 + 4HCl \\rightarrow MnCl_2 + Cl_2 + 2H_2O",[sp(1,"MnO_2"),sp(4,"HCl"),sp(1,"MnCl_2"),sp(1,"Cl_2",1),sp(2,"H_2O")],2),
 rx("NH_3 + HCl \\rightarrow NH_4Cl",[sp(1,"NH_3",1),sp(1,"HCl",1),sp(1,"NH_4Cl")],2)];
var RX_NH3=[rx("2NH_4Cl + Ca(OH)_2 \\xrightarrow{\\Delta} CaCl_2 + 2H_2O + 2NH_3",[sp(2,"NH_4Cl"),sp(1,"Ca(OH)_2"),sp(1,"CaCl_2"),sp(2,"H_2O"),sp(2,"NH_3",1)],2),
 rx("(NH_4)_2SO_4 + 2NaOH \\rightarrow Na_2SO_4 + 2H_2O + 2NH_3",[sp(1,"(NH_4)_2SO_4"),sp(2,"NaOH"),sp(1,"Na_2SO_4"),sp(2,"H_2O"),sp(2,"NH_3",1)],2),
 rx("N_2 + 3H_2 \\rightarrow 2NH_3",[sp(1,"N_2",1),sp(3,"H_2",1),sp(2,"NH_3",1)],2),
 rx("4NH_3 + 5O_2 \\rightarrow 4NO + 6H_2O",[sp(4,"NH_3",1),sp(5,"O_2",1),sp(4,"NO",1),sp(6,"H_2O")],2)];
var RX_HNO3=[rx("NaNO_3 + H_2SO_4 \\xrightarrow{\\Delta} NaHSO_4 + HNO_3",[sp(1,"NaNO_3"),sp(1,"H_2SO_4"),sp(1,"NaHSO_4"),sp(1,"HNO_3")],2),
 rx("3Cu + 8HNO_3 \\rightarrow 3Cu(NO_3)_2 + 2NO + 4H_2O",[sp(3,"Cu"),sp(8,"HNO_3"),sp(3,"Cu(NO_3)_2"),sp(2,"NO",1),sp(4,"H_2O")],2),
 rx("Cu + 4HNO_3 \\rightarrow Cu(NO_3)_2 + 2NO_2 + 2H_2O",[sp(1,"Cu"),sp(4,"HNO_3"),sp(1,"Cu(NO_3)_2"),sp(2,"NO_2",1),sp(2,"H_2O")],2)];
var RX_H2SO4=[rx("Zn + H_2SO_4 \\rightarrow ZnSO_4 + H_2",[sp(1,"Zn"),sp(1,"H_2SO_4"),sp(1,"ZnSO_4"),sp(1,"H_2",1)],2),
 rx("Cu + 2H_2SO_4 \\rightarrow CuSO_4 + SO_2 + 2H_2O",[sp(1,"Cu"),sp(2,"H_2SO_4"),sp(1,"CuSO_4"),sp(1,"SO_2",1),sp(2,"H_2O")],2),
 rx("S + O_2 \\rightarrow SO_2",[sp(1,"S"),sp(1,"O_2",1),sp(1,"SO_2",1)],2),
 rx("2SO_2 + O_2 \\rightarrow 2SO_3",[sp(2,"SO_2",1),sp(1,"O_2",1),sp(2,"SO_3",1)],2)];
function gasOnly(RX){return RX.map(function(r){return r})}
G("Study of Compounds: Hydrogen Chloride","hc1","n",4,2,function(u){return stoich(u,RX_HCL)});
G("Study of Compounds: Hydrogen Chloride","hc2","n",3,1,function(u){return stoich(u,RX_HCL)});
G("Study of Compounds: Ammonia","am1","n",4,2,function(u){return stoich(u,RX_NH3)});
G("Study of Compounds: Ammonia","am2","n",3,1,function(u){return stoich(u,RX_NH3)});
G("Study of Compounds: Nitric Acid","ni1","n",4,2,function(u){return stoich(u,RX_HNO3)});
G("Study of Compounds: Nitric Acid","ni2","n",3,1,function(u){return stoich(u,RX_HNO3)});
G("Study of Compounds: Sulphuric Acid","su1","n",4,2,function(u){return stoich(u,RX_H2SO4)});
G("Study of Compounds: Sulphuric Acid","su2","n",3,1,function(u){return stoich(u,RX_H2SO4)});

/* ================= Organic Chemistry ================= */
var PRE=["","meth","eth","prop","but","pent","hex","hept","oct"];
function hom(u){var n=u.int(1,8),k=u.pick(["alk","ene","yne"]);if(k!="alk"&&n<2)n=u.int(2,8);var H=k=="alk"?2*n+2:k=="ene"?2*n:2*n-2,nm=PRE[n]+(k=="alk"?"ane":k=="ene"?"ene":"yne"),fm="C"+(n>1?"_"+n:"")+"H_"+H;return{n:n,k:k,H:H,nm:nm,fm:fm,M:12*n+H,gen:k=="alk"?"C_nH_{2n+2}":k=="ene"?"C_nH_{2n}":"C_nH_{2n-2}",ser:k=="alk"?"alkane":k=="ene"?"alkene":"alkyne"}}
G("Organic Chemistry","or1","n",3,1,function(u){var h=hom(u);
 return{q:T`A hydrocarbon belongs to the ${h.ser} series and has ${h.n} carbon atom${h.n>1?"s":""} in its molecule. Write (i) the general formula of the ${h.ser}s, (ii) the molecular formula of the hydrocarbon, (iii) its name and its relative molecular mass. (C = 12, H = 1)`,
 a:T`(i) General formula of the ${h.ser}s: $\mathrm{${h.gen}}$\n(ii) For $n=${h.n}$, the number of hydrogen atoms $=${h.H}$, so the formula is $\mathrm{${h.fm}}$\n(iii) Name: ${h.nm}\nRelative molecular mass $=${h.n}\times 12+${h.H}\times 1=${h.M}$`}});
G("Organic Chemistry","or2","s",2,0,function(u){var h=hom(u);
 return{q:T`Write the molecular formula and the name of the ${h.ser} which contains ${h.n} carbon atom${h.n>1?"s":""}.`,a:T`Molecular formula: $\mathrm{${h.fm}}$ (general formula $\mathrm{${h.gen}}$ with $n=${h.n}$)\nName: ${h.nm}`}});
var COMB=[["CH_4",1,4],["C_2H_6",2,6],["C_3H_8",3,8],["C_2H_4",2,4],["C_2H_2",2,2],["C_4H_{10}",4,10]];
G("Organic Chemistry","or3","n",3,2,function(u){var c=u.pick(COMB),V=u.pick([5,10,20,25,40,50,100]),x=c[1],y=c[2],O=x+y/4;
 return{q:V+" litres of "+mr(c[0])+" are burnt completely in oxygen. All volumes are measured at the same temperature and pressure and the water formed is a liquid. Find (i) the volume of oxygen needed, (ii) the volume of carbon dioxide formed.",
 a:"On complete combustion each molecule of $\\mathrm{C_xH_y}$ needs $x+\\frac{y}{4}$ molecules of oxygen and forms $x$ molecules of carbon dioxide. By Avogadro's law, the ratio of volumes equals the ratio of molecules.\nHere $x="+x+"$ and $y="+y+"$, so oxygen needed per volume of the hydrocarbon = "+x+" + "+y+"/4 = "+u.n(O,2)+"\n(i) Volume of oxygen = "+V+" x "+u.n(O,2)+" = "+u.n(V*O,2)+" litres\n(ii) Volume of carbon dioxide = "+V+" x "+x+" = "+V*x+" litres"}});
G("Organic Chemistry","or4","mcq",1,1,function(u){var h=hom(u);
 return{q:T`The number of hydrogen atoms in a molecule of the ${h.ser} having ${h.n} carbon atom${h.n>1?"s":""} is`,a:String(h.H),w:[h.H+2,h.H-2,h.H+1,h.H+4,Math.max(1,h.H-1)].filter(function(x,i,a){return x!=h.H&&a.indexOf(x)==i&&x>0}).slice(0,3).map(String)}});
G("Organic Chemistry","or5","mcq",1,1,function(u){var h=hom(u);
 return{q:T`The relative molecular mass of the ${h.ser} ${h.nm} is (C = 12, H = 1)`,a:String(h.M),w:dn(u,h.M,function(x){return String(Math.round(x))})}});

G("Mole Concept and Stoichiometry","mc13","mcq",1,1,function(u){var g=u.pick(["O_2","N_2","H_2","CO_2","NH_3","CH_4","SO_2","Cl_2"]),M=Mof(g),n=u.pick([0.25,0.5,1,2,3,0.1]),m=M*n,V=22.4*n;need(Math.abs(m*100-Math.round(m*100))<1e-6);
 return{q:T`The volume at STP occupied by ${u.n(m,2)} g of ${mr(g)} is ${amList([g])}; molar volume at STP $=22.4$ litres`,a:u.n(V,2)+" litres",w:dn(u,V,function(x){return u.n(x,2)+" litres"})}});
G("Mole Concept and Stoichiometry","mc14","mcq",1,1,function(u){var g=u.pick(["CO_2","NH_3","CH_4","SO_2","Cl_2","O_2","N_2","HCl","C_2H_6","C_2H_4","SO_3"]),M=Mof(g);
 return{q:T`The vapour density of ${mr(g)} is ${amList([g])}`,a:u.n(M/2,2),w:dn(u,M/2,function(x){return u.n(x,2)}),y:QGEN.why(function(x){return u.n(x,2)},[[M,"This is the relative molecular mass. The vapour density is half of it."]],M/2)}});
G("Mole Concept and Stoichiometry","mc15","mcq",1,1,function(u){var n=u.pick([0.1,0.2,0.5,1,2,3,0.25,5]),x=n*6;
 return{q:T`The number of molecules in ${n} mole${n>1?"s":""} of a gas is (Avogadro's number $=6\times 10^{23}$)`,a:T`$${sci(n*6e23)}$`,w:dn(u,n*6,function(y){return T`$${sci(y*1e23)}$`})}});
G("Metallurgy","me3","mcq",1,2,function(u){var o=u.pick(ORE),M=Mof(o[0]),c=parse(o[0]),pm=c[o[3]]*AM[o[3]]/M*100;
 return{q:T`The percentage of ${o[2]} in ${mr(o[0])} is (${amList([o[0]])})`,a:u.n(pm,2)+"%",w:dn(u,pm,function(x){return u.n(Math.min(x,99.5),2)+"%"})}});
G("Acids, Bases and Salts","ab2","mcq",1,2,function(u){var R=u.pick(RX_AB),A=R.sp[0],Bs=R.sp[1],k=u.pick([0.5,1,2,5,0.25]),mA=A.c*k*A.M,mB=Bs.c*k*Bs.M;need(Math.abs(mA*100-Math.round(mA*100))<1e-6);
 return{q:T`${eq(R)} The mass of ${mr(Bs.f)} that exactly neutralises ${u.n(mA,2)} g of ${mr(A.f)} is ${amList([A.f,Bs.f])}`,a:u.n(mB,2)+" g",w:dn(u,mB,function(x){return u.n(x,2)+" g"})}});

/* ================= computed families (numbers, compounds and reactions are chosen anew every time) ================= */
var rg=B.rg,MOLE="Mole Concept and Stoichiometry";
function Fam(ch,id,sp){B.family(S,ch,id,sp,dn)}
function two(x){return Math.abs(x*100-Math.round(x*100))<1e-7}
function gcd2(a,b){return b?gcd2(b,a%b):a}
var CAT=[["Na",1,0],["K",1,0],["Ca",2,0],["Mg",2,0],["Zn",2,0],["Al",3,0],["Cu",2,0],["Ag",1,0],["Pb",2,0],["NH_4",1,1]],
    ANI=[["Cl",1,0],["NO_3",1,1],["SO_4",2,1],["CO_3",2,1],["OH",1,1],["O",2,0]],NOTS={"Ag|OH":1,"Al|CO_3":1,"NH_4|O":1},SALTS=[];
CAT.forEach(function(c){ANI.forEach(function(a){if(NOTS[c[0]+"|"+a[0]])return;var g=gcd2(c[1],a[1]),nc=a[1]/g,na=c[1]/g;
  SALTS.push((nc>1&&c[2]?"("+c[0]+")":c[0])+(nc>1?"_"+nc:"")+(na>1&&a[2]?"("+a[0]+")":a[0])+(na>1?"_"+na:""))})});
var GASES=["H_2","N_2","O_2","Cl_2","CO","CO_2","NH_3","SO_2","SO_3","NO","NO_2","CH_4","C_2H_6","C_2H_4","C_2H_2","HCl","H_2S","C_3H_8"],ACIDS=["HCl","HNO_3","H_2SO_4"],POOL=SALTS.concat(GASES,ACIDS);
function pk(u,pool){var f=u.pick(pool);return{f:f,M:Mof(f)}}
function mlt(f,M){return"Molar mass of "+mr(f)+" $="+massLine(f)+"="+u_n(M)+"$ g/mol"}
function u_n(x){return String(Math.round(x*1000)/1000)}
var V22="; molar volume at STP = 22.4 litres.";

G(MOLE,"mc16","s",2,0,function(u){var c=pk(u,POOL),n=rg(0.1,10,0.1)(u),m=c.M*n;need(two(m)&&m<=600);
 return{q:"Calculate the number of moles in "+u.n(m,2)+" g of "+mr(c.f)+". "+amList([c.f]),a:mlt(c.f,c.M)+"\nNumber of moles $=\\frac{\\text{mass}}{\\text{molar mass}}=\\frac{"+u.n(m,2)+"}{"+u.n(c.M,2)+"}="+u.n(n,3)+"$"}});
G(MOLE,"mc17","s",2,0,function(u){var c=pk(u,POOL),n=rg(0.1,10,0.1)(u),m=c.M*n;need(two(m)&&m<=600);
 return{q:"Find the mass of "+u.n(n,2)+" mole"+(n>1?"s":"")+" of "+mr(c.f)+". "+amList([c.f]),a:mlt(c.f,c.M)+"\nMass $=$ number of moles $\\times$ molar mass $="+u.n(n,2)+"\\times "+u.n(c.M,2)+"="+u.n(m,2)+"$ g"}});
G(MOLE,"mc18","s",2,1,function(u){var f=u.pick(GASES),M=Mof(f),n=rg(0.05,5,0.05)(u),m=M*n,V=22.4*n;need(two(m)&&two(V));
 if(u.p(.5))return{q:"Find the volume occupied at STP by "+u.n(m,2)+" g of "+mr(f)+". "+amList([f])+V22,a:mlt(f,M)+"\nNumber of moles $=\\frac{"+u.n(m,2)+"}{"+u.n(M,2)+"}="+u.n(n,3)+"$\nVolume at STP $="+u.n(n,3)+"\\times 22.4="+u.n(V,2)+"$ litres"};
 return{q:"Find the mass of "+u.n(V,2)+" litres of "+mr(f)+" at STP. "+amList([f])+V22,a:"Number of moles $=\\frac{"+u.n(V,2)+"}{22.4}="+u.n(n,3)+"$\n"+mlt(f,M)+"\nMass $="+u.n(n,3)+"\\times "+u.n(M,2)+"="+u.n(m,2)+"$ g"}});
G(MOLE,"mc19","s",2,1,function(u){var c=pk(u,POOL),n=rg(0.1,5,0.1)(u),m=c.M*n;need(two(m)&&m<=600);
 return{q:"Find the number of molecules in "+u.n(m,2)+" g of "+mr(c.f)+". "+amList([c.f])+"; Avogadro's number $=6\\times 10^{23}$.",a:mlt(c.f,c.M)+"\nNumber of moles $=\\frac{"+u.n(m,2)+"}{"+u.n(c.M,2)+"}="+u.n(n,3)+"$\nNumber of molecules $="+u.n(n,3)+"\\times 6\\times 10^{23}="+sci(n*6e23)+"$"}});
G(MOLE,"mc20","s",2,1,function(u){var f=u.pick(POOL),c=parse(f),els=Object.keys(c);need(els.length>1);var E=u.pick(els),M=Mof(f),w=c[E]*AM[E],p=w/M*100;
 return{q:"Calculate the percentage of "+E+" in "+mr(f)+". "+amList([f]),a:mlt(f,M)+"\nMass of "+E+" in one mole $="+(c[E]>1?c[E]+"\\times "+AM[E]+"=":"")+u.n(w,2)+"$ g\nPercentage of "+E+" $=\\frac{"+u.n(w,2)+"}{"+u.n(M,2)+"}\\times 100="+u.n(p,2)+"\\%$"}});
G(MOLE,"mc21","s",2,1,function(u){var M=u.pick([2,4,16,17,26,28,30,32,34,44,46,64,71,80,28.5,35.5,58,72,86,114]),d=M/2,n=rg(0.1,5,0.1)(u),m=M*n,V=22.4*n;need(two(m)&&two(V));
 return{q:"A gas has a vapour density of "+u.n(d,2)+". Find (i) its relative molecular mass, (ii) the volume occupied by "+u.n(m,2)+" g of the gas at STP. Molar volume at STP = 22.4 litres.",a:"(i) Relative molecular mass $=2\\times$ vapour density $=2\\times "+u.n(d,2)+"="+u.n(M,2)+"$\n(ii) Moles in "+u.n(m,2)+" g $=\\frac{"+u.n(m,2)+"}{"+u.n(M,2)+"}="+u.n(n,3)+"$\nVolume at STP $="+u.n(n,3)+"\\times 22.4="+u.n(V,2)+"$ litres"}});
G(MOLE,"mc22","s",2,1,function(u){var f=u.pick(POOL),c=parse(f),els=Object.keys(c);need(els.length>1);var E=u.pick(els),M=Mof(f),w=c[E]*AM[E],m=rg(10,500,10)(u),x=m*w/M;need(two(x));
 return{q:"Find the mass of "+E+" present in "+u.n(m,2)+" g of "+mr(f)+". "+amList([f]),a:mlt(f,M)+"\nMass of "+E+" in "+u.n(M,2)+" g of the compound $="+u.n(w,2)+"$ g\nMass of "+E+" in "+u.n(m,2)+" g $=\\frac{"+u.n(w,2)+"}{"+u.n(M,2)+"}\\times "+u.n(m,2)+"="+u.n(x,2)+"$ g"}});
/* one-mark versions */
G(MOLE,"mc23","mcq",1,0,function(u){var c=pk(u,POOL),n=rg(0.1,10,0.1)(u),m=c.M*n;need(two(m)&&m<=600);
 return{q:"The number of moles in "+u.n(m,2)+" g of "+mr(c.f)+" is "+amList([c.f]),a:u.n(n,3),w:dn(u,n,function(x){return u.n(x,3)})}});
G(MOLE,"mc24","mcq",1,0,function(u){var c=pk(u,POOL),n=rg(0.1,10,0.1)(u),m=c.M*n;need(two(m)&&m<=600);
 return{q:"The mass of "+u.n(n,2)+" mole"+(n>1?"s":"")+" of "+mr(c.f)+" is "+amList([c.f]),a:u.n(m,2)+" g",w:dn(u,m,function(x){return u.n(x,2)+" g"})}});
G(MOLE,"mc25","mcq",1,1,function(u){var f=u.pick(POOL),c=parse(f),els=Object.keys(c);need(els.length>1);var E=u.pick(els),M=Mof(f),p=c[E]*AM[E]/M*100;
 return{q:"The percentage of "+E+" in "+mr(f)+" is "+amList([f]),a:u.n(p,2)+"%",w:dn(u,p,function(x){return u.n(Math.min(x,99.5),2)+"%"})}});
G(MOLE,"mc26","mcq",1,1,function(u){var f=u.pick(GASES),M=Mof(f),n=rg(0.05,5,0.05)(u),m=M*n,V=22.4*n;need(two(m)&&two(V));
 return{q:"The volume occupied at STP by "+u.n(m,2)+" g of "+mr(f)+" is "+amList([f])+V22,a:u.n(V,2)+" litres",w:dn(u,V,function(x){return u.n(x,2)+" litres"})}});
G(MOLE,"mc27","mcq",1,1,function(u){var c=pk(u,POOL),n=rg(0.1,5,0.1)(u),m=c.M*n;need(two(m)&&m<=600);
 return{q:"The number of molecules in "+u.n(m,2)+" g of "+mr(c.f)+" is "+amList([c.f])+"; Avogadro's number $=6\\times 10^{23}$.",a:"$"+sci(n*6e23)+"$",w:dn(u,n*6,function(x){return"$"+sci(x*1e23)+"$"})}});
G(MOLE,"mc28","mcq",1,0,function(u){var f=u.pick(GASES.concat(ACIDS,["CaCO_3","NaOH","KOH"])),M=Mof(f);
 return{q:"The vapour density of "+mr(f)+" is "+amList([f]),a:u.n(M/2,2),w:dn(u,M/2,function(x){return u.n(x,2)}),y:QGEN.why(function(x){return u.n(x,2)},[[M,"This is the relative molecular mass. The vapour density is half of it."]],M/2)}});
Fam(MOLE,"gl1",{L:"V",k:1,R:{P:1,W:1,Q:-1},law:"Boyle's law, $P_1V_1=P_2V_2$ (temperature constant)",dp:2,ok:function(v){return v.P!=v.Q},
 v:{V:{nm:"final volume",sy:"V_2",un:"cm$^3$"},P:{nm:"initial pressure",sy:"P_1",un:"mm of Hg",g:rg(300,1000,20)},W:{nm:"initial volume",sy:"V_1",un:"cm$^3$",g:rg(100,1000,10)},Q:{nm:"final pressure",sy:"P_2",un:"mm of Hg",g:rg(300,1500,20)}}});
Fam(MOLE,"gl2",{L:"V",k:1,R:{W:1,Y:1,X:-1},law:"Charles' law, $\\frac{V_1}{T_1}=\\frac{V_2}{T_2}$ (pressure constant, temperature in kelvin)",dp:2,ok:function(v){return v.X!=v.Y},
 v:{V:{nm:"final volume",sy:"V_2",un:"cm$^3$"},W:{nm:"initial volume",sy:"V_1",un:"cm$^3$",g:rg(100,1000,10)},X:{nm:"initial temperature",sy:"T_1",un:"K",g:rg(250,400,5)},Y:{nm:"final temperature",sy:"T_2",un:"K",g:rg(250,500,5)}}});

/* two-mark and one-mark versions of the reaction (stoichiometry) problems, per chapter */
function stoichM(u,RX){var o=stoich(u,RX);return{q:o.q,a:u.n(o._v,3)+o._u,w:dn(u,o._v,function(x){return u.n(x,3)+o._u})}}
[[MOLE,"mc5",RX_MC],["Acids, Bases and Salts","ab3",RX_AB],["Study of Compounds: Hydrogen Chloride","hc3",RX_HCL],["Study of Compounds: Ammonia","am3",RX_NH3],["Study of Compounds: Nitric Acid","ni3",RX_HNO3],["Study of Compounds: Sulphuric Acid","su3",RX_H2SO4]].forEach(function(z){
 G(z[0],z[1]+"s","s",2,1,function(u){return stoich(u,z[2])});
 G(z[0],z[1]+"m","mcq",1,3,function(u){return stoichM(u,z[2])})});

/* metals: how much metal an ore gives */
G("Metallurgy","me4","s",2,1,function(u){var o=u.pick(ORE),M=Mof(o[0]),c=parse(o[0]),w=c[o[3]]*AM[o[3]],m=rg(10,1000,10)(u),pu=u.pick([100,100,90,80,75,60,50]),x=m*pu/100*w/M;need(two(x));
 return{q:"Calculate the mass of "+o[2]+" that can be obtained from "+m+" kg of "+(pu==100?"pure ":"")+o[1]+" ("+mr(o[0])+")"+(pu==100?"":" containing "+pu+"% of pure "+mr(o[0]))+". "+amList([o[0]]),
 a:"Molar mass of "+mr(o[0])+" $="+massLine(o[0])+"="+u.n(M,2)+"$\nMass of "+o[3]+" in "+u.n(M,2)+" g of the compound $="+u.n(w,2)+"$ g"+(pu==100?"":"\nMass of pure "+mr(o[0])+" $="+m+"\\times\\frac{"+pu+"}{100}="+u.n(m*pu/100,2)+"$ kg")+"\nMass of "+o[2]+" $=\\frac{"+u.n(w,2)+"}{"+u.n(M,2)+"}\\times "+u.n(m*pu/100,2)+"="+u.n(x,2)+"$ kg"}});
G("Metallurgy","me5","mcq",1,2,function(u){var o=u.pick(ORE),M=Mof(o[0]),c=parse(o[0]),w=c[o[3]]*AM[o[3]],m=rg(10,1000,10)(u),x=m*w/M;need(two(x));
 return{q:"The mass of "+o[2]+" in "+m+" kg of pure "+o[1]+" ("+mr(o[0])+") is "+amList([o[0]]),a:u.n(x,2)+" kg",w:dn(u,x,function(y){return u.n(y,2)+" kg"})}});

/* organic: burning hydrocarbons, gas volumes */
var SER=[["alkane",function(n){return 2*n+2},1],["alkene",function(n){return 2*n},2],["alkyne",function(n){return 2*n-2},2]];
function hcf(n,h){return"C"+(n>1?"_"+n:"")+"H"+(h>1?"_"+h:"")}
G("Organic Chemistry","or6","s",2,1,function(u){var s=u.pick(SER),n=u.int(Math.max(1,s[2]),8),h=s[1](n),f=hcf(n,h),V=rg(5,100,5)(u),ox=n+h/4,co=n;
 return{q:V+" litres of "+mr(f)+", an "+s[0]+", are burnt completely in excess oxygen. All volumes are measured at the same temperature and pressure and the water formed is a liquid. Find the volume of (i) oxygen used, (ii) carbon dioxide formed.",
 a:"Each molecule of "+mr(f)+" needs $"+n+"+\\frac{"+h+"}{4}="+u.n(ox,2)+"$ molecules of oxygen and forms "+n+" molecules of carbon dioxide; by Avogadro's law the ratio of volumes is the same.\n(i) Volume of oxygen $="+V+"\\times "+u.n(ox,2)+"="+u.n(V*ox,2)+"$ litres\n(ii) Volume of carbon dioxide $="+V+"\\times "+n+"="+V*n+"$ litres"}});
G("Organic Chemistry","or7","mcq",1,1,function(u){var s=u.pick(SER),n=u.int(Math.max(1,s[2]),8),h=s[1](n),f=hcf(n,h),V=rg(5,100,5)(u),useO=u.p(.5),x=useO?V*(n+h/4):V*n;
 return{q:"The volume of "+(useO?"oxygen needed to burn":"carbon dioxide formed on burning")+" "+V+" litres of "+mr(f)+" completely (all volumes at the same temperature and pressure, water formed as a liquid) is",a:u.n(x,2)+" litres",w:dn(u,x,function(y){return u.n(y,2)+" litres"})}});
G("Organic Chemistry","or8","mcq",1,1,function(u){var s=u.pick(SER),n=u.int(Math.max(1,s[2]),8),h=s[1](n),f=hcf(n,h),M=Mof(f);
 return{q:"The relative molecular mass of the "+s[0]+" "+mr(f)+" is (C = 12, H = 1)",a:u.n(M,2),w:dn(u,M,function(y){return u.n(y,2)})}});

/* atoms, ions and the periodic table */
var IONZ={3:1,4:2,11:1,12:2,13:3,19:1,20:2,7:-3,8:-2,9:-1,15:-3,16:-2,17:-1};
G("Periodic Table and Periodicity","pt4","s",2,1,function(u){var p=u.int(3,20),nn=Math.max(0,p+u.int(-1,6)),e=info(p),asks=u.shuf([
  ["mass number","Mass number = protons + neutrons = "+p+" + "+nn+" = "+(p+nn)],
  ["number of electrons in the neutral atom","In a neutral atom the number of electrons equals the number of protons = "+p],
  ["electronic configuration","Electronic configuration: "+e.sh.join(", ")],
  ["number of valence electrons","Number of valence electrons = "+e.v]]).slice(0,2);
 return{q:"An atom has "+p+" protons and "+nn+" neutrons. Write its (i) "+asks[0][0]+", (ii) "+asks[1][0]+".",a:"(i) "+asks[0][1]+"\n(ii) "+asks[1][1]}});
G("Periodic Table and Periodicity","pt5","mcq",1,0,function(u){var Z=u.int(3,20),nn=u.int(Z-1>0?Z-1:1,Z+6),A=Z+nn,ask=u.pick(["neutrons","electrons","protons"]),cor=ask=="neutrons"?nn:Z,w=[];
 var q="A neutral atom has atomic number "+Z+" and mass number "+A+". The number of "+ask+" in it is",d=u.shuf([cor+1,cor-1,cor+2,cor-2,A,Z+nn+1,cor+3]).filter(function(x,i,a){return x>0&&x!=cor&&a.indexOf(x)==i}).slice(0,3);
 return{q:q,a:String(cor),w:d.map(String),y:QGEN.why(String,[[A,"This is the mass number: protons and neutrons together."],[nn,"This is the number of neutrons."],[Z,"This is the atomic number: the number of protons."],[Z+A,"You get this if you add the two numbers in the question."]],cor)}});
G("Periodic Table and Periodicity","pt6","mcq",1,1,function(u){var Z=u.pick(Object.keys(IONZ).map(Number)),ch=IONZ[Z],ask=u.pick(["electrons","charge"]),n=Math.abs(ch),sg=ch>0?"+":"-",ion="$X^{"+(n>1?n:"")+sg+"}$";
 if(ask=="electrons"){var cor=Z-ch;return{q:"The ion "+ion+" is formed from an atom of atomic number "+Z+". The number of electrons in the ion is",a:String(cor),w:u.shuf([cor+1,cor-1,Z,cor+2,cor-2].filter(function(x,i,a){return x>0&&x!=cor&&a.indexOf(x)==i})).slice(0,3).map(String),y:QGEN.why(String,[[Z,"This is the number of electrons in the neutral atom. The ion has "+(ch>0?"fewer.":"more.")],[Z+ch,"You get this if you "+(ch>0?"add electrons. A positive ion has lost them.":"take away electrons. A negative ion has gained them.")]],cor)}}
 var ca=(ch>0?"+":"-")+n,pool=["+1","+2","+3","-1","-2","-3"];return{q:"An atom of atomic number "+Z+" forms an ion by "+(ch>0?"losing":"gaining")+" "+n+" electron"+(n>1?"s":"")+". The charge on the ion is",a:ca,w:u.shuf(pool.filter(function(x){return x!=ca})).slice(0,3),y:QGEN.why(String,[[(ch>0?"-":"+")+n,"The number is right but the sign is wrong. "+(ch>0?"Losing electrons leaves a positive charge.":"Gaining electrons gives a negative charge.")]],ca)}});

})();
(function(){
"use strict";
var B=QGEN,S="Chemistry";
function G(c,id,t,m,d,fn){B.gen(S,c,id,t,m,d,fn)}
function need(c){if(!c)throw new Error("x")}
function mr(s){return"$\\mathrm{"+s+"}$"}
function gcd(a,b){return b?gcd(b,a%b):a}
var ABS="Acids, Bases and Salts",MET="Metallurgy",PER="Periodic Table and Periodicity",BON="Chemical Bonding",ORG="Organic Chemistry",AMM="Study of Compounds: Ammonia";

/* ---- formulae of ionic compounds are written from the valencies of their ions ---- */
var CA=[["Na","sodium",1],["K","potassium",1],["Ca","calcium",2],["Mg","magnesium",2],["Zn","zinc",2],["Al","aluminium",3],["Cu","copper(II)",2],["Fe","iron(II)",2],["NH_4","ammonium",1]];
var AN=[["Cl","chloride",1],["NO_3","nitrate",1],["SO_4","sulphate",2],["CO_3","carbonate",2],["OH","hydroxide",1],["O","oxide",2]];
var NOT={"Al|CO_3":1,"NH_4|O":1,"Fe|CO_3":1,"Cu|CO_3":0,"NH_4|CO_3":0};
function poly(x){return/^(NH_4|NO_3|SO_4|CO_3|OH)$/.test(x)}
function fm(c,nc,a,na){return(nc>1&&poly(c[0])?"("+c[0]+")":c[0])+(nc>1?"_"+nc:"")+(na>1&&poly(a[0])?"("+a[0]+")":a[0])+(na>1?"_"+na:"")}
function salt(c,a){var g=gcd(c[2],a[2]),nc=a[2]/g,na=c[2]/g;return{f:fm(c,nc,a,na),nc:nc,na:na,name:c[1]+" "+a[1],c:c,a:a}}
function okPair(c,a){return!NOT[c[0]+"|"+a[0]]}
function pair(u){var c,a,k=0;do{c=u.pick(CA);a=u.pick(AN);k++;need(k<50)}while(!okPair(c,a));return salt(c,a)}
function ion(x,v,sg){return"$\\mathrm{"+x+"^{"+(v>1?v:"")+sg+"}}$"}
G(BON,"fn1","mcq",1,1,function(u){var s=pair(u),c=s.c,a=s.a,
 bad=[fm(c,s.na,a,s.nc),fm(c,1,a,1),fm(c,s.nc*2,a,s.na*2),fm(c,s.nc+1,a,s.na)].filter(function(x,i,ar){return x!=s.f&&ar.indexOf(x)==i&&!(c[2]==a[2]&&x==fm(c,s.na,a,s.nc))});
 need(bad.length>=3);
 return{q:"The correct formula of "+s.name+" is",a:mr(s.f),w:u.shuf(bad).slice(0,3).map(mr),y:QGEN.why(mr,[[fm(c,s.na,a,s.nc),"The two small numbers are the wrong way round."],[fm(c,1,a,1),"This leaves out the valencies, so the charges do not balance."],[fm(c,s.nc*2,a,s.na*2),"The charges balance, but the formula must be in its simplest ratio."]],s.f)}});
G(BON,"fn2","mcq",1,1,function(u){var s=pair(u),w=[],k=0;
 while(w.length<3&&k<60){k++;var p=u.p(.5)?salt(s.c,u.pick(AN)):salt(u.pick(CA),s.a);if(p.name!=s.name&&okPair(p.c,p.a)&&w.indexOf(p.name)<0)w.push(p.name)}
 need(w.length==3);return{q:"The name of the compound "+mr(s.f)+" is",a:s.name,w:w}});
G(BON,"fn3","s",2,1,function(u){var s1=pair(u),s2=pair(u);need(s1.f!=s2.f);
 function wk(s){return "$\\mathrm{"+s.c[0]+"}$ has valency "+s.c[2]+" and $\\mathrm{"+s.a[0]+"}$ has valency "+s.a[2]+", so the formula is "+mr(s.f)}
 return{q:"Write the chemical formulae of (i) "+s1.name+", (ii) "+s2.name+".",a:"(i) "+wk(s1)+"\n(ii) "+wk(s2)}});
G(BON,"fn4","s",2,1,function(u){var s=pair(u),vc=s.c[2],va=s.a[2];
 return{q:"The valency of "+(/^(NH_4|NO_3|SO_4|CO_3|OH)$/.test(s.c[0])?"the "+s.c[1]+" ion":s.c[1])+" is "+vc+" and the valency of the "+s.a[1]+" ion is "+va+". Write the formula of "+s.name+" and name the type of bond in it.",
  a:"Criss-cross the valencies: "+s.c[1]+" ("+vc+") and "+s.a[1]+" ("+va+") combine in the ratio "+s.nc+" : "+s.na+"\nFormula: "+mr(s.f)+"\nElectrons are transferred from the metal part to the non-metal part, so the bond is ionic (electrovalent)."}});

/* ---- balancing: the coefficients are found by a small search, so the answer always balances ---- */
var AMS={H:1,C:12,N:14,O:16,Na:23,Mg:24,Al:27,S:32,Cl:35.5,K:39,Ca:40,Fe:56,Cu:63.5,Zn:65,Ag:108};
function parse(s){var i=0;function num(){if(s[i]=="_"){i++;var b=false;if(s[i]=="{"){b=true;i++}var d="";while(i<s.length&&/\d/.test(s[i])){d+=s[i];i++}if(b&&s[i]=="}")i++;return+d||1}return 1}
 function grp(){var o={},k;while(i<s.length){var ch=s[i];
  if(ch=="("){i++;var inner=grp();if(s[i]==")")i++;var n=num();for(k in inner)o[k]=(o[k]||0)+inner[k]*n}
  else if(ch==")")return o;
  else if(/[A-Z]/.test(ch)){var e=ch;i++;if(i<s.length&&/[a-z]/.test(s[i])){e+=s[i];i++}var n2=num();o[e]=(o[e]||0)+n2}
  else i++}return o}
 return grp()}
var BC={};
function balance(L,R){var key=L.join("+")+">"+R.join("+");if(BC[key])return BC[key];
 var all=L.concat(R),vec=all.map(parse),els={},best=null,n=all.length;vec.forEach(function(v){Object.keys(v).forEach(function(k){els[k]=1})});var ek=Object.keys(els);
 var co=new Array(n);
 function rec(i,sum){if(best&&sum>=best.s)return;
  if(i==n){for(var e=0;e<ek.length;e++){var t=0;for(var j=0;j<n;j++)t+=(j<L.length?1:-1)*co[j]*(vec[j][ek[e]]||0);if(t!==0)return}best={s:sum,c:co.slice()};return}
  for(var c=1;c<=9;c++){co[i]=c;rec(i+1,sum+c)}}
 rec(0,0);BC[key]=best?best.c:null;return BC[key]}
function eqs(L,R,c,arrow){function side(A,off){return A.map(function(f,i){var k=c?c[off+i]:1;return(k>1?k:"")+f}).join(" + ")}
 return"$\\mathrm{"+side(L,0)+" "+(arrow||"\\rightarrow")+" "+side(R,L.length)+"}$"}
function eqsU(L,R,arrow){return eqs(L,R,null,arrow)}

/* reactions of the kinds met in the syllabus; each returns the substances on both sides and what to say about it */
var ACID={Cl:{f:"HCl",n:"hydrochloric acid",an:["Cl","chloride",1]},SO_4:{f:"H_2SO_4",n:"sulphuric acid",an:["SO_4","sulphate",2]},NO_3:{f:"HNO_3",n:"nitric acid",an:["NO_3","nitrate",1]}};
function rxMetalAcid(u){var M=u.pick([["Zn","zinc",2],["Mg","magnesium",2],["Al","aluminium",3],["Fe","iron(II)",2]]),A=ACID[u.pick(["Cl","SO_4"])],s=salt(M,A.an);
 return{k:"ma",L:[M[0],A.f],R:[s.f,"H_2"],lname:[M[1].replace("(II)","").replace("iron","iron"),A.n],gas:"hydrogen",gf:"H_2",salt:s.name,desc:"the action of dilute "+A.n+" on "+M[1].replace("(II)","")}}
function rxCarb(u){var C=u.pick(CA.filter(function(c){return/^(Na|K|Ca|Mg|Zn)$/.test(c[0])})),A=ACID[u.pick(["Cl","SO_4","NO_3"])];need(!(C[0]=="Ca"&&A.f=="H_2SO_4"));
 var cb=salt(C,["CO_3","carbonate",2]),s=salt(C,A.an);return{k:"ca",L:[cb.f,A.f],R:[s.f,"H_2O","CO_2"],gas:"carbon dioxide",gf:"CO_2",salt:s.name,desc:"the action of dilute "+A.n+" on "+cb.name}}
function rxBase(u){var C=u.pick(CA.filter(function(c){return/^(Na|K|Ca|Mg|Zn|Al|Cu)$/.test(c[0])})),A=ACID[u.pick(["Cl","SO_4","NO_3"])],ox=u.p(.4)&&!/^(Na|K)$/.test(C[0]);need(!(C[0]=="Ca"&&A.f=="H_2SO_4"));
 var b=salt(C,ox?["O","oxide",2]:["OH","hydroxide",1]),s=salt(C,A.an);return{k:"ba",L:[b.f,A.f],R:[s.f,"H_2O"],salt:s.name,desc:"the reaction of "+b.name+" with dilute "+A.n}}
function rxNH4(u){var N=u.pick([["NH_4Cl","ammonium chloride"],["(NH_4)_2SO_4","ammonium sulphate"]]),Bs=u.pick([["NaOH","sodium hydroxide"],["KOH","potassium hydroxide"],["Ca(OH)_2","calcium hydroxide"]]),sc=N[0]=="NH_4Cl"?u.pick([1]):2,
 cat=Bs[0][0]=="N"?CA[0]:Bs[0][0]=="K"?CA[1]:CA[2],an=N[0]=="NH_4Cl"?AN[0]:AN[2],s=salt(cat,an);
 return{k:"am",L:[N[0],Bs[0]],R:[s.f,"H_2O","NH_3"],gas:"ammonia",gf:"NH_3",salt:s.name,arrow:"\\xrightarrow{\\Delta}",desc:"heating "+N[1]+" with "+Bs[1]}}
function rxDec(u){var C=u.pick([["Ca","calcium"],["Zn","zinc"],["Mg","magnesium"]]),cb=C[0]+"CO_3",ox=C[0]+"O";return{k:"de",L:[cb],R:[ox,"CO_2"],arrow:"\\xrightarrow{\\Delta}",gas:"carbon dioxide",gf:"CO_2",desc:"strongly heating "+C[1]+" carbonate"}}
var RXN=[rxMetalAcid,rxMetalAcid,rxCarb,rxCarb,rxBase,rxBase,rxNH4,rxDec];
function rx(u,pool){var r=u.pick(pool)(u),c=balance(r.L,r.R);need(c&&c.every(function(x){return x<=8}));r.c=c;return r}
function eqLine(r){return eqs(r.L,r.R,r.c,r.arrow)}
G(ABS,"bl1","s",2,1,function(u){var r=rx(u,RXN);
 return{q:"Balance the following equation: "+eqsU(r.L,r.R,r.arrow),a:eqLine(r)+"\nThe number of atoms of every element is now the same on both sides."}});
G(ABS,"bl2","mcq",1,1,function(u){var r=rx(u,RXN),tot=r.c.reduce(function(a,b){return a+b},0),i=u.int(0,r.L.concat(r.R).length-1),sp=r.L.concat(r.R)[i],ask=u.p(.5);
 if(ask)return{q:"When the equation "+eqsU(r.L,r.R,r.arrow)+" is balanced, the sum of all the coefficients is",a:String(tot),w:[tot+1,tot-1,tot+2,tot-2,tot+3].filter(function(x){return x>0&&x!=tot}).slice(0,3).map(String)};
 var cor=r.c[i];return{q:"When the equation "+eqsU(r.L,r.R,r.arrow)+" is balanced, the coefficient of "+mr(sp)+" is",a:String(cor),w:u.shuf([1,2,3,4,5,6].filter(function(x){return x!=cor})).slice(0,3).map(String)}});
G(ABS,"bl3","s",2,1,function(u){var r=rx(u,[rxMetalAcid,rxCarb,rxBase,rxMetalAcid,rxCarb]);
 var q="Write the balanced equation for "+r.desc+".";
 return{q:q,a:eqLine(r)+"\nSalt formed: "+r.salt+(r.gas?". Gas evolved: "+r.gas+"."+(r.k=="ma"?" (it burns with a pop sound)":""):". Water is also formed; this is a neutralisation reaction.")}});
G(ABS,"bl4","mcq",1,1,function(u){var r=rx(u,[rxMetalAcid,rxCarb,rxMetalAcid,rxCarb,rxNH4,rxDec]);need(r.gas);
 var pool=[["hydrogen","H_2"],["carbon dioxide","CO_2"],["oxygen","O_2"],["ammonia","NH_3"],["chlorine","Cl_2"],["sulphur dioxide","SO_2"],["nitrogen dioxide","NO_2"]].filter(function(x){return x[0]!=r.gas}),w=u.shuf(pool).slice(0,3);
 return{q:"The gas evolved in "+r.desc+" is",a:r.gas,w:w.map(function(x){return x[0]})}});
G(ABS,"bl5","mcq",1,1,function(u){var r=rx(u,[rxMetalAcid,rxCarb,rxBase]),w=[],k=0;
 while(w.length<3&&k<60){k++;var o=u.pick([rxMetalAcid,rxCarb,rxBase])(u);if(o.salt!=r.salt&&w.indexOf(o.salt)<0)w.push(o.salt)}need(w.length==3);
 return{q:"The salt formed in "+r.desc+" is",a:r.salt,w:w}});

/* ---- reactivity series ---- */
var RS=[["Na","sodium"],["Mg","magnesium"],["Al","aluminium"],["Zn","zinc"],["Fe","iron"],["Pb","lead"],["Cu","copper"],["Hg","mercury"],["Ag","silver"],["Au","gold"]];
var RSALT={Cu:["CuSO_4","copper sulphate"],Ag:["AgNO_3","silver nitrate"],Zn:["ZnSO_4","zinc sulphate"],Fe:["FeSO_4","iron(II) sulphate"],Mg:["MgSO_4","magnesium sulphate"]};
function idx(n){for(var i=0;i<RS.length;i++)if(RS[i][1]==n)return i;return-1}
G(MET,"rs1","mcq",1,1,function(u){var A=u.shuf(RS.filter(function(x){return/^(Mg|Al|Zn|Fe)$/.test(x[0])})),B3=u.shuf(RS.filter(function(x){return/^(Hg|Ag|Au)$/.test(x[0])}));
 return{q:"Which of the following metals will displace copper from a solution of copper sulphate?",a:A[0][1],w:B3.map(function(x){return x[1]}),y:QGEN.why(String,B3.map(function(x){return[x[1],"A metal displaces only the metals below it. "+x[1].charAt(0).toUpperCase()+x[1].slice(1)+" is below copper in the reactivity series."]}),A[0][1])}});
G(MET,"rs2","mcq",1,1,function(u){var four=u.shuf(RS.filter(function(x){return/^(Na|Mg|Al|Zn|Fe|Cu|Ag)$/.test(x[0])})).slice(0,4).sort(function(a,b){return idx(a[1])-idx(b[1])}),most=u.p(.5),cor=most?four[0]:four[3];
 return{q:"Among the metals "+u.shuf(four).map(function(x){return x[1]}).join(", ")+", the "+(most?"most":"least")+" reactive one is",a:cor[1],w:four.filter(function(x){return x!=cor}).map(function(x){return x[1]}),y:QGEN.why(String,[[(most?four[3]:four[0])[1],"This is the "+(most?"least":"most")+" reactive of the four."]],cor[1])}});
G(MET,"rs3","s",2,1,function(u){var A=u.pick(RS.filter(function(x){return/^(Mg|Al|Zn|Fe|Cu)$/.test(x[0])})),Bk=u.pick(["Cu","Zn","Fe","Mg","Ag"]),sa=RSALT[Bk];need(A[0]!=Bk);
 var Bn=RS.filter(function(x){return x[0]==Bk})[0],rea=idx(A[1])<idx(Bn[1]);
 var qq="State, with a reason, whether any change takes place when a piece of "+A[1]+" is placed in a solution of "+sa[1]+". Write the equation if a reaction occurs.";
 if(!rea)return{q:qq,a:"No reaction takes place. "+A[1].charAt(0).toUpperCase()+A[1].slice(1)+" is less reactive than "+Bn[1]+" (it lies below "+Bn[1]+" in the reactivity series), so it cannot displace "+Bn[1]+" from its salt."};
 var cat=CA.filter(function(c){return c[0]==A[0]})[0],an=sa[0].indexOf("NO_3")>=0?AN[1]:AN[2],s=salt(cat,an),L=[A[0],sa[0]],R=[s.f,Bk],c=balance(L,R);need(c);
 return{q:qq,a:A[1].charAt(0).toUpperCase()+A[1].slice(1)+" is more reactive than "+Bn[1]+", so it displaces "+Bn[1]+" from the solution of its salt.\n"+eqs(L,R,c)+"\nThe "+Bn[1]+" formed is deposited on the "+A[1]+"."}});
G(MET,"rs4","mcq",1,1,function(u){var yes=u.shuf(RS.filter(function(x){return/^(Mg|Zn|Fe)$/.test(x[0])})),no=u.shuf(RS.filter(function(x){return/^(Cu|Ag|Au|Hg)$/.test(x[0])}));
 return{q:"Which of the following metals will liberate hydrogen from dilute hydrochloric acid?",a:yes[0][1],w:no.slice(0,3).map(function(x){return x[1]}),y:QGEN.why(String,no.map(function(x){return[x[1],x[1].charAt(0).toUpperCase()+x[1].slice(1)+" is below hydrogen in the reactivity series, so it cannot liberate hydrogen from the acid."]}),yes[0][1])}});

/* ---- periodic trends: reasoned from the position in the table ---- */
var G1=[["Li",3,2,1],["Na",11,3,1],["K",19,4,1]],G2=[["Be",4,2,2],["Mg",12,3,2],["Ca",20,4,2]],P3=[["Na",11,3,1],["Mg",12,3,2],["Al",13,3,3],["Si",14,3,4],["P",15,3,5],["S",16,3,6],["Cl",17,3,7]],P2=[["Li",3,2,1],["Be",4,2,2],["B",5,2,3],["C",6,2,4],["N",7,2,5],["O",8,2,6],["F",9,2,7]];
function trendWhy(kind,prop){return kind=="g"?(prop=="atomic size"?"Atomic size increases down a group because an extra shell is added.":prop=="metallic character"?"Metallic character increases down a group.":prop=="electronegativity"?"Electronegativity decreases down a group.":"Ionisation potential decreases down a group, as the outer electron is farther from the nucleus."):(prop=="atomic size"?"Atomic size decreases across a period because the nuclear charge increases while the number of shells stays the same.":prop=="metallic character"?"Metallic character decreases across a period.":"Electronegativity increases across a period.")}
function trendQ(u,kind){var prop=u.pick(["atomic size","metallic character","electronegativity","ionisation potential"]),grp=kind=="g"?u.pick([G1,G2]):u.pick([P2,P3]),els;
 if(kind=="g"){els=grp.slice();if(u.p(.4))els=els.slice(0,2)}else{need(prop!="ionisation potential");var i=u.int(0,grp.length-3);els=grp.slice(i,i+3);if(u.p(.3))els=[grp[0],grp[3],grp[6]]}
 var up=kind=="g"?(prop=="atomic size"||prop=="metallic character"):(prop=="electronegativity");/* the property is larger for the last element in the list when up is true */
 var big=up?els[els.length-1]:els[0],small=up?els[0]:els[els.length-1],ask=u.pick(["highest","lowest"]),cor=ask=="highest"?big:small;
 var lowWord=prop=="atomic size"?"smallest":prop=="metallic character"?"least":prop=="electronegativity"?"lowest":"lowest",hiWord=prop=="atomic size"?"largest":prop=="metallic character"?"greatest":"highest";
 return{els:els,prop:prop,ask:ask,hi:hiWord,lo:lowWord,cor:cor,why:trendWhy(kind,prop),kind:kind}}
function trendMcq(kind){return function(u){var t=trendQ(u,kind),w=t.els.filter(function(x){return x!=t.cor}).map(function(x){return x[0]});
 var pool=(kind=="g"?[G1,G2,P3]:[P3,P2,G1]).reduce(function(a,b){return a.concat(b)},[]).map(function(x){return x[0]}).filter(function(s){return t.els.map(function(e){return e[0]}).indexOf(s)<0&&w.indexOf(s)<0&&s!=t.cor[0]});
 while(w.length<3)w.push(u.pick(pool.filter(function(x){return w.indexOf(x)<0})));
 return{q:"Among "+u.shuf(t.els).map(function(x){return x[0]}).join(", ")+", the element with the "+(t.ask=="highest"?(t.prop=="atomic size"?"largest atomic size":t.prop=="metallic character"?"greatest metallic character":"highest "+t.prop):(t.prop=="atomic size"?"smallest atomic size":t.prop=="metallic character"?"least metallic character":"lowest "+t.prop))+" is",a:t.cor[0],w:w.slice(0,3)}}}
G(PER,"tr1","mcq",1,1,trendMcq("g"));
G(PER,"tr2","mcq",1,1,trendMcq("p"));
/* tr1 and tr2 name two or three elements but offer four, so they are only kept for links made before 2027. tr1b and tr2b name the four that are offered */
B.tag(S,["tr1","tr2"],{gone:1});
/* Boyle's law, Charles' law and the gas equation are in the Class 9 syllabus for 2027, not in the Class 10 one. They are only kept for links made before that was checked (31 December 2026) */
B.tagRe(S,/^(mc7|gl[12][qsp])$/,{gone:1});
var G4=[[["Li",3,2,1],["Na",11,3,1],["K",19,4,1],["Cs",55,6,1]],[["Be",4,2,2],["Mg",12,3,2],["Ca",20,4,2],["Ba",56,6,2]],[["F",9,2,7],["Cl",17,3,7],["Br",35,4,7],["I",53,5,7]]];
function trend4(kind){return function(u){var g=kind=="g",prop=u.pick(["atomic size","metallic character","electronegativity","ionisation potential"]),L=g?u.pick(G4):u.shuf(u.pick([P2,P3])).slice(0,4).sort(function(a,b){return a[3]-b[3]});need(g?L[0][0]!="F"||prop!="metallic character":prop!="ionisation potential");
 var top=u.p(.5),up=g?prop=="atomic size"||prop=="metallic character":prop=="electronegativity",c=(up==top?L[3]:L[0])[0],w=L.map(function(x){return x[0]}).filter(function(x){return x!=c}),W=prop=="atomic size"?["largest","smallest"]:prop=="metallic character"?["greatest","least"]:["highest","lowest"];
 return{q:"Among "+u.shuf(L).map(function(x){return x[0]}).join(", ")+", the element with the "+W[top?0:1]+" "+prop+" is",a:c,w:w,y:QGEN.why(String,w.map(function(x){return[x,trendWhy(kind,prop)]}),c)}}}
G(PER,"tr1b","mcq",1,1,trend4("g"));
G(PER,"tr2b","mcq",1,1,trend4("p"));
G(PER,"tr3","s",2,1,function(u){var kind=u.pick(["g","p"]),t=trendQ(u,kind),names=t.els.map(function(x){return x[0]}),
 asc=t.els.slice().sort(function(a,b){var up=(kind=="g")?(t.prop=="atomic size"||t.prop=="metallic character"):(t.prop=="electronegativity");var pa=kind=="g"?a[2]:a[3],pb=kind=="g"?b[2]:b[3];return up?pa-pb:pb-pa});
 return{q:"Arrange "+u.shuf(names).join(", ")+" in the order of increasing "+t.prop+". Give a reason for the trend.",a:asc.map(function(x){return x[0]}).join(" < ")+"\n"+t.why}});
G(PER,"tr4","mcq",1,1,function(u){var Z=u.pick([3,4,6,7,8,9,11,12,13,15,16,17,19,20]),caps=[2,8,8,8],sh=[],r=Z,i;for(i=0;i<4&&r>0;i++){var q=Math.min(caps[i],r);sh.push(q);r-=q}
 var v=sh[sh.length-1],metal=v<=3,cor=metal?"metal":"non-metal";
 return{q:"An element has the electronic configuration "+sh.join(", ")+". It is a",a:cor,w:["metal","non-metal","metalloid","noble gas"].filter(function(x){return x!=cor})}});

/* ---- acids and bases ---- */
G(ABS,"ph1","mcq",1,0,function(u){var acid=u.p(.5),pool=acid?[8,9,10,11,12,13,14,7]:[1,2,3,4,5,6,7],ok=acid?[1,2,3,4,5,6]:[8,9,10,11,12,13],cor=u.pick(ok),w=u.shuf(pool).slice(0,3);
 return{q:"The pH of a solution which turns "+(acid?"blue litmus red":"red litmus blue")+" could be",a:String(cor),w:w.map(String),y:QGEN.why(String,w.map(function(x){return[x,x==7?"A solution of pH 7 is neutral. It does not change litmus.":x>7?"A pH above 7 is basic. It turns red litmus blue.":"A pH below 7 is acidic. It turns blue litmus red."]}),cor)}});
G(ABS,"ph2","mcq",1,1,function(u){var v=u.shuf([1,2,3,4,5,6,8,9,10,11,12,13,14]).slice(0,4),most=u.p(.5),cor=most?Math.min.apply(null,v.filter(function(x){return x<7}).concat([99])):Math.max.apply(null,v.filter(function(x){return x>7}).concat([-1]));
 need(cor>0&&cor<99);
 return{q:"Four solutions have pH values "+v.join(", ")+". The one which is the "+(most?"most strongly acidic":"most strongly basic")+" has pH",a:String(cor),w:v.filter(function(x){return x!=cor}).map(String),y:QGEN.why(String,v.filter(function(x){return x!=cor}).map(function(x){return[x,most==(x>7)?"This one is "+(most?"basic. Acids have a pH below 7.":"acidic. Bases have a pH above 7."):most?"This is acidic too, but the lower the pH, the stronger the acid.":"This is basic too, but the higher the pH, the stronger the base."]}),cor)}});
G(ABS,"ph3","mcq",1,1,function(u){var ind=u.pick([["litmus","acid","red","base (alkali)","blue"],["litmus","acid","red","base (alkali)","blue"],["phenolphthalein","acid","colourless","base (alkali)","pink"]]),inAcid=u.p(.5),cor=inAcid?ind[2]:ind[4],
 pool=["red","blue","pink","colourless","yellow","green","orange"].filter(function(x){return x!=cor});
 return{q:"The colour of "+ind[0]+" solution in "+(inAcid?"an acid":"a base (alkali)")+" is",a:cor,w:u.shuf(pool).slice(0,3),y:QGEN.why(String,[[inAcid?ind[4]:ind[2],"This is its colour in "+(inAcid?"a base (alkali).":"an acid.")]],cor)}});
G(ABS,"ph4","mcq",1,1,function(u){var Z=u.pick([["HCl","hydrochloric acid",1],["HNO_3","nitric acid",1],["H_2SO_4","sulphuric acid",2],["H_3PO_4","phosphoric acid",3]]),cor=String(Z[2]);
 return{q:"The basicity of "+Z[1]+", "+mr(Z[0])+", is",a:cor,w:["1","2","3","4"].filter(function(x){return x!=cor})}});

/* ---- organic chemistry: series, formulae and names from the number of carbon atoms ---- */
var PRE=["","meth","eth","prop","but","pent","hex","hept","oct"];
function cf(n,h){return"C"+(n>1?"_"+n:"")+"H"+(h>1?"_"+h:"")}
G(ORG,"og1","mcq",1,1,function(u){var n=u.int(2,8),k=u.pick(["alkane","alkene","alkyne"]),h=k=="alkane"?2*n+2:k=="alkene"?2*n:2*n-2;
 return{q:"A hydrocarbon has the molecular formula "+mr(cf(n,h))+". It belongs to the homologous series of",a:k+"s",w:["alkanes","alkenes","alkynes","alcohols"].filter(function(x){return x!=k+"s"}).slice(0,3),y:{alkanes:"Alkanes have the general formula $\\mathrm{C_nH_{2n+2}}$.",alkenes:"Alkenes have the general formula $\\mathrm{C_nH_{2n}}$.",alkynes:"Alkynes have the general formula $\\mathrm{C_nH_{2n-2}}$.",alcohols:"An alcohol contains an $\\mathrm{OH}$ group. This compound has no oxygen."}}});
G(ORG,"og2","s",2,1,function(u){var n=u.int(2,8),k=u.pick(["alkane","alkene","alkyne"]),h=k=="alkane"?2*n+2:k=="alkene"?2*n:2*n-2,gen=k=="alkane"?"C_nH_{2n+2}":k=="alkene"?"C_nH_{2n}":"C_nH_{2n-2}",bond=k=="alkane"?"only single bonds":k=="alkene"?"a double bond between two carbon atoms":"a triple bond between two carbon atoms";
 return{q:"A hydrocarbon contains "+n+" carbon atoms and "+h+" hydrogen atoms in its molecule. To which homologous series does it belong? Write its general formula and name it.",
  a:"Comparing with the general formulae: for $n="+n+"$, "+mr(gen)+" gives "+mr(cf(n,h))+".\nSeries: "+k+" (general formula "+mr(gen)+"; it contains "+bond+")\nName: "+PRE[n]+(k=="alkane"?"ane":k=="alkene"?"ene":"yne")}});
G(ORG,"og3","mcq",1,1,function(u){var n=u.int(1,6),isAl=u.p(.5);
 var af=n==1?"CH_3OH":cf(n,2*n+1)+"OH",nm=PRE[n]+"anol",ac=n==1?"HCOOH":(n==2?"CH_3COOH":cf(n-1,2*(n-1)+1)+"COOH"),an=PRE[n]+"anoic acid";
 var f=isAl?af:ac,name=isAl?nm:an;
 var wf=isAl?[ac,cf(n,2*n+2),cf(n,2*n)].filter(function(x){return x!=af}):[af,cf(n,2*n+2),cf(n,2*n)].filter(function(x){return x!=ac});
 return{q:"The molecular formula of "+name+" is",a:mr(f),w:wf.slice(0,3).map(mr),y:QGEN.why(mr,[[isAl?ac:af,isAl?"This is the acid. An alcohol has an $\\mathrm{OH}$ group, not a $\\mathrm{COOH}$ group.":"This is the alcohol. An acid has a $\\mathrm{COOH}$ group."],[cf(n,2*n+2),"This is an alkane. It has no oxygen."],[cf(n,2*n),n>1?"This is an alkene. It has no oxygen.":""]],f)}});
G(ORG,"og4","s",2,1,function(u){var n=u.int(1,6),k=u.pick(["alkane","alkene","alkyne"]);need(k=="alkane"||n>=2);var b=k=="alkane"?3*n+1:k=="alkene"?3*n:3*n-1,h=k=="alkane"?2*n+2:k=="alkene"?2*n:2*n-2;
 return{q:"How many covalent bonds are there in one molecule of "+PRE[n]+(k=="alkane"?"ane":k=="alkene"?"ene":"yne")+"? Write its molecular formula.",
  a:"Molecular formula: "+mr(cf(n,h))+"\nC-H bonds = "+h+"; C-C bonds (counting a double bond as 2 and a triple bond as 3) = "+(b-h)+"\nTotal number of covalent bonds = "+h+" + "+(b-h)+" = "+b}});

/* ---- bonding: shared pairs from valencies ---- */
var MOL=[["H_2",1,0],["Cl_2",1,3],["HCl",1,3],["H_2O",2,2],["NH_3",3,1],["CH_4",4,0],["N_2",3,1],["O_2",2,2],["CO_2",4,2],["C_2H_4",6,0],["C_2H_2",5,0]];
G(BON,"sp1","mcq",1,1,function(u){var m=u.pick(MOL.slice(0,9)),cor=String(m[1]);
 return{q:"The number of shared pairs of electrons in a molecule of "+mr(m[0])+" is",a:cor,w:u.shuf(["1","2","3","4","5","6"].filter(function(x){return x!=cor})).slice(0,3)}});
G(BON,"sp2","mcq",1,1,function(u){var m=u.pick([["H_2O","oxygen","2"],["NH_3","nitrogen","1"],["HCl","chlorine","3"]]);
 return{q:"The number of lone pairs of electrons on the central atom ("+m[1]+") in a molecule of "+mr(m[0])+" is",a:m[2],w:u.shuf(["0","1","2","3","4"].filter(function(x){return x!=m[2]})).slice(0,3)}});
G(BON,"sp3","mcq",1,0,function(u){var ion=u.p(.5),s,c=null;
 if(ion){s=pair(u).f;c="ionic (electrovalent)"}else{s=u.pick(["HCl","H_2O","NH_3","CH_4","CO_2","H_2S","SO_2","Cl_2","N_2","HF"]);c="covalent"}
 return{q:"The type of bond present in "+mr(s)+" is",a:c,w:["ionic (electrovalent)","covalent","metallic","co-ordinate (dative)"].filter(function(x){return x!=c}),y:{"ionic (electrovalent)":"An ionic bond forms between a metal and a non-metal.","covalent":"A covalent bond forms between two non-metals.","metallic":"A metallic bond is found inside a metal."}}});

/* longer questions made from the same rules */
function eqSet(u,k){var out=[],descs={},tries=0;while(out.length<k&&tries<80){tries++;var r;try{r=rx(u,RXN)}catch(e){continue}if(descs[r.desc])continue;descs[r.desc]=1;out.push(r)}need(out.length==k);return out}
var RN=["(i)","(ii)","(iii)","(iv)"];
G(ABS,"bl6","n",3,2,function(u){var L=eqSet(u,3);
 return{q:"Write the balanced chemical equation for each of the following: "+L.map(function(r,i){return RN[i]+" "+r.desc}).join("; ")+".",a:L.map(function(r,i){return RN[i]+" "+eqLine(r)}).join("\n")}});
G(ABS,"bl7","n",4,2,function(u){var L=eqSet(u,4);
 return{q:"Write the balanced chemical equation for each of the following: "+L.map(function(r,i){return RN[i]+" "+r.desc}).join("; ")+".",a:L.map(function(r,i){return RN[i]+" "+eqLine(r)}).join("\n")}});
G(ORG,"og5","n",3,2,function(u){var n=u.int(2,8),k=u.pick(["alkane","alkene","alkyne"]),h=k=="alkane"?2*n+2:k=="alkene"?2*n:2*n-2,b=k=="alkane"?3*n+1:k=="alkene"?3*n:3*n-1,sfx=k=="alkane"?"ane":k=="alkene"?"ene":"yne",gen=k=="alkane"?"C_nH_{2n+2}":k=="alkene"?"C_nH_{2n}":"C_nH_{2n-2}";
 return{q:"The "+k+" with "+n+" carbon atoms in its molecule is a member of a homologous series. Write (i) the general formula of the series, (ii) the molecular formula and the name of this "+k+", (iii) the total number of covalent bonds in one of its molecules.",
  a:"(i) General formula: "+mr(gen)+"\n(ii) For $n="+n+"$: molecular formula "+mr(cf(n,h))+"; name: "+PRE[n]+sfx+"\n(iii) Number of C-H bonds = "+h+"; number of C-C bonds (a double bond counted as 2, a triple bond as 3) = "+(b-h)+"; total = "+b}});
var GS=[["H_2","hydrogen",2],["O_2","oxygen",2],["N_2","nitrogen",2],["Cl_2","chlorine",2],["CO_2","carbon dioxide",3],["NH_3","ammonia",4],["CH_4","methane",5],["SO_2","sulphur dioxide",3],["HCl","hydrogen chloride",2],["CO","carbon monoxide",2]];
function mm(f){var c=parse(f),s=0,k;for(k in c)s+=AMS[k]*c[k];return s}
G("Mole Concept and Stoichiometry","mc29","n",3,2,function(u){var g=u.pick(GS),M=mm(g[0]),n=u.pick([0.25,0.5,1,1.5,2,2.5,3,4,5]),m=M*n,V=22.4*n;need(two2(m)&&m<=500);
 return{q:"Calculate, for "+u.n(m,2)+" g of "+g[1]+" ("+mr(g[0])+"): (i) the number of moles, (ii) the volume it occupies at STP, (iii) the number of molecules and the total number of atoms present. Molar mass of "+mr(g[0])+" $="+u.n(M,2)+"$ g/mol; molar volume at STP $=22.4$ litres; Avogadro's number $=6\\times 10^{23}$.",
  a:"(i) Number of moles $=\\frac{"+u.n(m,2)+"}{"+u.n(M,2)+"}="+u.n(n,3)+"$\n(ii) Volume at STP $="+u.n(n,3)+"\\times 22.4="+u.n(V,2)+"$ litres\n(iii) Number of molecules $="+u.n(n,3)+"\\times 6\\times 10^{23}="+sc(n*6)+"\\times 10^{23}$\nEach molecule has "+g[2]+" atom"+(g[2]>1?"s":"")+", so the total number of atoms $="+sc(n*6)+"\\times 10^{23}\\times "+g[2]+"="+sc(n*6*g[2])+"\\times 10^{23}$"}});
function two2(x){return Math.abs(x*100-Math.round(x*100))<1e-7}
function sc(x){return String(Math.round(x*1000)/1000)}

/* more long questions */
var CPD=[["H_2O","water"],["CO_2","carbon dioxide"],["NH_3","ammonia"],["CH_4","methane"],["SO_2","sulphur dioxide"],["HNO_3","nitric acid"],["H_2SO_4","sulphuric acid"],["C_2H_6","ethane"],["C_2H_4","ethene"],["HCl","hydrogen chloride"]];
G("Mole Concept and Stoichiometry","mc30","n",3,2,function(u){var c=u.pick(CPD),M=mm(c[0]),n=u.pick([0.25,0.5,1,1.5,2,2.5,3,4,5]),m=M*n,els=Object.keys(parse(c[0]));need(two2(m)&&m<=500&&els.length>1);
 var E=u.pick(els),k=parse(c[0])[E],mol=n*6;
 return{q:"Calculate, for "+u.n(m,2)+" g of "+c[1]+" ("+mr(c[0])+"): (i) the number of moles, (ii) the number of molecules, (iii) the number of atoms of "+E+" present. Molar mass of "+mr(c[0])+" $="+u.n(M,2)+"$ g/mol; Avogadro's number $=6\\times 10^{23}$.",
  a:"(i) Number of moles $=\\frac{"+u.n(m,2)+"}{"+u.n(M,2)+"}="+u.n(n,3)+"$\n(ii) Number of molecules $="+u.n(n,3)+"\\times 6\\times 10^{23}="+sc(mol)+"\\times 10^{23}$\n(iii) Each molecule contains "+k+" atom"+(k>1?"s":"")+" of "+E+", so the number of atoms of "+E+" $="+sc(mol)+"\\times 10^{23}\\times "+k+"="+sc(mol*k)+"\\times 10^{23}$"}});
var FERT=[["CO(NH_2)_2","urea"],["NH_4NO_3","ammonium nitrate"],["(NH_4)_2SO_4","ammonium sulphate"],["NH_4Cl","ammonium chloride"]];
G("Study of Compounds: Ammonia","mc31","n",3,2,function(u){var f=u.pick(FERT),M=mm(f[0]),w=14*parse(f[0]).N,p=w/M*100,m=u.pick([10,20,25,40,50,100,200,250,500]),x=m*w/M;need(two2(x));
 return{q:f[1].charAt(0).toUpperCase()+f[1].slice(1)+", "+mr(f[0])+", is used as a nitrogenous fertiliser. Calculate (i) its relative molecular mass, (ii) the percentage of nitrogen in it, (iii) the mass of nitrogen in "+m+" kg of the fertiliser. [N = 14, H = 1, C = 12, O = 16, S = 32, Cl = 35.5]",
  a:"(i) Relative molecular mass $="+massL(f[0])+"="+u.n(M,2)+"$\n(ii) Percentage of nitrogen $=\\frac{"+w+"}{"+u.n(M,2)+"}\\times 100="+u.n(p,2)+"\\%$\n(iii) Mass of nitrogen $="+m+"\\times\\frac{"+u.n(p,2)+"}{100}="+u.n(x,2)+"$ kg"}});
function massL(f){var c=parse(f),a=[],k;for(k in c)a.push(c[k]>1?c[k]+"\\times "+AMS[k]:""+AMS[k]);return a.join("+")}
G("Study of Compounds: Ammonia","mc32","n",3,2,function(u){var a=u.pick(FERT),b=u.pick(FERT);need(a[0]!=b[0]);var pa=14*parse(a[0]).N/mm(a[0])*100,pb=14*parse(b[0]).N/mm(b[0])*100,bet=pa>pb?a:b;
 return{q:"Two nitrogenous fertilisers are "+a[1]+" ("+mr(a[0])+") and "+b[1]+" ("+mr(b[0])+"). By calculating the percentage of nitrogen in each, find which of them is the richer source of nitrogen. [N = 14, H = 1, C = 12, O = 16, S = 32, Cl = 35.5]",
  a:a[1].charAt(0).toUpperCase()+a[1].slice(1)+": RMM $="+u.n(mm(a[0]),2)+"$; percentage of N $=\\frac{"+14*parse(a[0]).N+"}{"+u.n(mm(a[0]),2)+"}\\times 100="+u.n(pa,2)+"\\%$\n"+b[1].charAt(0).toUpperCase()+b[1].slice(1)+": RMM $="+u.n(mm(b[0]),2)+"$; percentage of N $=\\frac{"+14*parse(b[0]).N+"}{"+u.n(mm(b[0]),2)+"}\\times 100="+u.n(pb,2)+"\\%$\n"+bet[1].charAt(0).toUpperCase()+bet[1].slice(1)+" has the higher percentage of nitrogen, so it is the richer source."}});
var SYM=[null,"H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar","K","Ca"];
function shellsOf(z){var caps=[2,8,8,8],o=[],r=z,i;for(i=0;i<4&&r>0;i++){var q=Math.min(caps[i],r);o.push(q);r-=q}return o}
G(PER,"pt7","n",3,2,function(u){var metal=u.p(.5),Z,sh,v,sym,f1,f2,bond;
 if(metal){Z=u.pick([3,4,11,12,13,19,20]);sh=shellsOf(Z);v=sh[sh.length-1];sym=SYM[Z];f1=v==1?sym+"_2O":v==2?sym+"O":sym+"_2O_3";f2=sym+(v>1?"Cl_"+v:"Cl");
  return{q:"An element $X$ has atomic number "+Z+" (use the symbol "+sym+" for $X$). (i) Write its electronic configuration. (ii) State its valency. (iii) Write the formulae of its oxide and its chloride and name the type of bond in the chloride.",
   a:"(i) "+sh.join(", ")+"\n(ii) It has "+v+" valence electron"+(v>1?"s":"")+" which it loses, so its valency is "+v+".\n(iii) Oxide: "+mr(f1)+"; chloride: "+mr(f2)+". The chloride is formed by transfer of electrons from a metal to a non-metal, so the bond is ionic (electrovalent)."}}
 Z=u.pick([6,7,8,9,15,16,17]);sh=shellsOf(Z);v=sh[sh.length-1];sym=SYM[Z];var val=8-v;if(Z==6)val=4;f1=Z==9||Z==17?"H"+sym:val==1?"H"+sym:"H_"+val+sym;if(Z==6||Z==7||Z==15)f1=sym+"H_"+val;
 return{q:"An element $X$ has atomic number "+Z+" (use the symbol "+sym+" for $X$). (i) Write its electronic configuration. (ii) State its valency. (iii) Write the formula of its compound with hydrogen and name the type of bond in it.",
  a:"(i) "+sh.join(", ")+"\n(ii) It has "+v+" valence electrons and needs "+val+" more to complete its octet, so its valency is "+val+".\n(iii) Formula: "+mr(f1)+". Both are non-metals and share electrons, so the bond is covalent."}});
var MB=[["N_2","triple","1 each on the two nitrogen atoms",3,"1"],["O_2","double","2 on each oxygen atom",2,"2"],["CO_2","double","2 on each oxygen atom",4,"2"],["NH_3","single","1 on the nitrogen atom",3,"1"],["H_2O","single","2 on the oxygen atom",2,"2"],["CH_4","single","none",4,"0"],["Cl_2","single","3 on each chlorine atom",1,"3"],["HCl","single","3 on the chlorine atom",1,"3"]];
G(BON,"cb7","n",3,2,function(u){var m=u.pick(MB);
 return{q:"A molecule of "+mr(m[0])+" is formed by sharing of electrons. State (i) the number of shared pairs of electrons in the molecule, (ii) the kind of covalent bond between the atoms (single, double or triple), (iii) the number of lone pairs of electrons on the atoms of the molecule.",
  a:"(i) Number of shared pairs $="+m[3]+"$\n(ii) The bond between the atoms is a "+m[1]+" covalent bond"+(m[0]=="CO_2"||m[0]=="NH_3"||m[0]=="H_2O"||m[0]=="CH_4"?" (each bond is "+(m[0]=="CO_2"?"double":"single")+")":"")+".\n(iii) Lone pairs: "+m[2]}});
G(ABS,"ph5","n",3,1,function(u){var v=u.shuf([1,2,3,4,5,6,8,9,10,11,12,13]);var a=v.filter(function(x){return x<7})[0],b=v.filter(function(x){return x>7})[0],c=v.filter(function(x){return x!=a&&x!=b})[0],L0=u.shuf([["A",a],["B",b],["C",c]]),L=L0.map(function(x,i){return["ABC"[i],x[1]]});/* the letters follow the printed order */
 function key(L){var acids=L.filter(function(x){return x[1]<7}),bases=L.filter(function(x){return x[1]>7}),sa=acids.slice().sort(function(p,q){return p[1]-q[1]})[0],sb=bases.slice().sort(function(p,q){return q[1]-p[1]})[0];
  return"(i) A solution is acidic if its pH is below 7 and basic if it is above 7.\nAcidic: "+acids.map(function(x){return x[0]}).join(", ")+"; basic: "+bases.map(function(x){return x[0]}).join(", ")+"\n(ii) The most strongly acidic has the lowest pH: solution "+sa[0]+" (pH "+sa[1]+")\n(iii) The most strongly basic has the highest pH: solution "+sb[0]+" (pH "+sb[1]+")"}
 return{q:"Three solutions $A$, $B$ and $C$ have pH values of "+L.map(function(x){return x[1]}).join(", ")+" respectively. (i) Which of them are acidic and which are basic? (ii) Which one is the most strongly acidic? (iii) Which one is the most strongly basic?",a:key(L),old:key(L0)}});
G(MET,"rs5","n",3,2,function(u){var pool=RS.filter(function(x){return/^(Mg|Al|Zn|Fe|Cu|Ag)$/.test(x[0])}),three=u.shuf(pool).slice(0,3).sort(function(a,b){return idx(a[1])-idx(b[1])});
 need(three.some(function(x){return/^(Mg|Al|Zn|Fe)$/.test(x[0])})&&three.some(function(x){return/^(Cu|Ag)$/.test(x[0])}));
 var abovecu=three.filter(function(x){return/^(Mg|Al|Zn|Fe)$/.test(x[0])}),noh=three.filter(function(x){return/^(Cu|Ag)$/.test(x[0])});
 return{q:"The metals "+u.shuf(three).map(function(x){return x[1]}).join(", ")+" are considered. Using the reactivity series, (i) arrange them in the decreasing order of reactivity, (ii) state which of them will not react with dilute hydrochloric acid, (iii) state which of them will displace copper from copper sulphate solution.",
  a:"(i) "+three.map(function(x){return x[1]}).join(" > ")+"\n(ii) The metals below hydrogen in the series do not liberate hydrogen from dilute acid: "+noh.map(function(x){return x[1]}).join(", ")+"\n(iii) Metals above copper in the series displace it: "+abovecu.map(function(x){return x[1]}).join(", ")}});
G(ORG,"og6","n",4,2,function(u){var n=u.int(2,6),k=u.pick(["alkane","alkene","alkyne"]),h=k=="alkane"?2*n+2:k=="alkene"?2*n:2*n-2,b=k=="alkane"?3*n+1:k=="alkene"?3*n:3*n-1,sfx=k=="alkane"?"ane":k=="alkene"?"ene":"yne",gen=k=="alkane"?"C_nH_{2n+2}":k=="alkene"?"C_nH_{2n}":"C_nH_{2n-2}";
 return{q:"A hydrocarbon of the "+k+" series has "+n+" carbon atoms in its molecule. Write (i) the general formula of the series, (ii) the molecular formula, (iii) the IUPAC name, (iv) the effect, if any, of shaking it with bromine water.",
  a:"(i) "+mr(gen)+"\n(ii) For $n="+n+"$: "+mr(cf(n,h))+"\n(iii) "+PRE[n]+sfx+"\n(iv) "+(k=="alkane"?"It is a saturated hydrocarbon, so there is no reaction and the bromine water is not decolourised.":"It is an unsaturated hydrocarbon, so it reacts with bromine; the reddish-brown colour of bromine water disappears (it is decolourised).")}});

/* quality controls: plain "plug the numbers in" fillers and long one-mark calculations are used only if nothing better is left; and no paper gets a pile of one kind */
B.tagRe(S,/^(mc1[6-9]|mc2\d|gl\d|gl\dp|(mc5|ab3|hc3|am3|ni3|su3)m)$/,{fb:1});
B.gcap(S,{stoich:2,mole:3,comb:1,ore:1,gas:1,formula:2,balance:2,trend:2,phg:2,rsg:2,orgc:3,atoms:3,bond:4,prop:1});
B.tagRe(S,/^(mc5|mc5b|mc5s|ab1|ab2|ab3s|hc[123]s?|am[123]s?|ni[123]s?|su[123]s?)$/,{g:"stoich"});
B.tagRe(S,/^(mc1|mc2|mc8|mc9|mc1[0-5]|mc1[6-9]|mc2\d)$/,{g:"mole"});
B.tagRe(S,/^(or3|or6|or7)$/,{g:"comb"});B.tagRe(S,/^(me[1-5])$/,{g:"ore"});B.tagRe(S,/^(mc6|mc7|gl\d|gl\dp)$/,{g:"gas"});
B.tagRe(S,/^fn\d$/,{g:"formula"});B.tagRe(S,/^bl\d$/,{g:"balance"});B.tagRe(S,/^tr\d[a-z]?$/,{g:"trend"});B.tagRe(S,/^ph\d$/,{g:"phg"});B.tagRe(S,/^rs\d$/,{g:"rsg"});
B.tagRe(S,/^(og\d|or[1245]|or8)$/,{g:"orgc"});B.tagRe(S,/^pt\d$/,{g:"atoms"});B.tagRe(S,/^(cb\d|sp\d)$/,{g:"bond"});
B.cw(S,{"Periodic Table and Periodicity":8,"Chemical Bonding":7,"Acids, Bases and Salts":8,"Mole Concept and Stoichiometry":10,"Metallurgy":6,"Study of Compounds: Hydrogen Chloride":4,"Study of Compounds: Ammonia":4,"Study of Compounds: Nitric Acid":4,"Study of Compounds: Sulphuric Acid":4,"Organic Chemistry":9});
})();
