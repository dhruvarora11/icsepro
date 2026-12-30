"""My progress: every tool adds to one record of real marks, and the plan, Home and the chapter list all read it."""
import json,re
from kit import *
from s3_onscreen import PUT,ST,paper,tap,one
from s10_sync import dev,push,Cloud
SUB={"subs":["Physics","Chemistry","Mathematics","Biology"]}
# marks a student might have after some weeks: Force low, Sound good, one whole paper
BUSY='''()=>{const d=n=>padd(today(),-n);S.ev=[{d:d(40),s:"Physics",c:"Force",g:2,o:10,k:"p",p:"a1"},{d:d(20),s:"Physics",c:"Force",g:4,o:10,k:"p",p:"a2"},{d:d(20),s:"Physics",c:"Sound",g:9,o:10,k:"p",p:"a2"},{d:d(9),s:"Mathematics",c:"Matrices",g:7,o:10,k:"x",p:"a3"},{d:d(3),s:"Chemistry",c:"",g:12.5,o:20,k:"b",p:"b1"}];
 S.rv={"Physics|Force":d(20),"Physics|Sound":d(20),"Mathematics|Matrices":d(9)};S.done["Physics|Sound|Study"]=true;LN.fresh();save();render()}'''

def rules(p,ck):
    b,g,er=ctx(p,1100,800,OUT); start(g,SUB); E=g.evaluate
    ck('nothing yet: no level, no due chapter, nothing weak',E('[LN.lv("Physics","Force"),LN.say("Physics","Force"),LN.dueL().length,LN.weak().length,LN.papers().length]')==[0,'',0,0,0])
    r=E('''()=>{const f=(L)=>{S.ev=[];S.conf={};S.cd={};LN.fresh();L.forEach(([g,o],i)=>LN.add([{s:"Physics",c:"Force",g,o}],"p","p"+i));return LN.lv("Physics","Force")};return{few:f([[0,4]]),low:f([[2,5]]),half:f([[5,10]]),mid:f([[7,10]]),top:f([[8,10]]),newest:f([[0,10],[0,10],[15,15]]),say:LN.say("Physics","Force"),two:(f([[3,5],[4,5]]),LN.say("Physics","Force")),up:f([[2,18],[7,7]])}}''')
    ck('4 marks are too few for a level',r['few']==0); ck('levels: under half, half to 80%, 80% and more',[r['low'],r['half'],r['mid'],r['top']]==[1,2,2,3],r); ck('only the newest results count',r['newest']==3 and r['say']=='15 of 15 marks in your last paper',r); ck('the marks behind a level are given in words',r['two']=='7 of 10 marks in your last 2 papers',r); ck('one good short paper lifts a chapter, however bad the one before was',r['up']==3,r)
    r=E('''()=>{S.ev=[];S.conf={"Physics|Force":1};S.cd={};LN.fresh();const a=[LN.look("Physics","Force").by];LN.add([{s:"Physics",c:"Force",g:9,o:10}],"p","z1");a.push(LN.look("Physics","Force").by,LN.lv("Physics","Force"));LN.rate("Physics","Force",1);a.push(LN.look("Physics","Force").by,LN.lv("Physics","Force"));LN.add([{s:"Physics",c:"Force",g:9,o:10}],"p","z2");a.push(LN.lv("Physics","Force"));return a}''')
    ck('an own rating counts until newer marks come in, and can be set again',r==['you','marks',3,'you',1,3],r)
    r=E('''()=>{S.ev=[];LN.fresh();LN.add([{s:"Physics",c:"Force",g:1,o:5}],"p","q");LN.add([{s:"Physics",c:"Force",g:1,o:5}],"p","q");const a=S.ev.length;LN.drop("q");return[a,S.ev.length,LN.has("q")]}'''); ck('the same paper never counts twice, and can be taken out',r==[1,0,False],r)
    r=E('''()=>{S.conf={};S.cd={};S.ev=[null,{},"x",{s:"Physics",c:"Force",g:9,o:3,d:"2027-01-01"},{s:1,o:2,g:1,d:"x"}];LN.fresh();return[LN.lv("Physics","Force"),LN.papers().length,LN.avg("Physics")]}'''); ck('odd saved data does no harm',r==[0,0,None],r)
    r=E('''()=>{S.ev=[];for(let i=0;i<620;i++)S.ev.push({d:today(),s:"Physics",c:"Force",g:1,o:1,k:"p",p:"n"+i});LN.fresh();LN.add([{s:"Physics",c:"Sound",g:1,o:1}],"p","last");return[S.ev.length,S.ev[S.ev.length-1].p]}'''); ck('the list stays small and keeps the newest',r==[500,'last'],r)
    r=E('''()=>{S.ev=[];S.conf={};S.cd={};S.done={};S.rv={};S.ex.Physics=padd(today(),60);S.rv["Physics|Force"]=padd(today(),-20);LN.fresh();const a=[LN.due("Physics","Force")>=1];S.done["Physics|Force|Study"]=true;a.push(LN.due("Physics","Force")>=1,LN.gap("Physics","Force"));LN.rate("Physics","Force",1);a.push(LN.gap("Physics","Force"));LN.rate("Physics","Force",3);a.push(LN.gap("Physics","Force"));LN.touch("Physics","Force");a.push(LN.due("Physics","Force"));S.ex.Physics=padd(today(),-1);a.push(LN.dueL().filter(x=>x.s=="Physics").length);return a}''')
    ck('a chapter comes back only after it was studied, sooner when weak, later when strong, never after its exam',r==[False,True,7,4,12,0,0],r)
    ck('renaming a chapter takes its marks along',E('''()=>{S.ev=[];LN.add([{s:"Physics",c:"Force",g:1,o:6}],"p","r");LN.rate("Physics","Force",0);S.cd={};mvCh("Physics","Force","Force and Moments");return[LN.sum("Physics","Force and Moments").o,LN.sum("Physics","Force").o,!!S.rv["Physics|Force and Moments"],S.rv["Physics|Force"]===undefined]}''')==[6,0,True,True])
    # the owner decided that results of the daily puzzle stay on the device, so they never reach the record that is saved with the account
    E('S.ev=[];LN.fresh();save()'); g.goto(SITE+'daily.html'); g.wait_for_selector('.op'); g.click(f".op >> nth={g.evaluate('DAILY.puzzle(DAILY.number()).r')}"); g.click('#ck button'); g.wait_for_selector('#rs'); g.goto(BASE); g.wait_for_timeout(1300); ck('the daily puzzle stays out of the record',E('S.ev')==[] and not E('JSON.stringify(S).includes("puzzle")') and bool(E('localStorage.getItem("icse_daily")')),E('S.ev')); ck('rules: no errors',not er,er); b.close()

def plans(p,ck):
    b,g,er=ctx(p,1100,900,OUT); start(g,SUB); E=g.evaluate
    # everything ticked: the plan used to stop here
    E('''()=>{SUBS.forEach(s=>{S.ex[s]=padd(today(),50);S.ch[s].forEach(c=>CT(s).forEach(k=>S.done[key(s,c,k)]=true))});LN.rate("Physics","Force",1);save();go("plan");planAsk();planT(120)}'''); g.wait_for_timeout(400); L=E('S.tasks.filter(t=>t.date==today())')
    ck('all chapters ticked: the plan is revision, not nothing',len(L)>=3 and all(t.get('rv') for t in L) and 60<=sum(t['m'] for t in L)<=130,L); ck('a chapter marked weak comes first',L and L[0]['c']=='Force' and L[0]['title']=='Practise Force',L[:1]); ck('it mixes subjects',len({t['s'] for t in L})>=2)
    t=L[0]; E('id=>openTask(id)',t['id']); g.wait_for_function('S.hist.length&&document.querySelector("#qo .md")',timeout=12000); g.wait_for_timeout(300); ck('Start on a practice task makes the paper for that chapter',E('cur')=='q' and 'Force' in E('S.hist[0].n'),E('S.hist[0]&&S.hist[0].n'))
    n=E('Object.values(S.done).filter(Boolean).length'); E('id=>fin(null,id)',L[-1]['id']); ck('ticking revision counts as studied today and unticks nothing',E('Object.values(S.done).filter(Boolean).length')>=n and E('([s,c])=>S.rv[s+"|"+c]==today()',[L[-1]['s'],L[-1]['c']])); E('id=>fin(null,id)',L[-1]['id']); ck('taking that tick off leaves the chapter ticks alone',E('Object.values(S.done).filter(Boolean).length')>=n)
    # some chapters still to learn: revision takes a share
    r=E('''()=>{S.tasks=[];S.conf={};S.cd={};S.done={};S.rv={};S.ch.Physics.slice(0,4).forEach(c=>{S.done[key("Physics",c,CT("Physics")[0])]=true;S.rv["Physics|"+c]=padd(today(),-25)});planT(180);const L=S.tasks.filter(t=>t.date==today());return{n:L.length,rv:L.filter(t=>t.rv).length,m:L.reduce((a,t)=>a+t.m,0),rm:L.filter(t=>t.rv).reduce((a,t)=>a+t.m,0),dup:L.filter(t=>!t.rv&&L.some(x=>x.rv&&x.s==t.s&&x.c==t.c)).length}}''')
    ck('new chapters and revision share the day',0<r['rv']<r['n'] and r['rm']<=r['m']*.45 and r['m']<=185 and r['dup']==0,r)
    r=E('''()=>{S.tasks=[];S.rv={};planT(180);return S.tasks.filter(t=>t.rv).length}'''); ck('nothing is due: no revision is put in',r==0,r)
    ck('low marks give a chapter more time than high marks',E('''()=>{S.ev=[];LN.fresh();LN.add([{s:"Physics",c:"Force",g:2,o:10},{s:"Physics",c:"Sound",g:10,o:10}],"p","w");return[pTough("Physics","Force"),pTough("Physics","Sound")]}''')==[3,1]); ck('plans: no errors',not er,er); b.close()

def journey(p,ck,w,h,theme):
    """find a weak chapter, practise it, look at the mistakes, revise, and see the improvement"""
    ph=w<700; n=f"{'phone' if ph else 'computer'} {theme}: "; b,g,er=ctx(p,w,h,OUT,theme); start(g,SUB); E=g.evaluate; T=lambda s:g.inner_text(s)
    E('go("home")'); g.wait_for_timeout(300); ck(n+'a new student sees no empty box on Home',E('$("pgc").hidden&&!$("prg").open&&!$("pgs").textContent')); E('go("pr")'); g.wait_for_selector('#prgv .card'); ck(n+'an empty My progress says how to start','Your marks will show up here' in T('#prgv')); look(g,ck,ph,1,n+'empty My progress')
    E('LN.rate("Physics","Force",2);S.tasks=[{id:"pp",s:"Physics",c:"Force",k:"Practice",title:"Practise Force",m:25,d:false,auto:1,date:today(),pri:1,sp:0,rv:1,pr:1}];save()')
    def sit(good,go=True):
        if go: g.click('#qas')
        g.wait_for_selector('.osc'); c=0
        while True:
            s=E(ST)
            if s['at']<0: return
            c+=1
            if s['step'].get('pick'): tap(g,'#osn'); continue
            z=s['step']; ok=good(c)
            if ok or z['ai']>=0: one(g,z,ok)
            else: tap(g,'#osn'); tap(g,'.osg button[data-m="0"]'); g.select_option('#osr','6') # no marks at all, with a reason
            tap(g,'#osn')
    E('qMake("Physics","Force")'); g.wait_for_selector('#qas',timeout=15000); g.wait_for_timeout(500); sit(lambda c:c%4==0); g.wait_for_selector('.osd'); t=T('.osd'); s=E(ST)
    ck(n+'the result says it counts, and what was ticked','This paper counts in My progress' in t and 'Practise Force' in t,t); ck(n+'the record has exactly the marks of the paper',E('LN.papers().map(p=>[p.g,p.o,p.c.join()])')==[[s['got'],s['of'],'Force']],E('S.ev')); ck(n+'the task in the plan is ticked',E('S.tasks[0].d')); look(g,ck,ph,1,n+'the result')
    ck(n+'Undo takes the marks and the tick back',(tap(g,'#osu'),E('[S.ev.length,S.tasks[0].d]'))[1]==[0,False]); tap(g,'#osz'); ck(n+'and they can be put back',E('[S.ev.length,S.tasks[0].d]')==[1,True])
    lv=E('LN.lv("Physics","Force")'); ck(n+'the chapter now needs work, by its marks',lv==1 and E('LN.look("Physics","Force").by')=='marks',E('S.ev')); g.click('#ospr'); g.wait_for_selector('#prgv .lkx'); t=T('#prgv'); ck(n+'My progress puts it first, with the marks',re.search(r'Work on these first\s*Force\s*Physics\. You got [\d.]+ of \d+ marks in your last paper',t) is not None,t[:200]); look(g,ck,ph,1,n+'My progress after one paper')
    E('$("prg").open=true;go("home")'); g.wait_for_timeout(300); ck(n+'Home lists it, and suggests something else after it was done today','Force' not in T('#nxt') and re.search(r'Force\s*Physics\. You got',T('#pgc')) is not None,T('#p-home')[:400]); look(g,ck,ph,1,n+'Home')
    E('localStorage.removeItem("icse_nx");go("home")'); g.wait_for_timeout(200); ck(n+'the next day Home suggests it first, with the reason','Practise Force' in T('#nxt') and 'You got' in T('#nxt') and 'Force' not in T('#pgc'),T('#nxt')); E('go("list")'); g.wait_for_timeout(200); E('document.querySelectorAll("#lists>.sub").forEach(d=>{if(/Physics/.test(d.textContent))d.open=true})'); g.wait_for_timeout(700); t=T('#lists'); ck(n+'the checklist shows the marks',re.search(r'Force\s*[\d.]+ of \d+ marks',t) is not None,t[:300])
    g.click('#lists .chx:has-text("Force") >> nth=0'); g.wait_for_timeout(300); t=T('#lists .chv'); ck(n+'inside, it offers to change a rating that does not fit','You rated this chapter Okay' in t and 'Change it to Weak' in t,t); g.click('.chv button'); g.wait_for_timeout(200); ck(n+'one tap changes it',E('S.conf["Physics|Force"]')==1 and 'Change it' not in T('#lists .chv'))
    # practise again and do better
    E('go("pr")'); g.wait_for_timeout(200); g.click('#prgv [data-cg="Physics|Force"]'); g.wait_for_selector('#tcx',timeout=20000); g.click('#tcx'); sit(lambda c:True,False); g.wait_for_selector('.osd'); t=T('.osd'); ck(n+'the next result shows the improvement',re.search(r'Force: \d+ of \d+, up from [\d.]+ of \d+ before',t) is not None,t); look(g,ck,ph,1,n+'the better result'); ck(n+'the level goes up',E('LN.lv("Physics","Force")')>1,E('LN.look("Physics","Force")'))
    E(BUSY); E('go("home")'); g.wait_for_timeout(300); t=T('#pgc'); ck(n+'Home shows how the chapters are going, in one line even when closed',T('#pgs')=='1 strong, 1 getting there, 1 to work on' and 'Your last paper: 12.5 of 20 in Chemistry, 3 days ago' in t,t); look(g,ck,ph,1,n+'busy Home'); g.screenshot(path=f'{OUT}s11_home_{w}_{theme}.png',full_page=True)
    E('go("pr")'); g.wait_for_timeout(300); t=T('#prgv'); ck(n+'busy: weak, due, marks over time and every chapter',all(x in t for x in ('Work on these first','Time to revise','You last studied this 20 days ago','Your marks in practice','last 30 days','Every chapter')),t[:500]); look(g,ck,ph,1,n+'busy My progress'); g.screenshot(path=f'{OUT}s11_pr_{w}_{theme}.png',full_page=True)
    ck(n+'the chart is drawn at its real size, with words for screen readers',g.locator('.prt circle').count()==4 and E('(()=>{const s=document.querySelector(".prt svg"),r=s.getBoundingClientRect();return Math.abs(r.width-s.viewBox.baseVal.width)<1&&/^Marks in your last 4 papers/.test(s.getAttribute("aria-label"))})()'))
    g.locator('.prt .ht').nth(1).hover() if not ph else g.locator('.prt .ht').nth(1).tap(); g.wait_for_timeout(100); ck(n+'touching a point shows its marks',g.is_visible('.ptp') and '13 of 20' in T('.ptp'),g.locator('.ptp').inner_text())
    g.click('.prf .chip:has-text("Physics")'); g.wait_for_timeout(100); ck(n+'one subject at a time',g.get_attribute('.prf .on','data-f')=='Physics' and 'Do 1 more paper' in T('.prm'),T('.prm')); g.click('.prf .chip:has-text("All")')
    g.click('.prd summary >> nth=0'); g.wait_for_timeout(100); look(g,ck,ph,1,n+'the list of results'); g.click('[data-del="a3"]'); g.wait_for_timeout(150); ck(n+'a result can be taken out',not E('LN.has("a3")') and g.is_visible('#und')); g.click('#und button'); g.wait_for_timeout(150); ck(n+'and put back',E('LN.has("a3")'))
    g.click('.prl summary:has-text("Physics")'); g.wait_for_timeout(150); t=T('.prl details[open]'); ck(n+'every chapter with its level in words',re.search(r'Sound\s*You got 9 of 10 marks in your last paper\.[^\n]*\s*Strong',t) is not None and 'No marks yet' in t,t[:400]); look(g,ck,ph,1,n+'a subject opened'); g.screenshot(path=f'{OUT}s11_sub_{w}_{theme}.png',full_page=True)
    g.click('#prgv button:has-text("Plan my day")'); g.wait_for_timeout(300); ck(n+'Plan my day opens the planner',E('cur')=='plan'); ck(n+'no errors',not er,er); b.close()

def others(p,ck):
    """the answer checker asks first; other tools count too; two devices are joined; Ask knows the page"""
    b,g,er=ctx(p,1100,900,OUT); start(g,SUB); E=g.evaluate; E('localStorage.setItem(kk(),"AQ.test");kbUpdate()'); A=['']; fakeai(g,lambda q:A[0]); E('go("ck")'); g.wait_for_timeout(300)
    def ask(t): A[0]=t; g.select_option('#cks','Physics'); g.fill('#ckm','3'); g.fill('#ckq','Find the force.'); g.fill('#cka','F = ma = 10'); E('delete $("cko").dataset.raw'); g.click('#p-ck button[onclick^=ckGo]'); g.wait_for_function('$("cko").dataset.raw&&!aiFast',timeout=9000); g.wait_for_timeout(900)
    G='Marks: 3/3\nFix: Nothing\nReason: Something else\nChapter: Force'
    ask(G); ck('checker, full marks: nothing is counted unasked',E('S.ev||[]')==[] and g.is_visible('#ckpb')); g.click('#ckpb'); ck('checker: one tap counts it',E('S.ev.map(x=>[x.c,x.g,x.o,x.k])')==[['Force',3,3,'c']],E('S.ev')); g.click('#ckpu'); ck('checker: and Undo takes it out',E('S.ev.length')==0)
    ask(G.replace('3/3','1/3').replace('Nothing','Write the unit.')); ck('checker, marks lost: nothing is counted before saving',E('S.ev.length')==0); g.click('#cksb'); ck('checker: saving the mistake counts the answer too',E('S.ev.map(x=>[x.c,x.g,x.o])')==[['Force',1,3]] and E('S.leaks.length')==1); g.click('#cksu'); ck('checker: Undo takes out both',E('S.ev.length')==0 and E('S.leaks.length')==0)
    search(g,False,'show my progress'); g.wait_for_timeout(600); ck('Ask: “show my progress” opens it',E('cur')=='pr' or 'My progress' in g.inner_text('body'),E('cur')); ck('others: no errors',not [e for e in er if 'ERR_' not in e],er); b.close()
    C=Cloud(None); D=[dev(p,C),dev(p,C)]; X,Y=D[0][1],D[1][1]
    push(X,'S.subs=["Physics"];applySubs();LN.add([{s:"Physics",c:"Force",g:1,o:6}],"p","one")'); Y.evaluate('cloudInit()'); Y.wait_for_timeout(500); push(Y,'LN.add([{s:"Physics",c:"Force",g:6,o:6}],"p","two");S.rv["Physics|Sound"]="2026-12-01"'); push(X,'LN.add([{s:"Physics",c:"Sound",g:2,o:6}],"p","three");S.rv["Physics|Sound"]="2026-12-09"'); Y.evaluate('cloudInit()'); Y.wait_for_timeout(500)
    ck('two devices: results from both are kept, once each',sorted(x['p'] for x in C.row['json']['ev'])==['one','three','two'] and Y.evaluate('LN.sum("Physics","Force").o')==12,C.row['json'].get('ev')); ck('two devices: the later day of study is kept',Y.evaluate('S.rv["Physics|Sound"]')=='2026-12-09',C.row['json'].get('rv'))
    for d in D: d[0].close()

if __name__=='__main__':
    main([(rules,()),(plans,()),(journey,(390,844,'dark')),(journey,(1280,860,'light')),(others,())])
