"""Feature 4: a mock paper as a timed exam. The computer's clock is moved forward, so hours pass in a moment."""
import json,os,re,time
from kit import *
LINKS=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'links.json'),encoding='utf8'))
CLOCK='''(()=>{const d=Date.now.bind(Date);Date.now=()=>d()+(+localStorage.getItem("t_off")||0)})()'''
PASS='m=>localStorage.setItem("t_off",(+localStorage.getItem("t_off")||0)+m*6e4)'
PUT='''async x=>{osOff();const s={P:"Physics",M:"Mathematics",C:"Chemistry"}[x.link[1]];await QGEN.load(s);S.hist.unshift({n:s,t:"Qs",o:x.paper,k:x.key,l:x.link});save();render();go("q");loadH(0)}'''
def paper(kind): return next(x for x in LINKS if x['link'][1:3]==kind)
def secs(g): h,m,s=map(int,g.inner_text('#oxt').split(':')); return h*3600+m*60+s
def near(a,b,by=6): return abs(a-b)<=by
def begin(p,w,h,theme=None,data=None):
    b,g,er=ctx(p,w,h,OUT,theme); g.add_init_script(CLOCK); start(g,data or {'subs':['Physics','Chemistry','Mathematics','Biology']}); D=[]; g.on('dialog',lambda d:(D.append(d.message),d.dismiss())); return b,g,er,D
def again(g,home=0):
    g.reload(); g.wait_for_timeout(1300)
    if home: g.evaluate('go("home")'); g.wait_for_timeout(150)
def tick(g,m): g.evaluate(PASS,m); g.wait_for_timeout(1250)
PARTS='''()=>ONS.state().p.qs.map(q=>({n:q.n,sec:q.sec,m:q.m,parts:q.parts.map(p=>({m:p.m,ai:p.opts?p.ai:-1,no:p.opts?p.opts.length:0,f:p.fair||[],c:p.chap}))}))'''

def mark(g,Q,chosen,answered):
    """mark every written part: full marks for even ones, one less for odd ones. Returns marks by section, worked out here and not by the site"""
    got={'A':0,'B':0}; n=0
    for i,q in enumerate(Q):
        if q['sec']=='B' and i not in chosen: continue
        for j,p in enumerate(q['parts']):
            if p['ai']>=0: got[q['sec']]+=p['m'] if answered.get((i,j)) in [p['ai'],*p['f']] else 0  # f: a second choice that is right too (the charge of alpha particles)
    seen=0
    while g.evaluate('ONS.state().r.e')==0 and seen<90:
        seen+=1; s=g.evaluate('(()=>{const s=ONS.steps()[ONS.state().r.at];return{m:s.p.m,mcq:!!s.p.opts,sec:s.q.sec,first:document.querySelector(".osc h2").textContent}})()')
        if not s['mcq']:
            n+=1
            if n==1: g.click('#osd'); m=0
            else:
                g.click('#osn'); m=s['m'] if n%2==0 else s['m']-1; g.click(f'.osg button[data-m="{m}"]')
                if m<s['m']: g.select_option('#osr','6')
            got[s['sec']]+=m
        g.click('#osn'); g.wait_for_timeout(25)
    return got

def whole(p,ck,w,h,theme):
    ph=w<700; n=f"{'phone' if ph else 'computer'} {theme}: "; b,g,er,D=begin(p,w,h,theme); g.evaluate('go("q")'); g.wait_for_timeout(600); look(g,ck,ph,1,n+'Practice')
    g.click('#sg >> text=Physics') if g.locator('#sg >> text=Physics').count() else g.evaluate('QS=SUBS.indexOf("Physics");render()'); g.wait_for_timeout(200); g.click('#qex'); g.wait_for_selector('.oxd',timeout=15000); t=g.inner_text('.osc'); ck(n+'one tap makes a full mock and shows what will happen','Physics, full mock paper' in t and '15 minutes to read, then 2 hours to write' in t and 'answer any 4 of 6' in t and re.search(r'Marks\s*80',t),t); look(g,ck,ph,1,n+'the start screen'); ck(n+'the chosen test type is left as it was',g.evaluate('QT')=='c')
    g.click('#osn'); g.wait_for_selector('#oxt'); T0=time.time(); left=lambda:900-600-(time.time()-T0); Q=g.evaluate(PARTS); ck(n+'reading time comes first, 15 minutes','Reading time' in g.inner_text('.oxh') and near(secs(g),900)); ck(n+'answers are locked while reading',g.evaluate('[...document.querySelectorAll(".oxq input")].length>0&&[...document.querySelectorAll(".oxq input")].every(e=>e.disabled)')); look(g,ck,ph,1,n+'reading time')
    for _ in range(3): g.click('#osn'); g.wait_for_timeout(40)
    ck(n+'while reading, every question can be opened and Section B planned',g.inner_text('.osc h2').startswith('Question 4')); g.check('#oxb'); g.wait_for_timeout(80); ck(n+'the count of chosen questions goes up',g.inner_text('#oxn')=='1')
    tick(g,10); ck(n+'the clock follows real time',near(secs(g),left()),(secs(g),left())); g.evaluate('go("home")'); t=g.inner_text('#nxt'); ck(n+'Home offers the way back','Go back to your exam' in t and 'reading time' in t,t); again(g); t=g.inner_text('#nxt'); ck(n+'also after a refresh','Go back to your exam' in t,t); g.click('#nxt button'); g.wait_for_selector('#oxt'); ck(n+'the time is still right after a refresh',near(secs(g),left()),(secs(g),left())); ck(n+'and the choice is kept',g.is_checked('#oxb'))
    tick(g,6); ck(n+'writing starts by itself','Time left' in g.inner_text('.oxh') and near(secs(g),7200-75,30),secs(g)); g.click('#oxl'); g.wait_for_timeout(100); look(g,ck,ph,1,n+'the list'); t=g.inner_text('.oxl'); ck(n+'the list shows both sections','Section A' in t and 'answer any 4 (1 chosen)' in t and t.count('Not done')==3,t); g.click('.oxl button >> nth=0'); g.wait_for_timeout(100)
    ans={}
    for j,x in enumerate(Q[0]['parts']):
        if x['ai']<0: continue
        c=x['ai'] if j%3 else (x['ai']+1)%x['no']
        if j==4: continue # one left blank
        g.click(f'.oxq:nth-of-type({j+1}) .oso label:nth-child({c+1})') if False else g.evaluate('([j,c])=>document.querySelectorAll(\'input[name="ox\'+j+\'"]\')[c].click()',[j,c]); ans[(0,j)]=c
    look(g,ck,ph,1,n+'a question'); tick(g,20); g.click('#osn'); g.wait_for_timeout(60); tick(g,9); g.click('#oxc'); g.wait_for_timeout(60); again(g); g.evaluate('go("q")'); t=g.inner_text('#qrs'); ck(n+'Practice offers the way back too','Your exam is running' in t and 'left' in t,t); g.click('#qrs button'); g.wait_for_selector('#oxt'); ck(n+'it opens at the same question',g.inner_text('.osc h2').startswith('Question 3'))
    g.click('#oxl'); t=g.inner_text('.oxl'); ck(n+'done and flagged questions survive a refresh','Done' in t and 'Come back' in t,t); g.click('.oxl button >> nth=0'); g.wait_for_timeout(60); ck(n+'and so do the choices',g.evaluate('[...document.querySelectorAll(".oxq input:checked")].map(e=>[+e.dataset.k.split(".")[1],+e.value]).join("|")')=='|'.join(f'{j},{c}' for (_,j),c in sorted(ans.items()))); ck(n+'a done question can be opened again',g.inner_text('#oxc')=='Not done yet')
    g.click('#oxl'); g.click('.oxl button >> nth=2'); tick(g,41); g.click('#osn'); g.wait_for_timeout(50); chosen=[3,4,5,6]
    for i in (3,4,5): tick(g,8); g.click('#osn'); g.wait_for_timeout(50)
    ck(n+'pressing Done on a Section B question chooses it',g.inner_text('#oxn')=='3'); g.check('#oxb'); g.wait_for_timeout(60); g.click('#osn'); g.wait_for_timeout(50); g.check('#oxb'); g.wait_for_timeout(60); t=g.inner_text('.osm'); ck(n+'a fifth question brings a warning','You have chosen 5 questions' in t and 'Only 4 are marked' in t,t); g.uncheck('#oxb'); g.wait_for_timeout(60); ck(n+'and dropping it clears it',g.inner_text('.osm')=='')
    g.click('#oxl'); g.click('#oxe'); g.wait_for_timeout(100); t=g.inner_text('.osc'); ck(n+'finishing asks first, on the page','Finish the exam?' in t and 'Not done yet: question 2.' in t and not D,t); look(g,ck,ph,1,n+'the last check'); g.click('#osn'); g.wait_for_timeout(60); ck(n+'going back goes on with the exam',g.is_visible('#oxt') and g.is_visible('.oxq >> nth=0')); g.click('#oxl'); g.click('#oxe'); lf=secs(g); g.click('#oxe'); g.wait_for_timeout(150); t=g.inner_text('.osc'); ck(n+'then it ends','Exam finished' in t and 'marked already' in t,t); look(g,ck,ph,1,n+'the end'); ck(n+'and the clock is off',not g.query_selector('#oxt'))
    again(g,1); t=g.inner_text('#nxt'); ck(n+'a refresh before marking loses nothing','Mark your exam' in t,t); g.click('#nxt button'); g.wait_for_selector('.osc'); g.click('#osn'); got=mark(g,Q,chosen,ans); g.wait_for_timeout(150); t=g.inner_text('.osd'); tot=got['A']+got['B']
    ck(n+'the total and the section marks are right',re.search(rf'{tot}\s*out of 80',t) and f"Section A: {got['A']} out of 40" in t and f"Section B: {got['B']} out of 40" in t,(got,t[:200])); ck(n+'it says how much time was left',re.search(r'You finished with (\d+) minutes left',t) and near(int(re.search(r'You finished with (\d+) minutes left',t)[1]),lf/60,1),(lf,t[:300])); ck(n+'and where time was lost','Question 3 cost you the most time: 41 min, when its marks are worth about 23 min' in t,t[:400])
    g.click('.osd summary'); g.wait_for_timeout(300); T=g.evaluate('[...document.querySelectorAll(".oxt tbody tr")].map(r=>[...r.cells].map(c=>c.textContent))'); mins={r[0]:int(r[2].split()[0]) for r in T}; ck(n+'the time for each question is right',near(mins['1'],21,1) and near(mins['2'],9,1) and near(mins['3'],41,1) and all(near(mins[k],8,1) for k in '456') and T[0][3]=='23 min',T); look(g,ck,ph,1,n+'the result')
    lost=g.evaluate('S.leaks.filter(x=>x.src=="p").reduce((a,x)=>a+x.m,0)'); ck(n+'the marks lost are logged once',lost==80-tot,(lost,80-tot)); pc=int(tot/80*100+.5); ck(n+'saving says what it will save',g.inner_text('#osv2')==f'Save {pc}% in My test marks',g.inner_text('#osv2')); g.click('#osv2'); g.wait_for_timeout(200); M=g.evaluate('S.mocks'); ck(n+'and saves it in My test marks',len(M)==1 and M[0]['n']=='Timed exam' and M[0]['s']=={'Physics':pc},M)
    again(g); g.evaluate('go("q");loadH(0)'); ck(n+'the button now opens the marks',g.inner_text('#qas')=='See my marks'); g.click('#qas'); g.wait_for_selector('.osd'); ck(n+'nothing is added or offered twice',g.evaluate('S.leaks.filter(x=>x.src=="p").reduce((a,x)=>a+x.m,0)')==lost and not g.query_selector('#osv2') and f'Saved in My test marks as {pc}%' in g.inner_text('.osd')); g.evaluate('go("home")'); ck(n+'Home goes back to normal','exam' not in g.inner_text('#nxt .nxh').lower())
    importold(g); ck(n+'an old backup still opens',g.evaluate(SEE)); ck(n+'no pop-ups and no errors',not er and not D,(er,D)); b.close()

def late(p,ck):
    b,g,er,D=begin(p,360,780); n='time runs out: '; g.evaluate(PUT,paper('Mf')); g.wait_for_timeout(300); ck(n+'a mock offers the exam first',g.inner_text('#qas')=='Take it as a timed exam'); g.click('#qas'); g.wait_for_selector('.oxd'); t=g.inner_text('.osc'); ck(n+'Mathematics has 3 hours, as in the 2027 timetable','15 minutes to read, then 3 hours to write' in t and 'The paper says 2 hours 30 minutes' in t and 'any 4 of 7' in t,t); ck(n+'the times come from the timetable',g.evaluate('TTR.find(r=>r[4].includes("Mathematics"))[2]')==3)
    g.click('#osn'); g.wait_for_selector('#oxk'); tick(g,2); g.click('#oxk'); g.wait_for_timeout(100); ck(n+'reading can be cut short, and writing keeps its full time',near(secs(g),10800)); Q=g.evaluate(PARTS); g.evaluate('ai=>document.querySelectorAll(\'input[name="ox0"]\')[ai].click()',Q[0]['parts'][0]['ai']); g.click('#osn'); tick(g,30); g.evaluate('localStorage.setItem("t_off",+localStorage.getItem("t_off")+8*36e5)'); again(g,1) # the phone was off for 8 hours
    t=g.inner_text('#nxt'); ck(n+'while the page was closed: Home says it is over','Mark your exam' in t and 'over' in t,t); g.click('#nxt button'); g.wait_for_selector('.osc'); t=g.inner_text('.osc'); ck(n+'and it opens at Time is up','Time is up' in t,t); x=g.evaluate('ONS.state().r.x'); ck(n+'it ended exactly 3 hours after writing began',x['e']-x['k']==10800000 and x['o']==1,x); ck(n+'no time after the end is counted',sum(x['q'].values())<=10800000 and near(sum(x['q'].values()),10800000,2000),x['q'])
    g.click('#osn'); g.wait_for_timeout(100); ck(n+'the first mark is the choice it can mark',g.evaluate('ONS.state().r.a["0.0"].m')==1); ck(n+'questions left blank say Ran out of time',g.evaluate('LR[+osr.value]')=='Ran out of time')
    k=0
    while not g.query_selector('.osk') and k<60: k+=1; g.click('#osd') if g.query_selector('#osd') else None; g.click('#osn'); g.wait_for_timeout(25)
    t=g.inner_text('.osc'); ck(n+'it asks which Section B questions were answered','Tick the questions you answered on paper. Only 4 are marked.' in t,t[:120]); g.click('#osn'); ck(n+'none is allowed, after asking once','Press again' in g.inner_text('.osm')); g.click('#osn'); g.wait_for_timeout(200); t=g.inner_text('.osd'); ck(n+'the result is out of 80, and says time ran out',re.search(r'1\s*out of 80',t) and 'Time ran out' in t and 'Section B: 0 out of 40' in t,t[:300]); ck(n+'no errors',not er and not D,(er,D)); b.close()

def other(p,ck):
    # time ending while another page is open, one section only, leaving out the timer, and a damaged record
    b,g,er,D=begin(p,1280,800); g.evaluate(PUT,paper('Ma')); g.wait_for_timeout(300); g.click('#qas'); g.wait_for_selector('.oxd'); t=g.inner_text('.osc'); ck('one section gets half of everything','8 minutes to read, then 1 hour 30 minutes to write' in t and 'Section B' not in t and 'for half a paper' in t,t); g.click('#osn'); g.wait_for_selector('#oxk'); g.evaluate('go("plan")'); tick(g,8.2); ck('on another page: it says reading is over','Reading time is over' in g.inner_text('body')); g.evaluate(PASS,91); g.wait_for_timeout(1250); ck('on another page: it says time is up and where to go','Time is up. Open Practice' in g.inner_text('body')); g.click('nav >> text=Practice') if g.locator('nav >> text=Practice').count() else g.evaluate('go("q")'); g.wait_for_timeout(300); ck('and Practice shows it','Time is up' in g.inner_text('#osv'))
    t=g.evaluate('getComputedStyle(document.querySelector("#osv")).display'); g.evaluate(PUT,paper('Pb')); g.wait_for_timeout(300); g.click('#qas'); g.click('#osd'); g.wait_for_selector('.osk'); ck('it can be answered without a timer',not g.query_selector('#oxt')); g.evaluate('osOff()'); t=g.inner_text('#qrs'); ck('the exam still waits to be marked','ready to mark' in t and 'Mark it' in t,t)
    X=paper('Cf'); id=X['link'][5:15]
    for i,bad in enumerate(['{s:"x",w:1}','{s:Date.now(),r:9e5,w:72e5,c:["<img src=x>",3],q:{"<b>":5},d:[99,"a"],p:[0,4,4],f:"no"}','[]','{s:Date.now()-1,r:9e5,w:9e99}','{s:Date.now()+36e5,r:9e5,w:72e5,q:null}']):
        g.evaluate(PUT,X); g.evaluate('([id,l])=>localStorage.setItem("icse_os:tester",JSON.stringify({[id]:{l,a:{},x:'+bad+',n:[0,1],w:Date.now(),h:"<img src=x>"}}))',[id,X['link']]); g.evaluate('go("home");go("q");osGo()'); g.wait_for_timeout(500); ck(f'a damaged exam record {i+1} opens safely',(g.query_selector('#oxt') or g.query_selector('.oxd')) and not g.query_selector('#osv img,#nxt img,#qrs img') and (not g.query_selector('#oxt') or secs(g)<=900),g.inner_text('#osv')[:80])
    g.evaluate('localStorage.removeItem("icse_os:tester")'); g.evaluate('osOff();go("home")'); search(g,False,'mock with timer',False); ck('Ask finds it','Timed exam' in g.inner_text('#pl'),g.inner_text('#pl')[:100]); g.keyboard.press('Enter'); g.wait_for_selector('.oxd',timeout=15000); ck('and opens it','Timed exam' in g.inner_text('.osc')); ck('other: no errors',not er and not D,(er,D)); b.close()

def keys(p,ck):
    b,g,er,D=begin(p,1100,800); g.evaluate(PUT,paper('Pa')); g.wait_for_timeout(300); g.focus('#qas'); g.keyboard.press('Enter'); g.wait_for_selector('.oxd'); g.wait_for_timeout(100); n='keyboard: '
    def to(sel,k=160):
        for _ in range(k):
            if g.evaluate('s=>document.activeElement.matches(s)',sel): return True
            g.keyboard.press('Tab')
        return False
    ck(n+'the start screen is read from its heading',g.evaluate('document.activeElement.textContent')=='Timed exam'); ok=to('#osn'); g.keyboard.press('Enter'); g.wait_for_timeout(150); ok=ok and to('#oxk'); g.keyboard.press('Enter'); g.wait_for_timeout(150); ok=ok and to('.oxq input'); g.keyboard.press('Space'); ok=ok and g.evaluate('document.activeElement.checked'); ck(n+'start, skip reading and answer',ok); ok=to('#osn'); g.keyboard.press('Enter'); g.wait_for_timeout(100); ck(n+'on to the next question, from its heading',ok and g.evaluate('document.activeElement.textContent').startswith('Question 2'))
    ok=g.evaluate('document.querySelector("#oxl").focus()') is None; g.keyboard.press('Enter'); g.wait_for_timeout(100); ok=to('#oxe'); g.keyboard.press('Enter'); g.wait_for_timeout(100); ok=ok and to('#oxe'); g.keyboard.press('Enter'); g.wait_for_timeout(100); ck(n+'finish',ok and 'Exam finished' in g.inner_text('.osc'),g.inner_text('.osc')[:80]); ck(n+'no errors',not er and not D,(er,D)); b.close()

if __name__=='__main__': main([(whole,(360,780,'dark')),(whole,(1280,800,'light')),(late,()),(other,()),(keys,())],3)
