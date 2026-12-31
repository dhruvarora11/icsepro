"""Old links and half-finished papers after the answers were corrected, the time of the Maths paper, the note about a short paper, and formulae with two-digit numbers.
links_old.json: 32 papers and half_old.json: answers begun, both saved by the site as it was before the corrections (e61f52a)."""
import json, os, re, sys, time
from kit import *
sys.stdout.reconfigure(encoding='utf8')
HERE=os.path.dirname(os.path.abspath(__file__)); rd=lambda f:json.load(open(os.path.join(HERE,f),encoding='utf8')); OLDL=rd('links_old.json'); HALF=rd('half_old.json')
LIVE='1Cq0KFU680ib9yu12D05BDg0YPL0FNF0FNF19ma05lp'  # a real link from the site: its key called the wrong solution the strongest acid
ALL3='Promise.all(["Physics","Chemistry","Mathematics"].map(s=>QGEN.load(s)))'
PHQ=r'pH values of (\d+), (\d+), (\d+)'
def strongest(paper): return ['ABC'[v.index(min(v))] for m in re.findall(PHQ,paper) for v in [list(map(int,m))]]
def acids(key): return re.findall(r'lowest pH: solution \$?([ABC])',key)

def old(p,ck):
    b,g,er=ctx(p,1100,800,OUT); start(g); g.evaluate(ALL3); r=g.evaluate('L=>L.map(x=>QGEN.openLink(x.link))',OLDL)
    ck(f'all {len(OLDL)} old links open and are known to be unchanged',all(x and x['same'] for x in r),[o['link'][:9] for o,x in zip(OLDL,r) if not(x and x['same'])])
    clock=lambda t:re.sub(r'\*\*Suggested time:\*\* [^*]*? +(?=\*\*)','',t); ck('they still ask the same questions',all(clock(x['paper'])==clock(o['paper']) for o,x in zip(OLDL,r)))
    ph=[(o,x) for o,x in zip(OLDL,r) if re.search(PHQ,o['paper'])]; ck('the pH answers in them are right now, and were not before',len(ph)>=10 and all(acids(x['key'])==strongest(x['paper']) for o,x in ph) and any(acids(o['key'])!=strongest(o['paper']) for o,x in ph),[(acids(x['key']),strongest(x['paper'])) for o,x in ph])
    al=[x for o,x in zip(OLDL,r) if 'charge carried by $\\alpha$ particles' in o['paper'] or 'charge carried by alpha particles' in o['paper']]; ck('the alpha particle question says which other choice is right',len(al)>=5 and all('Also right: (' in x['key'] for x in al),len(al))
    k=lambda t:[l for l in t.split('\n') if not re.search(r'Acidic: |(lowest|highest) pH: |Also right',l)]; bad=[(o['link'][:9],[y for y in zip(o['key'].split('\n'),x['key'].split('\n')) if y[0]!=y[1]][:3]) for o,x in zip(OLDL,r) if [a for a in k(x['key']) if a not in o['key']]]; ck('no other answer changed',not bad,bad)
    ck('the former words never leave the check','"old"' not in json.dumps([x['paper']+x['key'] for x in r]))
    # a link that was tampered with is still refused
    ck('a damaged link is still noticed',not g.evaluate('l=>(QGEN.openLink(l)||{}).same',OLDL[0]['link'][:-1]+('a' if OLDL[0]['link'][-1]!='a' else 'b')))
    g.goto(SITE+'paper.html#'+LIVE); g.wait_for_timeout(1500); t=g.evaluate('document.body.innerText'); v=list(map(int,re.search(PHQ,t).groups()))
    if 'lowest pH' not in t: g.click('#kb'); g.wait_for_timeout(400); t=g.evaluate('document.body.innerText')
    ck('the shared page: C is the most strongly acidic in the link that had it wrong','ABC'[v.index(min(v))]=='C' and re.search(r'lowest pH: solution C\b',t),(v,t[-600:])); ck('old links: no errors',not er,er); b.close()

def half(p,ck,w,h):
    n=('phone' if w<700 else 'computer')+': '; b,g,er=ctx(p,w,h,OUT,'dark' if w<700 else 'light'); start(g)
    for k in ('paper','paper2'):
        x=HALF[k]; g.evaluate('x=>localStorage.setItem("icse_os:tester",JSON.stringify(x))',x['os']); g.reload(); g.wait_for_timeout(1200); g.evaluate('go("q")'); g.wait_for_timeout(200); t=g.inner_text('#qrs'); ck(n+f'{k}: a paper begun before the corrections is offered again','You have a paper to finish' in t and f"{x['n']} of" in t,t)
        g.click('#qrs button >> nth=0'); g.wait_for_selector('.osc'); s=g.evaluate('({at:ONS.state().r.at,a:ONS.state().r.a,got:ONS.state().t.got})'); o=next(iter(x['os'].values())); ck(n+f'{k}: with its answers and marks',s['got']==x['got'] and s['at']==o['at'] and all(s['a'][i].get('m')==y['m'] and s['a'][i].get('c')==y.get('c') for i,y in o['a'].items()),s)
        ck(n+f'{k}: and the corrected answers',(lambda r:acids(r['key'])==strongest(r['paper']))(g.evaluate('l=>QGEN.openLink(l)',x['link']))); g.evaluate('ONS.close()')
    # an exam that is running
    x=HALF['exam']; g.evaluate('x=>{const r=Object.values(x)[0];r.x.s=Date.now()-60e3;r.x.c=[0,r.x.s];r.w=Date.now();localStorage.setItem("icse_os:tester",JSON.stringify(x))}',x['os']); g.reload(); g.wait_for_timeout(1200); g.evaluate('go("q")'); g.wait_for_timeout(200); ck(n+'a running Maths exam is offered again','Your exam has started' in g.inner_text('#qrs'),g.inner_text('#qrs')); g.click('#qrs button'); g.wait_for_selector('#oxt'); y=g.evaluate('ONS.state().r.x'); ck(n+'15 minutes to read and 3 hours to write, as before',y['r']==9e5 and y['w']==108e5,y); g.evaluate('ONS.close()')
    # Past papers: the saved key is replaced by the corrected one, and the paper shows at once
    o=OLDL[0]; H=[{'n':'Chemistry · Test: Acids','t':'⚡ Test','o':o['paper'],'k':o['key'],'l':o['link']}]; g.evaluate('h=>{S.hist=h;save();go("q");render()}',H); g.evaluate('loadH(0)'); ck(n+'a past paper shows at once','pH values' in g.inner_text('#qo'))
    ck(n+'with its button',g.is_visible('#qas')); g.click('#qkb'); g.wait_for_selector('#qko:visible'); g.wait_for_timeout(200); t=g.inner_text('#qko'); ck(n+'its answers are the corrected ones',acids(t)==strongest(o['paper'])!=acids(o['key']),(acids(t),acids(o['key']))); ck(n+'and are saved',acids(g.evaluate('S.hist[0].k'))==strongest(o['paper']))
    # the questions cannot be loaded: the saved key is still there
    g.evaluate('h=>{S.hist=h;save();window.QL=QGEN.load;QGEN.load=()=>Promise.resolve(false);go("q");render();loadH(0)}',H); g.click('#qkb'); g.wait_for_timeout(300); ck(n+'without the questions file, the saved answers still show',acids(g.inner_text('#qko'))==acids(o['key'])); g.evaluate('QGEN.load=()=>new Promise(()=>{});$("qko").style.display="none";loadH(0)'); t0=time.time(); g.click('#qkb'); g.wait_for_selector('#qko:visible',timeout=9000); ck(n+'and if that file never comes, after 3 seconds',2<time.time()-t0<8,time.time()-t0); g.evaluate('QGEN.load=window.QL')
    ck(n+'half-finished papers: no errors',not er,er); b.close()

def maths(p,ck):
    b,g,er=ctx(p,1100,800,OUT); start(g); g.evaluate(ALL3); M='([s,m])=>{QGEN.clearSeen();const r=QGEN.build({sub:s,mode:m,chaps:m=="t"?QGEN.chapters(s)[0]:"",marks:20,diff:1,qm:"q"});return{ok:r.ok,why:r.why,paper:r.paper,link:r.link,same:r.link?QGEN.openLink(r.link).same:null}}'
    for m,t in (('f','3 hours'),('a','1 hour 30 minutes'),('b','1 hour 30 minutes')):
        x=g.evaluate(M,['Mathematics',m]); ck(f'Maths {m}: a new paper says {t}',x['ok'] and re.search(r'\*\*Suggested time:\*\* '+t+r'\s',x['paper']) and x['same'],(x.get('why'),(x.get('paper') or '')[:300])); ck(f'Maths {m}: the old time and its note are gone','2 hours 30' not in x['paper'] and '2½' not in x['paper'] and '2.5 hours' not in x['paper'],x['paper'][:500])
    x=g.evaluate(M,['Physics','f']); ck('a Physics paper still says 2 hours',re.search(r'\*\*Suggested time:\*\* 2 hours\s',x['paper'])); ck('the request to the AI says 3 hours',g.evaluate('PATS.maths.min')==180)
    # a paper that is shorter than what was asked for says so
    g.evaluate('go("q")'); g.wait_for_timeout(300)
    def make(sub,ch,marks,kind): g.evaluate('''async([s,c,m,k])=>{QS=SUBS.indexOf(s);QT=k;render();$("qc").value=c;$("qk").value=m;await instQ()}''',[sub,ch,str(marks),kind]); g.wait_for_timeout(500); return g.inner_text('#qsh'),int(re.search(r'Maximum marks:\*\* (\d+)',g.evaluate('$("qo").dataset.raw'))[1])
    t,m=make('Physics','Refraction through Lens',20,'c'); print('short paper:',t); ck('a short paper says how many marks it has and what to do',m<20 and t==f'This paper has {m} marks. We do not have enough different questions on this chapter for 20 yet. Add a chapter for a longer one.',(m,t)); ck('it is said aloud too',g.get_attribute('#qsh','role')=='status')
    t,m=make('Physics','',20,'c'); ck('a mixed paper of the full length says nothing',m==20 and t=='',(m,t)); ck('Maths time and short papers: no errors',not er,er); b.close()

# what a formula looks like: each small number as [its text, how far below the line it sits, whether a normal digit follows]
def formulas(p,ck):
    b,g,er=ctx(p,900,700,OUT); start(g); g.evaluate(ALL3)
    U=[('$\\mathrm{C_6H_10}$',['6','10']),('$\\mathrm{C_12H_22O_11}$',['12','22','11']),('$\\mathrm{C_nH_{2n+2}}$',['n','2n+2']),('$\\mathrm{Al_2(SO_4)_3}$',['2','4','3']),('$\\mathrm{C_4H_10 \\xrightarrow{heat} C_4H_8 + H_2}$',['4','10','4','8','2']),('$x_{12}$',['12'])]
    SUBS_='''async t=>{const d=document.createElement("div");document.body.append(d);d.innerHTML=fmt(t);for(let i=0;i<60&&!d.querySelector(".katex-html");i++)await new Promise(r=>setTimeout(r,50));const o=[...d.querySelectorAll(".katex-mathml msub>:last-child")].map(e=>e.textContent.replace(/\\s/g,""));d.remove();return o}'''
    for t,want in U: x=g.evaluate(SUBS_,t); ck(f'{t} is drawn with {", ".join(want)} below the line',x==want,x)
    # 200 papers on Organic Chemistry: in the drawn formulae no small digit is followed by a normal one
    BAD='''async()=>{const ch=QGEN.chapters("Chemistry").find(c=>/Organic/.test(c)),d=document.createElement("div"),seen=new Set(),bad=[];document.body.append(d);let n=0;for(let i=0;i<200;i++){QGEN.clearSeen();const r=QGEN.build({sub:"Chemistry",mode:"t",chaps:ch,marks:20,diff:i%3,qm:"q"});if(!r.ok)continue;n++;for(const m of (r.paper+"\\n"+r.key).match(/\\$[^$]+\\$/g)||[])seen.add(m)}
      const L=[...seen];d.innerHTML=fmt(L.join("\\n\\n"));for(let i=0;i<100&&d.querySelectorAll(".katex-mathml").length<L.length;i++)await new Promise(r=>setTimeout(r,50));
      d.querySelectorAll(".katex-mathml msub").forEach(e=>{const x=e.nextElementSibling;if(/\\d$/.test(e.lastElementChild.textContent)&&x&&x.tagName=="mn")bad.push(e.parentElement.textContent)});const two=[...d.querySelectorAll(".katex-mathml msub>:last-child")].filter(e=>/^\\d\\d$/.test(e.textContent)).length;d.remove();return{n,kinds:L.length,two,bad:bad.slice(0,8)}}'''
    x=g.evaluate(BAD); print('organic papers:',{k:x[k] for k in ('n','kinds','two')}); ck('200 Organic Chemistry papers: every number of a formula is below the line',x['n']==200 and x['two']>=10 and not x['bad'],x)
    # the same on every page that shows a paper
    r=g.evaluate('''()=>{const ch=QGEN.chapters("Chemistry").find(c=>/Organic/.test(c));for(let i=0;i<80;i++){QGEN.clearSeen();const r=QGEN.build({sub:"Chemistry",mode:"t",chaps:ch,marks:20,diff:1,qm:"q"});if(r.ok&&/H_1\\d/.test(r.paper)&&/H_1\\d/.test(r.key))return r}}'''); ONPAGE='s=>[...document.querySelectorAll(s+" .katex-mathml msub>:last-child")].filter(e=>/^\\d\\d$/.test(e.textContent)).length'; LOOSE='s=>[...document.querySelectorAll(s+" .katex-mathml msub")].filter(e=>/\\d$/.test(e.lastElementChild.textContent)&&e.nextElementSibling&&e.nextElementSibling.tagName=="mn").length'
    g.evaluate('r=>{S.hist=[{n:"x",t:"⚡ Test",o:r.paper,k:r.key,l:r.link}];go("q");loadH(0)}',r); g.wait_for_timeout(500); g.click('#qkb'); g.wait_for_timeout(500); ck('the paper and its answers',g.evaluate(ONPAGE,'#qo')>0 and g.evaluate(ONPAGE,'#qko')>0 and not g.evaluate(LOOSE,'#p-q')); g.emulate_media(media='print'); g.wait_for_timeout(200); ck('printed',g.is_visible('#qo .katex') and not g.evaluate(LOOSE,'#p-q')); g.emulate_media(media='screen')
    g.click('#qas'); g.wait_for_selector('.osc'); ck('on the screen, one question at a time',not g.evaluate(LOOSE,'#osv')); g.goto(SITE+'paper.html#'+r['link']); g.wait_for_timeout(1500); ck('the shared page',g.evaluate(ONPAGE,'body')>0 and not g.evaluate(LOOSE,'body')); ck('formulae: no errors',not er,er); b.close()

def alpha(p,ck):
    """both right choices of the alpha particle question score, whichever is printed as the answer"""
    b,g,er=ctx(p,390,844,OUT,'dark'); start(g); g.evaluate(ALL3); x=next(o for o in OLDL if o['sub']=='Physics' and re.search(r'charge carried by \$?\\?alpha',o['paper']))
    for pick in ('positive','twice that of an electron','negative','no charge'):
        g.evaluate('()=>localStorage.removeItem("icse_os:tester")'); g.evaluate('l=>osGo(l)',x['link']); g.wait_for_selector('.osc'); i=g.evaluate('ONS.steps().findIndex(s=>s.p&&/charge carried by .*alpha/.test(s.p.q))'); g.evaluate('i=>{ONS.state().r.at=i}',i); g.evaluate('()=>{const o=JSON.parse(localStorage.getItem("icse_os:tester"));for(const k in o)o[k].at=ONS.state().r.at;localStorage.setItem("icse_os:tester",JSON.stringify(o));ONS.close()}'); g.evaluate('l=>osGo(l)',x['link']); g.wait_for_selector('.oso'); g.click(f'.oso label:has-text("{pick}")'); g.click('#osn'); g.wait_for_timeout(150); m=g.evaluate('(()=>{const s=ONS.state(),k=ONS.steps()[s.r.at].k;return s.r.a[k].m})()'); want=1 if pick in('positive','twice that of an electron') else 0; ck(f'alpha particles, "{pick}": {want} mark',m==want,(m,g.inner_text('.osf') if g.locator('.osf').count() else ''))
        g.evaluate('ONS.close()')
    ck('alpha particles: no errors',not er,er); b.close()
if __name__=='__main__': main([(old,()),(half,(390,844)),(half,(1366,850)),(maths,()),(formulas,()),(alpha,())],3)
