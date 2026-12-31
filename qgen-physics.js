(function(){
"use strict";
var B=QGEN,T=B.T,S="Physics";
function G(c,id,t,m,d,fn){B.gen(S,c,id,t,m,d,fn)}
function dn(u,v,f){var seen={},out=[],big=Math.abs(v)>=60,isI=Number.isInteger(v),i,c;
 if(big)c=u.shuf([1.1,.9,1.25,.8,1.5,.75,2,.5,1.2,.95,1.05,.6]).map(function(k){var x=v*k;return isI?Math.round(x):Math.round(x*100)/100});
 else c=u.shuf([v*2,v/2,v+1,v-1,v*1.5,v*3,v+2,v-2,v*.8,v*1.2,v*.25,v*4]);
 seen[f(v)]=1;for(i=0;i<c.length&&out.length<3;i++){if(!isFinite(c[i])||c[i]<=0)continue;var s=f(c[i]);if(!seen[s]){seen[s]=1;out.push(s)}}
 var k=2;while(out.length<3){var s2=f(v*(1+k++*.35));if(!seen[s2]){seen[s2]=1;out.push(s2)}}return out}
function need(c){if(!c)throw new Error("x")}
function two(x){return Math.abs(x*100-Math.round(x*100))<1e-7}

/* ================= Force ================= */
G("Force","f1","n",3,1,function(u){var W1=u.pick([2,3,4,5,6,8,10,12,15,20]),d1=u.int(10,40),W2=u.pick([1,2,3,4,5,6,8,10,12,15,20,25]),d2=W1*d1/W2;
 need(d2%1===0&&d2>=5&&d2<=45&&W1!=W2);var L1=50-d1,L2=50+d2;
 return{q:T`A uniform metre rule is pivoted at its centre (the 50 cm mark). A weight of ${W1} N is hung at the ${L1} cm mark. At which mark must a weight of ${W2} N be hung on the other side to keep the rule horizontal?`,
 a:T`The rule is pivoted at its centre, so its own weight passes through the pivot and has no moment.\nDistance of the ${W1} N weight from the pivot $=50-${L1}=${d1}$ cm\nBy the principle of moments: $${W1}\times ${d1}=${W2}\times d$\n$d=\frac{${W1*d1}}{${W2}}=${d2}$ cm\nThe ${W2} N weight must be hung at the $50+${d2}=${L2}$ cm mark.`}});
G("Force","f2","n",3,0,function(u){var F=u.pick([5,8,10,12,15,20,25,30,40,50]),d=u.pick([10,20,25,40,50,60,80]),dd=u.pick([20,25,40,50,100,125,200]);var M=F*d/100;var F2=M*100/dd;need(dd!=d&&F2%1===0);
 return{q:T`A force of ${F} N is applied perpendicular to a door at a distance of ${d} cm from its hinge. (i) Find the moment of the force about the hinge in N m. (ii) What force must be applied at ${dd} cm from the hinge to produce the same moment?`,
 a:T`(i) Moment of force $=$ force $\times$ perpendicular distance from the pivot\n$=${F}\times\frac{${d}}{100}=${u.n(M,3)}$ N m\n(ii) $F'\times\frac{${dd}}{100}=${u.n(M,3)}$, so $F'=\frac{${u.n(M,3)}\times 100}{${dd}}=${F2}$ N`}});
G("Force","f3","n",3,1,function(u){var F=u.pick([2,3,4,5,6,8,10,12,15,20]),d=u.pick([20,25,30,40,50,60]),C=F*d/100,F2=u.pick([1,2,4,5,10]);var dd=C/F2;need(F2!=F&&dd>0&&two(dd*100)&&dd*100%1===0);
 return{q:T`A driver turns a steering wheel by applying two equal and opposite forces of ${F} N each at the two ends of a diameter of the wheel, which is ${d} cm long. (i) Name the effect produced. (ii) Find the moment of this couple. (iii) What would be the length of the diameter if forces of ${F2} N each gave the same moment?`,
 a:T`(i) The two forces form a couple, which produces rotation.\n(ii) Moment of the couple $=$ one force $\times$ perpendicular distance between the forces\n$=${F}\times\frac{${d}}{100}=${u.n(C,3)}$ N m\n(iii) $${F2}\times d=${u.n(C,3)}$, so $d=\frac{${u.n(C,3)}}{${F2}}=${u.n(dd,3)}$ m $=${u.n(dd*100,1)}$ cm`}});
G("Force","f4","n",4,2,function(u){var w=u.pick([1,1.5,2,2.5,3,4,5]),p=u.pick([30,32,35,40,42,45]),a=u.pick([5,10,12,15,20]),W=w*(50-p)/(p-a);need(a<p&&two(W)&&W>0);
 return{q:T`A uniform metre rule of weight ${w} N is balanced horizontally on a knife-edge placed at the ${p} cm mark when a weight $W$ is hung at the ${a} cm mark. Find $W$.`,
 a:T`The weight of a uniform rule acts at its centre, the 50 cm mark.\nMoment of the rule's weight about the pivot $=${w}\times(50-${p})=${u.n(w*(50-p),2)}$ N cm (clockwise)\nMoment of $W$ $=W\times(${p}-${a})=${p-a}W$ N cm (anticlockwise)\nFor equilibrium: $${p-a}W=${u.n(w*(50-p),2)}$\n$W=${u.n(W,2)}$ N`}});
G("Force","f5","mcq",1,0,function(u){var F=u.pick([4,5,6,8,10,12,15,20,25]),d=u.pick([10,20,25,30,40,50,60,80]),M=F*d/100;
 return{q:T`A force of ${F} N acts at a distance of ${d} cm from the pivot, at right angles to the lever arm. The moment of the force about the pivot is`,a:u.n(M,2)+" N m",w:dn(u,M,function(x){return u.n(x,2)+" N m"})}});
G("Force","f6","s",2,1,function(u){var W1=u.pick([20,30,40,50,60,80]),d1=u.pick([0.5,0.6,0.8,1,1.2,1.5,2]),W2=u.pick([25,40,50,75,100,120]),d2=W1*d1/W2;need(two(d2)&&W1!=W2);
 return{q:T`On a see-saw, a boy of weight ${W1} N sits ${d1} m from the pivot. Where should a girl of weight ${W2} N sit on the other side to balance it?`,
 a:T`By the principle of moments: $${W1}\times ${d1}=${W2}\times d$\n$d=\frac{${u.n(W1*d1,2)}}{${W2}}=${u.n(d2,2)}$ m from the pivot`}});

/* ================= Work, Power and Energy ================= */
G("Work, Power and Energy","w1","n",3,0,function(u){var m=u.pick([40,45,50,55,60,65,70]),h=u.pick([3,4,5,6,8,10,12,15]),t=u.pick([5,6,8,10,12,15,20,25]),Wk=m*10*h,P=Wk/t;need(two(P));
 return{q:T`A boy of mass ${m} kg climbs a staircase of height ${h} m in ${t} s. Find (i) the work done by him against gravity, (ii) his power. (Take $g=10$ m/s$^2$.)`,
 a:T`(i) Work done $=mgh=${m}\times 10\times ${h}=${Wk}$ J\n(ii) Power $=\frac{\text{work done}}{\text{time}}=\frac{${Wk}}{${t}}=${u.n(P,2)}$ W`}});
G("Work, Power and Energy","w2","n",3,1,function(u){var v=u.pick([5,10,15,20,25,30]),h=v*v/20,m=u.pick([0.5,1,2,3,4,5,10,20]);
 return{q:T`A body of mass ${m} kg is dropped from a height of ${u.n(h,2)} m. Find (i) its potential energy at the top, (ii) its kinetic energy just before it hits the ground, (iii) its speed at that instant. (Take $g=10$ m/s$^2$ and neglect air resistance.)`,
 a:T`(i) PE $=mgh=${m}\times 10\times ${u.n(h,2)}=${u.n(m*10*h,2)}$ J\n(ii) By conservation of energy, KE just before landing $=$ PE at the top $=${u.n(m*10*h,2)}$ J\n(iii) $\frac{1}{2}mv^2=${u.n(m*10*h,2)}$, so $v^2=\frac{2\times ${u.n(m*10*h,2)}}{${m}}=${v*v}$ and $v=${v}$ m/s`}});
G("Work, Power and Energy","w3","n",4,2,function(u){var V=u.pick([60,120,180,240,300,360,480,600]),h=u.pick([10,15,20,25,30,40,50]),P=V*10*h/60,hp=P/746;
 return{q:T`A pump raises ${V} litres of water every minute from a well ${h} m deep. Find the power of the pump (i) in watt, (ii) in horse power, correct to 2 decimal places. (1 litre of water has a mass of 1 kg, $g=10$ m/s$^2$ and 1 h.p. $=746$ W.)`,
 a:T`Mass of water lifted per minute $=${V}$ kg\nWork done per minute $=mgh=${V}\times 10\times ${h}=${V*10*h}$ J\n(i) Power $=\frac{${V*10*h}}{60}=${u.n(P,2)}$ W\n(ii) Power in h.p. $=\frac{${u.n(P,2)}}{746}=${u.n(hp,2)}$ h.p.`}});
G("Work, Power and Energy","w4","n",3,1,function(u){var v=u.pick([10,15,20,25,30,40]),m=u.pick([0.2,0.5,1,2,4,5]),h=v*v/20,KE=0.5*m*v*v;
 return{q:T`A ball of mass ${m} kg is thrown vertically upwards with a speed of ${v} m/s. Find (i) its kinetic energy at the instant of projection, (ii) the maximum height it reaches, (iii) its potential energy at the highest point. (Take $g=10$ m/s$^2$.)`,
 a:T`(i) KE $=\frac{1}{2}mv^2=\frac{1}{2}\times ${m}\times ${v}^2=${u.n(KE,2)}$ J\n(ii) At the highest point all the KE becomes PE: $mgh=${u.n(KE,2)}$\n$h=\frac{${u.n(KE,2)}}{${m}\times 10}=${u.n(h,2)}$ m\n(iii) PE at the highest point $=${u.n(KE,2)}$ J`}});
G("Work, Power and Energy","w5","n",3,2,function(u){var m=u.pick([500,800,1000,1200,1500]),v=u.pick([5,10,15,20,25]),KE=0.5*m*v*v,F=u.pick([500,1000,1250,2000,2500,5000]),d=KE/F;need(two(d)&&d>0.4&&d<500);
 return{q:T`A car of mass ${m} kg is moving with a speed of ${v} m/s. A constant braking force of ${F} N brings it to rest. Find (i) the kinetic energy of the car, (ii) the work done by the braking force, (iii) the distance travelled before it stops.`,
 a:T`(i) KE $=\frac{1}{2}mv^2=\frac{1}{2}\times ${m}\times ${v}^2=${u.n(KE,2)}$ J\n(ii) Work done by the brakes $=$ change in KE $=${u.n(KE,2)}$ J\n(iii) Work $=F\times d$, so $d=\frac{${u.n(KE,2)}}{${F}}=${u.n(d,2)}$ m`}});
G("Work, Power and Energy","w6","s",2,0,function(u){var m=u.pick([2,4,5,8,10,20,50,100,500,1000]),v=u.pick([2,3,4,5,6,8,10,12,15,20]),KE=0.5*m*v*v;
 return{q:T`Calculate the kinetic energy of a body of mass ${m} kg moving with a speed of ${v} m/s.`,a:T`KE $=\frac{1}{2}mv^2=\frac{1}{2}\times ${m}\times ${v}^2=${u.n(KE,2)}$ J`}});
G("Work, Power and Energy","w7","s",2,0,function(u){var W=u.pick([1200,1500,1800,2400,3000,4500,6000,9000]),t=u.pick([10,20,30,40,60,100]),P=W/t;need(two(P));
 return{q:T`A machine does ${W} J of work in ${t} s. Find its power in watt and in kilowatt.`,a:T`Power $=\frac{\text{work}}{\text{time}}=\frac{${W}}{${t}}=${u.n(P,3)}$ W $=${u.n(P/1000,5)}$ kW`}});
G("Work, Power and Energy","w8","mcq",1,1,function(u){var m=u.pick([2,4,5,10,20]),h=u.pick([2,3,5,8,10,12,15,20]),E=m*10*h;
 return{q:T`The potential energy gained by a body of mass ${m} kg when it is raised through ${h} m is (take $g=10$ m/s$^2$)`,a:E+" J",w:dn(u,E,function(x){return Math.round(x)+" J"})}});
G("Work, Power and Energy","w9","mcq",1,1,function(u){var m=u.pick([1,2,4,5,10]),v=u.pick([2,4,6,8,10,12,20]),E=0.5*m*v*v;
 return{q:T`A body of mass ${m} kg moves with a speed of ${v} m/s. Its kinetic energy is`,a:u.n(E,2)+" J",w:dn(u,E,function(x){return u.n(x,2)+" J"}),y:QGEN.why(function(x){return u.n(x,2)+" J"},[[m*v*v,"You get this if you forget the ½ in the formula."],[0.5*m*v,"You get this if you forget to square the speed."]],E)}});

/* ================= Machines ================= */
G("Machines","m1","n",3,1,function(u){var lb=u.pick([10,15,20,25,30,40]),eb=lb*u.pick([2,3,4,5]),L=u.pick([20,30,40,50,60,80,100,120]),VR=eb/lb,E=u.pick([L/VR*1.25,L/VR*1.2,L/VR*1.5,L/VR*1.6]),MA=L/E,eff=MA/VR*100;need(two(E)&&two(MA)&&eff<100&&eff>40&&two(eff));
 return{q:T`A first class lever has its load arm ${lb} cm and effort arm ${eb} cm. A load of ${L} N is lifted by applying an effort of ${u.n(E,2)} N. Find (i) the velocity ratio, (ii) the mechanical advantage, (iii) the efficiency of the lever.`,
 a:T`(i) For a lever, $VR=\frac{\text{effort arm}}{\text{load arm}}=\frac{${eb}}{${lb}}=${VR}$\n(ii) $MA=\frac{\text{load}}{\text{effort}}=\frac{${L}}{${u.n(E,2)}}=${u.n(MA,3)}$\n(iii) Efficiency $\eta=\frac{MA}{VR}\times 100\%=\frac{${u.n(MA,3)}}{${VR}}\times 100=${u.n(eff,2)}\%$`}});
G("Machines","m2","n",4,2,function(u){var n=u.pick([2,3,4,5,6]),L=u.pick([100,120,150,180,200,240,300,400,500,600]),eff=u.pick([60,70,75,80,85,90]),E=L/(n*eff/100);need(two(E));
 return{q:T`A block and tackle system of velocity ratio ${n} is used to raise a load of ${L} N. If its efficiency is ${eff}%, find (i) the mechanical advantage, (ii) the effort required, (iii) the effort that would be needed if the system were ideal.`,
 a:T`(i) $\eta=\frac{MA}{VR}\times 100$, so $MA=\frac{\eta\times VR}{100}=\frac{${eff}\times ${n}}{100}=${u.n(eff*n/100,2)}$\n(ii) $MA=\frac{\text{load}}{\text{effort}}$, so effort $=\frac{${L}}{${u.n(eff*n/100,2)}}=${u.n(E,2)}$ N\n(iii) For an ideal machine $MA=VR=${n}$, so effort $=\frac{${L}}{${n}}=${u.n(L/n,2)}$ N`}});
G("Machines","m3","n",4,3,function(u){var L=u.pick([40,60,80,100,120,150,200]),w=u.pick([5,10,15,20]),E=(L+w)/2,MA=L/E,eff=MA/2*100;need(two(E)&&two(MA)&&two(eff));
 return{q:T`A single movable pulley of weight ${w} N is used to lift a load of ${L} N. Assuming that there is no friction, find (i) the effort required, (ii) the mechanical advantage, (iii) the efficiency of the pulley.`,
 a:T`(i) The load and the weight of the pulley are shared by the two supporting strands: $2E=${L}+${w}$, so $E=${u.n(E,2)}$ N\n(ii) $MA=\frac{\text{load}}{\text{effort}}=\frac{${L}}{${u.n(E,2)}}=${u.n(MA,3)}$\n(iii) $VR=2$, so $\eta=\frac{MA}{VR}\times 100=\frac{${u.n(MA,3)}}{2}\times 100=${u.n(eff,2)}\%$`}});
G("Machines","m4","s",2,1,function(u){var L=u.pick([100,150,200,250,300,400,500]),n=u.pick([2,3,4,5,6]),E=u.pick([L/n*1.25,L/n*1.2,L/n*1.5,L/n*1.6,L/n*1.1]),MA=L/E,eff=MA/n*100;need(two(E)&&two(MA)&&eff<100&&two(eff));
 return{q:T`A pulley system of velocity ratio ${n} lifts a load of ${L} N when an effort of ${u.n(E,2)} N is applied. Find its mechanical advantage and its efficiency.`,
 a:T`$MA=\frac{L}{E}=\frac{${L}}{${u.n(E,2)}}=${u.n(MA,3)}$\n$\eta=\frac{MA}{VR}\times 100=\frac{${u.n(MA,3)}}{${n}}\times 100=${u.n(eff,2)}\%$`}});
G("Machines","m5","mcq",1,1,function(u){var n=u.pick([2,3,4,5,6]),L=u.pick([60,90,120,150,180,240]),E=L/n,MA=L/E;need(two(E));
 return{q:T`An ideal pulley system has a velocity ratio of ${n}. The effort needed to lift a load of ${L} N with it is`,a:u.n(E,2)+" N",w:dn(u,E,function(x){return u.n(x,2)+" N"})}});

/* ================= Refraction of Light at Plane Surfaces ================= */
G("Refraction of Light at Plane Surfaces","r1","n",3,1,function(u){var n=u.pick([1.25,1.33,1.4,1.5,1.6,1.2]),sr=u.pick([0.3,0.4,0.5,0.25,0.2,0.35]),si=n*sr;need(two(si)&&si<0.95&&si>sr);var si2=Math.round(si*1000)/1000;
 return{q:T`A ray of light passes from air into a transparent liquid. The sine of the angle of incidence is ${u.n(si2,3)} and the sine of the angle of refraction is ${sr}. (i) Find the refractive index of the liquid. (ii) Find the speed of light in the liquid. (Speed of light in air $=3\times 10^8$ m/s.)`,
 a:T`(i) $n=\frac{\sin i}{\sin r}=\frac{${u.n(si2,3)}}{${sr}}=${u.n(si2/sr,3)}$\n(ii) $n=\frac{c}{v}$, so $v=\frac{c}{n}=\frac{3\times 10^8}{${u.n(si2/sr,3)}}=${u.n(3e8/(si2/sr)/1e8,3)}\times 10^8$ m/s`}});
G("Refraction of Light at Plane Surfaces","r2","n",3,0,function(u){var n=u.pick([1.25,1.5,1.6,2,1.2,2.4,1.33]),v=3/n;
 return{q:T`The refractive index of a medium with respect to air is ${n}. Find the speed of light in this medium. How many times is it less than the speed of light in air? (Speed of light in air $=3\times 10^8$ m/s.)`,
 a:T`$n=\frac{c}{v}$, so $v=\frac{c}{n}=\frac{3\times 10^8}{${n}}=${u.n(v,3)}\times 10^8$ m/s\nThe speed is less than that in air by a factor $\frac{c}{v}=n=${n}$.`}});
G("Refraction of Light at Plane Surfaces","r3","n",3,1,function(u){var kind=u.pick([["water",4,3],["glass",3,2]]),k=u.int(1,6),real=kind[1]*k*u.pick([1,2,3]),app=real*kind[2]/kind[1];
 if(u.p(.5))return{q:T`A coin lies at the bottom of a tank filled with ${kind[0]} of refractive index $\frac{${kind[1]}}{${kind[2]}}$. The depth of the ${kind[0]} is ${real} cm. At what depth does the coin appear to be when seen from directly above?`,
 a:T`$n=\frac{\text{real depth}}{\text{apparent depth}}$\n$\frac{${kind[1]}}{${kind[2]}}=\frac{${real}}{\text{apparent depth}}$\nApparent depth $=\frac{${real}\times ${kind[2]}}{${kind[1]}}=${u.n(app,2)}$ cm`};
 return{q:T`A pond is ${real} cm deep. Viewed from above, it appears to be only ${u.n(app,2)} cm deep. Find the refractive index of water of the pond.`,
 a:T`$n=\frac{\text{real depth}}{\text{apparent depth}}=\frac{${real}}{${u.n(app,2)}}=${u.n(real/app,3)}$`}});
G("Refraction of Light at Plane Surfaces","r4","n",3,2,function(u){var P=u.pick([[2,30],[1.414,45],[1.155,60]]);
 if(u.p(.5))return{q:T`The critical angle of a transparent medium with respect to air is $${P[1]}^\circ$. Find the refractive index of the medium. (Use $\sin ${P[1]}^\circ=${P[1]==30?"0.5":P[1]==45?"0.707":"0.866"}$.)`,
 a:T`$n=\frac{1}{\sin C}=\frac{1}{\sin ${P[1]}^\circ}=\frac{1}{${P[1]==30?"0.5":P[1]==45?"0.707":"0.866"}}=${P[0]}$ (approximately)`};
 return{q:T`The refractive index of a medium is ${P[0]}. Find the critical angle for light going from this medium to air, and state two conditions for total internal reflection.`,
 a:T`$\sin C=\frac{1}{n}=\frac{1}{${P[0]}}=${P[1]==30?"0.5":P[1]==45?"0.707":"0.866"}$, so $C=${P[1]}^\circ$\nConditions for total internal reflection:\n1. The light must travel from a denser to a rarer medium.\n2. The angle of incidence in the denser medium must be greater than the critical angle.`}});
G("Refraction of Light at Plane Surfaces","r5","mcq",1,1,function(u){var n=u.pick([1.25,1.5,1.6,2,1.2,2.4]),v=3/n;
 return{q:T`The refractive index of a glass is ${n}. If the speed of light in air is $3\times 10^8$ m/s, the speed of light in the glass is`,a:T`$${u.n(v,3)}\times 10^8$ m/s`,w:dn(u,v,function(x){return T`$${u.n(x,3)}\times 10^8$ m/s`})}});
G("Refraction of Light at Plane Surfaces","r6","s",2,0,function(u){var v=u.pick([2,2.25,1.5,2.5,2.4,1.2]),n=3/v;need(two(n));
 return{q:T`The speed of light in a medium is $${v}\times 10^8$ m/s. Find the refractive index of the medium. (Speed of light in air $=3\times 10^8$ m/s.)`,a:T`$n=\frac{c}{v}=\frac{3\times 10^8}{${v}\times 10^8}=${u.n(n,3)}$`}});
G("Refraction of Light at Plane Surfaces","r7","s",2,1,function(u){var n=u.pick([1.33,1.5,1.25,2,1.6]),real=u.pick([12,15,20,24,30,40,60]),app=real/n;
 return{q:T`An object lies ${real} cm below the surface of a liquid of refractive index ${n}. Find its apparent depth when viewed from above.`,a:T`Apparent depth $=\frac{\text{real depth}}{n}=\frac{${real}}{${n}}=${u.n(app,2)}$ cm`}});

/* ================= Refraction through Lens (ray-diagram topic: ratio of heights only) ================= */
G("Refraction through Lens","l1","s",2,0,function(u){var h=u.pick([1,1.5,2,2.5,3,4,5]),m=u.pick([2,3,4,5,0.5,0.4]),hi=h*m;need(two(hi));
 return{q:T`A magnifying glass forms an image of an object ${h} cm tall. The image is ${u.n(hi,2)} cm tall. Find the magnification produced. Is the image enlarged or diminished?`,a:T`Magnification $m=\frac{\text{height of image}}{\text{height of object}}=\frac{${u.n(hi,2)}}{${h}}=${u.n(m,2)}$\nSince $m${m>1?">":"<"}1$, the image is ${m>1?"enlarged":"diminished"}.`}});
G("Refraction through Lens","l2","mcq",1,0,function(u){var h=u.pick([1,2,3,4,5]),m=u.pick([2,3,4,5,6]),hi=h*m;
 return{q:T`A lens forms an image ${hi} cm high of an object ${h} cm high. The magnification is`,a:String(m),w:dn(u,m,String)}});

/* ================= Sound ================= */
G("Sound","so1","n",3,1,function(u){var v=u.pick([330,340,332,320]),t=u.pick([0.5,1,1.5,2,2.5,3,4]),d=v*t/2;
 return{q:T`A man standing in front of a cliff claps his hands and hears an echo after ${t} s. If the speed of sound in air is ${v} m/s, find the distance of the cliff from the man. How far must he move so that the echo returns after ${t+1} s?`,
 a:T`Distance travelled by sound $=v\times t=${v}\times ${t}=${u.n(v*t,2)}$ m, which is twice the distance to the cliff.\nDistance of the cliff $=\frac{${u.n(v*t,2)}}{2}=${u.n(d,2)}$ m\nFor an echo after ${t+1} s, the cliff must be $\frac{${v}\times ${t+1}}{2}=${u.n(v*(t+1)/2,2)}$ m away, so he must move ${u.n(v/2,2)} m farther from the cliff.`}});
G("Sound","so2","n",3,1,function(u){var f=u.pick([256,320,340,400,440,500,512,660]),lam=u.pick([0.5,0.66,0.75,0.8,1,1.25,1.5,2]),v=f*lam,T1=1/f;
 return{q:T`A tuning fork of frequency ${f} Hz produces sound waves of wavelength ${lam} m in air. Find (i) the speed of sound in air, (ii) the time period of the vibrations of the fork, (iii) the distance the wave travels in 3 s.`,
 a:T`(i) $v=f\lambda=${f}\times ${lam}=${u.n(v,2)}$ m/s\n(ii) $T=\frac{1}{f}=\frac{1}{${f}}=${u.n(T1,5)}$ s\n(iii) Distance $=v\times t=${u.n(v,2)}\times 3=${u.n(v*3,2)}$ m`}});
G("Sound","so3","n",4,2,function(u){var v=u.pick([1400,1450,1500,1520,1540]),t=u.pick([0.4,0.5,0.8,1,1.2,1.6,2,3]),d=v*t/2;
 return{q:T`A ship sends an ultrasonic pulse towards the sea bed and receives the echo after ${t} s. The speed of sound in sea water is ${v} m/s. (i) Find the depth of the sea at that place. (ii) Name the device used on the ship for this purpose. (iii) Why is an ultrasonic wave used for the purpose rather than an audible sound?`,
 a:T`(i) Total distance travelled $=${v}\times ${t}=${u.n(v*t,2)}$ m, which is twice the depth.\nDepth $=\frac{${u.n(v*t,2)}}{2}=${u.n(d,2)}$ m\n(ii) SONAR (Sound Navigation And Ranging).\n(iii) Ultrasonic waves have a high frequency and a short wavelength, so they travel as a narrow beam without spreading and are reflected well; they are also inaudible and do not disturb people.`}});
G("Sound","so4","s",2,0,function(u){var v=u.pick([320,330,340,350]),d=v*0.1/2;
 return{q:T`The speed of sound in air is ${v} m/s and the sense of hearing retains a sound for 0.1 s. Find the minimum distance of a reflecting wall from a listener so that a distinct echo is heard.`,a:T`For a distinct echo the sound must take at least 0.1 s to return.\nTotal distance $=${v}\times 0.1=${u.n(v*.1,2)}$ m\nMinimum distance of the wall $=\frac{${u.n(v*.1,2)}}{2}=${u.n(d,2)}$ m`}});
G("Sound","so5","s",2,0,function(u){var n=u.pick([600,1200,1800,2400,3000,4500]),t=u.pick([2,3,5,6,10,15]),f=n/t;need(two(f));
 return{q:T`A vibrating body makes ${n} vibrations in ${t} s. Find its frequency and its time period.`,a:T`Frequency $=\frac{\text{number of vibrations}}{\text{time}}=\frac{${n}}{${t}}=${u.n(f,2)}$ Hz\nTime period $=\frac{1}{f}=\frac{1}{${u.n(f,2)}}=${u.n(1/f,5)}$ s`}});
G("Sound","so6","mcq",1,1,function(u){var f=u.pick([200,250,400,500,600,800]),lam=u.pick([0.4,0.5,0.6,0.8,1,1.5,2]),v=f*lam;
 return{q:T`A source of frequency ${f} Hz produces waves of wavelength ${lam} m. The speed of the wave is`,a:u.n(v,2)+" m/s",w:dn(u,v,function(x){return u.n(x,2)+" m/s"})}});
G("Sound","so7","mcq",1,1,function(u){var v=u.pick([330,340,320,350]),t=u.pick([1,2,3,4,5]),d=v*t/2;
 return{q:T`An echo is heard ${t} s after a sound is made in front of a distant wall. If the speed of sound is ${v} m/s, the wall is at a distance of`,a:u.n(d,2)+" m",w:dn(u,d,function(x){return u.n(x,2)+" m"}),y:QGEN.why(function(x){return u.n(x,2)+" m"},[[v*t,"You get this if you forget to halve. The sound goes to the wall and back."]],d)}});

/* ================= Current Electricity ================= */
G("Current Electricity","c1","n",3,1,function(u){var R1=u.pick([2,3,4,5,6,8,10]),R2=u.pick([3,4,6,8,10,12,15]),V=u.pick([6,9,12,18,24,30]),R=R1+R2,I=V/R;need(two(I)&&R1!=R2);
 return{q:T`Two resistors of ${R1} $\Omega$ and ${R2} $\Omega$ are connected in series across a battery of ${V} V. Find (i) the total resistance, (ii) the current in the circuit, (iii) the potential difference across each resistor.`,
 a:T`(i) $R=R_1+R_2=${R1}+${R2}=${R}\ \Omega$\n(ii) $I=\frac{V}{R}=\frac{${V}}{${R}}=${u.n(I,3)}$ A\n(iii) p.d. across ${R1} $\Omega$ $=IR_1=${u.n(I,3)}\times ${R1}=${u.n(I*R1,3)}$ V\np.d. across ${R2} $\Omega$ $=IR_2=${u.n(I,3)}\times ${R2}=${u.n(I*R2,3)}$ V`}});
G("Current Electricity","c2","n",3,1,function(u){var P=u.pick([[6,3],[12,4],[20,5],[10,10],[15,10],[12,6],[30,20],[8,8]]),V=u.pick([6,12,24,30,60]),R=P[0]*P[1]/(P[0]+P[1]),I=V/R;need(two(R)&&two(I));
 var I1=V/P[0],I2=V/P[1];
 return{q:T`Two resistors of ${P[0]} $\Omega$ and ${P[1]} $\Omega$ are connected in parallel across a ${V} V supply. Find (i) the equivalent resistance, (ii) the current in each resistor, (iii) the total current drawn from the supply.`,
 a:T`(i) $\frac{1}{R}=\frac{1}{${P[0]}}+\frac{1}{${P[1]}}=\frac{${P[0]+P[1]}}{${P[0]*P[1]}}$, so $R=${u.n(R,3)}\ \Omega$\n(ii) The p.d. across each resistor is ${V} V.\n$I_1=\frac{${V}}{${P[0]}}=${u.n(I1,3)}$ A and $I_2=\frac{${V}}{${P[1]}}=${u.n(I2,3)}$ A\n(iii) Total current $=I_1+I_2=${u.n(I1+I2,3)}$ A`}});
G("Current Electricity","c3","n",4,2,function(u){var R1=u.pick([2,3,4,5,6]),P=u.pick([[6,3],[12,4],[20,5],[10,10],[15,10],[12,6]]),Rp=P[0]*P[1]/(P[0]+P[1]),V=u.pick([6,12,18,24,36,48]),R=R1+Rp,I=V/R;need(two(Rp)&&two(I)&&two(I*R1)&&two(V-I*R1));
 return{q:T`A ${R1} $\Omega$ resistor is connected in series with a parallel combination of ${P[0]} $\Omega$ and ${P[1]} $\Omega$ resistors, and the whole circuit is connected to a ${V} V battery. Find (i) the total resistance of the circuit, (ii) the current drawn from the battery, (iii) the potential difference across the parallel combination.`,
 a:T`(i) Resistance of the parallel part: $\frac{1}{R_p}=\frac{1}{${P[0]}}+\frac{1}{${P[1]}}$, so $R_p=${u.n(Rp,3)}\ \Omega$\nTotal resistance $R=${R1}+${u.n(Rp,3)}=${u.n(R,3)}\ \Omega$\n(ii) $I=\frac{V}{R}=\frac{${V}}{${u.n(R,3)}}=${u.n(I,3)}$ A\n(iii) p.d. across the ${R1} $\Omega$ resistor $=${u.n(I,3)}\times ${R1}=${u.n(I*R1,3)}$ V\np.d. across the parallel combination $=${V}-${u.n(I*R1,3)}=${u.n(V-I*R1,3)}$ V`}});
G("Current Electricity","c4","n",3,1,function(u){var P=u.pick([500,750,1000,1500,2000,2500]),t=u.pick([2,3,4,5,6,8]),rate=u.pick([4,5,6,7,8,9]),E=P*t/1000,cost=E*rate;need(two(cost));
 return{q:T`An electric heater is rated ${P} W, 220 V. Find (i) the current it draws, (ii) the energy it consumes in ${t} hours, in kWh, (iii) the cost of using it for ${t} hours if the rate is ${u.rs(rate)} per kWh.`,
 a:T`(i) $I=\frac{P}{V}=\frac{${P}}{220}=${u.n(P/220,2)}$ A\n(ii) Energy $=P\times t=${u.n(P/1000,3)}\ \text{kW}\times ${t}\ \text{h}=${u.n(E,3)}$ kWh\n(iii) Cost $=${u.n(E,3)}\times ${rate}=${u.rs(cost)}$`}});
G("Current Electricity","c5","n",3,2,function(u){var a=u.pick([1.1,1.5,2,2.5,4,5]),l=u.pick([2,3,4,5,6,10]),A=u.pick([0.5,1,2,0.25]),R=a*l/A;need(two(R));
 return{q:T`A wire is made of a material of specific resistance ${a}$\times 10^{-6}$ $\Omega$ m. Its length is ${l} m and its area of cross-section is ${A} mm$^2$. Find its resistance. (1 mm$^2$ $=10^{-6}$ m$^2$.)`,
 a:T`Area of cross-section $A=${A}\times 10^{-6}$ m$^2$\n$R=\frac{\rho l}{A}=\frac{${a}\times 10^{-6}\times ${l}}{${A}\times 10^{-6}}=${u.n(R,3)}\ \Omega$`}});
G("Current Electricity","c6","n",4,3,function(u){var E=u.pick([1.5,3,6,9,12]),r=u.pick([0.5,1,1.5,2]),R=u.pick([2,3,4,5,6,8,10,11.5,14]),I=E/(R+r),V=E-I*r;need(two(I)&&two(V)&&two(I*r));
 return{q:T`A cell of e.m.f. ${E} V and internal resistance ${r} $\Omega$ is connected to an external resistance of ${R} $\Omega$. Find (i) the current in the circuit, (ii) the potential difference across the terminals of the cell, (iii) the energy wasted per second inside the cell.`,
 a:T`(i) $I=\frac{E}{R+r}=\frac{${E}}{${R}+${r}}=\frac{${E}}{${u.n(R+r,2)}}=${u.n(I,3)}$ A\n(ii) Terminal p.d. $V=E-Ir=${E}-${u.n(I,3)}\times ${r}=${u.n(V,3)}$ V\n(iii) Energy wasted per second $=I^2r=(${u.n(I,3)})^2\times ${r}=${u.n(I*I*r,3)}$ J`}});
G("Current Electricity","c7","s",2,0,function(u){var I=u.pick([0.5,1,1.5,2,2.5,3,4,5]),t=u.pick([10,20,30,60,120,300]),Q=I*t;
 return{q:T`A current of ${I} A flows through a wire for ${t} s. Find the charge that passes through the wire.`,a:T`$Q=I\times t=${I}\times ${t}=${u.n(Q,2)}$ C`}});
G("Current Electricity","c8","s",2,0,function(u){var V=u.pick([6,9,12,15,20,24,30]),I=u.pick([0.5,1,1.5,2,2.5,3,4]),R=V/I,P=V*I;need(two(R));
 return{q:T`A potential difference of ${V} V is applied across a conductor and a current of ${I} A flows through it. Find the resistance of the conductor and the power dissipated.`,a:T`$R=\frac{V}{I}=\frac{${V}}{${I}}=${u.n(R,3)}\ \Omega$\nPower $P=VI=${V}\times ${I}=${u.n(P,2)}$ W`}});
G("Current Electricity","c9","mcq",1,0,function(u){var R1=u.pick([2,3,4,5,6,8,10]),R2=u.pick([3,5,7,9,12,15]),R=R1+R2;need(R1!=R2);
 return{q:T`Two resistors of ${R1} $\Omega$ and ${R2} $\Omega$ are joined in series. Their equivalent resistance is`,a:R+" Ω",w:dn(u,R,function(x){return Math.round(x)+" Ω"})}});
G("Current Electricity","c10","mcq",1,1,function(u){var P=u.pick([[6,3,2],[12,4,3],[20,5,4],[10,10,5],[30,20,12],[12,6,4]]),R=P[2];
 return{q:T`Two resistors of ${P[0]} $\Omega$ and ${P[1]} $\Omega$ are joined in parallel. Their equivalent resistance is`,a:R+" Ω",w:[Math.round(P[0]+P[1])+" Ω",Math.round(P[0]*P[1])+" Ω",(R*2)+" Ω"],y:QGEN.why(function(x){return Math.round(x)+" Ω"},[[P[0]+P[1],"You get this if you add them. That is the rule for resistors in series."],[P[0]*P[1],"You get this if you multiply them and forget to divide by their sum."]],R)}});
G("Current Electricity","c11","mcq",1,1,function(u){var V=u.pick([6,12,24,30]),R=u.pick([2,3,4,6,8,12]),P=V*V/R;need(two(P)&&P%1==0);
 return{q:T`A resistor of ${R} $\Omega$ is connected across a ${V} V battery. The power dissipated in it is`,a:P+" W",w:dn(u,P,function(x){return Math.round(x)+" W"})}});

/* ================= Household Circuits ================= */
G("Household Circuits","h1","n",3,1,function(u){var P=u.pick([[1100,"electric iron"],[2200,"geyser"],[1000,"heater"],[440,"refrigerator"],[660,"washing machine"],[880,"microwave oven"],[1760,"water heater"]]),I=P[0]/220,fz=[1,2,3,5,10,13,15,20,30].filter(function(x){return x>I})[0];need(two(I));
 return{q:T`An ${P[1]} is rated ${P[0]} W, 220 V. (i) Find the current it draws when it works normally. (ii) Which of the fuses of ratings 1 A, 5 A, 10 A and 20 A is the most suitable for it? Give a reason.`.replace("An "+P[1],/^[aeiou]/.test(P[1])?"An "+P[1]:"A "+P[1]),
 a:T`(i) $I=\frac{P}{V}=\frac{${P[0]}}{220}=${u.n(I,2)}$ A\n(ii) The fuse rating must be just above the normal current, so that it carries the normal current but melts if the current becomes too large. The suitable fuse is the ${[1,5,10,20].filter(function(x){return x>I})[0]} A fuse.`}});
G("Household Circuits","h2","n",3,1,function(u){var n=u.pick([2,3,4,5,6,8,10]),P=u.pick([40,60,100]),h=u.pick([4,5,6,8,10]),d=u.pick([20,25,30]),rate=u.pick([5,6,7,8]),E=n*P*h*d/1000,cost=E*rate;need(two(cost));
 return{q:T`In a house, ${n} bulbs of ${P} W each are used for ${h} hours daily. Find (i) the electrical energy consumed in ${d} days in kWh, (ii) the bill for ${d} days if the cost of 1 kWh (one unit) is ${u.rs(rate)}.`,
 a:T`(i) Total power $=${n}\times ${P}=${n*P}$ W $=${u.n(n*P/1000,3)}$ kW\nEnergy per day $=${u.n(n*P/1000,3)}\times ${h}=${u.n(n*P*h/1000,3)}$ kWh\nEnergy in ${d} days $=${u.n(n*P*h/1000,3)}\times ${d}=${u.n(E,3)}$ kWh\n(ii) Bill $=${u.n(E,3)}\times ${rate}=${u.rs(cost)}$`}});
G("Household Circuits","h3","n",3,2,function(u){var I=u.pick([5,10,15,20]),P=u.pick([40,60,100,200]),n=I*220/P;need(n%1===0);
 return{q:T`The main fuse of a house is rated ${I} A and the supply voltage is 220 V. How many bulbs of ${P} W each can be lighted together without blowing the fuse?`,
 a:T`Maximum power that can be drawn $=VI=220\times ${I}=${220*I}$ W\nNumber of bulbs $=\frac{${220*I}}{${P}}=${n}$`}});
G("Household Circuits","h4","mcq",1,1,function(u){var P=u.pick([220,440,660,1100,1320,2200]),I=P/220;
 return{q:T`An electric appliance is rated ${P} W, 220 V. The current drawn by it when it works normally is`,a:I+" A",w:dn(u,I,function(x){return u.n(x,2)+" A"})}});
G("Household Circuits","h5","s",2,0,function(u){var P=u.pick([60,100,150,200,500,1000,2000]),t=u.pick([2,3,4,5,10]),E=P*t/1000;
 return{q:T`How many units (kWh) of electrical energy are consumed by an appliance of ${P} W working for ${t} hours?`,a:T`Energy $=\frac{${P}}{1000}\ \text{kW}\times ${t}\ \text{h}=${u.n(E,3)}$ kWh, that is, ${u.n(E,3)} units.`}});

/* ================= Calorimetry ================= */
G("Calorimetry","k1","n",3,0,function(u){var m=u.pick([0.5,1,1.5,2,2.5,3,5]),c=u.pick([[4200,"water"],[900,"aluminium"],[390,"copper"],[450,"iron"],[130,"lead"]]),t1=u.pick([10,15,20,25,30]),dT=u.pick([20,30,40,50,60,70]),Q=m*c[0]*dT;
 return{q:T`Calculate the heat energy required to raise the temperature of ${m} kg of ${c[1]} from ${t1}$^\circ$C to ${t1+dT}$^\circ$C. (Specific heat capacity of ${c[1]} $=${c[0]}$ J/kg$^\circ$C.)`,
 a:T`$Q=mc\Delta T=${m}\times ${c[0]}\times(${t1+dT}-${t1})=${m}\times ${c[0]}\times ${dT}=${u.n(Q,2)}$ J`}});
G("Calorimetry","k2","n",4,2,function(u){var m1=u.pick([100,150,200,250,300,400,500]),m2=u.pick([100,150,200,250,300,500]),T1=u.pick([60,70,80,90,100]),T2=u.pick([10,15,20,25,30]),Tf=(m1*T1+m2*T2)/(m1+m2);need(m1!=m2&&two(Tf)&&Tf==Math.round(Tf*10)/10);
 return{q:T`${m1} g of water at ${T1}$^\circ$C is mixed with ${m2} g of water at ${T2}$^\circ$C. Find the final temperature of the mixture. (Neglect the heat absorbed by the container.)`,
 a:T`Let the final temperature be $t$. Heat lost by hot water $=$ heat gained by cold water\n$${m1}\times c\times(${T1}-t)=${m2}\times c\times(t-${T2})$\n$${m1*T1}-${m1}t=${m2}t-${m2*T2}$\n$${m1*T1+m2*T2}=${m1+m2}t$\n$t=${u.n(Tf,2)}^\circ$C`}});
G("Calorimetry","k3","n",4,2,function(u){var m=u.pick([10,20,25,50,100,200]),T2=u.pick([20,30,40,50,60,80]),Lf=336,c=4.2,Q1=m*Lf,Q2=m*c*T2;
 return{q:T`Find the total heat required to convert ${m} g of ice at 0$^\circ$C into water at ${T2}$^\circ$C. (Specific latent heat of fusion of ice $=336$ J/g, specific heat capacity of water $=4.2$ J/g$^\circ$C.)`,
 a:T`Heat to melt the ice at 0$^\circ$C: $Q_1=mL=${m}\times 336=${u.n(Q1,2)}$ J\nHeat to warm the water from 0$^\circ$C to ${T2}$^\circ$C: $Q_2=mc\Delta T=${m}\times 4.2\times ${T2}=${u.n(Q2,2)}$ J\nTotal heat $=Q_1+Q_2=${u.n(Q1+Q2,2)}$ J`}});
G("Calorimetry","k4","n",4,3,function(u){var mm=u.pick([100,150,200,250,300,400]),T1=u.pick([80,90,100]),mw=u.pick([100,150,200,250,300,400,500]),T2=u.pick([15,20,25,30]),Tf=u.pick([22,24,25,27,28,30,32,35,40]),cw=4.2;need(Tf>T2+1&&Tf<T1-20);
 var c=mw*cw*(Tf-T2)/(mm*(T1-Tf));need(c>0.05&&c<2&&two(c*1000));
 return{q:T`A piece of metal of mass ${mm} g, heated to ${T1}$^\circ$C, is quickly dropped into ${mw} g of water at ${T2}$^\circ$C kept in a well-insulated vessel. The final steady temperature is ${Tf}$^\circ$C. Find the specific heat capacity of the metal in J/g$^\circ$C. (Specific heat capacity of water $=4.2$ J/g$^\circ$C; neglect the heat taken by the vessel.)`,
 a:T`Heat lost by the metal $=$ heat gained by the water\n$${mm}\times c\times(${T1}-${Tf})=${mw}\times 4.2\times(${Tf}-${T2})$\n$${mm*(T1-Tf)}c=${u.n(mw*cw*(Tf-T2),2)}$\n$c=${u.n(c,3)}$ J/g$^\circ$C`}});
G("Calorimetry","k5","s",2,1,function(u){var m=u.pick([0.2,0.5,1,2,3,5]),c=u.pick([4200,900,390,450,130]),C=m*c;
 return{q:T`Find the heat capacity of a body of mass ${m} kg made of a substance of specific heat capacity ${c} J/kg$^\circ$C.`,a:T`Heat capacity $=mc=${m}\times ${c}=${u.n(C,2)}$ J/$^\circ$C`}});
G("Calorimetry","k6","s",2,1,function(u){var m=u.pick([2,5,10,20,50,100]),L=u.pick([[2260,"steam at 100$^\\circ$C","water at 100$^\\circ$C"]]),Q=m*2260;
 return{q:T`How much heat is given out when ${m} g of steam at 100$^\circ$C condenses to water at 100$^\circ$C? (Specific latent heat of vaporisation of steam $=2260$ J/g.)`,a:T`$Q=mL=${m}\times 2260=${u.n(Q,2)}$ J`}});
G("Calorimetry","k7","mcq",1,1,function(u){var m=u.pick([0.5,1,2,3,4,5]),dT=u.pick([10,20,30,40,50]),Q=m*4200*dT;
 return{q:T`The heat required to raise the temperature of ${m} kg of water through ${dT}$^\circ$C is (specific heat capacity of water $=4200$ J/kg$^\circ$C)`,a:u.n(Q,2)+" J",w:dn(u,Q,function(x){return u.n(x,2)+" J"})}});

/* ================= Radioactivity ================= */
var SYM={82:"Pb",83:"Bi",84:"Po",86:"Rn",88:"Ra",90:"Th",91:"Pa",92:"U",89:"Ac",87:"Fr",85:"At",81:"Tl",80:"Hg",78:"Pt"};
function nuc(A,Z){return"{}^{"+A+"}_{"+Z+"}\\text{X}"}
G("Radioactivity","ra1","n",3,1,function(u){var A=u.int(200,240),Z=u.int(84,92),na=u.int(1,3),nb=u.int(1,3),A2=A-4*na,Z2=Z-2*na+nb;
 return{q:T`A radioactive nucleus $${nuc(A,Z)}$ emits ${na} alpha particle${na>1?"s":""} and then ${nb} beta particle${nb>1?"s":""}. Find the mass number and the atomic number of the nucleus that is finally formed.`,
 a:T`Each $\alpha$ particle takes away 4 units of mass number and 2 units of atomic number. Each $\beta$ particle does not change the mass number but increases the atomic number by 1.\nMass number $=${A}-4\times ${na}=${A2}$\nAtomic number $=${Z}-2\times ${na}+${nb}=${Z2}$`}});
G("Radioactivity","ra2","n",4,2,function(u){var na=u.int(2,5),nb=u.int(1,2*na-1),A=u.int(220,238),Z=u.int(88,92),A2=A-4*na,Z2=Z-2*na+nb;need(nb<=2*na);
 return{q:T`A nucleus with mass number ${A} and atomic number ${Z} changes into a nucleus with mass number ${A2} and atomic number ${Z2} after a series of $\alpha$ and $\beta$ emissions. Find the number of $\alpha$ particles and the number of $\beta$ particles emitted.`,
 a:T`Let the number of $\alpha$ particles be $x$ and of $\beta$ particles be $y$.\nChange in mass number: $4x=${A}-${A2}=${A-A2}$, so $x=${na}$\nChange in atomic number: $2x-y=${Z}-${Z2}$, so $${2*na}-y=${Z-Z2}$ and $y=${nb}$\nNumber of $\alpha$ particles $=${na}$ and number of $\beta$ particles $=${nb}$.`}});
G("Radioactivity","ra3","mcq",1,1,function(u){var A=u.int(210,238),Z=u.int(82,92),k=u.pick([["an alpha particle",A-4,Z-2],["a beta particle",A,Z+1]]);
 var f=function(a,z){return T`$${nuc(a,z).replace("\\text{X}","\\text{Y}")}$`};
 return{q:T`A nucleus $${nuc(A,Z)}$ emits ${k[0]}. The nucleus formed is`,a:f(k[1],k[2]),w:[f(A-4,Z+1),f(A+4,Z-2),f(A-1,Z+2)].filter(function(x){return x!=f(k[1],k[2])}),y:QGEN.why(String,k[1]==A?[[f(A-4,Z+1),"A beta particle does not change the mass number."]]:[[f(A-4,Z+1),"The mass number is right, but an alpha particle takes 2 away from the atomic number."],[f(A+4,Z-2),"You get this if you add 4 to the mass number instead of taking it away."]],f(k[1],k[2]))}});
G("Radioactivity","ra4","s",2,1,function(u){var A=u.int(210,238),Z=u.int(82,92),n=u.int(1,3);
 return{q:T`An atom of mass number ${A} and atomic number ${Z} emits ${n} $\alpha$ particle${n>1?"s":""}. Find the mass number and atomic number of the new atom.`,a:T`Mass number $=${A}-4\times ${n}=${A-4*n}$\nAtomic number $=${Z}-2\times ${n}=${Z-2*n}$`}});

/* ================= relation families: any quantity can be the unknown, numbers are new every time ================= */
var rg=B.rg,F=B.family;
function Fam(ch,id,sp){F(S,ch,id,sp,dn)}
Fam("Force","fa1",{L:"M",k:1,R:{F:1,d:1},law:"moment of a force = force x perpendicular distance",
 v:{M:{nm:"moment of the force",sy:"M",un:"N m"},F:{nm:"force",sy:"F",un:"N",g:rg(2,60,1)},d:{nm:"perpendicular distance of the force from the pivot",sy:"d",un:"m",g:rg(0.1,1.5,0.1)}}});
Fam("Force","fa2",{L:"C",k:1,R:{F:1,d:1},law:"moment of a couple = one force x perpendicular distance between the forces",
 v:{C:{nm:"moment of the couple",sy:"C",un:"N m"},F:{nm:"magnitude of each force of the couple",sy:"F",un:"N",g:rg(2,50,1)},d:{nm:"perpendicular distance between the two forces",sy:"d",un:"m",g:rg(0.1,1.5,0.1)}}});
Fam("Work, Power and Energy","fa3",{L:"W",k:1,R:{F:1,d:1},law:"work done = force x displacement in the direction of the force",
 v:{W:{nm:"work done",sy:"W",un:"J"},F:{nm:"force",sy:"F",un:"N",g:rg(5,200,5)},d:{nm:"displacement in the direction of the force",sy:"d",un:"m",g:rg(1,30,1)}}});
Fam("Work, Power and Energy","fa4",{L:"P",k:1,R:{W:1,t:-1},law:"power = work done / time",
 v:{P:{nm:"power",sy:"P",un:"W"},W:{nm:"work done",sy:"W",un:"J",g:rg(100,3000,100)},t:{nm:"time taken",sy:"t",un:"s",g:rg(2,60,1)}}});
Fam("Work, Power and Energy","fa5",{L:"E",k:0.5,kd:"\\frac{1}{2}",R:{m:1,v:2},law:"kinetic energy = (1/2) m v^2",
 v:{E:{nm:"kinetic energy",sy:"E_k",un:"J"},m:{nm:"mass",sy:"m",un:"kg",g:function(u){return u.pick([0.5,1,2,3,4,5,6,8,10,12,15,20,25,40,50,60,80,100])}},v:{nm:"speed",sy:"v",un:"m/s",g:rg(1,30,1)}}});
Fam("Work, Power and Energy","fa6",{L:"E",k:10,R:{m:1,h:1},law:"potential energy = m g h",note:"(Take $g=10$ m/s$^2$.)",
 v:{E:{nm:"gain in potential energy",sy:"E_p",un:"J"},m:{nm:"mass",sy:"m",un:"kg",g:function(u){return u.pick([0.5,1,2,3,4,5,6,8,10,12,15,20,25,40,50,60,80,100])}},h:{nm:"height through which it is raised",sy:"h",un:"m",g:rg(1,40,1)}}});
Fam("Work, Power and Energy","fa7",{noprop:1,L:"n",k:100,kd:"100",R:{o:1,i:-1},law:"efficiency (%) = (useful work output / total work input) x 100",dp:1,ok:function(v,L){return L>=20&&L<100},
 v:{n:{nm:"efficiency",sy:"\\eta",un:"%"},o:{nm:"useful work output",sy:"W_{out}",un:"J",g:rg(50,1800,50)},i:{nm:"total work input",sy:"W_{in}",un:"J",g:rg(100,2000,100)}}});
Fam("Machines","fa8",{L:"A",k:1,R:{L:1,E:-1},law:"mechanical advantage = load / effort",dp:2,ok:function(v,L){return L>=1&&L<=20},
 v:{A:{nm:"mechanical advantage",sy:"MA"},L:{nm:"load",sy:"L",un:"N",g:rg(20,1000,10)},E:{nm:"effort",sy:"E",un:"N",g:rg(5,300,5)}}});
Fam("Machines","fa9",{L:"V",k:1,R:{e:1,l:-1},law:"velocity ratio = distance moved by the effort / distance moved by the load",dp:2,ok:function(v,L){return L>=1&&L<=12},
 v:{V:{nm:"velocity ratio",sy:"VR"},e:{nm:"distance moved by the effort",sy:"d_E",un:"m",g:rg(1,40,1)},l:{nm:"distance moved by the load",sy:"d_L",un:"m",g:rg(1,20,1)}}});
Fam("Machines","fa10",{noprop:1,L:"n",k:100,kd:"100",R:{A:1,V:-1},law:"efficiency (%) = (MA / VR) x 100",dp:1,ok:function(v,L){return L>=20&&L<100},
 v:{n:{nm:"efficiency",sy:"\\eta",un:"%"},A:{nm:"mechanical advantage",sy:"MA",g:rg(1,15,0.5)},V:{nm:"velocity ratio",sy:"VR",g:rg(2,20,0.5)}}});
Fam("Machines","fa11",{L:"E",k:1,R:{L:1,a:1,b:-1},law:"for a lever in equilibrium, effort x effort arm = load x load arm",dp:2,
 v:{E:{nm:"effort",sy:"E",un:"N",ask:1},L:{nm:"load",sy:"L",un:"N",g:rg(10,300,10)},a:{nm:"load arm",sy:"l_L",un:"cm",g:rg(5,50,5)},b:{nm:"effort arm",sy:"l_E",un:"cm",g:rg(10,100,5)}}});
Fam("Refraction of Light at Plane Surfaces","fa12",{noprop:1,L:"n",k:3,R:{v:-1},law:"refractive index = speed of light in vacuum / speed of light in the medium",note:"(Speed of light in vacuum $=3\\times 10^{8}$ m/s.)",dp:2,ok:function(v,L){return L>1},
 v:{n:{nm:"refractive index of the medium",sy:"n"},v:{nm:"speed of light in the medium",sy:"v",un:"$\\times 10^8$ m/s",g:rg(1,2.9,0.05)}}});
Fam("Refraction of Light at Plane Surfaces","fa13",{noprop:1,L:"n",k:1,R:{r:1,a:-1},law:"refractive index = real depth / apparent depth",dp:2,ok:function(v,L){return L>1&&L<=2.5},
 v:{n:{nm:"refractive index of the liquid",sy:"n"},r:{nm:"real depth",sy:"d_{real}",un:"cm",g:rg(4,60,1)},a:{nm:"apparent depth",sy:"d_{app}",un:"cm",g:rg(2,40,1)}}});
Fam("Refraction through Lens","fa14",{noprop:1,L:"m",k:1,R:{i:1,o:-1},law:"magnification = height of image / height of object",dp:2,
 v:{m:{nm:"magnification",sy:"m"},i:{nm:"height of the image",sy:"h_i",un:"cm",g:rg(1,30,1)},o:{nm:"height of the object",sy:"h_o",un:"cm",g:rg(1,15,1)}}});
Fam("Sound","fa15",{noprop:1,L:"v",k:1,R:{f:1,l:1},law:"wave speed = frequency x wavelength",dp:2,
 v:{v:{nm:"speed of the wave",sy:"v",un:"m/s"},f:{nm:"frequency",sy:"f",un:"Hz",g:rg(50,1000,50)},l:{nm:"wavelength",sy:"\\lambda",un:"m",g:rg(0.2,5,0.2)}}});
Fam("Sound","fa16",{noprop:1,L:"f",k:1,R:{N:1,t:-1},law:"frequency = number of vibrations / time",dp:2,
 v:{f:{nm:"frequency",sy:"f",un:"Hz"},N:{nm:"number of vibrations",sy:"N",g:rg(50,3000,50)},t:{nm:"time taken",sy:"t",un:"s",g:rg(1,60,1)}}});
Fam("Sound","fa17",{L:"d",k:0.5,kd:"\\frac{1}{2}",R:{v:1,t:1},law:"distance of the reflector = (1/2) x speed of sound x time of the echo",dp:2,
 v:{d:{nm:"distance of the reflecting surface",sy:"d",un:"m"},v:{nm:"speed of sound",sy:"v",un:"m/s",g:function(u){return u.pick([320,330,332,340,343,350,1450,1500])}},t:{nm:"time between the sound and its echo",sy:"t",un:"s",g:rg(0.2,8,0.2)}}});
Fam("Current Electricity","fa18",{L:"V",k:1,R:{I:1,R:1},law:"V = I R",dp:2,ok:function(v,L){return L<=250},
 v:{V:{nm:"potential difference",sy:"V",un:"V"},I:{nm:"current",sy:"I",un:"A",g:rg(0.5,10,0.5)},R:{nm:"resistance",sy:"R",un:"$\\Omega$",g:rg(2,60,1)}}});
Fam("Current Electricity","fa19",{L:"Q",k:1,R:{I:1,t:1},law:"charge = current x time",dp:2,
 v:{Q:{nm:"charge that flows",sy:"Q",un:"C"},I:{nm:"current",sy:"I",un:"A",g:rg(0.5,20,0.5)},t:{nm:"time",sy:"t",un:"s",g:rg(5,300,5)}}});
Fam("Current Electricity","fa20",{L:"P",k:1,R:{V:1,I:1},law:"electric power = V I",dp:2,ok:function(v,L){return L<=4000},
 v:{P:{nm:"electric power",sy:"P",un:"W"},V:{nm:"potential difference",sy:"V",un:"V",g:rg(5,240,5)},I:{nm:"current",sy:"I",un:"A",g:rg(0.5,15,0.5)}}});
Fam("Current Electricity","fa21",{L:"P",k:1,R:{I:2,R:1},law:"electric power = I^2 R",dp:2,ok:function(v,L){return L<=5000},
 v:{P:{nm:"power dissipated",sy:"P",un:"W"},I:{nm:"current",sy:"I",un:"A",g:rg(1,10,1)},R:{nm:"resistance",sy:"R",un:"$\\Omega$",g:rg(1,50,1)}}});
Fam("Current Electricity","fa22",{L:"P",k:1,R:{V:2,R:-1},law:"electric power = V^2 / R",dp:2,ok:function(v,L){return L<=5000},
 v:{P:{nm:"power dissipated",sy:"P",un:"W"},V:{nm:"potential difference",sy:"V",un:"V",g:rg(2,240,2)},R:{nm:"resistance",sy:"R",un:"$\\Omega$",g:rg(1,100,1)}}});
Fam("Current Electricity","fa23",{L:"E",k:1,R:{P:1,t:1},law:"electrical energy = power x time",dp:2,
 v:{E:{nm:"electrical energy used",sy:"E",un:"J"},P:{nm:"power",sy:"P",un:"W",g:rg(10,2000,10)},t:{nm:"time",sy:"t",un:"s",g:rg(1,600,1)}}});
Fam("Current Electricity","fa24",{L:"W",k:1,R:{Q:1,V:1},law:"work done = charge x potential difference",dp:2,
 v:{W:{nm:"work done",sy:"W",un:"J"},Q:{nm:"charge moved",sy:"Q",un:"C",g:rg(1,100,1)},V:{nm:"potential difference",sy:"V",un:"V",g:rg(1,240,1)}}});
Fam("Household Circuits","fa25",{noprop:1,L:"E",k:1,R:{P:1,t:1},law:"energy in kWh = power in kW x time in hours",dp:2,
 v:{E:{nm:"electrical energy consumed",sy:"E",un:"kWh"},P:{nm:"power of the appliance",sy:"P",un:"kW",g:rg(0.1,3,0.1)},t:{nm:"time for which it is used",sy:"t",un:"h",g:rg(0.5,50,0.5)}}});
Fam("Household Circuits","fa26",{noprop:1,L:"C",k:1,R:{E:1,r:1},law:"cost = energy in kWh x cost per kWh",dp:2,
 v:{C:{nm:"total cost",sy:"C",pre:"₹"},E:{nm:"energy consumed",sy:"E",un:"kWh",g:rg(5,300,5)},r:{nm:"cost per kWh",sy:"r",pre:"₹",g:rg(3,10,0.5)}}});
Fam("Household Circuits","fa27",{noprop:1,L:"I",k:1,R:{P:1,V:-1},law:"current = power / voltage",note:"(The mains voltage is 220 V.)",dp:2,
 v:{I:{nm:"current drawn",sy:"I",un:"A"},P:{nm:"power rating of the appliance",sy:"P",un:"W",g:rg(40,2200,10)},V:{nm:"supply voltage",sy:"V",un:"V",g:function(){return 220}}},ask:["I","P"]});
Fam("Calorimetry","fa28",{L:"Q",k:1,R:{m:1,c:1,T:1},law:"heat energy = m c (change in temperature)",dp:2,
 v:{Q:{nm:"heat energy absorbed",sy:"Q",un:"J"},m:{nm:"mass",sy:"m",un:"kg",g:function(u){return u.pick([0.1,0.2,0.25,0.5,1,1.5,2,2.5,3,4,5])}},c:{nm:"specific heat capacity",sy:"c",un:"J/(kg $^\\circ$C)",g:function(u){return u.pick([4200,900,390,450,130,2100,840,380])}},T:{nm:"rise in temperature",sy:"\\Delta T",un:"$^\\circ$C",g:rg(2,80,2)}},ask:["Q","m","T"]});
Fam("Calorimetry","fa29",{L:"C",k:1,R:{m:1,c:1},law:"thermal capacity = mass x specific heat capacity",dp:2,
 v:{C:{nm:"thermal capacity",sy:"C",un:"J/$^\\circ$C"},m:{nm:"mass",sy:"m",un:"kg",g:function(u){return u.pick([0.1,0.2,0.25,0.5,1,1.5,2,2.5,3,4,5])}},c:{nm:"specific heat capacity",sy:"c",un:"J/(kg $^\\circ$C)",g:function(u){return u.pick([4200,900,390,450,130,2100,840,380])}}},ask:["C","m"]});

})();
(function(){
"use strict";
var B=QGEN,S="Physics";
function G(c,id,t,m,d,fn){B.gen(S,c,id,t,m,d,fn)}
function need(c){if(!c)throw new Error("x")}
function two(x){return Math.abs(x*100-Math.round(x*100))<1e-7}
function nums(u,v,f,list){/* wrong choices from the usual slips, then neighbours */
 var out=[],seen={},k;seen[f(v)]=1;
 (list||[]).concat([v*2,v/2,v*10,v/10,v*3,v+1,v-1,v*1.5,v*.8,v*1.2]).forEach(function(x){if(out.length>=3||!isFinite(x)||x<=0)return;var s=f(Math.round(x*1000)/1000);if(!seen[s]){seen[s]=1;out.push(s)}});
 k=2;while(out.length<3){var s2=f(Math.round(v*(1+.35*k++)*1000)/1000);if(!seen[s2]){seen[s2]=1;out.push(s2)}}return out}
var MAC="Machines",WRK="Work, Power and Energy",SND="Sound",CUR="Current Electricity",HOU="Household Circuits",LEN="Refraction through Lens",CAL="Calorimetry",RAD="Radioactivity",REF="Refraction of Light at Plane Surfaces";

/* ---- levers: the class follows from where the fulcrum, load and effort are ---- */
var CLS=["first class","second class","third class"],CLY={"first class":"In a first class lever, the fulcrum is between the load and the effort.","second class":"In a second class lever, the load is between the fulcrum and the effort.","third class":"In a third class lever, the effort is between the fulcrum and the load."};
G(MAC,"lv1","mcq",1,1,function(u){var o=u.shuf(["effort","fulcrum","load"]),mid=o[1],cor=mid=="fulcrum"?0:mid=="load"?1:2,
 names={effort:"the effort",fulcrum:"the fulcrum",load:"the load"};
 var q=u.pick(["Along a rigid bar, the points where the effort, the load and the fulcrum act are in the order "+o.join(", ")+" from one end to the other. The lever is of the","In a lever, "+names[mid]+" lies between "+names[o[0]]+" and "+names[o[2]]+". The lever is of the"]);
 return{q:q,a:CLS[cor],w:CLS.filter(function(x){return x!=CLS[cor]}).concat(["none of these"]).slice(0,3),y:CLY}});
var DEV=[["a see-saw",0],["a crowbar",0],["a pair of scissors",0],["a wheelbarrow",1],["a nut-cracker",1],["a bottle opener",1],["a pair of sugar tongs",2],["a pair of forceps",2],["a fishing rod",2]];
G(MAC,"lv2","mcq",1,1,function(u){var d=u.pick(DEV),cor=CLS[d[1]];
 return{q:"The lever formed by "+d[0]+" is of the",a:cor,w:CLS.filter(function(x){return x!=cor}).concat(["none of these"]).slice(0,3),y:CLY}});
G(MAC,"lv3","s",2,1,function(u){var cl=u.int(0,2),cand=DEV.filter(function(x){return x[1]==cl}),d=u.pick(cand);
 var ma=cl==0?"may be greater than, equal to or less than 1":cl==1?"is always greater than 1":"is always less than 1";
 return{q:"Name the class of the lever to which "+d[0]+" belongs. State the position of the fulcrum, the load and the effort in this class of lever and say whether its mechanical advantage is greater or less than 1.",
  a:"It is a "+CLS[cl]+" lever.\n"+(cl==0?"The fulcrum lies between the load and the effort.":cl==1?"The load lies between the fulcrum and the effort.":"The effort lies between the fulcrum and the load.")+"\nMechanical advantage "+ma+"."}});

/* ---- units ---- */
G(WRK,"uc1","mcq",1,1,function(u){var kind=u.pick(["hp","kwh","kw","j"]),f;
 if(kind=="hp"){var h=u.pick([0.5,1,2,3,4,5,10,15,20]),w=h*746;return{q:"A motor is rated "+h+" h.p. (1 h.p. = 746 W). Its power in watt is",a:w+" W",w:nums(u,w,function(x){return Math.round(x)+" W"},[h*750,h*764,h*74.6]).map(function(x){return x}),y:QGEN.why(function(x){return Math.round(x)+" W"},[[h*750,"This uses 750 W for 1 h.p. instead of 746 W."],[h*764,"This uses 764 W for 1 h.p. instead of 746 W."],[h*74.6,"This uses 74.6 W for 1 h.p. instead of 746 W."]],w)}}
 if(kind=="kwh"){var k=u.pick([1,2,2.5,3,4,5]),J=k*3.6;return{q:"Energy of "+k+" kWh expressed in joule is",a:u.n(J,2)+" $\\times 10^{6}$ J",w:nums(u,J,function(x){return u.n(x,2)+" $\\times 10^{6}$ J"},[k*36,k*0.36,k*3.6e3,k*60]).map(function(x){return x})}}
 if(kind=="kw"){var P=u.pick([500,750,1000,1500,2000,2500,3000,4500]),t=u.pick([2,3,4,5,6,8,10]),e=P*t/1000;return{q:"A "+P+" W appliance is used for "+t+" hours. The electrical energy consumed, in kWh, is",a:u.n(e,3)+" kWh",w:nums(u,e,function(x){return u.n(x,3)+" kWh"},[P*t,e*1000,P+t]).map(function(x){return x}),y:QGEN.why(function(x){return u.n(x,3)+" kWh"},[[P*t,"You get this if you forget to change W into kW. Divide by 1000."],[P+t,"You get this if you add the power and the time instead of multiplying them."]],e)}}
 var E=u.pick([7.2,10.8,18,3.6,14.4,36]);return{q:"An energy of "+E+" $\\times 10^{6}$ J is equal to (1 kWh = 3.6 $\\times 10^{6}$ J)",a:u.n(E/3.6,3)+" kWh",w:nums(u,E/3.6,function(x){return u.n(x,3)+" kWh"},[E*3.6,E/36,E*36]).map(function(x){return x}),y:QGEN.why(function(x){return u.n(x,3)+" kWh"},[[E*3.6,"You get this if you multiply by 3.6 instead of dividing by it."],[E/36,"This is one-tenth of the right answer. Check the decimal point."]],E/3.6)}});
G(HOU,"fu1","mcq",1,1,function(u){var V=220,P=u.pick([220,330,440,550,660,880,1000,1100,1320,1500,1980,2000,2200,3000]),I=P/V,R=[1,2,3,5,10,15],cor=R.filter(function(x){return x>I})[0];need(cor);
 var w=R.filter(function(x){return x!=cor}).sort(function(a,b){return Math.abs(a-cor)-Math.abs(b-cor)}).slice(0,3);
 return{q:"An electric appliance is rated "+P+" W, "+V+" V. The most suitable fuse to protect it, from the ratings given, is",a:cor+" A",w:w.map(function(x){return x+" A"}),y:QGEN.why(function(x){return x+" A"},w.map(function(x){return[x,x>cor?"This rating is too high. The fuse may not melt in time to protect the appliance.":"The appliance normally draws "+u.n(I,2)+" A, so this fuse would melt in normal use."]}),cor)}});
G(HOU,"fu2","s",2,1,function(u){var V=220,P=u.pick([440,880,1100,1320,1500,1980,2200,3000]),I=P/V,R=[1,2,3,5,10,15],cor=R.filter(function(x){return x>I})[0];need(cor);
 return{q:"An electric iron is marked "+P+" W, "+V+" V. Calculate the current it draws and select, from fuses of 1 A, 2 A, 3 A, 5 A, 10 A and 15 A, the most suitable one for it. Give a reason.",
  a:"Current $I=\\frac{P}{V}=\\frac{"+P+"}{"+V+"}="+u.n(I,2)+"$ A\nThe fuse should have a rating slightly greater than the working current, so that it does not melt in normal use but melts when the current becomes too large.\nSuitable fuse: "+cor+" A"}});

/* ---- images by a lens ---- */
var CV=[["at infinity","at the focus F on the other side","real and inverted","highly diminished (point-sized)"],["beyond $2F$","between $F$ and $2F$ on the other side","real and inverted","diminished"],["at $2F$","at $2F$ on the other side","real and inverted","of the same size as the object"],["between $F$ and $2F$","beyond $2F$ on the other side","real and inverted","magnified"],["at the focus $F$","at infinity","real and inverted","highly magnified"],["between $F$ and the optical centre","on the same side as the object","virtual and erect","magnified"]];
function lensDesc(r){return r[2]+", "+r[3]}
G(LEN,"le1","mcq",1,1,function(u){var r=u.pick(CV),others=CV.filter(function(x){return x!==r&&lensDesc(x)!=lensDesc(r)}),w=[],seen={};seen[lensDesc(r)]=1;u.shuf(others).forEach(function(x){if(w.length<3&&!seen[lensDesc(x)]){seen[lensDesc(x)]=1;w.push(lensDesc(x))}});need(w.length==3);
 return{q:"An object is placed "+r[0]+" of a convex lens. The image formed is",a:lensDesc(r),w:w}});
G(LEN,"le2","mcq",1,1,function(u){var r=u.pick(CV),pos=CV.filter(function(x){return x[2]==r[2]&&x[3]==r[3]});need(pos.length==1);var w=u.shuf(CV.filter(function(x){return x!==r})).slice(0,3).map(function(x){return x[0]});
 return{q:"A convex lens forms a "+r[2]+" image that is "+r[3]+". The object is placed",a:r[0],w:w}});
G(LEN,"le3","s",2,1,function(u){var r=u.pick(CV);
 return{q:"State the position, nature and size of the image formed by a convex lens when the object is placed "+r[0]+".",a:"Position: "+r[1]+"\nNature: "+r[2]+"\nSize: "+r[3]}});
G(LEN,"le4","mcq",1,1,function(u){var kind=u.pick(["concave","convex-virtual","convex-real"]),cor,qq;
 if(kind=="concave"){qq="A concave lens always forms an image which is";cor="virtual, erect and diminished";return{q:qq,a:cor,w:["real, inverted and diminished","virtual, erect and magnified","real, inverted and magnified"]}}
 if(kind=="convex-virtual"){return{q:"A convex lens forms an image which is virtual, erect and magnified when the object is placed",a:"between the optical centre and the focus",w:["beyond $2F$","at $2F$","between $F$ and $2F$"],y:{"beyond $2F$":"Beyond 2F the image is real, inverted and smaller.","at $2F$":"At 2F the image is real, inverted and of the same size.","between $F$ and $2F$":"Between F and 2F the image is magnified, but it is real and inverted."}}}
 return{q:"The image formed by a convex lens is real and of the same size as the object. The object must be placed",a:"at $2F$",w:["at the focus","beyond $2F$","between the optical centre and the focus"],y:{"at the focus":"At the focus, the refracted rays are parallel, so the image is formed at infinity.","beyond $2F$":"Beyond 2F the image is real, but smaller than the object.","between the optical centre and the focus":"Here the image is virtual and magnified."}}});

/* ---- sound ---- */
G(SND,"sd1","mcq",1,1,function(u){var v=u.pick([320,330,332,340,344,350]),d=v/20;need(two(d));
 return{q:"The speed of sound in air is "+v+" m/s and the persistence of hearing is 0.1 s. The minimum distance of a reflecting surface from the listener for a distinct echo is",a:u.n(d,2)+" m",w:nums(u,d,function(x){return u.n(x,2)+" m"},[v/10,v*0.1,v*0.2]).map(function(x){return x}),y:QGEN.why(function(x){return u.n(x,2)+" m"},[[v/10,"You get this if you forget to halve. In 0.1 s the sound goes there and back."],[v*0.2,"You get this if you double instead of halving. In 0.1 s the sound goes there and back."]],d)}});
G(SND,"sd2","mcq",1,0,function(u){var f=u.pick([5,10,15,50,100,500,1000,5000,15000,30000,50000,100000,2000000]),cor=f<20?"infrasonic":f<=20000?"audible":"ultrasonic";
 return{q:"A sound wave has a frequency of "+f+" Hz. It is",a:cor+" sound",w:["infrasonic sound","audible sound","ultrasonic sound","a radio wave"].filter(function(x){return x.indexOf(cor)<0}),y:{"infrasonic sound":"Infrasonic means below 20 Hz.","audible sound":"Audible means from 20 Hz to 20,000 Hz.","ultrasonic sound":"Ultrasonic means above 20,000 Hz.","a radio wave":"A radio wave is not a sound wave."}}});
G(SND,"sd3","mcq",1,1,function(u){var t=u.pick([0.2,0.4,0.5,0.6,0.8,1,1.2,1.5,2,2.5,3,4]),v=u.pick([330,340,1450,1500]),d=v*t/2;need(two(d));
 return{q:"A sound is sent towards a cliff and its echo is heard after "+t+" s. If the speed of sound is "+v+" m/s, the distance of the cliff is",a:u.n(d,2)+" m",w:nums(u,d,function(x){return u.n(x,2)+" m"},[v*t,v*t*2]).map(function(x){return x}),y:QGEN.why(function(x){return u.n(x,2)+" m"},[[v*t,"You get this if you forget to halve. The sound goes to the cliff and back."],[v*t*2,"You get this if you double instead of halving. The sound goes to the cliff and back."]],d)}});

/* ---- current electricity ---- */
G(CUR,"ce1","mcq",1,1,function(u){var R1=u.pick([2,3,4,5,6,8,10,12,15,20,30]),R2=u.pick([2,3,4,5,6,8,10,12,15,20,30]),ser=u.p(.5);need(R1!=R2||u.p(.3));
 var re=ser?R1+R2:R1*R2/(R1+R2);need(two(re));
 return{q:"Two resistors of "+R1+" $\\Omega$ and "+R2+" $\\Omega$ are connected in "+(ser?"series":"parallel")+". Their equivalent resistance is",a:u.n(re,2)+" $\\Omega$",w:nums(u,re,function(x){return u.n(x,2)+" $\\Omega$"},[ser?R1*R2/(R1+R2):R1+R2,Math.abs(R1-R2)]).map(function(x){return x}),y:QGEN.why(function(x){return u.n(x,2)+" $\\Omega$"},[[ser?R1*R2/(R1+R2):R1+R2,"You get this if you use the rule for resistors in "+(ser?"parallel.":"series.")],[Math.abs(R1-R2),"You get this if you subtract one resistance from the other."]],re)}});
G(CUR,"ce2","mcq",1,1,function(u){var n=u.pick([2,3,4,5,6,10]),R=u.pick([2,3,4,5,6,8,10,12,20]),ser=u.p(.5),re=ser?n*R:R/n;need(two(re));
 return{q:n+" identical resistors, each of "+R+" $\\Omega$, are connected in "+(ser?"series":"parallel")+". The equivalent resistance is",a:u.n(re,2)+" $\\Omega$",w:nums(u,re,function(x){return u.n(x,2)+" $\\Omega$"},[ser?R/n:n*R,R+n,R*n*n]).map(function(x){return x}),y:QGEN.why(function(x){return u.n(x,2)+" $\\Omega$"},[[ser?R/n:n*R,"You get this if you use the rule for resistors in "+(ser?"parallel.":"series.")],[R+n,"You get this if you add the number of resistors to the resistance."]],re)}});
G(CUR,"ce3","mcq",1,2,function(u){var a=u.pick([2,3,4]),b=u.pick([2,3,4]),ch=function(x,y){return x==y};
 var fa=u.pick([[2,"doubled"],[3,"tripled"],[4,"made four times"],[.5,"halved"]]),fb=u.pick([[2,"doubled"],[3,"tripled"],[.5,"halved"]]),f=fa[0]/(fb[0]*fb[0]);need(Math.abs(f-1)>1e-9);
 var T2=function(x){x=Math.round(x*1e6)/1e6;if(x>=1)return(Number.isInteger(x)?x:Math.round(x*100)/100)+" times";var d=Math.round(1/x);return Math.abs(1/x-d)<1e-6?"1/"+d+" of its value":(Math.round(x*100)/100)+" times"};
 var cand=[f*fb[0],f*fb[0]*fb[0],fa[0]*fb[0],fa[0]/fb[0],fa[0]*fb[0]*fb[0],fa[0],1/f,fa[0]/(fb[0]*fb[0]*fb[0])].map(function(x){return Math.round(x*1e6)/1e6}).filter(function(x,i,arr){return x>0&&Math.abs(x-f)>1e-9&&Math.abs(x-1)>1e-9&&arr.indexOf(x)==i});
 var w=u.shuf(cand).map(T2).filter(function(x,i,arr){return arr.indexOf(x)==i&&x!=T2(f)}).slice(0,3);need(w.length==3);
 return{q:"The length of a wire is "+fa[1]+" and its radius is "+fb[1]+", the material and the temperature remaining the same. Its resistance becomes",a:T2(f),w:w}});
G(CUR,"ce4","mcq",1,1,function(u){var r=u.pick([[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"],[6,"6"],[8,"8"]]),I=u.pick([0.5,1,1.5,2,2.5,3,4,5]),R=u.pick([2,4,5,10,20,30,40]),t=u.pick([2,5,10,20,30,60]),H=I*I*R*t;
 return{q:"A current of "+I+" A flows through a resistor of "+R+" $\\Omega$ for "+t+" s. The heat produced is",a:u.n(H,2)+" J",w:nums(u,H,function(x){return u.n(x,2)+" J"},[I*R*t,I*I*t/R,I*I*R]).map(function(x){return x}),y:QGEN.why(function(x){return u.n(x,2)+" J"},[[I*R*t,"You get this if you forget to square the current."],[I*I*t/R,"You get this if you divide by the resistance instead of multiplying by it."],[I*I*R,"You get this if you leave out the time."]],H)}});
G(CUR,"ce5","s",2,1,function(u){var R=u.pick([2,3,4,5,6,8,10,12,15,20]),V=u.pick([4,6,9,12,24,36,48,60,110,220]),r=u.pick([0.5,1,1.5,2]),E=u.pick([6,9,12,24]);
 var I=E/(R+r),Vt=I*R;need(two(I)&&two(Vt)&&R>r);
 return{q:"A cell of e.m.f. "+E+" V and internal resistance "+u.n(r,2)+" $\\Omega$ is connected to an external resistance of "+R+" $\\Omega$. Find (i) the current in the circuit, (ii) the terminal voltage of the cell.",
  a:"(i) $I=\\frac{E}{R+r}=\\frac{"+E+"}{"+R+"+"+u.n(r,2)+"}="+u.n(I,3)+"$ A\n(ii) Terminal voltage $V=IR="+u.n(I,3)+"\\times "+R+"="+u.n(Vt,3)+"$ V"}});

/* ---- work, energy ---- */
G(WRK,"we1","mcq",1,1,function(u){var v=u.pick([5,10,15,20,25,30,40,50]),h=v*v/20;need(two(h));
 var up=u.p(.5);
 if(up)return{q:"A stone is thrown vertically upwards with a speed of "+v+" m/s. The maximum height it reaches is (take $g=10$ m/s$^2$ and neglect air resistance)",a:u.n(h,2)+" m",w:nums(u,h,function(x){return u.n(x,2)+" m"},[v*v/10,v*v/5,v/10*2]).map(function(x){return x}),y:QGEN.why(function(x){return u.n(x,2)+" m"},[[v*v/10,"You get this if you forget the 2 in h = v²/2g."],[v*v/5,"You get this if you multiply by 2 instead of dividing by it in h = v²/2g."]],h)};
 return{q:"A body falls freely from a height of "+u.n(h,2)+" m. The speed with which it reaches the ground is (take $g=10$ m/s$^2$)",a:v+" m/s",w:nums(u,v,function(x){return Math.round(x*10)/10+" m/s"},[v*v/20,v*v/10,Math.sqrt(h)]).map(function(x){return x}),y:QGEN.why(function(x){return Math.round(x*10)/10+" m/s"},[[h,"This is only the height given in the question."],[Math.sqrt(h),"You get this if you leave out 2g in v = √(2gh)."]],v)}});
G(WRK,"we2","mcq",1,1,function(u){var m=u.pick([1,2,4,5,10,20,50]),h=u.pick([5,10,20,40,45,80]),h2=u.pick([1,2,5,10,15,20,30]);need(h2<h);var ke=m*10*(h-h2);
 return{q:"A body of mass "+m+" kg falls freely from rest from a height of "+h+" m. Its kinetic energy when it is at a height of "+h2+" m above the ground is (take $g=10$ m/s$^2$)",a:ke+" J",w:nums(u,ke,function(x){return Math.round(x)+" J"},[m*10*h,m*10*h2,m*10*(h+h2)]).map(function(x){return x}),y:QGEN.why(function(x){return Math.round(x)+" J"},[[m*10*h,"This is all the energy it had at the top. Part of it is still potential energy."],[m*10*h2,"This is the potential energy left at that height, not the kinetic energy."],[m*10*(h+h2),"You get this if you add the two heights instead of subtracting them."]],ke)}});
G(WRK,"we3","s",2,1,function(u){var m=u.pick([0.5,1,2,3,4,5,10]),v=u.pick([2,4,5,6,8,10,12,15,20]),h=v*v/20;need(two(h));
 return{q:"A body of mass "+m+" kg is thrown vertically upwards with a speed of "+v+" m/s. Find (i) its kinetic energy at the start, (ii) its potential energy at the highest point, (iii) the maximum height reached. (Take $g=10$ m/s$^2$.)",
  a:"(i) $E_k=\\frac{1}{2}mv^2=\\frac{1}{2}\\times "+m+"\\times "+v+"^2="+u.n(0.5*m*v*v,3)+"$ J\n(ii) At the highest point all the kinetic energy has become potential energy, so $E_p="+u.n(0.5*m*v*v,3)+"$ J\n(iii) $mgh="+u.n(0.5*m*v*v,3)+"$, so $h=\\frac{"+u.n(0.5*m*v*v,3)+"}{"+m+"\\times 10}="+u.n(h,3)+"$ m"}});

/* ---- heat ---- */
G(CAL,"ca2","mcq",1,1,function(u){var m=u.pick([5,10,20,25,40,50,100,200]),L=336,Q=m*L;
 return{q:"The heat needed to convert "+m+" g of ice at $0^\\circ$C into water at $0^\\circ$C (specific latent heat of fusion of ice $=336$ J/g) is",a:Q+" J",w:nums(u,Q,function(x){return Math.round(x)+" J"},[m*2260,m*L/10,m*4.2*L/10]).map(function(x){return x}),y:QGEN.why(function(x){return Math.round(x)+" J"},[[m*2260,"You get this if you use the latent heat for water turning into steam (2260 J/g)."],[m*L/10,"This is one-tenth of the right answer. Check the decimal point."]],Q)}});
G(CAL,"ca3","mcq",1,1,function(u){var m=u.pick([5,10,20,25,40,50,100]),L=2260,Q=m*L;
 return{q:"The heat required to convert "+m+" g of water at $100^\\circ$C into steam at $100^\\circ$C (specific latent heat of vaporisation of water $=2260$ J/g) is",a:Q+" J",w:nums(u,Q,function(x){return Math.round(x)+" J"},[m*336,m*L/10,m*(L+336)]).map(function(x){return x}),y:QGEN.why(function(x){return Math.round(x)+" J"},[[m*336,"You get this if you use the latent heat for ice melting (336 J/g)."],[m*L/10,"This is one-tenth of the right answer. Check the decimal point."],[m*(L+336),"You get this if you add the latent heat for ice melting as well. Here the water is already liquid."]],Q)}});
G(CAL,"ca4","mcq",1,1,function(u){var m=u.pick([100,200,250,300,400,500]),t1=u.pick([10,20,25,30,40,60]),m2=u.pick([100,200,250,300,400,500]),t2=u.pick([50,60,70,80,90,100]);need(t2>t1&&m!=m2);
 var tf=(m*t1+m2*t2)/(m+m2);need(two(tf));
 return{q:m+" g of water at "+t1+"$^\\circ$C is mixed with "+m2+" g of water at "+t2+"$^\\circ$C. Neglecting heat losses, the final temperature of the mixture is",a:u.n(tf,2)+"$^\\circ$C",w:nums(u,tf,function(x){return u.n(x,2)+"$^\\circ$C"},[(t1+t2)/2,(m*t2+m2*t1)/(m+m2),tf+(t2-t1)/10,tf-(t2-t1)/10]).map(function(x){return x}),y:QGEN.why(function(x){return u.n(x,2)+"$^\\circ$C"},[[(t1+t2)/2,"You get this if you take the average. That works only when the two masses are equal."],[(m*t2+m2*t1)/(m+m2),"You get this if you match each mass with the wrong temperature."]],tf)}});

/* ---- radioactivity ---- */
G(RAD,"ra1","mcq",1,1,function(u){var A=u.int(200,240),Z=u.int(84,94),a=u.int(1,3),b=u.int(0,2),A2=A-4*a,Z2=Z-2*a+b,which=u.p(.5);
 return{q:"A nucleus of mass number "+A+" and atomic number "+Z+" emits "+a+" alpha particle"+(a>1?"s":"")+(b?" and "+b+" beta particle"+(b>1?"s":""):"")+". The "+(which?"mass number":"atomic number")+" of the new nucleus is",a:String(which?A2:Z2),w:(which?[A-2*a,A2+b,A-a,A2-2,A2+4]:[Z-a,Z2+1,Z2-1,Z-2*a-b,Z2+2]).filter(function(x,i,ar){return x!=(which?A2:Z2)&&ar.indexOf(x)==i}).slice(0,3).map(String),y:QGEN.why(String,which?[[A-2*a,"You get this if you take away 2 for each alpha particle. The mass number falls by 4."],[A-a,"You get this if you take away 1 for each alpha particle. The mass number falls by 4."],[A2+4,"You get this if you count one alpha particle too few."],[A2+b,"You get this if you add 1 for each beta particle. A beta particle does not change the mass number."]]:[[b?NaN:Z-a,"You get this if you take away 1 for each alpha particle. The atomic number falls by 2."],[b==1?Z2-1:NaN,"You get this if you forget the beta particle. It raises the atomic number by 1."],[b?Z-2*a-b:NaN,"You get this if you take away 1 for each beta particle instead of adding it."],[Z2+2,"You get this if you count one alpha particle too few."]],which?A2:Z2)}});
G(RAD,"ra2","mcq",1,1,function(u){var kind=u.pick(["alpha","beta","gamma"]),prop=u.pick(["penetration","charge","ionising"]),
 T={alpha:{charge:"positive",pen:"least",ion:"greatest"},beta:{charge:"negative",pen:"intermediate",ion:"intermediate"},gamma:{charge:"no charge",pen:"greatest",ion:"least"}};
 if(prop=="charge"){var cor=T[kind].charge;return{q:"The charge carried by "+(kind=="gamma"?"gamma rays":kind+" particles")+" is",a:cor,w:["positive","negative","no charge"].filter(function(x){return x!=cor}).concat(["twice that of an electron"]).slice(0,3),fair:kind=="alpha"?["twice that of an electron"]:[]}}
 var want=u.pick(["greatest","least"]),cor2=Object.keys(T).filter(function(k){return T[k][prop=="penetration"?"pen":"ion"]==want})[0];
 return{q:"Among alpha particles, beta particles and gamma rays, the radiation with the "+want+" "+(prop=="penetration"?"penetrating power":"ionising power")+" is",a:cor2=="gamma"?"gamma rays":cor2+" particles",w:["alpha particles","beta particles","gamma rays","neutrons"].filter(function(x){return x!=(cor2=="gamma"?"gamma rays":cor2+" particles")&&x!="neutrons"}).concat(["all of them equally"]).slice(0,3)}});

B.gcap(S,{prop:2,lv:1,lens:2,snd:2,ser:1,fall:2,heatq:2});
B.tagRe(S,/^lv\d$/,{g:"lv"});B.tagRe(S,/^le\d$/,{g:"lens"});B.tagRe(S,/^sd\d$/,{g:"snd"});B.tagRe(S,/^ce[12]$/,{g:"ser"});B.tagRe(S,/^we[123]$/,{g:"fall"});B.tagRe(S,/^ca[234]$/,{g:"heatq"});
B.cw(S,{"Force":8,"Work, Power and Energy":10,"Machines":8,"Refraction of Light at Plane Surfaces":9,"Refraction through Lens":7,"Sound":8,"Current Electricity":10,"Household Circuits":6,"Calorimetry":9,"Radioactivity":4});
})();
