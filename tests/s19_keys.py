"""Are the answers right? s19_keys.js works out each question's answer from its own text (it shares no formula with qgen-*.js) and compares it with the printed key,
300 times for every question maker. Set ICSE_SEEDS for more or fewer."""
import os, sys
from kit import *
sys.stdout.reconfigure(encoding='utf8')
SEEDS=int(os.environ.get('ICSE_SEEDS','300')); JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'s19_keys.js'),encoding='utf8').read()
N={'Physics':166,'Chemistry':122,'Mathematics':137}
# makers without a solver, and the two pairs that already shared a type and a number (old links need them, so they stay)
NONE={'Mat~co4'}; TWICE=['Phy~ra1','Phy~ra2']
# 2,000 pH questions, read with nothing but the numbers in them: which letters are acids, which are bases, and which are the strongest
PH='''()=>{const it=Object.values(QGEN.db.Chemistry).flat().find(x=>x.id=="Che~ph5");let bad=[];for(let s=1;s<=2000;s++){const p=QGEN.realize(it,QGEN.newRng(s*104729)),v=p.q.match(/pH values of (\\d+), (\\d+), (\\d+)/).slice(1).map(Number),L=["A","B","C"],of=f=>L.filter((x,i)=>f(v[i])).join(", ")||"none",at=n=>L[v.indexOf(n)],a=p.a.replace(/\\$/g,"");
 if(!a.includes("Acidic: "+of(n=>n<7)+"; basic: "+of(n=>n>7))||!a.includes("lowest pH: solution "+at(Math.min(...v)))||!a.includes("highest pH: solution "+at(Math.max(...v))))bad.push([p.q.slice(0,80),a.slice(60,300)])}return[bad.length,bad.slice(0,2)]}'''
FAIR='''()=>{const it=Object.values(QGEN.db.Physics).flat().find(x=>x.id=="Phy~ra2"&&x.type=="mcq"),o={};for(let s=1;s<=600;s++){const p=QGEN.realize(it,QGEN.newRng(s)),k=p.q.replace(/\\$/g,"");(o[k]=o[k]||{r:p.opts[p.ai],f:{}});p.fair.forEach(i=>o[k].f[p.opts[i]]=1)}return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,[v.r,Object.keys(v.f)]]))}'''

def one(p,ck,sub):
    b,g,er=ctx(p,900,700,OUT); g.goto(SITE+'paper.html'); g.evaluate(JS); ck(sub+': the questions load',g.evaluate('s=>QGEN.load(s)',sub))
    r=g.evaluate('([n,s])=>checkKeys(QGEN,n,null,s)',[SEEDS,sub]); say=[f"{x['id']} seed {x['seed']}: {x['why']} | {x['q'][:160]} | {x['a'][:160]}" for x in r['bad']]
    print(f"{sub}: {r['makers']} makers, {len(r['solved'])} with a solver, {r['questions']} questions checked"+(f"; without a solver: {', '.join(r['unsolved'])}" if r['unsolved'] else ''))
    ck(sub+': no wrong key, no second right choice, no glitch in the text',not r['bad'],say[:12]); ck(sub+': every maker but the listed ones is worked out here',set(r['unsolved'])<=NONE,r['unsolved'])
    ck(sub+': no maker has gone missing',r['makers']>=N[sub],r['makers']); ck(sub+': a wrong key would be caught',not r['weak'],r['weak']); ck(sub+': no new pair of makers shares a type and a number',[x for x in r['repeats'] if x not in TWICE]==[],r['repeats'])
    if sub=='Chemistry': n,ex=g.evaluate(PH); ck('Chemistry: 2,000 pH questions, no wrong letter',n==0,(n,ex))
    if sub=='Physics': f=g.evaluate(FAIR); ck('Physics: the charge of alpha particles has two right choices, and no other question of that kind has',{k:v[1] for k,v in f.items() if v[1]}=={'The charge carried by alpha particles is':['twice that of an electron']},f)
    ck(sub+': no errors',not er,er); b.close()
if __name__=='__main__': main([(one,(s,)) for s in N],3)
