"""Are the answers right? s19_keys.js works out each question's answer from its own text (it shares no formula with qgen-*.js) and compares it with the printed key,
300 times for every question maker. Set ICSE_SEEDS for more or fewer."""
import os, sys
from kit import *
sys.stdout.reconfigure(encoding='utf8')
SEEDS=int(os.environ.get('ICSE_SEEDS','300')); JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'s19_keys.js'),encoding='utf8').read()
N={'Physics':166,'Chemistry':124,'Mathematics':137}
# makers without a solver, and the two pairs that already shared a type and a number (old links need them, so they stay)
NONE={'Mat~co4'}; TWICE=['Phy~ra1','Phy~ra2']
# 2,000 pH questions, read with nothing but the numbers in them: which letters are acids, which are bases, and which are the strongest
PH='''()=>{const it=Object.values(QGEN.db.Chemistry).flat().find(x=>x.id=="Che~ph5");let bad=[];for(let s=1;s<=2000;s++){const p=QGEN.realize(it,QGEN.newRng(s*104729)),v=p.q.match(/pH values of (\\d+), (\\d+), (\\d+)/).slice(1).map(Number),L=["A","B","C"],of=f=>L.filter((x,i)=>f(v[i])).join(", ")||"none",at=n=>L[v.indexOf(n)],a=p.a.replace(/\\$/g,"");
 if(!a.includes("Acidic: "+of(n=>n<7)+"; basic: "+of(n=>n>7))||!a.includes("lowest pH: solution "+at(Math.min(...v)))||!a.includes("highest pH: solution "+at(Math.max(...v))))bad.push([p.q.slice(0,80),a.slice(60,300)])}return[bad.length,bad.slice(0,2)]}'''
FAIR='''()=>{const it=Object.values(QGEN.db.Physics).flat().find(x=>x.id=="Phy~ra2"&&x.type=="mcq"),o={};for(let s=1;s<=600;s++){const p=QGEN.realize(it,QGEN.newRng(s)),k=p.q.replace(/\\$/g,"");(o[k]=o[k]||{r:p.opts[p.ai],f:{}});p.fair.forEach(i=>o[k].f[p.opts[i]]=1)}return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,[v.r,Object.keys(v.f)]]))}'''

# "Among Li, Na, K, Cs ..." must offer just those four; the older kind (tr1, tr2) offered elements it did not name
FOUR='''()=>{const all=Object.values(QGEN.db.Chemistry).flat(),bad=[];let old=0,now=0;for(const id of ["tr1b","tr2b"]){const it=all.find(x=>x.id=="Che~"+id);for(let s=1;s<=500;s++){const p=QGEN.realize(it,QGEN.newRng(s*7919)),l=/Among (.*?), the element/.exec(p.q)[1].split(", ");if(l.length!=4||new Set(l).size!=4||p.opts.slice().sort().join()!=l.slice().sort().join())bad.push(p.q+" "+p.opts)}}
 for(let i=0;i<60;i++){const r=QGEN.build({sub:"Chemistry",mode:"t",marks:20,chaps:"Periodic Table and Periodicity",diff:1,qm:"q",seed:i+1});const t=r.paper||"";for(const m of t.matchAll(/Among (.*?), the element/g)){m[1].split(", ").length==4?now++:old++}}return[bad.slice(0,3),old,now]}'''

# Boyle's law, Charles' law and the gas equation are Class 9 work (CISCE's syllabus for 2027): in no new paper, but links made before still open
GASL=["1Ct0K5C5BYS4CeN1Rc020Gi0OtT0134E50zOP0Kat023bdr0C8t0D0H0ayV", "1Ct1IJPJTEVXL841Rc0KoOR0nWE0Plg0OtT00Gi0C8z0rD60rV90Uu308Xg0eSc0Exe06HI0XAR035N0Fpr0fKp0Plg1rV91XAR118C8t0nW80D1600Gc0OtN00Gc1C8t1Now02BD0H0OtN1bdr0mRh00Gc2C8t2Kat0keY04E50M1n0zOP0cKH"]
GAS='''L=>{const X=/~(mc7|gl[12][qsp])$/,M="Mole Concept and Stoichiometry",I=l=>QGEN.openLink(l).qs.flatMap(q=>q.parts.map(p=>p.id)),n={made:0,gas:0,no:0};
 for(let i=0;i<120;i++){QGEN.clearSeen();const r=QGEN.build({sub:"Chemistry",mode:["t","c","a","b","f"][i%5],marks:[10,20,40,80][(i>>2)%4],chaps:M,diff:i%4,qm:i%2?"p":"q",seed:i+1});if(!r.ok){n.no++;continue}n.made++;if(I(r.link).some(x=>X.test(x))||/Boyle|Charles/.test(r.paper+r.key))n.gas++}
 return[n,L.map(l=>{const o=QGEN.openLink(l);return[o.same,I(l).some(x=>X.test(x))]})]}'''

def one(p,ck,sub):
    b,g,er=ctx(p,900,700,OUT); g.goto(SITE+'paper.html'); g.evaluate(JS); ck(sub+': the questions load',g.evaluate('s=>QGEN.load(s)',sub))
    r=g.evaluate('([n,s])=>checkKeys(QGEN,n,null,s)',[SEEDS,sub]); say=[f"{x['id']} seed {x['seed']}: {x['why']} | {x['q'][:160]} | {x['a'][:160]}" for x in r['bad']]
    print(f"{sub}: {r['makers']} makers, {len(r['solved'])} with a solver, {r['questions']} questions checked"+(f"; without a solver: {', '.join(r['unsolved'])}" if r['unsolved'] else ''))
    ck(sub+': no wrong key, no second right choice, no glitch in the text',not r['bad'],say[:12]); ck(sub+': every maker but the listed ones is worked out here',set(r['unsolved'])<=NONE,r['unsolved'])
    ck(sub+': no maker has gone missing',r['makers']>=N[sub],r['makers']); ck(sub+': a wrong key would be caught',not r['weak'],r['weak']); ck(sub+': no new pair of makers shares a type and a number',[x for x in r['repeats'] if x not in TWICE]==[],r['repeats'])
    if sub=='Chemistry': n,ex=g.evaluate(PH); ck('Chemistry: 2,000 pH questions, no wrong letter',n==0,(n,ex))
    if sub=='Chemistry': r=g.evaluate(FOUR); ck('Chemistry: 1,000 questions on trends name every element they offer, with one right choice',not r[0],r[0]); ck('Chemistry: the older kind is in no new paper',r[1]==0 and r[2]>20,r[1:])
    if sub=='Chemistry': n,o=g.evaluate(GAS,GASL); ck('Chemistry: no new paper has a gas law sum of Class 9, and every paper can still be made',n=={'made':120,'gas':0,'no':0},n); ck('Chemistry: links made with such a sum still open the same',all(x==[True,True] for x in o),o)
    if sub=='Physics': f=g.evaluate(FAIR); ck('Physics: the charge of alpha particles has two right choices, and no other question of that kind has',{k:v[1] for k,v in f.items() if v[1]}=={'The charge carried by alpha particles is':['twice that of an electron']},f)
    ck(sub+': no errors',not er,er); b.close()
if __name__=='__main__': main([(one,(s,)) for s in N],3)
