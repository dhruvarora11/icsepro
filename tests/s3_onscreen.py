"""Feature 3: a paper answered on the screen, why a wrong choice is wrong, and lost marks going to My mistakes.
Also the saved-link check: every link in links.json must still open and give exactly the same paper and answers, except for the corrections in FIXED."""
import json,os,re
from kit import *
LINKS=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'links.json'),encoding='utf8'))
ALL3='''async()=>{for(const s of ["Physics","Chemistry","Mathematics"])await QGEN.load(s)}'''

# lines that may differ from links.json: the pH question whose letters were mixed up, a second right choice that the key now names, and the time of the Maths paper
FIXED='/^(\\(i+\\) )?(Acidic: |The most strongly (acidic|basic) has )|\\. Also right: \\([a-d]\\)|^\\*\\*Suggested time:\\*\\* (1 hour 30 minutes|3 hours) /'
def links(p,ck):
    b,g,er=ctx(p,1100,800,OUT); start(g); g.evaluate(ALL3); ck('links: about 30 saved, in all three subjects and all six kinds',len(LINKS)>=30 and len({x['link'][1] for x in LINKS})==3 and len({x['link'][2] for x in LINKS})==6,len(LINKS))
    r=g.evaluate('''L=>L.map(x=>{const r=QGEN.openLink(x.link);if(!r)return"does not open";if(!r.same)return"not the same";const F=FIXED,ch=(a,b)=>{a=a.split("\\n");b=b.split("\\n");return a.length!=b.length||b.some((l,i)=>l!==a[i]&&!F.test(l))};if(ch(x.paper,r.paper))return"paper text changed";if(ch(x.key,r.key))return"answer text changed";
      const sum=a=>a.reduce((n,y)=>n+y,0),B=r.qs.filter(q=>q.sec=="B"),want=r.marks+(r.pick?(B.length-r.pick)*10:0);if(sum(r.qs.map(q=>q.m))!=want||sum(r.qs.map(q=>sum(q.parts.map(p=>p.m))))!=want)return"marks do not add up";
      for(const q of r.qs)for(const p of q.parts){if(!r.paper.includes(p.q)||!r.key.includes(p.a))return"a question is not in the paper";if(p.opts&&(p.opts.length!=p.why.length||p.why[p.ai]||!p.a.endsWith(p.opts[p.ai])))return"choices do not match"}return""})'''.replace('FIXED',FIXED),LINKS)
    bad=[(x['link'][:9],y) for x,y in zip(LINKS,r) if y]; ck(f'links: all {len(LINKS)} open and give the same words, and their questions match',not bad,bad)
    r=g.evaluate('''()=>{const o=[];for(const s of ["Physics","Chemistry","Mathematics"])for(const m of ["c","t","a","b","f"]){const n=m=="t"?QGEN.chapters(s)[0]:QGEN.chapters(s).map(x=>x.replace(/,/g,"")).join(", ");for(const qm of m=="c"?["q","p"]:["q"]){const r=QGEN.build({sub:s,mode:m,chaps:n,marks:20,diff:1,qm});if(!r.ok){if(m!="t")o.push(s+m+r.why);continue}const l=QGEN.openLink(r.link);if(!l||!l.same||JSON.stringify(l.qs)!=JSON.stringify(r.qs)||l.pick!=r.pick)o.push(s+m)}}return o}''')
    ck('links: a new paper and its link give the same questions',not r,r); ck('links: no errors',not er,er); b.close()

# the sentences about slips, checked by arithmetic from the words of the question alone
SLIP=r'''()=>{const bad=[],near=(a,b)=>Math.abs(a-b)<=Math.max(.006,Math.abs(b)*.004),num=t=>+String(t).replace("₹","").match(/^-?[\d.]+/)[0];let n=0,kinds={};
 for(const s of ["Physics","Chemistry"])for(const c of QGEN.chapters(s))for(const it of QGEN.db[s][c]){if(!/~(fa|gl)\d+q$/.test(it.id))continue;for(let i=0;i<140;i++){let o;try{o=QGEN.realize(it,QGEN.newRng(i*17+3))}catch(e){continue}
  const G={};[...o.q.matchAll(/the ([a-zA-Z ]+?) is ₹?([\d.]+)/g)].forEach(m=>G[m[1]]=+m[2]);const right=num(o.opts[o.ai]);
  o.why.forEach((y,j)=>{if(!y)return;const pk=num(o.opts[j]);
   y.replace(/\.$/,"").replace(/^You get this if you /,"").split(", or if you ").forEach(t=>{n++;let m,ok=false,X;const k=t.replace(/the (?!square|½|decimal|right|question|formula|two)[a-zA-Z ]+?(?= instead| given| and taking|,|$)/g,"X");kinds[k]=1;
    if(m=t.match(/^(multiply|divide) by (the square of )?the (.+?) instead of (dividing|multiplying) by it(, before taking the square root)?$/)){X=G[m[3]];const e=(m[2]?4:2)/(m[5]?2:1);ok=near(pk,right*Math.pow(X,m[1]=="multiply"?e:-e))}
    else if(m=t.match(/^leave out the (.+)$/)){X=G[m[1]];ok=near(pk,right*X)||near(pk,right/X)}
    else if(t=="add the two numbers instead of multiplying them")ok=near(pk,Object.values(G).reduce((a,x)=>a+x,0));
    else if(t=="forget the square root")ok=near(pk,right*right);
    else if(m=t.match(/^forget to square the (.+)$/))ok=near(pk,right/G[m[1]]);
    else if(t=="forget the ½ in the formula")ok=[2,.5,Math.SQRT1_2].some(z=>near(pk,right*z));
    else if(t=="leave out g")ok=near(pk,right/10)||near(pk,right*10);
    else if(/^This is 10 times/.test(t))ok=near(pk,right*10);else if(/^This is one-tenth/.test(t))ok=near(pk,right/10);
    else if(m=t.match(/^This is only the (.+) given in the question$/))ok=near(pk,G[m[1]]);
    else if(m=t.match(/^stop before (dividing|multiplying) by the (.+) and taking the square root$/)){X=G[m[2]];ok=near(pk,right*right*(m[1]=="dividing"?X:1/X))}
    if(!ok&&bad.length<8)bad.push([it.id,o.q,o.opts[j],"right "+o.opts[o.ai],t])})})}}
 return{bad,n,kinds:Object.keys(kinds)}}'''
def slips(p,ck):
    b,g,er=ctx(p,1100,800,OUT); start(g); g.evaluate(ALL3); r=g.evaluate(SLIP); ck(f"slips: {r['n']} sentences about formula questions are true by arithmetic",not r['bad'] and r['n']>3000,r['bad'])
    ck('slips: every kind of slip came up',len(r['kinds'])>=10,r['kinds'])
    r=g.evaluate(r'''()=>{const o=[],by={};let n=0,w=0;for(const s of ["Physics","Chemistry","Mathematics"])for(const c of QGEN.chapters(s))for(const it of QGEN.db[s][c]){if(it.type!="mcq")continue;for(let i=0;i<40;i++){let x;try{x=QGEN.realize(it,QGEN.newRng(i*29+1))}catch(e){continue}n++;if(x.why[x.ai])o.push(it.id+" explains the right choice");x.why.forEach(y=>{if(!y)return;w++;if(/undefined|NaN|Infinity|\[object|  |\.\./.test(y)||!/\.$/.test(y)||y.length>170)o.push(it.id+": "+y)})}}return{o:o.slice(0,6),n,w}}''')
    ck(f"slips: {r['w']} sentences in {r['n']} questions are complete, short and never on the right choice",not r['o'],r['o'])
    r=g.evaluate(r'''()=>{const f=(id,q)=>{for(const s of ["Physics","Mathematics","Chemistry"])for(const c of QGEN.chapters(s))for(const it of QGEN.db[s][c])if(it.id==id)for(let i=0;i<400;i++){try{const o=QGEN.realize(it,QGEN.newRng(i));if(q.test(o.q))return o}catch(e){}}},w=(o,t)=>o.why[o.opts.findIndex(x=>x==t)];
      const a=f("Mat~qe7",/x\^2-3x/),b=f("Mat~sm5",/2 : 3/),c=f("Che~fn1",/magnesium chloride/),d=f("Che~mc14",/CO_2/);return[a.fair.map(i=>a.opts[i]),w(b,"$2 : 3$"),w(c,"$\\mathrm{Mg_2Cl}$"),w(d,"44"),d.why.filter(Boolean).length]}''')
    ck('slips: a second right choice is known to be right',r[0]==['rational and unequal'],r[0]); ck('slips: hand-written choices are explained only where the cause is certain',r[1] and 'sides' in r[1] and 'wrong way round' in (r[2] or '') and r[4]<=1,r)
    b.close()

# put a saved paper on the Practice page, as if it had just been made
PUT='''async x=>{osOff();const s={P:"Physics",M:"Mathematics",C:"Chemistry"}[x.link[1]];await QGEN.load(s);S.hist.unshift({n:s,t:"Qs",o:x.paper,k:x.key,l:x.link});save();render();go("q");loadH(0)}'''
ST='()=>{const s=ONS.state(),L=ONS.steps();return{at:s.r.at,n:L.length,end:s.r.e,got:s.t.got,of:s.t.of,lost:s.t.lost.reduce((a,x)=>a+x.m,0),step:s.r.at<0?null:(z=>z.pick?{pick:1}:{m:z.p.m,ai:z.p.opts?z.p.ai:-1,no:z.p.opts?z.p.opts.length:0,why:z.p.why||[],c:z.p.chap})(L[s.r.at])}}'
def paper(kind): return next(x for x in LINKS if x['link'][1:3]==kind)
def tap(g,s): g.click(s); g.wait_for_timeout(60)
def one(g,s,good,reason='6'):
    """answer one part the way a student does; good=False loses a mark. Returns marks earned"""
    if s['ai']>=0:
        c=s['ai'] if good else (s['ai']+1)%s['no']; tap(g,f'.oso label:nth-child({c+1})'); tap(g,'#osn'); return 1 if good else 0
    tap(g,'#osn'); m=s['m'] if good else s['m']-1; tap(g,f'.osg button[data-m="{m}"]')
    if not good: g.select_option('#osr',reason)
    return m

def flow(p,ck,w,h,theme):
    ph=w<700; n=f"{'phone' if ph else 'computer'} {theme}: "; b,g,er=ctx(p,w,h,OUT,theme); start(g,{**OLD,'subs':['Physics','Chemistry','Mathematics','Biology']}); X=paper('Pq'); g.evaluate(PUT,X); g.wait_for_timeout(500)
    look(g,ck,ph,1,n+'a new paper'); ck(n+'the button says what it does',g.inner_text('#qas')=='Answer on screen'); g.click('#qas'); g.wait_for_selector('.osc')
    ck(n+'only the question shows',g.evaluate('[...document.querySelectorAll("#p-q>*")].filter(e=>e.getClientRects().length).map(e=>e.id).join()')=='osv'); look(g,ck,ph,1,n+'a question')
    s=g.evaluate(ST); total=s['n']; full=int(re.search(r'Maximum marks:\*\* (\d+)',X['paper'])[1]); tap(g,'#osn')
    if s['step']['ai']>=0: ck(n+'pressing the button too early says what to do','Tap a choice first' in g.inner_text('.osm'))
    seen={'mcq':0,'why':0,'mine':0}; got=0; lost={}
    while True:
        s=g.evaluate(ST)
        if s['at']<0: break
        i=s['at']; z=s['step']; good=i%3!=0
        if z['ai']>=0 and not good and any(z['why']):
            c=next(k for k,x in enumerate(z['why']) if x); tap(g,f'.oso label:nth-child({c+1})'); tap(g,'#osn'); m=0
            if not seen['why']: look(g,ck,ph,1,n+'a wrong choice'); t=g.inner_text('.osf'); ck(n+'a wrong choice shows the right one and why','Not correct' in t and 'The right answer is' in t and g.evaluate('[...document.querySelectorAll(".oso em")].map(e=>e.textContent).sort().join()')=='Right answer,Your answer',t); ck(n+'a reason is already chosen',g.input_value('#osr')!='')
            seen['why']+=1
        else: m=one(g,z,good)
        if z['ai']>=0: seen['mcq']+=1
        elif not good and not seen['mine']:
            seen['mine']=1; look(g,ck,ph,1,n+'own marking')
            g.select_option('#osr','6')
        got+=m
        if m<z['m']: lost[z['c']]=lost.get(z['c'],0)+z['m']-m
        if i==2: # half-way: refresh the page
            g.reload(); g.wait_for_timeout(1300); g.evaluate('go("q")'); g.wait_for_timeout(200); t=g.inner_text('#qrs'); ck(n+'after a refresh, Practice offers to carry on','You have a paper to finish' in t and f'3 of {total} done' in t,t); look(g,ck,ph,1,n+'the offer to carry on'); g.click('#qrs button >> nth=0'); g.wait_for_selector('.osc'); ck(n+'it comes back to the same question with the answers kept',g.evaluate(ST)['at']==2 and g.evaluate('ONS.state().t.n')==3)
        tap(g,'#osn')
    s=g.evaluate(ST); t=g.inner_text('.osd'); ck(n+'the total is right',s['got']==got and s['of']==full and re.search(rf'{got}\s*out of {full}',t),(got,full,t[:80])); look(g,ck,ph,1,n+'the result'); ck(n+'the paper had choices, some explained, and own marking',seen['mcq'] and seen['mine'],seen)
    A='S.leaks.filter(x=>x.src=="p")'; L=g.evaluate(A); by={}
    for x in L: by[x['c']]=by.get(x['c'],0)+x['m']
    ck(n+'lost marks are logged under the right chapters',by==lost and sum(by.values())==full-got,(by,lost)); ck(n+'each entry has a known reason, the subject and today',all(x['r'] in g.evaluate('LR') and x['s']=='Physics' and x['d']==g.evaluate('today()') and re.fullmatch(r'\w{10}',x['p']) for x in L))
    ck(n+'the result says what was added','added to My mistakes' in t and next(iter(lost)) in t or 'more chapter' in t,t)
    g.reload(); g.wait_for_timeout(1300); g.evaluate('go("q");loadH(0)'); ck(n+'a finished paper offers its marks',g.inner_text('#qas')=='See my marks' and not g.is_visible('#qrs')); g.click('#qas'); g.wait_for_selector('.osd'); ck(n+'a refresh adds nothing twice',len(g.evaluate(A))==len(L))
    g.click('#osu'); g.wait_for_timeout(100); ck(n+'Undo takes out only this paper',not g.evaluate(A) and g.evaluate('S.leaks.length')==1); g.reload(); g.wait_for_timeout(1300); g.evaluate('go("q");loadH(0);osGo()'); g.wait_for_selector('.osd'); ck(n+'Undo stays undone after a refresh',not g.evaluate(A)); look(g,ck,ph,1,n+'after Undo'); g.click('#osz'); g.wait_for_timeout(100); ck(n+'and can be put back',len(g.evaluate(A))==len(L))
    g.click('#osa'); g.wait_for_timeout(200); ck(n+'the answers can be read again, not changed',g.evaluate('[...document.querySelectorAll(".oso input,.osg button")].every(e=>e.disabled)') and not g.query_selector('#osr')); g.click('#osx'); g.wait_for_timeout(200); ck(n+'Back to the paper',g.is_visible('#qo') and not g.is_visible('#osv'))
    # the tracker
    g.evaluate('go("ml")'); g.wait_for_timeout(200); t=g.inner_text('#lka'); ck(n+'the tracker opens on Tests, and an old entry counts as a test',g.inner_text('.lkv .on')=='Tests' and '3 marks lost across 1 entry' in t,t[:200]); look(g,ck,ph,1,n+'the tracker')
    g.click('.lkv button:has-text("Practice")'); t=g.inner_text('#lka'); ck(n+'Practice shows only practice',f'{full-got} marks lost across {len(L)} ent' in t,t[:120]); g.click('.lkv button:has-text("Both")'); t=g.inner_text('#lka'); ck(n+'Both shows both',f'{full-got+3} marks lost across {len(L)+1} entries' in t and '· practice' in t,t[:120])
    g.click('.lkv button:has-text("Practice")'); g.click('#lka button[aria-label="Delete this entry"] >> nth=0'); g.wait_for_timeout(100); ck(n+'deleting from a filtered list removes the right one',len(g.evaluate(A))==len(L)-1 and g.evaluate('S.leaks[0].n')=='old note'); g.evaluate('go("home");go("ml")'); ck(n+'it goes back to Tests next time',g.inner_text('.lkv .on')=='Tests')
    ck(n+'a mark lost in practice counts as half for planning',g.evaluate('''(()=>{const k=S.leaks;S.leaks=[{s:"Physics",c:"Sound",m:4}];const a=pLeak("Physics","Sound");S.leaks[0].src="p";const b=pLeak("Physics","Sound");S.leaks=k;return a==4&&b==2})()'''))
    importold(g); ck(n+'an old backup still opens',g.evaluate(SEE)); g.evaluate('go("ml")'); g.wait_for_timeout(900); ck(n+'with no practice entries there is nothing extra to choose',not g.query_selector('.lkv') and '3 marks lost' in g.inner_text('#lka'))
    ck(n+'no errors',not er,er); b.close()

def choose(p,ck):
    b,g,er=ctx(p,360,780,OUT); start(g,{'subs':['Physics','Mathematics']}); X=paper('Pb'); g.evaluate(PUT,X); g.wait_for_timeout(300); g.click('#qas'); g.click('#osd'); g.wait_for_selector('.osk'); n='section B: '
    ck(n+'it asks which questions first','Choose any 4 of these 6' in g.inner_text('.osc')); g.click('#osn'); ck(n+'nothing ticked','Tick the questions' in g.inner_text('.osm')); g.click('.osk summary >> nth=0'); g.wait_for_timeout(200); look(g,ck,True,1,n+'choosing')
    box=g.locator('.osk input'); 
    for i in range(5): box.nth(i).check()
    ck(n+'too many ticked gets a warning','Only 4 will be marked' in g.inner_text('.osm')); g.click('#osn'); ck(n+'and does not go on','Untick 1' in g.inner_text('.osm') and g.query_selector('.osk')); box.nth(0).uncheck(); box.nth(1).uncheck(); g.click('#osn'); ck(n+'too few is said once','Tick 1 more' in g.inner_text('.osm')); box.nth(1).check(); g.click('#osn'); g.wait_for_timeout(100)
    got=0
    while True:
        s=g.evaluate(ST)
        if s['at']<0: break
        got+=one(g,s['step'],s['at']%2==0); tap(g,'#osn')
    s=g.evaluate(ST); ck(n+'only the four chosen questions count: out of 40',s['of']==40 and s['got']==got and '40' in g.inner_text('.osd'),s)
    # finishing early, and a paper on another subject
    X=paper('Mq'); g.evaluate(PUT,X); g.wait_for_timeout(300); g.click('#qas'); g.wait_for_selector('.osc'); a=0
    for i in range(2): s=g.evaluate(ST); a+=one(g,s['step'],i==1); tap(g,'#osn')
    g.click('#ose'); g.wait_for_timeout(150); t=g.inner_text('.osd'); s=g.evaluate(ST); ck('finishing early marks only what was done','On the 2 questions you did' in t and s['got']==a and s['of']<20,t[:90])
    ck('practise what I got wrong is the one main button',g.inner_text('#osn')=='Practise what I got wrong'); c=g.evaluate('ONS.state().t.lost[0].c'); g.click('#osn'); g.wait_for_timeout(1200); ck('it makes a short paper on that chapter',g.evaluate('SUBS[QS]')=='Mathematics' and c.replace(',','') in g.evaluate('qo.dataset.raw').replace(',','') and g.inner_text('#qas')=='Answer on screen' and not g.is_visible('#osv'),c)
    g.evaluate('osGo()'); g.wait_for_selector('.osc'); g.click('#osd') if g.query_selector('#osd') else None; g.evaluate('qMake("Physics","Sound")'); g.wait_for_timeout(1200); ck('making another paper leaves the on-screen view',g.is_visible('#qo') and not g.is_visible('#osv')); ck('section B: no errors',not er,er); b.close()

def keyboard(p,ck):
    b,g,er=ctx(p,1100,800,OUT); start(g,{'subs':['Chemistry','Physics']}); X=paper('Cq'); g.evaluate(PUT,X); g.wait_for_timeout(300); g.focus('#qas'); g.keyboard.press('Enter'); g.wait_for_selector('.osc'); g.wait_for_timeout(200); n='keyboard: '; k=0
    ck(n+'the question is read out first',g.evaluate('document.activeElement.tagName+document.activeElement.textContent').startswith('H2Question 1'))
    for _ in range(60):
        s=g.evaluate(ST)
        if s['at']<0: break
        k+=1; z=s['step']
        def to(sel):
            for _ in range(12):
                if g.evaluate('s=>document.activeElement.matches(s)',sel): return True
                g.keyboard.press('Tab')
            return False
        if z['ai']>=0:
            ok=to('input[name=oso]'); g.keyboard.press('Space')
            for _ in range(z['ai']): g.keyboard.press('ArrowDown')
            ok=ok and to('#osn'); g.keyboard.press('Enter'); g.wait_for_timeout(40); ok=ok and g.evaluate('document.activeElement.id')=='osn'; g.keyboard.press('Enter')
        else:
            ok=to('#osn'); g.keyboard.press('Enter'); g.wait_for_timeout(40); ok=ok and to(f'.osg button[data-m="{z["m"]}"]'); g.keyboard.press('Enter'); g.wait_for_timeout(40); ok=ok and to('#osn'); g.keyboard.press('Enter')
        g.wait_for_timeout(60)
        if not ok: ck(n+f'step {k} works',False,z); break
    s=g.evaluate(ST); ck(n+f'a whole paper can be answered without a mouse ({k} steps), all right',s['at']<0 and s['got']==s['of'],s); ck(n+'full marks: nothing is logged and nothing looks wrong',g.evaluate('S.leaks?S.leaks.length:0')==0 and 'did not lose any marks' in g.inner_text('.osd'),g.inner_text('.osd'))
    # a damaged or edited record on the device cannot break the page or put code on it
    g.evaluate('''x=>{const id=x.link.slice(5,15);localStorage.setItem("icse_os:tester",JSON.stringify({[id]:{l:x.link,at:99,a:{"0.0":{c:77,m:900,r:44},"zz":{m:"<img src=x onerror=boom()>"}},pk:["<b>"],e:0,h:"<img src=x onerror=boom()>",n:[1,"<b>"],w:Date.now()}}))}''',paper('Cp')); g.reload(); g.wait_for_timeout(1300); g.evaluate('go("q")'); g.wait_for_timeout(200)
    ck('a damaged record shows as plain text','<img src=x' in g.inner_text('#qrs') and not g.query_selector('#qrs img')); g.click('#qrs button >> nth=0'); g.wait_for_selector('.osc'); ck('and opens safely',g.evaluate('ONS.state().t.n')==0 and not g.query_selector('#osv img')); g.evaluate('ONS.close()'); g.evaluate('localStorage.setItem("icse_os:tester","{broken")'); g.evaluate('go("q")'); ck('a broken record is ignored',not g.is_visible('#qrs'))
    for x in ['["a"]','{"abc":null}','{"abc":{"l":"1Pq00","n":[1,2],"w":9e15}}']: g.evaluate('x=>{localStorage.setItem("icse_os:tester",x);go("q")}',x)
    g.evaluate('osGo("1Pq00")'); g.wait_for_timeout(500); ck('a link that does not open says so',"can’t be opened" in g.inner_text('body'))
    # search, and wiping
    g.evaluate('localStorage.removeItem("icse_os:tester");go("home")'); search(g,False,'answer a paper on screen',False); ck('Ask finds it','Answer on screen' in g.inner_text('#pl'),g.inner_text('#pl')[:200]); g.keyboard.press('Escape'); ck(n+'no errors',not [e for e in er if '1Pq00' not in e],er); b.close()

if __name__=='__main__': main([(links,()),(slips,()),(flow,(360,780,'dark')),(flow,(1280,800,'light')),(choose,()),(keyboard,())],3)
