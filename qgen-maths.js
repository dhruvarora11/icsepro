/* ICSE Pro: Mathematics question makers (ICSE Class 10 syllabus only). Every question is composed from random numbers at the moment it is asked. */
(function(){
"use strict";
var B=QGEN,T=B.T,S="Mathematics";
function G(c,id,t,m,d,fn){B.gen(S,c,id,t,m,d,fn)}
/* three different wrong numbers near v, formatted by f */
function dn(u,v,f){var seen={},out=[],big=Math.abs(v)>=60,isI=Number.isInteger(v),i,c;
 if(big)c=u.shuf([1.1,.9,1.25,.8,1.5,.75,2,.5,1.2,.95,1.05,.6]).map(function(k){var x=v*k;return isI?Math.round(x):Math.round(x*100)/100});
 else c=u.shuf([v+1,v-1,v+2,v-2,v*2,v+3,v-3,-v,v+4,v-4,v/2,v*3]);
 seen[f(v)]=1;for(i=0;i<c.length&&out.length<3;i++){if(!isFinite(c[i])||(isI&&!Number.isInteger(c[i])))continue;var s=f(c[i]);if(!seen[s]){seen[s]=1;out.push(s)}}
 var k=2;while(out.length<3){var s2=f(v+k++);if(!seen[s2]){seen[s2]=1;out.push(s2)}}return out}
function ck(c,id){if(!c)throw new Error("check failed: "+id)}

/* ================= GST ================= */
var ITEM=["a washing machine","a pair of shoes","a school bag","a mobile phone","a refrigerator","a study table","a microwave oven","a cricket bat","a printer"];
G("GST","gst1","n",3,0,function(u){var p=u.int(1,60)*200,r=u.pick([5,12,18,28]),g=p*r/100;
 return{q:`A shopkeeper sells ${u.pick(ITEM)} for ${u.rs(p)} (before tax). The rate of GST is ${r}% and the sale is within the same state. Find (i) the GST charged, (ii) the CGST and the SGST, (iii) the total amount the customer pays.`,
 a:`(i) GST = ${r}% of ${u.rs(p)} = ${u.rs(g)}\n(ii) CGST = SGST = ${u.rs(g/2)} each (${r/2}% each)\n(iii) Total amount = ${u.rs(p)} + ${u.rs(g)} = ${u.rs(p+g)}`}});
G("GST","gst2","n",4,1,function(u){var a=u.int(2,20)*1000,b=a+u.int(1,12)*1000,r=u.pick([5,12,18,28]),i=a*r/100,o=b*r/100,pay=o-i;
 return{q:`A dealer buys goods worth ${u.rs(a)} and sells them within the same state for ${u.rs(b)}. The rate of GST is ${r}% on both the purchase and the sale. Find (i) the input tax, (ii) the output tax, (iii) the GST payable by the dealer to the government, (iv) the CGST and the SGST payable.`,
 a:`(i) Input tax = ${r}% of ${u.rs(a)} = ${u.rs(i)}\n(ii) Output tax = ${r}% of ${u.rs(b)} = ${u.rs(o)}\n(iii) GST payable = Output tax − Input tax = ${u.rs(o)} − ${u.rs(i)} = ${u.rs(pay)}\n(iv) CGST payable = SGST payable = ${u.rs(pay/2)} each`}});
G("GST","gst3","n",3,1,function(u){var p=u.int(2,40)*500,r=u.pick([12,18,28]),g=p*r/100;
 return{q:`A dealer sells goods worth ${u.rs(p)} to a dealer in another state. The rate of GST is ${r}%. Name the tax charged and find (i) its amount, (ii) the total invoice value.`,
 a:`The sale is inter-state, so IGST is charged.\n(i) IGST = ${r}% of ${u.rs(p)} = ${u.rs(g)}\n(ii) Invoice value = ${u.rs(p)} + ${u.rs(g)} = ${u.rs(p+g)}`}});
G("GST","gst4","n",3,2,function(u){var p=u.int(2,50)*100,r=u.pick([5,12,18,28]),tot=p*(100+r)/100;
 return{q:`The bill for ${u.pick(ITEM)} shows a total of ${u.rs(tot)} including GST at ${r}% (intra-state sale). Find (i) the price before GST, (ii) the CGST, (iii) the SGST.`,
 a:T`(i) Let the price before GST be ₹100. Then the bill is ₹${100+r}.\nPrice before GST $= ${u.rs(tot)}\times\frac{100}{${100+r}} = ${u.rs(p)}$\n(ii) GST $= ${u.rs(tot)} - ${u.rs(p)} = ${u.rs(tot-p)}$, so CGST $= ${u.rs((tot-p)/2)}$\n(iii) SGST $= ${u.rs((tot-p)/2)}$`}});
G("GST","gst5","mcq",1,0,function(u){var p=u.int(1,40)*100,r=u.pick([5,12,18,28]),g=p*r/100;return{q:`The GST on an article priced ${u.rs(p)} at the rate of ${r}% is`,a:u.rs(g),w:dn(u,g,function(x){return u.rs(x)})}});
G("GST","gst6","mcq",1,0,function(u){var r=u.pick([6,12,18,28]);return{q:`For an intra-state sale taxed at ${r}% GST, the rate of CGST is`,a:(r/2)+"%",w:[r+"%",(r*2)+"%",(r/4)+"%"],y:QGEN.why(function(x){return x+"%"},[[r,"This is the whole GST rate. CGST is half of it."],[r*2,"You get this if you double the rate. CGST is half of the GST rate."],[r/4,"You get this if you halve the rate twice. CGST is half of the GST rate."]],r/2)}});

/* ================= Banking (Recurring Deposit) ================= */
var RD="Banking (Recurring Deposit)";
G(RD,"rd1","n",3,0,function(u){var P=u.int(2,25)*100,n=u.pick([8,12,15,24]),r=u.pick([5,6,7,8,9,10]),I=P*n*(n+1)*r/2400;
 return{q:`Mr. Sharma deposits ${u.rs(P)} per month in a recurring deposit account for ${n} months at ${r}% per annum simple interest. Find (i) the interest he earns, (ii) the maturity value.`,
 a:T`(i) Interest $= P\times\frac{n(n+1)}{2\times 12}\times\frac{r}{100} = ${P}\times\frac{${n}\times${n+1}}{24}\times\frac{${r}}{100} = ${u.rs(I)}$\n(ii) Total deposit $= ${P}\times ${n} = ${u.rs(P*n)}$\nMaturity value $= ${u.rs(P*n)} + ${u.rs(I)} = ${u.rs(P*n+I)}$`}});
G(RD,"rd2","n",4,1,function(u){var P,n,r,I,k=0;do{P=u.int(2,25)*100;n=u.pick([8,12,15,24]);r=u.pick([5,6,7,8,9,10]);I=P*n*(n+1)*r/2400;k++}while(Math.abs(I*100-Math.round(I*100))>1e-6&&k<80);
 return{q:`A man deposits ${u.rs(P)} every month for ${n} months in a recurring deposit account. At the end of the period he gets ${u.rs(I)} as interest. Find (i) the total amount he deposited, (ii) the rate of interest per annum, (iii) the maturity value.`,
 a:T`(i) Total deposit $= ${P}\times ${n} = ${u.rs(P*n)}$\n(ii) $I = P\times\frac{n(n+1)}{24}\times\frac{r}{100}$, so $${I} = ${P}\times\frac{${n*(n+1)}}{24}\times\frac{r}{100}$, which gives $r = ${r}\%$ per annum\n(iii) Maturity value $= ${u.rs(P*n)} + ${u.rs(I)} = ${u.rs(P*n+I)}$`}});
G(RD,"rd3","n",4,2,function(u){var n=u.pick([8,12,15,24]),r=u.pick([5,6,8,10]),P=u.int(2,20)*100,I=P*n*(n+1)*r/2400,MV=P*n+I;
 return{q:`A recurring deposit account is held for ${n} months at ${r}% per annum. The maturity value is ${u.rs(MV)}. Find (i) the monthly instalment, (ii) the total interest earned.`,
 a:T`Let the monthly instalment be ₹$P$.\nMaturity value $= Pn + P\times\frac{n(n+1)}{24}\times\frac{r}{100}$\n$${MV} = ${n}P + P\times\frac{${n*(n+1)}}{24}\times\frac{${r}}{100} = P\left(${n} + ${u.n(n*(n+1)*r/2400,4)}\right) = ${u.n(n+n*(n+1)*r/2400,4)}P$\n(i) $P = ${P}$, so the monthly instalment is ${u.rs(P)}.\n(ii) Interest $= ${u.rs(MV)} - ${P}\times ${n} = ${u.rs(I)}$`}});
G(RD,"rd4","mcq",1,1,function(u){var P=u.int(1,10)*100,n=u.pick([12,24]),r=u.pick([6,8,10]),I=P*n*(n+1)*r/2400;return{q:`The interest on a recurring deposit of ${u.rs(P)} per month for ${n} months at ${r}% per annum is`,a:u.rs(I),w:dn(u,I,function(x){return u.rs(x)})}});

/* ================= Shares and Dividends ================= */
var SH="Shares and Dividends";
G(SH,"sh1","n",3,1,function(u){var N=u.pick([10,50,100]),d=u.pick([5,10,20,25]).valueOf(),prem=u.p(.5),mv=N+(prem?1:-1)*Math.round(N*u.pick([.1,.2,.25,.5])),cnt=u.pick([20,40,50,80,100,150,200]),inv=cnt*mv,r=u.pick([5,8,10,12,15]),inc=cnt*N*r/100;
 return{q:`A man invests ${u.rs(inv)} in shares of nominal value ${u.rs(N)} each, available at ${u.rs(mv)} each (${mv>N?"at a premium":"at a discount"}). The company pays a dividend of ${r}%. Find (i) the number of shares he buys, (ii) his annual income.`,
 a:T`(i) Number of shares $= \frac{${inv}}{${mv}} = ${cnt}$\n(ii) Dividend on one share $= ${r}\%\text{ of }${N} = ${u.rs(N*r/100)}$\nAnnual income $= ${cnt}\times ${N*r/100} = ${u.rs(inc)}$`}});
G(SH,"sh2","n",4,2,function(u){var N=u.pick([10,50,100]),mv=N+u.pick([-1,1])*Math.round(N*u.pick([.1,.2,.25])),cnt=u.pick([50,100,200,250,400]),r=u.pick([6,8,10,12]),inv=cnt*mv,inc=cnt*N*r/100,ret=inc/inv*100;
 return{q:`A man buys ${cnt} shares of nominal value ${u.rs(N)} at ${u.rs(mv)} each. The rate of dividend is ${r}%. Find (i) the sum he invests, (ii) his annual income from the dividend, (iii) the percentage return on his investment (correct to 2 decimal places).`,
 a:T`(i) Investment $= ${cnt}\times ${mv} = ${u.rs(inv)}$\n(ii) Income $= ${cnt}\times ${N}\times\frac{${r}}{100} = ${u.rs(inc)}$\n(iii) Return $= \frac{${inc}}{${inv}}\times 100 = ${u.n(ret,2)}\%$`}});
G(SH,"sh3","n",4,3,function(u){var N=100,mv1=u.pick([120,125,150,80,75,90]),r1=u.pick([8,10,12]),mv2=u.pick([160,200,50,60,110]),r2=u.pick([10,12,15,20]),amt=u.pick([30000,60000,120000]),
 ret1=r1*N/mv1,ret2=r2*N/mv2,ok=Math.abs(ret1-ret2)>.2;if(!ok){mv2=mv2+40;ret2=r2*N/mv2}
 return{q:`Which is the better investment: ${r1}% shares of face value ${u.rs(N)} at ${u.rs(mv1)}, or ${r2}% shares of face value ${u.rs(N)} at ${u.rs(mv2)}? Find the return on each (correct to 2 decimal places) and compare.`,
 a:T`Return on the first $= \frac{${r1}\times ${N}}{${mv1}} = ${u.n(ret1,2)}\%$\nReturn on the second $= \frac{${r2}\times ${N}}{${mv2}} = ${u.n(ret2,2)}\%$\nThe ${ret1>ret2?"first":"second"} investment is better, because it gives the higher return.`}});
G(SH,"sh4","n",2,0,function(u){var N=u.pick([10,50,100]),cnt=u.pick([20,50,100,200,500]),r=u.pick([5,8,10,12]);
 return{q:`Find the annual dividend on ${cnt} shares of nominal value ${u.rs(N)} when the rate of dividend is ${r}%.`,a:T`Dividend $= ${cnt}\times ${N}\times\frac{${r}}{100} = ${u.rs(cnt*N*r/100)}$`}});
G(SH,"sh5","mcq",1,1,function(u){var N=100,mv=u.pick([125,80,200,50]),r=u.pick([5,10,12]),ret=r*N/mv;return{q:`A ${r}% share of nominal value ₹100 is bought at ₹${mv}. The percentage return on the investment is`,a:u.n(ret,2)+"%",w:dn(u,ret,function(x){return u.n(x,2)+"%"}),y:QGEN.why(function(x){return u.n(x,2)+"%"},[[r,"This is the dividend rate. It is worked out on the nominal value, not on the price paid."]],ret)}});

/* ================= Linear Inequations ================= */
var LI="Linear Inequations";
function setTxt(a){return a.length?"\\{"+a.join(",\\ ")+"\\}":"\\{\\ \\}"}
G(LI,"li1","n",3,1,function(u){var dom=u.pick([["N","natural numbers",1],["W","whole numbers",0],["Z","integers",-99]]),a=u.pick([2,3,4,5]),hi=dom[2]==-99?u.int(-2,5):u.int(2,6),b=u.pick([-5,-4,-3,-2,-1,1,2,3,4,5]),cmp=u.pick(["<","\\le"]),rhs=a*hi+b,lim=cmp=="<"?hi-1:hi,vals=[],i;
 if(dom[2]==-99){for(i=lim-3;i<=lim;i++)vals.push(i)}else{for(i=dom[2];i<=lim;i++)vals.push(i)}
 var setS=dom[2]==-99?"\\{\\dots,\\ "+vals.join(",\\ ")+"\\}":setTxt(vals),pts=vals.map(function(x){return{x:x}}),g={type:"numberline",min:vals[0]-1,max:vals[vals.length-1]+1,points:pts};
 return{q:T`Solve the inequation $${u.poly([a,b],"x")} ${cmp} ${rhs}$, where $x\in ${dom[0]}$ (${dom[1]}). Write the solution set and represent it on a number line.`,
 a:T`$${u.poly([a,b],"x")} ${cmp} ${rhs}$\n$${a}x ${cmp} ${rhs-b}$\n$x ${cmp} ${hi}$\nSince $x\in ${dom[0]}$, the solution set is $${setS}$.\n\`\`\`graph\n${JSON.stringify(g)}\n\`\`\``}});
G(LI,"li2","n",4,2,function(u){var a=u.pick([2,3,4]),x1=u.int(-4,0),x2=x1+u.int(3,6),b=u.int(-4,4),sL=u.pick(["<","\\le"]),sR=u.pick(["<","\\le"]),L=a*x1+b,R=a*x2+b,dom=u.pick(["Z","R","N"]),
 ints=[],i,lo=x1+(sL=="<"?1:0),hi=x2-(sR=="<"?1:0);for(i=lo;i<=hi;i++){if(dom=="N"&&i<1)continue;ints.push(i)}
 if(!ints.length&&dom!="R")throw new Error("empty");
 var inq=L+" "+sL+" "+u.poly([a,b],"x")+" "+sR+" "+R,g;
 if(dom=="R")g={type:"numberline",min:x1-2,max:x2+2,segs:[{a:x1,b:x2,ao:sL=="<",bo:sR=="<"}]};else g={type:"numberline",min:x1-2,max:x2+2,points:ints.map(function(x){return{x:x}})};
 return{q:T`Solve the inequation $${inq}$, where $x\in ${dom}$. Represent the solution on a number line.`,
 a:T`${b<0?"Add "+(-b):"Subtract "+b} ${b<0?"to":"from"} every part: $${L-b} ${sL} ${a}x ${sR} ${R-b}$\nDivide by ${a}: $${x1} ${sL} x ${sR} ${x2}$\n${dom=="R"?"Solution set: $\\{x : x\\in R,\\ "+x1+" "+sL+" x "+sR+" "+x2+"\\}$":"Solution set $= "+setTxt(ints)+"$"}\n\`\`\`graph\n${JSON.stringify(g)}\n\`\`\``}});
G(LI,"li3","n",3,2,function(u){var c=u.int(1,8),m=u.pick([2,3,4]),x0=u.int(-3,4),R=c-m*x0;
 return{q:T`Solve $${c}-${m}x \ge ${R}$, where $x\in Z$. Write the solution set.`,
 a:T`$${c}-${m}x \ge ${R}$\n$-${m}x \ge ${R-c}$\nDivide by $-${m}$ and reverse the sign: $x \le ${x0}$\nSolution set $= \{\dots,\ ${x0-2},\ ${x0-1},\ ${x0}\}$`}});

/* ================= Quadratic Equations ================= */
var QE="Quadratic Equations";
G(QE,"qe1","n",3,1,function(u){var m=u.pick([1,1,2,3]),n=u.pick([1,1,2]),p=u.pick([-6,-5,-4,-3,-2,-1,1,2,3,4,5,6]),q=u.pick([-6,-5,-4,-3,-2,-1,1,2,3,4,5,6]);
 if(m==n&&p==q)q=p+1||2;var A2=m*n,B2=m*q+n*p,C2=p*q,eq=u.poly([A2,B2,C2],"x"),f=function(m,p){return(m==1?"":m)+"x"+(p<0?"-":"+")+Math.abs(p)};
 var r1=u.fr(-p,m),r2=u.fr(-q,n);
 return{q:T`Solve the quadratic equation $${eq}=0$ by factorisation.`,a:T`$${eq}=0$\n$(${f(m,p)})(${f(n,q)})=0$\n$${f(m,p)}=0$ or $${f(n,q)}=0$\n$x=${r1}$ or $x=${r2}$`}});
G(QE,"qe2","n",4,2,function(u){var a=u.pick([1,1,2,3]),b=u.int(-9,9),c=u.int(-6,-1),D=b*b-4*a*c;if(D==0||Math.sqrt(D)%1===0)throw new Error("perfect square");
 var s=Math.sqrt(D),x1=(-b+s)/(2*a),x2=(-b-s)/(2*a),eq=u.poly([a,b,c],"x");
 return{q:T`Solve $${eq}=0$ using the quadratic formula. Give the roots correct to 2 decimal places.`,
 a:T`$a=${a},\ b=${b},\ c=${c}$\n$D=b^2-4ac=${b*b}-(${4*a*c})=${D}$\n$x=\frac{-b\pm\sqrt{D}}{2a}=\frac{${-b}\pm\sqrt{${D}}}{${2*a}}$, and $\sqrt{${D}}=${u.n(s,3)}$\n$x=${u.n(x1,2)}$ or $x=${u.n(x2,2)}$`}});
G(QE,"qe3","n",3,2,function(u){var s=u.int(1,6),a=u.pick([1,2,3,4,9]),c=u.pick([1,4,9,16].filter(function(c){return Math.sqrt(a*c)%1===0})),t=Math.sqrt(a*c);if(t%1!==0)throw new Error("no");
 var k=2*t;return{q:T`Find the values of $k$ for which the equation $${a==1?"":a}x^2+kx+${c}=0$ has equal roots.`,
 a:T`For equal roots, $D=0$: $k^2-4\times ${a}\times ${c}=0$\n$k^2=${4*a*c}$\n$k=\pm ${k}$`}});
G(QE,"qe4","n",4,2,function(u){var b=u.int(3,12),d=u.int(1,6),A3=b*(b+d);
 return{q:T`The length of a rectangular field is ${d} m more than its breadth, and its area is ${A3} m$^2$. Find the length and the breadth of the field.`,
 a:T`Let the breadth be $x$ m. Then the length is $(x+${d})$ m.\n$x(x+${d})=${A3}$, so $x^2+${d}x-${A3}=0$\n$(x+${b+d})(x-${b})=0$\n$x=${b}$ (the other value $-${b+d}$ is rejected because a length cannot be negative)\nBreadth $=${b}$ m and length $=${b+d}$ m`}});
G(QE,"qe5","n",4,2,function(u){var n=u.int(3,12),P=n*(n+1);
 return{q:T`The product of two consecutive positive integers is ${P}. Form a quadratic equation and solve it to find the integers.`,
 a:T`Let the integers be $x$ and $x+1$. Then $x(x+1)=${P}$, so $x^2+x-${P}=0$\n$(x+${n+1})(x-${n})=0$\n$x=${n}$ (rejecting $-${n+1}$)\nThe integers are ${n} and ${n+1}.`}});
G(QE,"qe6","mcq",1,1,function(u){var p=u.int(1,6),q=u.int(1,6),s=p+q,pr=p*q;return{q:T`The sum of the roots of $x^2-${s}x+${pr}=0$ is`,a:String(s),w:dn(u,s,String),y:QGEN.why(String,[[-s,"You get this if you miss a sign. The sum of the roots is −b/a."],[pr,"This is the product of the roots, not the sum."]],s)}});
G(QE,"qe7","mcq",1,1,function(u){var kind=u.pick([["real and distinct",1,-3,0],["equal",1,-4,4],["not real",1,2,5]]),b=kind[2],c=kind[3];return{q:T`The nature of the roots of $x^2${b<0?"-":"+"}${Math.abs(b)}x+${c}=0$ is`,a:kind[0],w:["real and distinct","equal","not real","rational and unequal"].filter(function(z){return z!=kind[0]}).slice(0,3),fair:kind[1]==1&&b==-3?["rational and unequal"]:[],y:{"real and distinct":"The roots are real and distinct only when $b^2-4ac$ is more than 0.","equal":"The roots are equal only when $b^2-4ac$ is 0.","not real":"The roots are not real only when $b^2-4ac$ is less than 0.","rational and unequal":b==-3?"":"The roots are unequal only when $b^2-4ac$ is more than 0."}}});

/* ================= Ratio and Proportion ================= */
var RP="Ratio and Proportion";
G(RP,"rp1","n",3,1,function(u){var a=u.pick([2,3,4,5,6,8]),k=u.int(2,7),b=a*k*k,x=a*k;
 return{q:T`Find the mean proportional between ${a} and ${b}.`,a:T`Let the mean proportional be $x$. Then ${a} : $x$ = $x$ : ${b}\n$x^2=${a}\times ${b}=${a*b}$\n$x=\sqrt{${a*b}}=${x}$`}});
G(RP,"rp2","n",3,1,function(u){var a=u.int(2,9),b=a+u.int(1,5),c=u.int(2,6),d=u.int(1,5),p=u.int(1,3),q=u.int(1,3),r=u.int(1,3),s=u.int(1,3);
 if(p*s==q*r)throw new Error("same ratio");var num=p*a+q*b,den=r*a+s*b,g=u.gcd(num,den);
 return{q:T`If $x : y = ${a} : ${b}$, find the value of $(${p==1?"":p}x+${q==1?"":q}y) : (${r==1?"":r}x+${s==1?"":s}y)$.`,
 a:T`Let $x=${a}k$ and $y=${b}k$.\n$\frac{${p==1?"":p}x+${q==1?"":q}y}{${r==1?"":r}x+${s==1?"":s}y}=\frac{${p*a}k+${q*b}k}{${r*a}k+${s*b}k}=\frac{${num}}{${den}}${g>1?"=\\frac{"+num/g+"}{"+den/g+"}":""}$\nThe required ratio is ${num/g} : ${den/g}.`}});
G(RP,"rp3","n",3,2,function(u){var p=u.pick([2,3,4]),b=u.pick([6,8,9,12,15]),a=u.pick([2,3,4,6]),third=b*b/a;if(third%1!==0)throw new Error("not integer");
 return{q:T`Find the third proportional to ${a} and ${b}.`,a:T`Let the third proportional be $x$. Then ${a} : ${b} = ${b} : $x$\n$x=\frac{${b}\times ${b}}{${a}}=${third}$`}});
G(RP,"rp4","n",4,3,function(u){var k=u.pick([2,3,4,5]),a=2*k*u.int(1,4),x=a*(k*k+1)/(2*k);
 return{q:T`Using properties of proportion, solve for $x$: $\dfrac{\sqrt{x+${a}}+\sqrt{x-${a}}}{\sqrt{x+${a}}-\sqrt{x-${a}}}=${k}$`,
 a:T`By componendo and dividendo: $\frac{\sqrt{x+${a}}}{\sqrt{x-${a}}}=\frac{${k}+1}{${k}-1}=\frac{${k+1}}{${k-1}}$\nSquaring: $\frac{x+${a}}{x-${a}}=\frac{${(k+1)*(k+1)}}{${(k-1)*(k-1)}}$\nBy componendo and dividendo again: $\frac{2x}{2\times ${a}}=\frac{${(k+1)*(k+1)+(k-1)*(k-1)}}{${(k+1)*(k+1)-(k-1)*(k-1)}}=\frac{${k*k+1}}{${2*k}}$\n$x=${a}\times\frac{${k*k+1}}{${2*k}}=${x}$`}});
G(RP,"rp5","mcq",1,1,function(u){var a=u.pick([2,3,4,5]),k=u.int(2,6),b=a*k*k;return{q:`The mean proportional between ${a} and ${b} is`,a:String(a*k),w:dn(u,a*k,String),y:QGEN.why(String,[[(a+b)/2,"This is the average of the two numbers. The mean proportional is the square root of their product."]],a*k)}});
G(RP,"rp6","mcq",1,0,function(u){var p=u.pick([2,3,4,5,7]),q=p+u.pick([1,2,3]);return{q:`If a : b = ${p} : ${q}, then ${q}a is equal to`,a:`${p}b`,w:[`${q}b`,`${p}a`,`${p+q}b`]}});

/* ================= Factorisation of Polynomials ================= */
var FP="Factorisation of Polynomials";
function ev(c,x){var s=0,i;for(i=0;i<c.length;i++)s=s*x+c[i];return s}
G(FP,"fp1","n",3,0,function(u){var c=[u.pick([1,2,3]),u.int(-6,6),u.int(-6,6),u.int(-9,9)],a=u.pick([-3,-2,-1,1,2,3]),R=ev(c,a),f=u.poly(c,"x");
 return{q:T`Find the remainder when $${f}$ is divided by $(x${a<0?"+":"-"}${Math.abs(a)})$.`,a:T`By the Remainder Theorem, the remainder is $f(${a})$.\n$f(${a})=${c.map(function(k,i){return"("+k+")("+a+")^{"+(3-i)+"}"}).slice(0,3).join("+")}+(${c[3]})=${R}$\nRemainder $=${R}$`}});
G(FP,"fp2","n",3,1,function(u){var a=u.pick([-3,-2,-1,1,2,3]),p=u.int(-5,5),q=u.int(-6,6),k=-(a*a*a+p*a*a+q)/a;if(k%1!==0||k==0)throw new Error("k");
 var f=u.poly([1,p,k,q],"x").replace("k","k"),sh=`x^{3}${p?(p<0?"-":"+")+(Math.abs(p)==1?"":Math.abs(p))+"x^{2}":""}+kx${q?(q<0?"-":"+")+Math.abs(q):""}`;
 return{q:T`Find the value of $k$ if $(x${a<0?"+":"-"}${Math.abs(a)})$ is a factor of $${sh}$.`,a:T`Since $(x${a<0?"+":"-"}${Math.abs(a)})$ is a factor, $f(${a})=0$.\n$(${a})^3+(${p})(${a})^2+k(${a})+(${q})=0$\n$${a*a*a+p*a*a+q} ${a<0?"-":"+"} ${Math.abs(a)==1?"":Math.abs(a)}k=0$, so $${a==1?"":a==-1?"-":a}k=${-(a*a*a+p*a*a+q)}$\n$k=${k}$`}});
G(FP,"fp3","n",4,2,function(u){var r=u.shuf([-3,-2,-1,1,2,3,4]).slice(0,3),c=[1,-(r[0]+r[1]+r[2]),r[0]*r[1]+r[1]*r[2]+r[0]*r[2],-r[0]*r[1]*r[2]],f=u.poly(c,"x"),
 fac=function(x){return"(x"+(x<0?"+":"-")+Math.abs(x)+")"};
 return{q:T`Using the Factor Theorem, factorise $${f}$ completely.`,
 a:T`Let $f(x)=${f}$.\n$f(${r[0]})=(${r[0]})^3+(${c[1]})(${r[0]})^2+(${c[2]})(${r[0]})+(${c[3]})=0$, so $${fac(r[0])}$ is a factor.\nDividing $f(x)$ by $${fac(r[0])}$ gives the quotient $${u.poly([1,c[1]+r[0],c[2]+r[0]*(c[1]+r[0])],"x")}$.\nThis quadratic factorises as $${fac(r[1])}${fac(r[2])}$.\nHence $f(x)=${fac(r[0])}${fac(r[1])}${fac(r[2])}$`}});
G(FP,"fp4","n",4,3,function(u){var a=u.pick([1,2]),b=a+u.pick([1,2,3]),p=u.pick([-4,-3,-2,-1,1,2,3,4]),q=u.pick([-4,-3,-2,-1,1,2,3,4]),c0=u.int(-5,5),Ra=ev([1,p,q,c0],a),Rb=ev([1,p,q,c0],b);
 return{q:T`The polynomial $x^3+px^2+qx${c0<0?"-":"+"}${Math.abs(c0)}$ leaves remainders ${Ra} and ${Rb} when divided by $(x-${a})$ and $(x-${b})$ respectively. Find the values of $p$ and $q$.`,
 a:T`$f(${a})=${Ra}$: $${a*a*a}+${a*a}p+${a}q${c0<0?"-":"+"}${Math.abs(c0)}=${Ra}$, so $${a*a}p+${a}q=${Ra-a*a*a-c0}$ ... (1)\n$f(${b})=${Rb}$: $${b*b*b}+${b*b}p+${b}q${c0<0?"-":"+"}${Math.abs(c0)}=${Rb}$, so $${b*b}p+${b}q=${Rb-b*b*b-c0}$ ... (2)\nSolving (1) and (2): $p=${p}$ and $q=${q}$`}});
G(FP,"fp5","mcq",1,1,function(u){var a=u.pick([1,2,3,-1,-2]),c=[1,u.int(-3,3),u.int(-3,3),u.int(-5,5)],R=ev(c,a);return{q:T`The remainder when $${u.poly(c,"x")}$ is divided by $(x${a<0?"+":"-"}${Math.abs(a)})$ is`,a:String(R),w:dn(u,R,String),y:QGEN.why(String,[[ev(c,-a),"You get this if you put x = "+(-a)+" instead of x = "+a+"."]],R)}});

/* ================= Matrices ================= */
var MX="Matrices";
function mat(m){return"\\begin{bmatrix}"+m[0][0]+"&"+m[0][1]+"\\\\"+m[1][0]+"&"+m[1][1]+"\\end{bmatrix}"}
function rm(u,lo,hi){return[[u.int(lo,hi),u.int(lo,hi)],[u.int(lo,hi),u.int(lo,hi)]]}
function mm(A,B){return[[A[0][0]*B[0][0]+A[0][1]*B[1][0],A[0][0]*B[0][1]+A[0][1]*B[1][1]],[A[1][0]*B[0][0]+A[1][1]*B[1][0],A[1][0]*B[0][1]+A[1][1]*B[1][1]]]}
function ma(A,B,s,t){return[[s*A[0][0]+t*B[0][0],s*A[0][1]+t*B[0][1]],[s*A[1][0]+t*B[1][0],s*A[1][1]+t*B[1][1]]]}
G(MX,"mx1","n",3,0,function(u){var A1=rm(u,-4,5),B1=rm(u,-4,5),s=u.pick([2,3]),t=u.pick([1,2,3]),R=ma(A1,B1,s,-t);
 return{q:T`If $A=${mat(A1)}$ and $B=${mat(B1)}$, find $${s}A-${t==1?"":t}B$.`,a:T`$${s}A=${mat(ma(A1,A1,s,0))}$ and $${t==1?"":t}B=${mat(ma(B1,B1,t,0))}$\n$${s}A-${t==1?"":t}B=${mat(R)}$`}});
G(MX,"mx2","n",3,1,function(u){var A1=rm(u,-3,4),B1=rm(u,-3,4);
 return{q:T`If $A=${mat(A1)}$ and $B=${mat(B1)}$, find the matrix $AB$.`,a:T`$AB=${mat(mm(A1,B1))}$\nWorking: $AB=\begin{bmatrix}(${A1[0][0]})(${B1[0][0]})+(${A1[0][1]})(${B1[1][0]})&(${A1[0][0]})(${B1[0][1]})+(${A1[0][1]})(${B1[1][1]})\\(${A1[1][0]})(${B1[0][0]})+(${A1[1][1]})(${B1[1][0]})&(${A1[1][0]})(${B1[0][1]})+(${A1[1][1]})(${B1[1][1]})\end{bmatrix}$`}});
G(MX,"mx3","n",3,1,function(u){var X=rm(u,-5,6),A1=rm(u,-4,5),k=u.pick([1,2,3]),B1=ma(A1,X,k,1);
 return{q:T`Given $A=${mat(A1)}$ and $B=${mat(B1)}$, find the matrix $X$ such that $${k==1?"":k}A+X=B$.`,a:T`$X=B-${k==1?"":k}A=${mat(B1)}-${mat(ma(A1,A1,k,0))}=${mat(X)}$`}});
G(MX,"mx4","n",3,2,function(u){var x=u.int(-4,6),y=u.int(-4,6),a=u.int(1,4),b=u.int(1,4),A1=[[2*x+1,a],[b,y-3]],B1=[[1,1],[-1,2]],S2=ma(A1,B1,1,1);
 return{q:T`Find $x$ and $y$ if $${mat([["2x+1",a],[b,"y-3"]])}+${mat(B1)}=${mat(S2)}$.`,a:T`Equating the corresponding elements:\n$2x+1+1=${S2[0][0]}$, so $2x=${S2[0][0]-2}$ and $x=${x}$\n$y-3+2=${S2[1][1]}$, so $y-1=${S2[1][1]}$ and $y=${y}$`}});
G(MX,"mx5","n",4,3,function(u){var a=u.int(1,4),b=u.int(1,3),c=u.int(1,3),d=u.int(0,4),A1=[[a,b],[c,d]],p=a+d,q=-(a*d-b*c),A2=mm(A1,A1);
 return{q:T`If $A=${mat(A1)}$, find the numbers $p$ and $q$ such that $A^2=pA+qI$, where $I$ is the unit matrix of order 2.`,
 a:T`$A^2=${mat(A1)}${mat(A1)}=${mat(A2)}$\n$pA+qI=${mat([["p\\cdot"+a+"+q","p\\cdot"+b],["p\\cdot"+c,"p\\cdot"+d+"+q"]])}$\nComparing: $${b}p=${A2[0][1]}$, so $p=${p}$.\nAlso $${a}p+q=${A2[0][0]}$, so $q=${A2[0][0]}-${a*p}=${q}$\nHence $p=${p}$ and $q=${q}$`}});
G(MX,"mx6","mcq",1,0,function(u){var r=u.pick([1,2,3]),c=u.pick([1,2,3].filter(function(z){return z!=r}));return{q:`A matrix with ${r} row${r>1?"s":""} and ${c} column${c>1?"s":""} has the order`,a:`${r} × ${c}`,w:[`${c} × ${r}`,`${r} × ${r}`,`${c} × ${c}`],y:QGEN.why(String,[[c+" × "+r,"This is the wrong way round. Rows come first, then columns."]],r+" × "+c)}});

/* ================= Arithmetic and Geometric Progression ================= */
var AG="Arithmetic and Geometric Progression";
G(AG,"ag1","n",3,0,function(u){var a=u.int(-5,12),d=u.pick([-4,-3,-2,2,3,4,5,6]),n=u.int(10,30),t=a+(n-1)*d;
 return{q:T`Find the ${n}th term of the A.P. $${a},\ ${a+d},\ ${a+2*d},\ \dots$`,a:T`$a=${a}$ and $d=${d}$\n$T_n=a+(n-1)d$\n$T_{${n}}=${a}+(${n}-1)(${d})=${t}$`}});
G(AG,"ag2","n",4,1,function(u){var a=u.int(1,10),d=u.int(2,7),n=u.pick([10,12,15,20,25]),S2=n*(2*a+(n-1)*d)/2;
 return{q:T`Find the sum of the first ${n} terms of the A.P. $${a},\ ${a+d},\ ${a+2*d},\ \dots$`,a:T`$a=${a}$, $d=${d}$, $n=${n}$\n$S_n=\frac{n}{2}\left[2a+(n-1)d\right]$\n$S_{${n}}=\frac{${n}}{2}\left[2(${a})+(${n}-1)(${d})\right]=\frac{${n}}{2}\times ${2*a+(n-1)*d}=${S2}$`}});
G(AG,"ag3","n",4,2,function(u){var a=u.int(1,10),d=u.int(2,6),p=u.int(3,6),q=p+u.int(2,5),Tp=a+(p-1)*d,Tq=a+(q-1)*d;
 return{q:T`In an A.P., the ${p}th term is ${Tp} and the ${q}th term is ${Tq}. Find the first term, the common difference and the ${q+5}th term.`,a:T`$a+${p-1}d=${Tp}$ ... (1)\n$a+${q-1}d=${Tq}$ ... (2)\nSubtracting (1) from (2): $${q-p}d=${Tq-Tp}$, so $d=${d}$\nFrom (1): $a=${Tp}-${p-1}(${d})=${a}$\n$T_{${q+5}}=${a}+${q+4}(${d})=${a+(q+4)*d}$`}});
G(AG,"ag4","n",3,2,function(u){var a=u.int(1,5),d=u.pick([2,3,4]),n=u.int(8,15),S2=n*(2*a+(n-1)*d)/2;
 return{q:T`How many terms of the A.P. $${a},\ ${a+d},\ ${a+2*d},\ \dots$ must be added to get a sum of ${S2}?`,a:T`$S_n=\frac{n}{2}\left[2a+(n-1)d\right]=${S2}$\n$\frac{n}{2}\left[${2*a}+${d}(n-1)\right]=${S2}$\n$${u.poly([d,2*a-d,-2*S2],"n")}=0$\nSolving, $n=${n}$ (the negative root is rejected).`}});
G(AG,"gp1","n",3,1,function(u){var a=u.pick([1,2,3,4,5]),r=u.pick([2,3]),n=u.int(5,8),t=a*Math.pow(r,n-1);
 return{q:T`Find the ${n}th term of the G.P. $${a},\ ${a*r},\ ${a*r*r},\ \dots$`,a:T`$a=${a}$ and $r=${r}$\n$T_n=ar^{n-1}$\n$T_{${n}}=${a}\times ${r}^{${n-1}}=${t}$`}});
G(AG,"gp2","n",4,2,function(u){var a=u.pick([1,2,3,5]),r=u.pick([2,3]),n=u.int(4,7),S2=a*(Math.pow(r,n)-1)/(r-1);
 return{q:T`Find the sum of the first ${n} terms of the G.P. $${a},\ ${a*r},\ ${a*r*r},\ \dots$`,a:T`$a=${a}$, $r=${r}$ ($r>1$)\n$S_n=\frac{a(r^n-1)}{r-1}$\n$S_{${n}}=\frac{${a}(${r}^{${n}}-1)}{${r}-1}=\frac{${a}\times ${Math.pow(r,n)-1}}{${r-1}}=${S2}$`}});
G(AG,"gp3","n",3,2,function(u){var a=u.pick([2,3,4,5]),r=u.pick([2,3]),n=u.int(3,5),t1=a*r,t2=a*r*r;
 return{q:T`The second and the third terms of a G.P. are ${t1} and ${t2}. Find the common ratio, the first term and the ${n+3}th term.`,a:T`$r=\frac{T_3}{T_2}=\frac{${t2}}{${t1}}=${r}$\n$a=\frac{T_2}{r}=\frac{${t1}}{${r}}=${a}$\n$T_{${n+3}}=${a}\times ${r}^{${n+2}}=${a*Math.pow(r,n+2)}$`}});
G(AG,"ag5","mcq",1,0,function(u){var a=u.int(1,9),d=u.int(2,5),t=a+9*d;return{q:T`The 10th term of the A.P. $${a},\ ${a+d},\ ${a+2*d},\ \dots$ is`,a:String(t),w:dn(u,t,String),y:QGEN.why(String,[[a+10*d,"You get this if you add the common difference 10 times. The 10th term needs it only 9 times."],[a+8*d,"This is the 9th term."],[10*d,"You get this if you multiply the common difference by 10 and leave out the first term."]],t)}});
G(AG,"gp5","mcq",1,0,function(u){var a=u.pick([2,3,5]),r=u.pick([2,3,4]);return{q:T`The common ratio of the G.P. $${a},\ ${a*r},\ ${a*r*r},\ \dots$ is`,a:String(r),w:[String(r+1),String(r+2),String(r+3)],y:QGEN.why(String,[[a*r-a,"This is the difference between the first two terms. The ratio is one term divided by the one before it."]],r)}});
})();
(function(){
"use strict";
var B=QGEN,T=B.T,S="Mathematics";
function G(c,id,t,m,d,fn){B.gen(S,c,id,t,m,d,fn)}
function dn(u,v,f){var seen={},out=[],big=Math.abs(v)>=60,isI=Number.isInteger(v),i,c;
 if(big)c=u.shuf([1.1,.9,1.25,.8,1.5,.75,2,.5,1.2,.95,1.05,.6]).map(function(k){var x=v*k;return isI?Math.round(x):Math.round(x*100)/100});
 else c=u.shuf([v+1,v-1,v+2,v-2,v*2,v+3,v-3,-v,v+4,v-4,v/2,v*3]);
 seen[f(v)]=1;for(i=0;i<c.length&&out.length<3;i++){if(!isFinite(c[i])||(isI&&!Number.isInteger(c[i])))continue;var s=f(c[i]);if(!seen[s]){seen[s]=1;out.push(s)}}
 var k=2;while(out.length<3){var s2=f(v+k++);if(!seen[s2]){seen[s2]=1;out.push(s2)}}return out}
function pt(x,y){return"("+x+", "+y+")"}
function cf(k,v){return k==1?v:k==-1?"-"+v:k+v}
function l2(a,b){return cf(a,"x")+(b==0?"":(b<0?"-":"+")+(Math.abs(b)==1?"":Math.abs(b))+"y")}
function l3(a,b,c){return l2(a,b)+(c<0?"-":"+")+Math.abs(c)+"=0"}

/* ================= Coordinate Geometry ================= */
var CG="Coordinate Geometry";
G(CG,"cg1","n",3,1,function(u){var m=u.int(1,4),n=u.int(1,4);while(u.gcd(m,n)!=1){m=u.int(1,4);n=u.int(1,4)}var x1=u.int(-6,6),y1=u.int(-6,6),dx=u.pick([-3,-2,-1,1,2,3]),dy=u.pick([-3,-2,-1,1,2,3]),x2=x1+(m+n)*dx,y2=y1+(m+n)*dy,px=x1+m*dx,py=y1+m*dy;
 return{q:T`Find the coordinates of the point $P$ which divides the line segment joining $A${pt(x1,y1)}$ and $B${pt(x2,y2)}$ internally in the ratio $${m} : ${n}$.`.replace(/\{|\}/g,""),
 a:T`Section formula: $P=\left(\frac{mx_2+nx_1}{m+n},\ \frac{my_2+ny_1}{m+n}\right)$ with $m=${m}$, $n=${n}$\n$x=\frac{${m}(${x2})+${n}(${x1})}{${m+n}}=\frac{${m*x2+n*x1}}{${m+n}}=${px}$\n$y=\frac{${m}(${y2})+${n}(${y1})}{${m+n}}=\frac{${m*y2+n*y1}}{${m+n}}=${py}$\nSo $P=${pt(px,py)}$`}});
G(CG,"cg2","n",3,0,function(u){var x1=u.int(-8,8),y1=u.int(-8,8),mx=u.int(-5,6),my=u.int(-5,6),x2=2*mx-x1,y2=2*my-y1;
 return{q:T`The midpoint of the line segment joining $A${pt(x1,y1)}$ and $B$ is $M${pt(mx,my)}$. Find the coordinates of $B$.`.replace(/\{|\}/g,""),
 a:T`Let $B=(x,y)$. By the midpoint formula: $\frac{${x1}+x}{2}=${mx}$ and $\frac{${y1}+y}{2}=${my}$\n$${x1}+x=${2*mx}$, so $x=${x2}$\n$${y1}+y=${2*my}$, so $y=${y2}$\nSo $B=${pt(x2,y2)}$`}});
G(CG,"cg3","n",3,1,function(u){var gx=u.int(-3,5),gy=u.int(-3,5),x1=u.int(-5,5),x2=u.int(-5,5),y1=u.int(-5,5),y2=u.int(-5,5),x3=3*gx-x1-x2,y3=3*gy-y1-y2;
 if(u.p(.5))return{q:T`The vertices of a triangle $ABC$ are $A${pt(x1,y1)}$, $B${pt(x2,y2)}$ and $C${pt(x3,y3)}$. Find the coordinates of its centroid.`.replace(/\{|\}/g,""),
 a:T`Centroid $=\left(\frac{x_1+x_2+x_3}{3},\ \frac{y_1+y_2+y_3}{3}\right)$\n$=\left(\frac{${x1}+(${x2})+(${x3})}{3},\ \frac{${y1}+(${y2})+(${y3})}{3}\right)=${pt(gx,gy)}$`};
 return{q:T`The centroid of a triangle $ABC$ is $G${pt(gx,gy)}$. If $A${pt(x1,y1)}$ and $B${pt(x2,y2)}$, find the coordinates of $C$.`.replace(/\{|\}/g,""),
 a:T`Let $C=(x,y)$. Centroid: $\frac{${x1}+(${x2})+x}{3}=${gx}$ and $\frac{${y1}+(${y2})+y}{3}=${gy}$\n$${x1+x2}+x=${3*gx}$, so $x=${x3}$\n$${y1+y2}+y=${3*gy}$, so $y=${y3}$\nSo $C=${pt(x3,y3)}$`}});
G(CG,"cg4","n",4,1,function(u){var x1=u.int(-4,4),y1=u.int(-4,4),m=u.pick([-3,-2,-1,1,2,3]),dx=u.pick([1,2,3]),x2=x1+dx,y2=y1+m*dx,c=y1-m*x1;
 return{q:T`Find the equation of the straight line passing through the points $A${pt(x1,y1)}$ and $B${pt(x2,y2)}$. Write it in the form $y=mx+c$.`.replace(/\{|\}/g,""),
 a:T`Slope $m=\frac{y_2-y_1}{x_2-x_1}=\frac{${y2}-(${y1})}{${x2}-(${x1})}=\frac{${y2-y1}}{${dx}}=${m}$\nUsing $y-y_1=m(x-x_1)$: $y-(${y1})=${m<0?"("+m+")":m==1?"":m}(x-(${x1}))$\n$y=${cf(m,"x")}${c<0?"-":"+"}${Math.abs(c)}$`}});
G(CG,"cg5","n",4,2,function(u){var p=u.pick([1,2,3,4,5]),q=u.pick([2,3,4,5,-2,-3,-4]),r=u.pick([-9,-7,-5,-4,-3,-2,-1,1,2,3,4,5,6,8,9]),x1=u.int(-4,4),y1=u.int(-4,4),par=u.p(.5),ln=l3(p,q,r),sl=u.fr(-p,q);
 if(par){var cc=p*x1+q*y1;return{q:T`Find the equation of the line passing through the point $(${x1},\ ${y1})$ and parallel to the line $${ln}$.`,
  a:T`Slope of the given line $=-\frac{${p}}{${q}}=${sl}$. A parallel line has the same slope, so its equation has the form $${l2(p,q)}=k$.\nIt passes through $(${x1},\ ${y1})$: $k=${p}(${x1})+(${q})(${y1})=${cc}$\nRequired equation: $${l2(p,q)}=${cc}$`}}
 var k2=q*x1-p*y1;return{q:T`Find the equation of the line passing through the point $(${x1},\ ${y1})$ and perpendicular to the line $${ln}$.`,
  a:T`Slope of the given line $m_1=${sl}$. For a perpendicular line, $m_1\times m_2=-1$, so $m_2=${u.fr(q,p)}$.\nThe line $${l2(q,-p)}=k$ has slope $${u.fr(q,p)}$. It passes through $(${x1},\ ${y1})$: $k=${q}(${x1})-${p}(${y1})=${k2}$\nRequired equation: $${l2(q,-p)}=${k2}$`}});
G(CG,"cg6","n",3,2,function(u){var x1=u.int(-4,3),y1=u.int(-4,4),m=u.pick([-2,-1,1,2,3]),d1=u.pick([1,2,3]),x2=x1+d1,y2=y1+m*d1,d2=u.pick([1,2,3,4]),x3=x2+d2,k=y2+m*d2;
 return{q:T`Find the value of $k$ if the points $A${pt(x1,y1)}$, $B${pt(x2,y2)}$ and $C(${x3},\ k)$ are collinear.`.replace(/\{|\}/g,""),
 a:T`For collinear points, slope of $AB$ = slope of $BC$.\nSlope of $AB=\frac{${y2}-(${y1})}{${x2}-(${x1})}=${m}$\nSlope of $BC=\frac{k-(${y2})}{${x3}-${x2}}=\frac{k-(${y2})}{${d2}}$\n$\frac{k-(${y2})}{${d2}}=${m}$, so $k-(${y2})=${m*d2}$ and $k=${k}$`}});
G(CG,"cg7","n",3,2,function(u){var m=u.pick([-3,-2,-1,1,2,3,4]),c=m*u.int(-3,3);if(c==0)c=m*2;var xi=-c/m;
 return{q:T`The equation of a line is $y=${m}x${c<0?"-":"+"}${Math.abs(c)}$. Find its slope, its $y$-intercept and the coordinates of the point where it cuts the $x$-axis.`,
 a:T`Comparing with $y=mx+c$: slope $m=${m}$ and $y$-intercept $c=${c}$.\nOn the $x$-axis, $y=0$: $0=${m}x${c<0?"-":"+"}${Math.abs(c)}$, so $x=${xi}$\nThe line cuts the $x$-axis at $(${xi},\ 0)$.`}});
G(CG,"cg8","mcq",1,0,function(u){var x1=u.int(-5,5),y1=u.int(-5,5),m=u.pick([-3,-2,-1,1,2,3]),dx=u.pick([1,2,3]);return{q:T`The slope of the line joining $${pt(x1,y1)}$ and $${pt(x1+dx,y1+m*dx)}$ is`,a:String(m),w:dn(u,m,String),y:QGEN.why(String,[[-m,"You get this if you subtract in one order on top and in the other order below."]],m)}});
G(CG,"cg9","mcq",1,0,function(u){var x1=u.int(-6,6),y1=u.int(-6,6),mx=u.int(1,4)*u.pick([-1,1]),my=u.int(-4,4),x2=2*mx-x1,y2=2*my-y1;return{q:T`The midpoint of the line joining $${pt(x1,y1)}$ and $${pt(x2,y2)}$ is`,a:T`$${pt(mx,my)}$`,w:[T`$${pt(-mx,my)}$`,T`$${pt(mx,my+1)}$`,T`$${pt(x1+x2,y1+y2)}$`],y:QGEN.why(String,[[T`$${pt(x1+x2,y1+y2)}$`,"You get this if you add the coordinates and forget to halve them."],[T`$${pt(-mx,my)}$`,"The x-coordinate has the wrong sign."]],T`$${pt(mx,my)}$`)}});

/* ================= Similarity ================= */
var SM="Similarity";
G(SM,"sm1","n",3,1,function(u){var p=u.pick([2,3,4,5]),q=p+u.pick([1,2,3]),k=u.int(1,5),t=u.int(2,9),a1=p*p*t;
 return{q:T`$\triangle ABC\sim\triangle DEF$. $AB=${p*k}$ cm and $DE=${q*k}$ cm. If the area of $\triangle ABC$ is ${a1} cm$^2$, find the area of $\triangle DEF$.`,
 a:T`$\frac{\text{Area of }\triangle ABC}{\text{Area of }\triangle DEF}=\frac{AB^2}{DE^2}=\left(\frac{${p*k}}{${q*k}}\right)^2=\frac{${p*p}}{${q*q}}$\n$\frac{${a1}}{\text{Area of }\triangle DEF}=\frac{${p*p}}{${q*q}}$\nArea of $\triangle DEF=\frac{${a1}\times ${q*q}}{${p*p}}=${q*q*t}$ cm$^2$`}});
G(SM,"sm2","n",3,2,function(u){var p=u.pick([2,3,4,5]),q=p+u.pick([1,2,3]),t=u.int(1,6),k=u.int(1,4);
 return{q:T`The areas of two similar triangles are ${p*p*t} cm$^2$ and ${q*q*t} cm$^2$. If a side of the smaller triangle is ${p*k} cm, find the corresponding side of the larger triangle.`,
 a:T`For similar triangles: $\frac{\text{area}_1}{\text{area}_2}=\left(\frac{\text{side}_1}{\text{side}_2}\right)^2$\n$\left(\frac{${p*k}}{x}\right)^2=\frac{${p*p*t}}{${q*q*t}}=\frac{${p*p}}{${q*q}}$\n$\frac{${p*k}}{x}=\frac{${p}}{${q}}$, so $x=${q*k}$ cm`}});
G(SM,"sm3","n",4,2,function(u){var N=u.pick([50000,100000,200000,250000,500000]),f=N/100000,d=u.pick([2,4,5,6,8]),a=u.pick([2,3,4,5]),km=u.pick([10,15,20,25,30]);
 return{q:T`A map is drawn to the scale $1 : ${N}$. Find (i) the actual distance, in km, between two towns that are ${d} cm apart on the map, (ii) the actual area, in km$^2$, of a lake whose area on the map is ${a} cm$^2$, (iii) the length, in cm, that represents a road of ${km} km on the map.`,
 a:T`Scale $1:${N}$ means 1 cm on the map $=${N}$ cm $=${u.n(f,2)}$ km on the ground.\n(i) Actual distance $=${d}\times ${u.n(f,2)}=${u.n(d*f,2)}$ km\n(ii) Area scale $=(${u.n(f,2)})^2=${u.n(f*f,4)}$ km$^2$ per cm$^2$\nActual area $=${a}\times ${u.n(f*f,4)}=${u.n(a*f*f,4)}$ km$^2$\n(iii) Length on the map $=\frac{${km}}{${u.n(f,2)}}=${u.n(km/f,2)}$ cm`}});
G(SM,"sm4","n",4,3,function(u){var n=u.pick([10,20,25,40,50]),L=u.pick([2,3,4,5]),Aa=u.pick([2,3,5]),V=u.pick([2,4,5]),f=n;
 return{q:T`A model of a ship is made to the scale $1 : ${n}$. (i) The length of the model is ${L} m. Find the length of the ship. (ii) The area of the deck of the ship is ${Aa*n*n} m$^2$. Find the area of the deck of the model. (iii) The volume of the model of a cabin is ${V} m$^3$. Find the volume of the actual cabin.`,
 a:T`Scale factor $k=\frac{1}{${n}}$ (model : actual).\n(i) Actual length $=${L}\times ${n}=${L*n}$ m\n(ii) Areas are in the ratio $k^2$: model area $=${Aa*n*n}\times\frac{1}{${n*n}}=${Aa}$ m$^2$\n(iii) Volumes are in the ratio $k^3$: actual volume $=${V}\times ${n}^3=${V*n*n*n}$ m$^3$`}});
G(SM,"sm5","mcq",1,1,function(u){var p=u.pick([2,3,4,5]),q=p+u.pick([1,2]),k=u.pick([1,2]);return{q:T`The sides of two similar triangles are in the ratio $${p} : ${q}$. The ratio of their areas is`,a:T`$${p*p} : ${q*q}$`,w:[T`$${p} : ${q}$`,T`$${p*p*p} : ${q*q*q}$`,T`$${q*q} : ${p*p}$`],y:QGEN.why(String,[[T`$${p} : ${q}$`,"This is the ratio of the sides. The areas are in the ratio of their squares."],[T`$${p*p*p} : ${q*q*q}$`,"You get this if you cube the sides. The areas are in the ratio of their squares."],[T`$${q*q} : ${p*p}$`,"The two numbers are the wrong way round."]],T`$${p*p} : ${q*q}$`)}});

/* ================= Loci ================= */
var LO="Loci";
G(LO,"lo1","l",4,2,function(u){var a=u.pick([4,5,6]),b=u.pick([5,6,7]),th=u.pick([60,90,120]),pb=a/(2*Math.cos(th/2*Math.PI/180));
 return{q:T`Construct $\triangle ABC$ in which $AB=${a}$ cm, $BC=${b}$ cm and $\angle ABC=${th}^\circ$. Draw (i) the locus of points equidistant from $A$ and $B$, and (ii) the locus of points equidistant from $BA$ and $BC$. Mark the point $P$ where the two loci meet and measure $PB$.`,
 a:T`Steps:\n1. Draw $BC=${b}$ cm. At $B$ construct $\angle ABC=${th}^\circ$ and mark $A$ on the arm such that $BA=${a}$ cm. Join $AC$.\n2. Draw the perpendicular bisector of $AB$ (locus of points equidistant from $A$ and $B$).\n3. Draw the bisector of $\angle ABC$ (locus of points equidistant from $BA$ and $BC$).\n4. Mark the point $P$ where the two lines meet.\nThe angle at $B$ is halved by the bisector, so $\cos ${th/2}^\circ=\frac{${a/2}}{PB}$ and $PB=${u.n(pb,1)}$ cm (approximately).`}});

/* ================= Circles ================= */
var CI="Circles";
G(CI,"ci1","n",3,0,function(u){var th=u.pick([60,80,100,110,120,140,150,160]);
 return{q:T`$A$, $B$ and $C$ are points on a circle with centre $O$, where $C$ lies on the major arc $AB$. If $\angle AOB=${th}^\circ$, find $\angle ACB$ and state the theorem you use.`,
 a:T`The angle subtended by an arc at the centre is double the angle it subtends at any point on the remaining part of the circle.\n$\angle ACB=\frac{1}{2}\angle AOB=\frac{1}{2}\times ${th}^\circ=${th/2}^\circ$`}});
G(CI,"ci2","n",3,1,function(u){var A1=u.int(60,120),B1=u.int(70,110);
 return{q:T`$ABCD$ is a cyclic quadrilateral in which $\angle A=${A1}^\circ$ and $\angle B=${B1}^\circ$. Find $\angle C$ and $\angle D$.`,
 a:T`The opposite angles of a cyclic quadrilateral are supplementary.\n$\angle C=180^\circ-\angle A=180^\circ-${A1}^\circ=${180-A1}^\circ$\n$\angle D=180^\circ-\angle B=180^\circ-${B1}^\circ=${180-B1}^\circ$`}});
G(CI,"ci3","n",3,1,function(u){var tr=u.pick([[3,4,5],[5,12,13],[8,15,17],[6,8,10]]),k=u.pick([1,2,3]),r=tr[0]*k,t=tr[1]*k,d=tr[2]*k;
 return{q:T`From a point $P$, which is ${d} cm from the centre $O$ of a circle of radius ${r} cm, a tangent $PT$ is drawn to the circle. Find the length of $PT$.`,
 a:T`The tangent is perpendicular to the radius at the point of contact, so $\angle OTP=90^\circ$.\n$PT^2=OP^2-OT^2=${d}^2-${r}^2=${d*d-r*r}$\n$PT=\sqrt{${d*d-r*r}}=${t}$ cm`}});
G(CI,"ci4","n",3,1,function(u){var th=u.pick([40,50,60,70,80,100,110,120]);
 return{q:T`$PA$ and $PB$ are the tangents from an external point $P$ to a circle with centre $O$, and $\angle APB=${th}^\circ$. Find (i) $\angle AOB$, (ii) $\angle OAB$.`,
 a:T`$OA\perp PA$ and $OB\perp PB$, so $\angle PAO=\angle PBO=90^\circ$.\n(i) In quadrilateral $OAPB$: $\angle AOB=360^\circ-90^\circ-90^\circ-${th}^\circ=${180-th}^\circ$\n(ii) $OA=OB$ (radii), so $\angle OAB=\angle OBA=\frac{180^\circ-${180-th}^\circ}{2}=${th/2}^\circ$`}});
G(CI,"ci5","n",3,2,function(u){var x=u.pick([35,40,45,50,55,60,65,70]);
 return{q:T`A tangent $PAQ$ touches a circle at $A$ and $AB$ is a chord. If $\angle BAQ=${x}^\circ$ and $C$ is a point on the circle in the alternate segment, find $\angle ACB$. State the theorem used.`,
 a:T`Alternate segment theorem: the angle between a tangent and a chord through the point of contact is equal to the angle in the alternate segment.\n$\angle ACB=\angle BAQ=${x}^\circ$`}});
function divs(n,lo,hi){var o=[],i;for(i=lo;i<=hi;i++)if(n%i==0)o.push(i);return o}
G(CI,"ci6","n",4,2,function(u){var a,b,ab,cs,k=0;do{a=u.int(2,8);b=u.int(3,12);ab=a*b;cs=divs(ab,2,12).filter(function(c){return ab/c>=2&&ab/c<=15&&c!=ab/c});k++}while(!cs.length&&k<40);if(!cs.length)throw new Error("none");var c=u.pick(cs),d=ab/c;
 return{q:T`Two chords $AB$ and $CD$ of a circle intersect at a point $P$ inside the circle. If $PA=${a}$ cm, $PB=${b}$ cm and $PC=${c}$ cm, find $PD$.`,
 a:T`When two chords intersect inside a circle, the product of the segments of one chord equals the product of the segments of the other.\n$PA\times PB=PC\times PD$\n$${a}\times ${b}=${c}\times PD$\n$PD=\frac{${a*b}}{${c}}=${d}$ cm`}});
G(CI,"ci7","n",4,3,function(u){var t=u.pick([6,8,9,10,12,15,16,18,20]),as=divs(t*t,2,t-1);if(!as.length)throw new Error("none");var a=u.pick(as),b=t*t/a;
 return{q:T`$PT$ is a tangent from an external point $P$ to a circle, and a secant from $P$ cuts the circle at $A$ and $B$ ($PA<PB$). If $PT=${t}$ cm and $PA=${a}$ cm, find $PB$ and the length of the chord $AB$.`,
 a:T`Tangent-secant theorem: $PT^2=PA\times PB$\n$${t}^2=${a}\times PB$, so $PB=\frac{${t*t}}{${a}}=${b}$ cm\n$AB=PB-PA=${b}-${a}=${b-a}$ cm`}});
G(CI,"ci8","n",3,0,function(u){var al=u.pick([25,30,35,40,50,55,60]);
 return{q:T`$AB$ is a diameter of a circle and $C$ is a point on the circle. If $\angle CAB=${al}^\circ$, find $\angle ABC$.`,
 a:T`The angle in a semicircle is a right angle, so $\angle ACB=90^\circ$.\nIn $\triangle ABC$: $\angle ABC=180^\circ-90^\circ-${al}^\circ=${90-al}^\circ$`}});
G(CI,"ci9","mcq",1,1,function(u){var th=u.pick([70,80,100,110,130,140]);return{q:T`The angle subtended by an arc at the centre of a circle is $${th}^\circ$. The angle it subtends at a point on the remaining part of the circle is`,a:T`$${th/2}^\circ$`,w:[T`$${th}^\circ$`,T`$${th*2}^\circ$`,T`$${180-th/2}^\circ$`],y:QGEN.why(String,[[T`$${th}^\circ$`,"This is the angle at the centre. The angle at the circle is half of it."],[T`$${th*2}^\circ$`,"You get this if you double instead of halving. The angle at the centre is the bigger one."],[T`$${180-th/2}^\circ$`,"This is the angle at a point on the arc itself, not on the remaining part."]],T`$${th/2}^\circ$`)}});

/* ================= Constructions ================= */
var CO="Constructions";
function tri(u){var a,b,c,tries=0;do{a=u.int(4,8);b=u.int(4,8);c=u.int(4,8);tries++}while((a+b<=c+1||a+c<=b+1||b+c<=a+1||(a==b&&b==c))&&tries<50);return[a,b,c]}
G(CO,"co1","l",4,2,function(u){var s=tri(u),a=s[0],b=s[1],c=s[2],p=(a+b+c)/2,ar=Math.sqrt(p*(p-a)*(p-b)*(p-c)),R=a*b*c/(4*ar);
 return{q:T`Construct $\triangle ABC$ with $AB=${a}$ cm, $BC=${b}$ cm and $CA=${c}$ cm. Construct its circumcircle and measure the circumradius.`,
 a:T`Steps:\n1. Draw $BC=${b}$ cm. With $B$ as centre and radius ${a} cm, and $C$ as centre and radius ${c} cm, draw arcs meeting at $A$. Join $AB$ and $AC$.\n2. Draw the perpendicular bisectors of $AB$ and $BC$; they meet at $O$, the circumcentre.\n3. With centre $O$ and radius $OA$, draw the circle through $A$, $B$ and $C$.\n4. Measure $OA$: the circumradius is about ${u.n(R,1)} cm (calculated value $R=\frac{abc}{4\times\text{area}}=${u.n(R,2)}$ cm).`}});
G(CO,"co2","l",4,2,function(u){var s=tri(u),a=s[0],b=s[1],c=s[2],p=(a+b+c)/2,ar=Math.sqrt(p*(p-a)*(p-b)*(p-c)),r=ar/p;
 return{q:T`Construct $\triangle ABC$ with $AB=${a}$ cm, $BC=${b}$ cm and $CA=${c}$ cm. Construct its incircle and measure the inradius.`,
 a:T`Steps:\n1. Draw $BC=${b}$ cm. With $B$ as centre and radius ${a} cm, and $C$ as centre and radius ${c} cm, draw arcs meeting at $A$. Join $AB$ and $AC$.\n2. Draw the bisectors of $\angle B$ and $\angle C$; they meet at $I$, the incentre.\n3. From $I$ draw a perpendicular $ID$ to $BC$.\n4. With centre $I$ and radius $ID$ draw the circle; it touches all three sides.\n5. Measure $ID$: the inradius is about ${u.n(r,1)} cm (calculated value $r=\frac{\text{area}}{s}=${u.n(r,2)}$ cm).`}});
G(CO,"co3","l",4,1,function(u){var tr=u.pick([[3,4,5],[4,3,5],[5,12,13],[6,8,10]]),r=tr[0],d=tr[2],t=tr[1];
 return{q:T`Draw a circle of radius ${r} cm. Mark a point $P$ at a distance of ${d} cm from the centre $O$. Construct the two tangents from $P$ to the circle, measure their lengths and verify by calculation.`,
 a:T`Steps:\n1. Draw a circle with centre $O$ and radius ${r} cm. Mark $P$ with $OP=${d}$ cm.\n2. Join $OP$ and draw its perpendicular bisector to find the midpoint $M$ of $OP$.\n3. With $M$ as centre and radius $MO$, draw a circle cutting the given circle at $T$ and $S$.\n4. Join $PT$ and $PS$: these are the two tangents.\nMeasured length of each tangent $=${t}$ cm.\nVerification: $PT=\sqrt{OP^2-OT^2}=\sqrt{${d}^2-${r}^2}=\sqrt{${d*d-r*r}}=${t}$ cm`}});
G(CO,"co4","l",3,1,function(u){var r=u.pick([3,3.5,4,4.5,5]);
 return{q:T`Draw a circle of radius ${r} cm and mark a point $P$ on it. Construct the tangent to the circle at $P$.`,
 a:T`Steps:\n1. Draw a circle with centre $O$ and radius ${r} cm. Mark a point $P$ on the circle and join $OP$.\n2. At $P$ construct a line perpendicular to $OP$ (using a set square or by construction).\n3. This perpendicular line is the tangent at $P$, because a tangent is perpendicular to the radius at the point of contact.`}});

/* ================= Mensuration (pi = 22/7) ================= */
var ME="Mensuration";
var PI=22/7;
G(ME,"me1","n",4,1,function(u){var tr=u.pick([[7,24,25],[21,28,35],[28,21,35],[14,48,50],[35,12,37]]),r=tr[0],h=tr[1],l=tr[2];
 return{q:T`A cone has base radius ${r} cm and height ${h} cm. Find (i) its slant height, (ii) its curved surface area, (iii) its volume. (Take $\pi=\frac{22}{7}$.)`,
 a:T`(i) $l=\sqrt{r^2+h^2}=\sqrt{${r*r}+${h*h}}=\sqrt{${l*l}}=${l}$ cm\n(ii) Curved surface area $=\pi rl=\frac{22}{7}\times ${r}\times ${l}=${u.n(PI*r*l,2)}$ cm$^2$\n(iii) Volume $=\frac{1}{3}\pi r^2h=\frac{1}{3}\times\frac{22}{7}\times ${r*r}\times ${h}=${u.n(PI*r*r*h/3,2)}$ cm$^3$`}});
G(ME,"me2","n",4,1,function(u){var r=u.pick([7,14,21]);
 return{q:T`A hollow hemispherical bowl has an inner radius of ${r} cm. Find (i) the capacity of the bowl in litres, (ii) the area of the inner curved surface. (Take $\pi=\frac{22}{7}$ and 1 litre = 1000 cm$^3$.)`,
 a:T`(i) Capacity $=\frac{2}{3}\pi r^3=\frac{2}{3}\times\frac{22}{7}\times ${r}^3=${u.n(2*PI*r*r*r/3,2)}$ cm$^3$ $=${u.n(2*PI*r*r*r/3000,3)}$ litres\n(ii) Inner curved surface area $=2\pi r^2=2\times\frac{22}{7}\times ${r*r}=${u.n(2*PI*r*r,2)}$ cm$^2$`}});
G(ME,"me3","n",4,2,function(u){var r1,h1,s,n,k=0,rs=[3,4,6,7,9,10,12,14,21],ss=[1,2,3,4,5,6,7];do{r1=u.pick(rs);h1=u.int(2,60);s=u.pick(ss);n=3*r1*r1*h1/(4*s*s*s);k++}while((n%1!==0||n<2||n>400)&&k<300);if(n%1!==0)throw new Error("n");
 return{q:T`A solid metal cylinder of radius ${r1} cm and height ${h1} cm is melted and recast into solid spheres of radius ${s} cm. Find the number of spheres formed.`,
 a:T`Volume of the cylinder $=\pi r^2h=\pi\times ${r1*r1}\times ${h1}$\nVolume of one sphere $=\frac{4}{3}\pi r^3=\frac{4}{3}\pi\times ${s*s*s}$\nNumber of spheres $=\frac{\pi\times ${r1*r1}\times ${h1}}{\frac{4}{3}\pi\times ${s*s*s}}=\frac{3\times ${r1*r1}\times ${h1}}{4\times ${s*s*s}}=${n}$`}});
G(ME,"me4","n",4,2,function(u){var R=u.int(5,10),r=R-u.int(1,3),h=7*u.int(1,5);
 return{q:T`A metal pipe is ${h} cm long. Its external radius is ${R} cm and its internal radius is ${r} cm. Find the volume of the metal used. (Take $\pi=\frac{22}{7}$.)`,
 a:T`Volume of metal $=\pi(R^2-r^2)h$\n$=\frac{22}{7}\times(${R*R}-${r*r})\times ${h}$\n$=\frac{22}{7}\times ${R*R-r*r}\times ${h}=${u.n(PI*(R*R-r*r)*h,2)}$ cm$^3$`}});
G(ME,"me5","n",4,3,function(u){var tr=u.pick([[7,24,25],[14,48,50]]),r=tr[0],h=tr[1],l=tr[2],tsa=PI*r*(2*r+l),V=PI*r*r*(2*r/3+h/3);
 return{q:T`A toy is in the form of a cone of radius ${r} cm and height ${h} cm mounted on a hemisphere of the same radius. Find (i) the total surface area of the toy, (ii) its volume. (Take $\pi=\frac{22}{7}$.)`,
 a:T`Slant height of the cone $l=\sqrt{${r*r}+${h*h}}=${l}$ cm\n(i) Total surface area $=$ curved surface of cone $+$ curved surface of hemisphere $=\pi rl+2\pi r^2=\pi r(l+2r)=\frac{22}{7}\times ${r}\times ${l+2*r}=${u.n(tsa,2)}$ cm$^2$\n(ii) Volume $=\frac{1}{3}\pi r^2h+\frac{2}{3}\pi r^3=\frac{1}{3}\pi r^2(h+2r)=\frac{1}{3}\times\frac{22}{7}\times ${r*r}\times ${h+2*r}=${u.n(V,2)}$ cm$^3$`}});
G(ME,"me6","n",3,0,function(u){var r=7*u.int(1,3),h=u.int(5,20);
 return{q:T`A solid cylinder has radius ${r} cm and height ${h} cm. Find its (i) curved surface area, (ii) total surface area, (iii) volume. (Take $\pi=\frac{22}{7}$.)`,
 a:T`(i) Curved surface area $=2\pi rh=2\times\frac{22}{7}\times ${r}\times ${h}=${u.n(2*PI*r*h,2)}$ cm$^2$\n(ii) Total surface area $=2\pi r(r+h)=2\times\frac{22}{7}\times ${r}\times ${r+h}=${u.n(2*PI*r*(r+h),2)}$ cm$^2$\n(iii) Volume $=\pi r^2h=\frac{22}{7}\times ${r*r}\times ${h}=${u.n(PI*r*r*h,2)}$ cm$^3$`}});
G(ME,"me7","n",3,2,function(u){var r=7*u.int(1,4),S2=4*PI*r*r;
 return{q:T`The surface area of a sphere is ${u.n(S2,0)} cm$^2$. Find its radius and its volume. (Take $\pi=\frac{22}{7}$.)`,
 a:T`$4\pi r^2=${u.n(S2,0)}$, so $r^2=\frac{${u.n(S2,0)}\times 7}{4\times 22}=${r*r}$ and $r=${r}$ cm\nVolume $=\frac{4}{3}\pi r^3=\frac{4}{3}\times\frac{22}{7}\times ${r*r*r}=${u.n(4*PI*r*r*r/3,2)}$ cm$^3$`}});
G(ME,"me8","mcq",1,1,function(u){var r=7*u.int(1,3),h=u.int(5,15),c=2*PI*r*h;return{q:T`The curved surface area of a cylinder of radius ${r} cm and height ${h} cm (take $\pi=\frac{22}{7}$) is`,a:u.n(c,0)+" cm²",w:dn(u,Math.round(c),function(x){return u.n(x,0)+" cm²"}),y:QGEN.why(function(x){return u.n(x,0)+" cm²"},[[c/2,"You get this if you forget the 2 in 2πrh."],[PI*r*r*h,"This is the volume of the cylinder."],[c+2*PI*r*r,"This is the total surface area, with the two circular ends."]],Math.round(c))}});
G(ME,"me9","mcq",1,1,function(u){var r=7*u.int(1,3),v=4*PI*r*r*r/3;return{q:T`The volume of a sphere of radius ${r} cm (take $\pi=\frac{22}{7}$) is`,a:u.n(v,2)+" cm³",w:dn(u,v,function(x){return u.n(x,2)+" cm³"}),y:QGEN.why(function(x){return u.n(x,2)+" cm³"},[[PI*r*r*r,"You get this if you forget the 4/3 in the formula."],[2*PI*r*r*r/3,"This is the volume of a hemisphere."],[4*PI*r*r*r,"You get this if you forget to divide by 3."]],v)}});

/* ================= Trigonometry ================= */
var TR="Trigonometry";
var TV=[["\\sin 30^\\circ",1,2],["\\cos 60^\\circ",1,2],["\\tan 45^\\circ",1,1],["\\sin^2 60^\\circ",3,4],["\\cos^2 30^\\circ",3,4],["\\tan^2 30^\\circ",1,3],["\\tan^2 60^\\circ",3,1],["\\sin^2 45^\\circ",1,2],["\\cos^2 45^\\circ",1,2],["\\sec^2 45^\\circ",2,1],["\\operatorname{cosec}^2 30^\\circ",4,1],["\\cot^2 30^\\circ",3,1],["\\sec 60^\\circ",2,1],["\\operatorname{cosec} 30^\\circ",2,1],["\\sin 90^\\circ",1,1],["\\cos 0^\\circ",1,1],["\\cot 45^\\circ",1,1]];
function fadd(a,b,s){var n=a[0]*b[1]+s*b[0]*a[1],d=a[1]*b[1],g=function g(x,y){return y?g(y,x%y):Math.abs(x)}(n,d)||1;return[n/g,d/g]}
function fmul(a,b){var n=a[0]*b[0],d=a[1]*b[1],g=function g(x,y){return y?g(y,x%y):Math.abs(x)}(n,d)||1;return[n/g,d/g]}
function ftx(f){return f[1]==1?String(f[0]):(f[0]<0?"-":"")+"\\frac{"+Math.abs(f[0])+"}{"+f[1]+"}"}
G(TR,"tr1","n",3,1,function(u){var t=u.shuf(TV).slice(0,3),op=u.pick(["+-","++","*+","-+"]),v=t.map(function(z){return[z[1],z[2]]}),r,ex;
 if(op=="*+"){r=fadd(fmul(v[0],v[1]),v[2],1);ex=t[0][0]+"\\times "+t[1][0]+" + "+t[2][0]}
 else if(op=="++"){r=fadd(fadd(v[0],v[1],1),v[2],1);ex=t[0][0]+" + "+t[1][0]+" + "+t[2][0]}
 else if(op=="-+"){r=fadd(fadd(v[0],v[1],-1),v[2],1);ex=t[0][0]+" - "+t[1][0]+" + "+t[2][0]}
 else{r=fadd(fadd(v[0],v[1],1),v[2],-1);ex=t[0][0]+" + "+t[1][0]+" - "+t[2][0]}
 var sub=ex;t.forEach(function(z){sub=sub.replace(z[0],"\\left("+ftx([z[1],z[2]])+"\\right)")});
 return{q:T`Evaluate: $${ex}$`,a:T`Using the values of the standard angles: $${sub}=${ftx(r)}$`}});
G(TR,"tr2","n",3,1,function(u){var al=u.pick([15,20,25,30,35,40]),b=90-al,
 P=[["\\frac{\\sin "+al+"^\\circ}{\\cos "+b+"^\\circ}","$\\cos "+b+"^\\circ=\\sin "+al+"^\\circ$, so the term is 1"],["\\frac{\\cos "+al+"^\\circ}{\\sin "+b+"^\\circ}","$\\sin "+b+"^\\circ=\\cos "+al+"^\\circ$, so the term is 1"],["\\frac{\\tan "+al+"^\\circ}{\\cot "+b+"^\\circ}","$\\cot "+b+"^\\circ=\\tan "+al+"^\\circ$, so the term is 1"],["\\sin "+al+"^\\circ\\sec "+b+"^\\circ","$\\sec "+b+"^\\circ=\\operatorname{cosec} "+al+"^\\circ$, so the term is $\\sin "+al+"^\\circ\\operatorname{cosec} "+al+"^\\circ=1$"],["\\cos "+al+"^\\circ\\operatorname{cosec} "+b+"^\\circ","$\\operatorname{cosec} "+b+"^\\circ=\\sec "+al+"^\\circ$, so the term is $\\cos "+al+"^\\circ\\sec "+al+"^\\circ=1$"]],
 k=u.pick([2,3]),pick=u.shuf(P).slice(0,k);
 return{q:T`Without using trigonometric tables, evaluate: $${pick.map(function(z){return z[0]}).join(" + ")}$`,a:T`Use the complementary angle relations: $\sin(90^\circ-\theta)=\cos\theta$, $\cos(90^\circ-\theta)=\sin\theta$, $\tan(90^\circ-\theta)=\cot\theta$, $\sec(90^\circ-\theta)=\operatorname{cosec}\theta$ and $\operatorname{cosec}(90^\circ-\theta)=\sec\theta$.\n${pick.map(function(z,i){return"Term "+(i+1)+": "+z[1]}).join("\n")}\nSum $=${k}$`}});
G(TR,"tr3","n",3,1,function(u){var th=u.pick([30,45,60]),k=u.int(1,6)*10,h,d,ex,ans;
 if(th==45){d=k;h=k;ans=T`$h=d\tan 45^\circ=${k}\times 1=${k}$ m`;return{q:T`The angle of elevation of the top of a tower from a point on the ground, ${d} m from its foot, is $45^\circ$. Find the height of the tower.`,a:ans}}
 if(th==60){d=k;return{q:T`The angle of elevation of the top of a tower from a point on the ground, ${d} m from its foot, is $60^\circ$. Find the height of the tower. (Take $\sqrt{3}=1.73$.)`,a:T`$\tan 60^\circ=\frac{h}{${d}}$, so $h=${d}\times\sqrt{3}=${k}\sqrt{3}=${u.n(k*1.73,2)}$ m`}}
 return{q:T`The angle of elevation of the top of a tower from a point on the ground, ${k}$\sqrt{3}$ m from its foot, is $30^\circ$. Find the height of the tower.`,a:T`$\tan 30^\circ=\frac{h}{${k}\sqrt{3}}$, so $h=${k}\sqrt{3}\times\frac{1}{\sqrt{3}}=${k}$ m`}});
G(TR,"tr4","n",4,3,function(u){var d=u.pick([20,30,40,50,60]),h=d*Math.sqrt(3)/2,x=1.5*d;
 return{q:T`From a point on the ground the angle of elevation of the top of a tower is $30^\circ$. On walking ${d} m towards the tower, the angle of elevation becomes $60^\circ$. Find the height of the tower and the original distance of the point from the tower. (Take $\sqrt{3}=1.73$.)`,
 a:T`Let the height be $h$ m and the original distance from the foot be $x$ m.\n$\tan 30^\circ=\frac{h}{x}$, so $x=h\sqrt{3}$ ... (1)\n$\tan 60^\circ=\frac{h}{x-${d}}$, so $x-${d}=\frac{h}{\sqrt{3}}$ ... (2)\nFrom (1) and (2): $h\sqrt{3}-${d}=\frac{h}{\sqrt{3}}$, so $3h-${d}\sqrt{3}=h$ and $h=${d/2}\sqrt{3}=${u.n(d/2*1.73,2)}$ m\n$x=h\sqrt{3}=${d/2}\sqrt{3}\times\sqrt{3}=${x}$ m`}});
G(TR,"tr5","n",3,2,function(u){var L=u.pick([6,8,10,12,14,16]),th=u.pick([30,60]),h=th==60?L*Math.sqrt(3)/2:L/2,bse=th==60?L/2:L*Math.sqrt(3)/2;
 return{q:T`A ladder ${L} m long leans against a vertical wall and makes an angle of $${th}^\circ$ with the ground. Find how high up the wall it reaches and the distance of its foot from the wall. (Take $\sqrt{3}=1.73$.)`,
 a:T`Height reached $=L\sin ${th}^\circ=${L}\times ${th==60?"\\frac{\\sqrt{3}}{2}":"\\frac{1}{2}"}=${th==60?L/2+"\\sqrt{3}":L/2}${th==60?"="+u.n(L/2*1.73,2):""}$ m\nDistance of the foot from the wall $=L\cos ${th}^\circ=${L}\times ${th==60?"\\frac{1}{2}":"\\frac{\\sqrt{3}}{2}"}=${th==60?L/2:L/2+"\\sqrt{3}="+u.n(L/2*1.73,2)}$ m`}});
G(TR,"tr6","n",3,1,function(u){var tr=u.pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29]]),sw=u.p(.5),o=sw?tr[1]:tr[0],a=sw?tr[0]:tr[1],h=tr[2],lab=u.pick(["A","\\theta"]);
 return{q:T`If $\sin ${lab}=\frac{${o}}{${h}}$, where $${lab}$ is an acute angle, find $\cos ${lab}$ and $\tan ${lab}$.`,
 a:T`$\cos^2 ${lab}=1-\sin^2 ${lab}=1-\frac{${o*o}}{${h*h}}=\frac{${a*a}}{${h*h}}$, so $\cos ${lab}=\frac{${a}}{${h}}$\n$\tan ${lab}=\frac{\sin ${lab}}{\cos ${lab}}=\frac{${o}}{${a}}$`}});
G(TR,"tr7","mcq",1,0,function(u){var t=u.shuf(TV.filter(function(z){return!/\^2/.test(z[0])})).slice(0,2),r=fadd([t[0][1],t[0][2]],[t[1][1],t[1][2]],1);
 var ws=[[1,2],[3,2],[1,1],[2,1],[0,1],[3,4],[1,4]].filter(function(w){return w[0]!=r[0]||w[1]!=r[1]});
 return{q:T`The value of $${t[0][0]}+${t[1][0]}$ is`,a:T`$${ftx(r)}$`,w:u.shuf(ws).slice(0,3).map(function(w){return T`$${ftx(w)}$`})}});
G(TR,"tr8","mcq",1,1,function(u){var tr=u.pick([[3,4,5],[5,12,13],[8,15,17]]);return{q:T`If $\sin\theta=\frac{${tr[0]}}{${tr[2]}}$ for an acute angle $\theta$, then $\tan\theta$ is`,a:T`$\frac{${tr[0]}}{${tr[1]}}$`,w:[T`$\frac{${tr[1]}}{${tr[0]}}$`,T`$\frac{${tr[1]}}{${tr[2]}}$`,T`$\frac{${tr[2]}}{${tr[1]}}$`],y:QGEN.why(String,[[T`$\frac{${tr[1]}}{${tr[0]}}$`,"This is upside down: it is cot θ."],[T`$\frac{${tr[1]}}{${tr[2]}}$`,"This is cos θ."],[T`$\frac{${tr[2]}}{${tr[1]}}$`,"This is sec θ."]],"")}});

/* ================= Statistics ================= */
var ST="Statistics";
function ftab(cls,f,extra){var head="| Class interval | "+cls.join(" | ")+" |",sep="|---|"+cls.map(function(){return"---|"}).join(""),row="| Frequency | "+f.join(" | ")+" |";return head+"\n"+sep+"\n"+row}
G(ST,"st1","n",4,1,function(u){var w=u.pick([10,5,20]),s=u.pick([0,10,20]),n=5,cls=[],f=[],i,sx=0,sf=0,xs=[];
 for(i=0;i<n;i++){cls.push((s+i*w)+"-"+(s+(i+1)*w));f.push(u.int(2,12));xs.push(s+i*w+w/2);sf+=f[i];sx+=f[i]*xs[i]}
 return{q:`Find the mean of the following frequency distribution by the direct method.`,x:ftab(cls,f),
 a:T`Class marks $x$: ${xs.join(", ")}\n$f$: ${f.join(", ")} and $\sum f=${sf}$\n$fx$: ${xs.map(function(x,i){return u.n(f[i]*x,1)}).join(", ")}, so $\sum fx=${u.n(sx,1)}$\nMean $=\frac{\sum fx}{\sum f}=\frac{${u.n(sx,1)}}{${sf}}=${u.n(sx/sf,2)}$`}});
G(ST,"st2","n",4,2,function(u){var w=10,s=u.pick([0,10]),cls=[],f=[],xs=[],i,sf=0,sfu=0,A2=s+w*2+w/2,us=[];
 for(i=0;i<5;i++){cls.push((s+i*w)+"-"+(s+(i+1)*w));f.push(u.int(2,12));xs.push(s+i*w+w/2);us.push(i-2);sf+=f[i];sfu+=f[i]*(i-2)}
 return{q:`Using the step-deviation method, find the mean of the following distribution.`,x:ftab(cls,f),
 a:T`Take the assumed mean $A=${A2}$ and class width $h=${w}$. Then $u=\frac{x-A}{h}$.\nClass marks $x$: ${xs.join(", ")}\n$u$: ${us.join(", ")}\n$f$: ${f.join(", ")} and $\sum f=${sf}$; $\sum fu=${sfu}$\nMean $=A+h\times\frac{\sum fu}{\sum f}=${A2}+${w}\times\frac{${sfu}}{${sf}}=${u.n(A2+w*sfu/sf,2)}$`}});
G(ST,"st3","n",3,1,function(u){var n=u.int(7,10),v=[],i,s=0;for(i=0;i<n;i++){v.push(u.int(10,60));s+=v[i]}
 return{q:T`Find the mean of the following marks: ${v.join(", ")}.`,a:T`Mean $=\frac{\text{sum of the observations}}{\text{number of observations}}=\frac{${s}}{${n}}=${u.n(s/n,2)}$`}});
G(ST,"st4","n",4,3,function(u){var cls=["0-10","10-20","20-30","30-40","40-50"],xs=[5,15,25,35,45],f,fm,M,sx,sf,k=0,mi=u.int(1,3);
 do{f=xs.map(function(){return u.int(3,12)});fm=u.int(2,12);f[mi]=0;sf=f.reduce(function(a,b){return a+b},0)+fm;sx=f.reduce(function(a,b,i){return a+b*xs[i]},0)+fm*xs[mi];M=sx/sf;k++}while(Math.abs(M*2-Math.round(M*2))>1e-9&&k<400);
 if(Math.abs(M*2-Math.round(M*2))>1e-9)throw new Error("m");
 var fq=f.map(function(z,i){return i==mi?"$x$":z}),fk=0,sx0=0;f.forEach(function(z,i){fk+=z;sx0+=z*xs[i]});
 return{q:T`The mean of the following distribution is ${u.n(M,1)}. Find the missing frequency $x$.`,x:ftab(cls,fq),
 a:T`Class marks: ${xs.join(", ")}. $\sum f=${fk}+x$ and $\sum fx=${sx0}+${xs[mi]}x$\nMean $=\frac{\sum fx}{\sum f}$, so $${u.n(M,1)}=\frac{${sx0}+${xs[mi]}x}{${fk}+x}$\n$${u.n(M*fk,1)}+${u.n(M,1)}x=${sx0}+${xs[mi]}x$\n$${u.n(xs[mi]-M,1)}x=${u.n(M*fk-sx0,1)}$, so $x=${fm}$`}});
G(ST,"st5","mcq",1,0,function(u){var n=u.int(4,6),v=[],i,s=0;for(i=0;i<n;i++){v.push(u.int(2,20));s+=v[i]}var m=s/n;return{q:`The mean of ${v.join(", ")} is`,a:u.n(m,2),w:dn(u,m,function(x){return u.n(x,2)})}});

/* ================= Probability ================= */
var PB="Probability";
function pf(u,c,n){if(c==0)return"0";if(c==n)return"1";var g=u.gcd(c,n);return g==1?"\\frac{"+c+"}{"+n+"}":"\\frac{"+c+"}{"+n+"}=\\frac{"+c/g+"}{"+n/g+"}"}
function cnt(arr,f){return arr.filter(f).length}
function isP(n){if(n<2)return false;for(var i=2;i*i<=n;i++)if(n%i==0)return false;return true}
G(PB,"pb1","n",3,0,function(u){var ev=[["a prime number",isP],["an even number",function(n){return n%2==0}],["a multiple of 3",function(n){return n%3==0}],["a number greater than 4",function(n){return n>4}],["a number less than 3",function(n){return n<3}],["a perfect square",function(n){return n==1||n==4}],["a factor of 6",function(n){return 6%n==0}],["an odd number",function(n){return n%2==1}]],
 e=u.shuf(ev).slice(0,3),sp=[1,2,3,4,5,6];
 return{q:T`A fair die is thrown once. Find the probability of getting (i) ${e[0][0]}, (ii) ${e[1][0]}, (iii) ${e[2][0]}.`,
 a:T`Sample space $=\{1,2,3,4,5,6\}$, so $n(S)=6$\n${e.map(function(z,i){var c=cnt(sp,z[1]);return"("+["i","ii","iii"][i]+") "+z[0]+": favourable outcomes = "+sp.filter(z[1]).join(", ")+" ("+c+"), so $P="+pf(u,c,6)+"$"}).join("\n")}`}});
G(PB,"pb2","n",3,1,function(u){var ev=[["the sum of the numbers is 8",function(a,b){return a+b==8}],["the sum is 7",function(a,b){return a+b==7}],["the sum is at least 10",function(a,b){return a+b>=10}],["both numbers are equal (a doublet)",function(a,b){return a==b}],["the product of the numbers is 12",function(a,b){return a*b==12}],["the sum is less than 5",function(a,b){return a+b<5}],["the sum is 12",function(a,b){return a+b==12}],["the difference of the numbers is 2",function(a,b){return Math.abs(a-b)==2}]],
 e=u.shuf(ev).slice(0,2);
 var c=e.map(function(z){var k=0,x,y;for(x=1;x<=6;x++)for(y=1;y<=6;y++)if(z[1](x,y))k++;return k});
 return{q:T`Two fair dice are thrown together. Find the probability that (i) ${e[0][0]}, (ii) ${e[1][0]}.`,
 a:T`Total outcomes $=6\times 6=36$\n(i) Favourable outcomes $=${c[0]}$, so $P=${pf(u,c[0],36)}$\n(ii) Favourable outcomes $=${c[1]}$, so $P=${pf(u,c[1],36)}$`}});
G(PB,"pb3","n",3,0,function(u){var ev=[["a king",4],["a queen of hearts",1],["a red card",26],["a face card (king, queen or jack)",12],["a heart",13],["a black card",26],["an ace",4],["not a spade",39],["a red king",2],["a card with a number 7",4],["a diamond or a spade",26],["not a face card",40]],e=u.shuf(ev).slice(0,3);
 return{q:T`A card is drawn at random from a well-shuffled pack of 52 playing cards. Find the probability that it is (i) ${e[0][0]}, (ii) ${e[1][0]}, (iii) ${e[2][0]}.`,
 a:T`Total number of cards $=52$\n${e.map(function(z,i){return"("+["i","ii","iii"][i]+") "+z[0]+": "+z[1]+" cards, so $P="+pf(u,z[1],52)+"$"}).join("\n")}`}});
G(PB,"pb4","n",3,1,function(u){var r=u.int(2,8),w=u.int(2,8),b=u.int(2,8),n=r+w+b,
 ev=[["red",r],["white",w],["blue",b],["not red",w+b],["not blue",r+w],["white or blue",w+b],["red or white",r+w]],e=u.shuf(ev).slice(0,3);
 return{q:T`A bag contains ${r} red balls, ${w} white balls and ${b} blue balls. One ball is drawn at random. Find the probability that it is (i) ${e[0][0]}, (ii) ${e[1][0]}, (iii) ${e[2][0]}.`,
 a:T`Total number of balls $=${r}+${w}+${b}=${n}$\n${e.map(function(z,i){return"("+["i","ii","iii"][i]+") "+z[0]+": $P="+pf(u,z[1],n)+"$"}).join("\n")}`}});
G(PB,"pb5","n",3,1,function(u){var N=u.pick([20,25,30,40,50]),ev=[["a multiple of 3 or 5",function(n){return n%3==0||n%5==0}],["a prime number",isP],["a perfect square",function(n){return Math.sqrt(n)%1==0}],["divisible by 4",function(n){return n%4==0}],["a multiple of 6",function(n){return n%6==0}],["an even number greater than 10",function(n){return n%2==0&&n>10}],["not a multiple of 5",function(n){return n%5!=0}]],e=u.shuf(ev).slice(0,2),sp=[],i;for(i=1;i<=N;i++)sp.push(i);
 var c=e.map(function(z){return cnt(sp,z[1])});
 return{q:T`Cards numbered 1 to ${N} are placed in a box and one card is drawn at random. Find the probability that the number on it is (i) ${e[0][0]}, (ii) ${e[1][0]}.`,
 a:T`Total outcomes $=${N}$\n(i) ${e[0][0]}: favourable $=${c[0]}$ (${sp.filter(e[0][1]).join(", ")}), so $P=${pf(u,c[0],N)}$\n(ii) ${e[1][0]}: favourable $=${c[1]}$, so $P=${pf(u,c[1],N)}$`}});
G(PB,"pb6","n",3,1,function(u){var k=u.pick([2,3]),ev=k==3?[["at least two heads",function(h){return h>=2}],["exactly two heads",function(h){return h==2}],["no head",function(h){return h==0}],["at most one head",function(h){return h<=1}],["three heads",function(h){return h==3}]]:[["two heads",function(h){return h==2}],["at least one head",function(h){return h>=1}],["exactly one tail",function(h){return h==1}],["no head",function(h){return h==0}]],e=u.shuf(ev).slice(0,2),tot=Math.pow(2,k),c=e.map(function(z){var x,s=0,i,h;for(x=0;x<tot;x++){h=0;for(i=0;i<k;i++)if(x>>i&1)h++;if(z[1](h))s++}return s});
 return{q:T`${k==3?"Three coins are":"Two coins are"} tossed together. Find the probability of getting (i) ${e[0][0]}, (ii) ${e[1][0]}.`,
 a:T`Total outcomes $=2^${k}=${tot}$\n(i) favourable outcomes $=${c[0]}$, so $P=${pf(u,c[0],tot)}$\n(ii) favourable outcomes $=${c[1]}$, so $P=${pf(u,c[1],tot)}$`}});
G(PB,"pb7","mcq",1,0,function(u){var e=u.pick([["a prime number is obtained when a die is thrown",3,6],["a number greater than 4 is obtained when a die is thrown",2,6],["a king is drawn from a pack of 52 cards",4,52],["a red card is drawn from a pack of 52 cards",26,52],["a head is obtained when 2 coins are tossed together at least once",3,4],["an even number is obtained when a die is thrown",3,6]]),a=u.fr(e[1],e[2]),ws=[[1,2],[1,3],[1,6],[2,3],[1,4],[1,13],[3,13],[1,52]].filter(function(w){return u.fr(w[0],w[1])!=a});
 return{q:T`The probability that ${e[0]} is`,a:T`$${a}$`,w:u.shuf(ws).slice(0,3).map(function(w){return T`$${u.fr(w[0],w[1])}$`})}});
})();
(function(){
"use strict";
var B=QGEN,T=B.T,S="Mathematics";
function G(c,id,t,m,d,fn){B.gen(S,c,id,t,m,d,fn)}
function dn(u,v,f){var seen={},out=[],big=Math.abs(v)>=60,isI=Number.isInteger(v),i,c;
 if(big)c=u.shuf([1.1,.9,1.25,.8,1.5,.75,2,.5,1.2,.95,1.05,.6]).map(function(k){var x=v*k;return isI?Math.round(x):Math.round(x*100)/100});
 else c=u.shuf([v+1,v-1,v+2,v-2,v*2,v+3,v-3,-v,v+4,v-4,v/2,v*3]);
 seen[f(v)]=1;for(i=0;i<c.length&&out.length<3;i++){if(!isFinite(c[i])||(isI&&!Number.isInteger(c[i])))continue;var s=f(c[i]);if(!seen[s]){seen[s]=1;out.push(s)}}
 var k=2;while(out.length<3){var s2=f(v+k++);if(!seen[s2]){seen[s2]=1;out.push(s2)}}return out}
function pt(x,y){return"("+x+", "+y+")"}
function mt(m){return"\\begin{bmatrix}"+m.map(function(r){return r.join(" & ")}).join(" \\\\ ")+"\\end{bmatrix}"}
function sgn(k){return k<0?"-":"+"}
function lst(a){return"{"+a.join(", ")+"}"}

/* ---- Commercial Mathematics ---- */
G("GST","gs7","s",2,0,function(u){var P=u.pick([400,500,800,1200,1500,2000,2500,3600,4800,6000]),r=u.pick([5,12,18,28]),g=P*r/100;
 return{q:T`A shopkeeper sells an article for ${u.rs(P)} (before tax) within his own state. The rate of GST is ${r}%. Find the CGST and the SGST charged.`,
 a:T`GST $=\frac{${r}}{100}\times ${P}=${u.rs(g)}$\nCGST $=$ SGST $=\frac{1}{2}\times ${u.rs(g)}=${u.rs(g/2)}$`}});
G("GST","gs8","mcq",1,1,function(u){var P=u.pick([500,800,1000,1500,2000,2400,3000,4000]),r=u.pick([5,12,18,28]),g=P*r/100;
 return{q:T`A bill shows the price of an article as ${u.rs(P)} and the GST rate as ${r}%. The total amount to be paid (price plus GST) is`,a:u.rs(P+g),w:dn(u,P+g,function(x){return u.rs(x)})}});
G("Banking (Recurring Deposit)","rd5","s",2,1,function(u){var P=u.pick([200,300,400,500,600,800,1000]),n=u.pick([12,18,24,30,36]),r=u.pick([5,6,7,8,9,10]),I=P*n*(n+1)/24*r/100;
 return{q:T`Mrs. Gupta deposits ${u.rs(P)} every month in a recurring deposit account for ${n} months at ${r}% per annum simple interest. Find the interest she earns.`,
 a:T`Interest $=P\times\frac{n(n+1)}{2\times 12}\times\frac{r}{100}=${P}\times\frac{${n}\times ${n+1}}{24}\times\frac{${r}}{100}=${u.rs(I)}$`}});
G("Banking (Recurring Deposit)","rd6","mcq",1,0,function(u){var P=u.pick([200,250,300,500,600,750,1000]),n=u.pick([6,12,18,24,36]);
 return{q:T`A person deposits ${u.rs(P)} per month in a recurring deposit account for ${n} months. The total amount deposited is`,a:u.rs(P*n),w:dn(u,P*n,function(x){return u.rs(x)})}});
G("Shares and Dividends","sh6","s",2,0,function(u){var N=u.pick([50,80,100,150,200,250,400,500]),F=u.pick([10,50,100]),d=u.pick([5,10,20,40]),prem=u.p(.5),mv=prem?F+d:F-d;if(mv<=0)throw new Error("x");
 return{q:T`Find the market value of ${N} shares of face value ${u.rs(F)} each, when the shares are quoted at ${u.rs(d)} ${prem?"premium":"discount"}.`,
 a:T`Market value of one share $=${F}${prem?"+":"-"}${d}=${u.rs(mv)}$\nMarket value of ${N} shares $=${N}\times ${mv}=${u.rs(N*mv)}$`}});
G("Shares and Dividends","sh7","mcq",1,1,function(u){var N=u.pick([50,100,150,200,250,500]),F=u.pick([10,50,100]),r=u.pick([5,8,10,12,15]),d=N*F*r/100;
 return{q:T`A man holds ${N} shares of face value ${u.rs(F)} each. The company declares a dividend of ${r}%. His annual dividend is`,a:u.rs(d),w:dn(u,d,function(x){return u.rs(x)})}});

/* ---- Algebra ---- */
G("Linear Inequations","li4","s",2,1,function(u){var a=u.pick([2,3,4,5]),x0=u.int(2,9),b=u.int(1,9),c=a*x0+b,strict=u.p(.5),set=u.pick(["N","W"]),mx=strict?x0-1:x0,els=[],i;for(i=set=="N"?1:0;i<=mx;i++)els.push(i);
 return{q:T`Solve the inequation $${a}x+${b}${strict?"<":"\\le"}${c}$, where $x\in ${set}$. Write the solution set.`,
 a:T`$${a}x${strict?"<":"\\le"}${c-b}$, so $x${strict?"<":"\\le"}${x0}$\nSince $x\in ${set}$, the solution set $=\{${els.join(", ")}\}$`}});
G("Linear Inequations","li5","mcq",1,1,function(u){var a=u.int(2,6),x0=u.int(3,8),c=a*x0,els=[],i;for(i=1;i<x0;i++)els.push(i);
 var good="{"+els.join(", ")+"}",bad1="{"+els.concat([x0]).join(", ")+"}",bad2="{"+els.slice(1).join(", ")+"}",bad3="{"+els.concat([x0,x0+1]).join(", ")+"}";
 return{q:T`The solution set of $${a}x<${c}$, where $x\in N$, is`,a:good,w:[bad1,bad2,bad3],y:QGEN.why(String,[[bad1,"This includes "+x0+", but "+a+" × "+x0+" is equal to "+c+", not less than it."],[bad2,"This leaves out 1, which also works."],[bad3,"This includes numbers that are too big."]],good)}});
function fac(k){return"(x"+(k<0?"-":"+")+Math.abs(k)+")"}
G("Quadratic Equations","qe8","s",2,0,function(u){var p=u.int(-7,7),q=u.int(-7,7),b=-(p+q),c=p*q;if(p==q||p==0||q==0)throw new Error("x");
 return{q:T`Solve the equation $x^2${b?(b<0?"-":"+")+(Math.abs(b)==1?"":Math.abs(b))+"x":""}${c<0?"-":"+"}${Math.abs(c)}=0$ by factorisation.`,
 a:T`We need two numbers whose sum is $${b}$ and whose product is $${c}$. They are $${-p}$ and $${-q}$.\n$(x${(-p)<0?"-":"+"}${Math.abs(p)})(x${(-q)<0?"-":"+"}${Math.abs(q)})=0$\n$x=${p}$ or $x=${q}$`}});
G("Quadratic Equations","qe9","s",2,1,function(u){var a=u.pick([1,2,3]),b=u.int(-8,8),c=u.int(-6,6),D=b*b-4*a*c;if(a==0||b==0||c==0)throw new Error("x");
 var nat=D>0?(Math.sqrt(D)%1==0?"real and distinct (rational)":"real and distinct"):D==0?"real and equal":"not real";
 return{q:T`Find the discriminant of $${a==1?"":a}x^2${b<0?"-":"+"}${Math.abs(b)==1?"":Math.abs(b)}x${c<0?"-":"+"}${Math.abs(c)}=0$ and state the nature of its roots.`,
 a:T`$D=b^2-4ac=(${b})^2-4(${a})(${c})=${b*b}-${4*a*c}=${D}$\n${D>0?"$D>0$":D==0?"$D=0$":"$D<0$"}, so the roots are ${nat}.`}});
G("Ratio and Proportion","rp7","s",2,0,function(u){var kind=u.pick(["fourth","third","mean"]),a,b,c;
 if(kind=="fourth"){a=u.pick([2,3,4,5,6]);b=u.pick([4,6,8,9,10,12]);c=u.pick([3,5,7,9,15]);var ans=b*c/a;if(ans%1)throw new Error("x");
  return{q:T`Find the fourth proportional to ${a}, ${b} and ${c}.`,a:T`Let the fourth proportional be $x$. Then $${a}:${b}=${c}:x$\n$x=\frac{${b}\times ${c}}{${a}}=${ans}$`}}
 if(kind=="third"){a=u.pick([2,3,4,5,6,8]);var t=u.int(2,5);b=a*t;var ans2=b*b/a;
  return{q:T`Find the third proportional to ${a} and ${b}.`,a:T`Let the third proportional be $x$. Then $${a}:${b}=${b}:x$\n$x=\frac{${b}\times ${b}}{${a}}=${ans2}$`}}
 a=u.pick([2,3,4,5,8,9,12,16,18,25]);var s=u.pick([2,3,4,6,8,9,12]);b=a*s*s;var m=a*s;
 return{q:T`Find the mean proportional between ${a} and ${b}.`,a:T`Mean proportional $=\sqrt{${a}\times ${b}}=\sqrt{${a*b}}=${m}$`}});
G("Ratio and Proportion","rp8","mcq",1,1,function(u){var a=u.int(2,9),b=u.int(2,9);if(a==b)throw new Error("x");
 return{q:T`If $\frac{x}{y}=\frac{${a}}{${b}}$, then the value of $\frac{x+y}{x-y}$ is`,a:T`$${u.fr(a+b,a-b)}$`,w:[T`$${u.fr(a-b,a+b)}$`,T`$${u.fr(a,b)}$`,T`$${u.fr(a+b,b)}$`],y:QGEN.why(String,[[T`$${u.fr(a-b,a+b)}$`,"This is upside down."],[T`$${u.fr(a,b)}$`,"This is only x/y, which is given in the question."],[T`$${u.fr(a+b,b)}$`,"This is (x + y)/y. The bottom should be x − y."]],T`$${u.fr(a+b,a-b)}$`)}});
G("Factorisation of Polynomials","fp6","s",2,1,function(u){var a=u.int(-4,4),A=u.pick([1,2,3]),b=u.int(-5,5),c=u.int(-6,6),d=u.int(-6,6);
 var f=function(x){return A*x*x*x+b*x*x+c*x+d},poly=u.poly([A,b,c,d],"x");
 return{q:T`Using the remainder theorem, find the remainder when $${poly}$ is divided by $(x${a<0?"+":"-"}${Math.abs(a)||0})$.`.replace("(x-0)","x"),
 a:T`By the remainder theorem, the remainder is $f(${a})$.\n$f(${a})=${A}(${a})^3+(${b})(${a})^2+(${c})(${a})+(${d})=${f(a)}$`}});
G("Matrices","mx7","s",2,0,function(u){var r=function(){return u.int(-5,6)},A=[[r(),r()],[r(),r()]],Bm=[[r(),r()],[r(),r()]],op=u.pick(["+","-","2A+"]),
 R=[[0,0],[0,0]],i,j;for(i=0;i<2;i++)for(j=0;j<2;j++)R[i][j]=op=="+"?A[i][j]+Bm[i][j]:op=="-"?A[i][j]-Bm[i][j]:2*A[i][j]+Bm[i][j];
 var ex=op=="+"?"A+B":op=="-"?"A-B":"2A+B";
 return{q:T`If $A=${mt(A)}$ and $B=${mt(Bm)}$, find $${ex}$.`,a:T`$${ex}=${mt(R)}$`}});
G("Matrices","mx8","mcq",1,1,function(u){var r=function(){return u.int(-4,5)},A=[[r(),r()],[r(),r()]],k=u.pick([2,3,-1,4]),R=A.map(function(row){return row.map(function(z){return k*z})}),
 ws=[A.map(function(row){return row.map(function(z){return z+k})}),A.map(function(row){return row.map(function(z){return z*k+1})}),[[R[0][1],R[0][0]],[R[1][0],R[1][1]]]];
 var good=T`$${mt(R)}$`,seen={};seen[good]=1;var w=[];ws.forEach(function(m){var s=T`$${mt(m)}$`;if(!seen[s]){seen[s]=1;w.push(s)}});if(w.length<3)throw new Error("x");
 return{q:T`If $A=${mt(A)}$, then $${k}A$ is`,a:good,w:w,y:QGEN.why(String,[[T`$${mt(ws[0])}$`,"You get this if you add "+k+" to every number instead of multiplying."],[T`$${mt(ws[2])}$`,"The two numbers in the first row are the wrong way round."]],good)}});
G("Arithmetic and Geometric Progression","ag6","s",2,0,function(u){var kind=u.pick(["an","sn","gp"]);
 if(kind=="an"){var a=u.int(-8,15),d=u.pick([-4,-3,-2,2,3,4,5,6,7]),n=u.int(8,30);return{q:T`Find the ${n}th term of the A.P. $${a}, ${a+d}, ${a+2*d}, \ldots$`,a:T`$a=${a}$, $d=${d}$\n$T_{${n}}=a+(n-1)d=${a}+${n-1}\times(${d})=${a+(n-1)*d}$`}}
 if(kind=="sn"){var a2=u.int(1,12),d2=u.pick([2,3,4,5,6]),n2=u.int(10,25);return{q:T`Find the sum of the first ${n2} terms of the A.P. $${a2}, ${a2+d2}, ${a2+2*d2}, \ldots$`,a:T`$S_n=\frac{n}{2}[2a+(n-1)d]=\frac{${n2}}{2}[2(${a2})+${n2-1}(${d2})]=${u.n(n2/2*(2*a2+(n2-1)*d2),1)}$`}}
 var g=u.int(1,6),r=u.pick([2,3,-2,-3]),n3=u.int(4,7);return{q:T`Find the ${n3}th term of the G.P. $${g}, ${g*r}, ${g*r*r}, \ldots$`,a:T`$a=${g}$, $r=${r}$\n$T_{${n3}}=ar^{n-1}=${g}\times(${r})^{${n3-1}}=${g*Math.pow(r,n3-1)}$`}});

/* ---- Geometry ---- */
G("Coordinate Geometry","cg10","s",2,0,function(u){var x1=u.int(-8,8),y1=u.int(-8,8),x2=x1+2*u.int(-4,4),y2=y1+2*u.int(-4,4);if(x1==x2&&y1==y2)throw new Error("x");
 return{q:T`Find the coordinates of the midpoint of the line segment joining $A${pt(x1,y1)}$ and $B${pt(x2,y2)}$.`.replace(/\{|\}/g,""),
 a:T`Midpoint $=\left(\frac{${x1}+(${x2})}{2},\ \frac{${y1}+(${y2})}{2}\right)=${pt((x1+x2)/2,(y1+y2)/2)}$`}});
G("Coordinate Geometry","cg11","s",2,1,function(u){var a=u.pick([1,2,3,4,5]),b=u.pick([2,3,4,5,-2,-3,-4]),c=u.int(1,9)*u.pick([-1,1]);
 return{q:T`Find the slope of the line $${a==1?"":a}x${b<0?"-":"+"}${Math.abs(b)}y${c<0?"-":"+"}${Math.abs(c)}=0$ and the slope of a line perpendicular to it.`,
 a:T`Write the equation as $y=mx+c$: $${b}y=-${a}x${c<0?"+":"-"}${Math.abs(c)}$, so $y=-\frac{${a}}{${b}}x\ldots$\nSlope $m_1=${u.fr(-a,b)}$\nSlope of a perpendicular line $m_2=-\frac{1}{m_1}=${u.fr(b,a)}$`}});
G("Coordinate Geometry","cg12","mcq",1,1,function(u){var x1=u.int(-5,5),y1=u.int(-5,5),m=u.pick([2,3,-1,-2,4]),c=y1-m*x1,
 f=function(mm,cc){return T`$y=${mm==1?"":mm==-1?"-":mm}x${cc==0?"":(cc<0?"-":"+")+Math.abs(cc)}$`},
 cs=u.shuf([-c,c+1,c-1,c+2,c-2,y1+m*x1].filter(function(z,i,a){return z!=c&&a.indexOf(z)==i}));
 return{q:T`The equation of the line with slope ${m} passing through the point $${pt(x1,y1)}$ is`,a:f(m,c),w:cs.slice(0,3).map(function(z){return f(m,z)}),y:QGEN.why(function(z){return f(m,z)},[[-c,"The slope is right, but the last number has the wrong sign."],[y1+m*x1,"You get this if you add instead of subtracting. Here c = y − mx."]],c)}});
G("Similarity","sm6","s",2,1,function(u){var p=u.pick([2,3,4,5,6]),q=p+u.pick([1,2,3]);
 return{q:T`$\triangle ABC\sim\triangle PQR$ and $AB:PQ=${p}:${q}$. Find the ratio of the areas of the two triangles.`,a:T`Ratio of areas $=\left(\frac{AB}{PQ}\right)^2=\left(\frac{${p}}{${q}}\right)^2=${p*p}:${q*q}$`}});
G("Similarity","sm7","mcq",1,1,function(u){var p=u.pick([2,3,4,5]),k=u.pick([2,3,4]),A1=u.int(2,9)*p*p;
 return{q:T`Two similar triangles have areas ${A1} cm$^2$ and ${A1*k*k/(1)} cm$^2$. The ratio of their corresponding sides is`,a:T`$1:${k}$`,w:[T`$1:${k*k}$`,T`$${k}:1$`,T`$1:${k*k*k}$`],y:QGEN.why(String,[[T`$1:${k*k}$`,"This is the ratio of the areas. Take the square root for the sides."],[T`$${k}:1$`,"The two numbers are the wrong way round."]],T`$1:${k}$`)}});
G("Circles","ci10","s",2,0,function(u){var A1=u.int(60,120),th=u.pick([70,80,100,110,130,140]),kind=u.pick(["cyc","ctr"]);
 if(kind=="cyc")return{q:T`$ABCD$ is a cyclic quadrilateral and $\angle A=${A1}^\circ$. Find $\angle C$.`,a:T`Opposite angles of a cyclic quadrilateral are supplementary.\n$\angle C=180^\circ-${A1}^\circ=${180-A1}^\circ$`};
 return{q:T`An arc $AB$ subtends an angle of $${th}^\circ$ at the centre $O$ of a circle. Find the angle it subtends at a point $C$ on the remaining part of the circle.`,a:T`Angle at the circumference $=\frac{1}{2}\times ${th}^\circ=${th/2}^\circ$`}});
G("Mensuration","me10","s",2,0,function(u){var kind=u.pick(["sph","cyl","cone"]),r=7*u.int(1,3),h=u.int(3,14);
 if(kind=="sph")return{q:T`Find the volume of a sphere of radius ${r} cm. (Take $\pi=\frac{22}{7}$.)`,a:T`$V=\frac{4}{3}\pi r^3=\frac{4}{3}\times\frac{22}{7}\times ${r}^3=${u.n(4*22/7*r*r*r/3,2)}$ cm$^3$`};
 if(kind=="cyl")return{q:T`Find the curved surface area of a cylinder of radius ${r} cm and height ${h} cm. (Take $\pi=\frac{22}{7}$.)`,a:T`CSA $=2\pi rh=2\times\frac{22}{7}\times ${r}\times ${h}=${u.n(2*22/7*r*h,2)}$ cm$^2$`};
 return{q:T`Find the volume of a cone of base radius ${r} cm and height ${h*3} cm. (Take $\pi=\frac{22}{7}$.)`,a:T`$V=\frac{1}{3}\pi r^2h=\frac{1}{3}\times\frac{22}{7}\times ${r*r}\times ${h*3}=${u.n(22/7*r*r*h,2)}$ cm$^3$`}});
G("Trigonometry","tr9","s",2,1,function(u){var tr=u.pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),sw=u.p(.5),o=sw?tr[1]:tr[0],a=sw?tr[0]:tr[1],h=tr[2],f=u.pick(["sin","cos","tan"]),
 given=f=="sin"?"\\frac{"+o+"}{"+h+"}":f=="cos"?"\\frac{"+a+"}{"+h+"}":"\\frac{"+o+"}{"+a+"}",ask=f=="sin"?["\\cos A","\\tan A"]:f=="cos"?["\\sin A","\\tan A"]:["\\sin A","\\cos A"],
 v={"\\cos A":"\\frac{"+a+"}{"+h+"}","\\tan A":"\\frac{"+o+"}{"+a+"}","\\sin A":"\\frac{"+o+"}{"+h+"}"};
 return{q:"If $\\"+f+" A="+given+"$ and $A$ is acute, find the values of $"+ask[0]+"$ and $"+ask[1]+"$.",
 a:"Draw a right-angled triangle with $\\"+f+" A="+given+"$. Its sides are "+o+", "+a+" and "+h+" (hypotenuse), because "+o+"\u00b2 + "+a+"\u00b2 = "+h+"\u00b2.\n$"+ask[0]+"="+v[ask[0]]+"$ and $"+ask[1]+"="+v[ask[1]]+"$"}});
G("Trigonometry","tr10","mcq",1,1,function(u){var al=u.pick([10,15,20,25,35,40]),
 items=[["\\frac{\\sin "+al+"^\\circ}{\\cos "+(90-al)+"^\\circ}","1"],["\\sin^2 "+al+"^\\circ+\\cos^2 "+al+"^\\circ","1"],["\\cos "+al+"^\\circ\\ \\operatorname{cosec}\\ "+(90-al)+"^\\circ","1"],["\\tan "+al+"^\\circ\\ \\tan "+(90-al)+"^\\circ","1"],["\\sin "+al+"^\\circ-\\cos "+(90-al)+"^\\circ","0"],["\\sec^2 "+al+"^\\circ-\\tan^2 "+al+"^\\circ","1"]],it=u.pick(items),ans=it[1],
 ws=["0","1","2","-1","\\frac{1}{2}"].filter(function(z){return z!=ans});
 return{q:T`The value of $${it[0]}$ is`,a:T`$${ans}$`,w:u.shuf(ws).slice(0,3).map(function(z){return T`$${z}$`})}});
G("Statistics","st6","s",2,1,function(u){var n=u.int(5,12),m=u.int(12,40),d=u.int(1,5),add=u.p(.5),S1=n*m;
 if(add){var x=m+(n+1)*d,nm=m+d;
  return{q:T`The mean of ${n} observations is ${m}. If one more observation, ${x}, is included, find the new mean.`,a:T`Sum of ${n} observations $=${n}\times ${m}=${S1}$\nNew sum $=${S1}+${x}=${S1+x}$ and the number of observations $=${n+1}$\nNew mean $=\frac{${S1+x}}{${n+1}}=${nm}$`}}
 var x2=m+(n-1)*d,nm2=m-d;
 return{q:T`The mean of ${n} observations is ${m}. If the observation ${x2} is removed, find the mean of the remaining observations.`,a:T`Sum of ${n} observations $=${n}\times ${m}=${S1}$\nNew sum $=${S1}-${x2}=${S1-x2}$ and the number of observations $=${n-1}$\nNew mean $=\frac{${S1-x2}}{${n-1}}=${nm2}$`}});
G("Probability","pb8","s",2,0,function(u){var kind=u.pick(["not","die","coin"]),e;
 if(kind=="not"){var tot=u.pick([8,10,12,15,20,25]),k=u.int(1,tot-1);return{q:T`The probability of an event $E$ is $\frac{${k}}{${tot}}$. Find the probability of the event "not $E$".`,a:T`$P(\text{not }E)=1-P(E)=1-\frac{${k}}{${tot}}=\frac{${tot-k}}{${tot}}${u.gcd(tot-k,tot)>1?"="+u.fr(tot-k,tot):""}$`}}
 if(kind=="die"){e=u.pick([["a number greater than 2",4],["a prime number",3],["an odd number",3],["a multiple of 3",2],["a number less than 5",4],["a number that is not 6",5]]);return{q:T`A fair die is thrown once. Find the probability of getting ${e[0]}.`,a:T`Total outcomes $=6$, favourable outcomes $=${e[1]}$\n$P=\frac{${e[1]}}{6}${u.gcd(e[1],6)>1?"="+u.fr(e[1],6):""}$`}}
 var n=u.pick([3,4,5,6,8,10]),r=u.int(1,n-1),w=u.int(1,n-1);return{q:T`A box contains ${r} red, ${w} white and ${n} blue marbles. A marble is drawn at random. Find the probability that it is not blue.`,a:T`Total marbles $=${r}+${w}+${n}=${r+w+n}$\nNot blue $=${r+w}$, so $P=\frac{${r+w}}{${r+w+n}}${u.gcd(r+w,r+w+n)>1?"="+u.fr(r+w,r+w+n):""}$`}});

/* ---- Trigonometric identities: families composed with random variable names and arrangements ---- */
var VAR=["\\theta","A","\\alpha","x"];
function ident(u,th){
 var s="\\sin "+th,c="\\cos "+th,t="\\tan "+th,ct="\\cot "+th,se="\\sec "+th,cs="\\operatorname{cosec} "+th;
 var F=[
 function(){var p=u.pick([[se,t,"\\sec^2 "+th,"\\tan^2 "+th,"1+"+"\\tan^2 "+th],[cs,ct,"\\operatorname{cosec}^2 "+th,"\\cot^2 "+th,"1+\\cot^2 "+th]]);
  return{q:"("+p[0]+"-"+p[1]+")("+p[0]+"+"+p[1]+")=1",a:"LHS $=("+p[0]+")^2-("+p[1]+")^2="+p[2]+"-"+p[3]+"=("+p[4]+")-"+p[3]+"=1=$ RHS"}},
 function(){var k=u.pick([[s,c],[c,s]]),A1=k[0].replace(" ","^2 "),B1=k[1].replace(" ","^2 "),A2=k[0].replace(" ","^4 "),B2=k[1].replace(" ","^4 ");
  return{q:A2+"-"+B2+"="+A1+"-"+B1,a:"LHS $=("+A1+"-"+B1+")("+A1+"+"+B1+")=("+A1+"-"+B1+")\\times 1="+A1+"-"+B1+"=$ RHS"}},
 function(){return{q:"("+s+"+"+c+")^2+("+s+"-"+c+")^2=2",a:"LHS $=("+s.replace(" ","^2 ")+"+2"+s+c+"+"+c.replace(" ","^2 ")+")+("+s.replace(" ","^2 ")+"-2"+s+c+"+"+c.replace(" ","^2 ")+")=2("+s.replace(" ","^2 ")+"+"+c.replace(" ","^2 ")+")=2\\times 1=2=$ RHS"}},
 function(){return{q:t+"+"+ct+"="+se+cs,a:"LHS $=\\frac{\\sin "+th+"}{\\cos "+th+"}+\\frac{\\cos "+th+"}{\\sin "+th+"}=\\frac{\\sin^2 "+th+"+\\cos^2 "+th+"}{\\sin "+th+"\\cos "+th+"}=\\frac{1}{\\sin "+th+"\\cos "+th+"}="+se+cs+"=$ RHS"}},
 function(){return{q:"(1-\\cos^2 "+th+")(1+\\cot^2 "+th+")=1",a:"LHS $=\\sin^2 "+th+"\\times\\operatorname{cosec}^2 "+th+"=\\sin^2 "+th+"\\times\\frac{1}{\\sin^2 "+th+"}=1=$ RHS"}},
 function(){return{q:"\\frac{1}{1+"+s+"}+\\frac{1}{1-"+s+"}=2\\sec^2 "+th,a:"LHS $=\\frac{(1-"+s+")+(1+"+s+")}{1-\\sin^2 "+th+"}=\\frac{2}{\\cos^2 "+th+"}=2\\sec^2 "+th+"=$ RHS"}},
 function(){return{q:"\\frac{"+s+"}{1+"+c+"}+\\frac{1+"+c+"}{"+s+"}=2\\operatorname{cosec} "+th,a:"LHS $=\\frac{\\sin^2 "+th+"+(1+"+c+")^2}{"+s+"(1+"+c+")}=\\frac{2+2"+c+"}{"+s+"(1+"+c+")}=\\frac{2}{"+s+"}=2\\operatorname{cosec} "+th+"=$ RHS"}},
 function(){return{q:"\\frac{1-"+s+"}{1+"+s+"}=("+se+"-"+t+")^2",a:"RHS $=\\left(\\frac{1}{\\cos "+th+"}-\\frac{\\sin "+th+"}{\\cos "+th+"}\\right)^2=\\frac{(1-"+s+")^2}{\\cos^2 "+th+"}=\\frac{(1-"+s+")^2}{(1-"+s+")(1+"+s+")}=\\frac{1-"+s+"}{1+"+s+"}=$ LHS"}}];
 var r=F[u.int(0,F.length-1)]();return{q:"Prove that $"+r.q+"$.",a:r.a}}
G("Trigonometry","tr11","n",3,2,function(u){return ident(u,u.pick(VAR))});
G("Trigonometry","tr12","s",2,1,function(u){var th=u.pick(VAR),k=u.pick([2,3,4,5,6]),j=u.pick([0,0,1,2,3,-1,-2]),
 E=[["(1+\\tan^2 "+th+")(1-\\sin^2 "+th+")","\\sec^2 "+th+"\\times\\cos^2 "+th],["(\\sec^2 "+th+"-1)\\cot^2 "+th,"\\tan^2 "+th+"\\cot^2 "+th],["(\\operatorname{cosec}^2 "+th+"-1)\\tan^2 "+th,"\\cot^2 "+th+"\\tan^2 "+th],["\\sin "+th+"\\operatorname{cosec} "+th,"\\sin "+th+"\\times\\frac{1}{\\sin "+th+"}"],["\\frac{1}{1+\\tan^2 "+th+"}+\\frac{1}{1+\\cot^2 "+th+"}","\\cos^2 "+th+"+\\sin^2 "+th],["\\cos^2 "+th+"(1+\\tan^2 "+th+")","\\cos^2 "+th+"\\times\\sec^2 "+th],["\\tan "+th+"\\cos "+th+"\\operatorname{cosec} "+th,"\\frac{\\sin "+th+"}{\\cos "+th+"}\\times\\cos "+th+"\\times\\frac{1}{\\sin "+th+"}"]],e=u.pick(E),
 ex=k+"\\left("+e[0]+"\\right)"+(j?(j<0?"-":"+")+Math.abs(j):"");
 return{q:"Simplify: $"+ex+"$",a:"The bracket: $"+e[0]+"="+e[1]+"=1$\nExpression $="+k+"\\times 1"+(j?(j<0?"-":"+")+Math.abs(j):"")+"="+(k+j)+"$"}});
})();
(function(){
QGEN.cw("Mathematics",{"GST":5,"Banking (Recurring Deposit)":4,"Shares and Dividends":5,"Linear Inequations":5,"Quadratic Equations":8,"Ratio and Proportion":6,"Factorisation of Polynomials":6,"Matrices":6,"Arithmetic and Geometric Progression":7,"Coordinate Geometry":8,"Similarity":6,"Loci":3,"Circles":7,"Constructions":3,"Mensuration":8,"Trigonometry":10,"Statistics":7,"Probability":5});
})();
