# The Ask box: what each typed request opens, safety, questions for the AI, and that finding chapters and tools still works.
# The requests are in ask.json: [what is typed, what it should be taken as, what else must be right]
import json, os, re, sys
from kit import *
sys.stdout.reconfigure(encoding='utf8')
REQ=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ask.json'),encoding='utf8'))
READ='''L=>{const all=Object.keys(SYL),C={subs:["English Language","English Literature","Mathematics","Physics","Chemistry","Biology","History & Civics","Geography","Hindi","Computer Applications"],ch:Object.fromEntries(all.map(s=>[s,SYL[s].split("|")]))},bad=[];
 for(const [q,id,w={}] of L){const r=ASK.read(q,C),y=[];if(![].concat(id).includes(r.id))y.push("taken as "+r.id);if(w.s&&!((r.chs||[]).some(c=>c.s==w.s)||(r.subs||[]).includes(w.s)))y.push("subject");if(w.c&&!(r.chs||[]).some(c=>c.c.startsWith(w.c)))y.push("chapter");if(w.n&&(r.chs||[]).length!=w.n)y.push("how many chapters");
  if(w.none&&(r.chs||[]).length)y.push("a chapter: "+r.chs[0].c);for(const k of ["t","mins","marks","mock","level","lost"])if(w[k]!==undefined&&r[k]!==w[k])y.push(k+" "+r[k]);if(w.p&&(r.scores||[]).map(z=>z.p).join()!=w.p)y.push("marks");if(y.length)bad.push(q+": "+y.join(", "))}return bad}'''

class Box:
    """the Ask box, on a phone or a computer"""
    def __init__(s,g,ph): s.g,s.ph=g,ph; s.inp='#dock input' if ph else '#pi'; s.box='#dkl' if ph else '#pl'
    def open(s,how='tap'):
        if s.ph: s.g.click('#dock .dks')
        elif how=='tap': s.g.click('#sbt')
        else: s.g.keyboard.press('Control+k')
        s.g.wait_for_timeout(420)
    def shown(s): return s.g.evaluate('document.getElementById("dock").classList.contains("so")') if s.ph else s.g.is_visible(s.box)
    def ask(s,q):
        if not s.shown(): s.open()
        s.g.locator(s.inp).fill(q); s.g.wait_for_timeout(120); return s.text()
    def text(s): return s.g.inner_text(s.box)
    def rows(s): return [t.split('\n')[0] for t in s.g.locator(s.box+' button[data-i]').all_inner_texts()]
    def tap(s,label): s.g.locator(s.box+' button[data-i]',has_text=label).first.click(); s.g.wait_for_timeout(450)
    def shut(s):
        if s.shown(): s.g.locator(s.inp).press('Escape'); s.g.wait_for_timeout(250); s.ph and s.g.wait_for_function('!document.getElementById("dock").classList.contains("so")')

def rules(p,ck):
    b,g,er=ctx(p,1280,800,OUT); start(g); bad=g.evaluate(READ,REQ); n=len(REQ)
    ck(f'{n} typed requests, at least 60',n>=60); ck('every one is understood, or honestly not',not bad,bad[:8])
    ck('strange input is safe',g.evaluate('''()=>{const C={subs:SUBS,ch:S.ch};for(const q of ["","   ","?????","<img src=x onerror=HACK=1>","a".repeat(5000),"🙂🙂","'\\"\\\\","constructor","__proto__","toString valueOf","12/0 in physics","999 out of 1 in maths"]){const r=ASK.read(q,C);if(!r||!r.id)return false}return true}'''))
    ck('reading one request takes well under a frame',g.evaluate('()=>{const C={subs:SUBS,ch:S.ch},t=performance.now();for(let i=0;i<40;i++)ASK.read("make me a twenty mark papper on trignometry and matrces pls",C);return (performance.now()-t)/40}')<12)
    ck('no errors',not er,er[:3]); b.close()

def screen(p,ck0,w,h,theme):
    ph=w<700; nm=f'{"phone" if ph else "computer"} {theme or "dark"}'; ck=lambda n,ok,i='':ck0(f'{nm}: {n}',ok,i)
    b,g,er=ctx(p,w,h,OUT,theme); start(g); A=Box(g,ph)
    calls=[]; g.on('request',lambda r:calls.append(r.url) if '127.0.0.1' not in r.url and 'supabase' not in r.url and '_vercel' not in r.url and not r.url.startswith(('data:','blob:')) else None)
    ck('the button says Ask',g.inner_text('#dock .dks' if ph else '#sbt').split()[0]=='Ask'); ck('only one button opens it',g.evaluate('[...document.querySelectorAll("button")].filter(e=>e.getClientRects().length&&/^(Ask|Search)/.test(e.textContent.trim())).length')==1)
    A.open(); ck('opens with one line and four suggestions',A.text().startswith('What do you need help with?') and len(A.rows())==4,A.rows()); ck('the box is ready for typing',g.evaluate('document.activeElement.tagName')=='INPUT')
    ck('suggestions suit today: study, a paper, the next exam',A.rows()[0]=='What should I study now?' and A.rows()[1].startswith('Make me a ') and A.rows()[2]=='When is my next exam?',A.rows()); g.screenshot(path=OUT+f's2_{nm.replace(" ","_")}_open.png')
    small=g.evaluate('b=>[...document.querySelectorAll(b+" button")].filter(e=>e.getBoundingClientRect().height<43.5).length',A.box); ck('everything to tap is at least 44 px high',not small,small)
    A.tap('When is my next exam?'); t=A.text(); ck('a suggestion answers at once, in the box','English Language' in t and '15 Feb' in t and 'days left' in t and '10:15' in t,t)
    # each request the brief names
    t=A.ask('What should I study?'); ck('what to study: one chapter with Start','Study ' in t and A.rows()[0]=='Start',(t,A.rows()))
    t=A.ask('I have 1 hour'); ck('I have 1 hour: a chapter, the time and Start','25 minutes' in t and 'break' in t and A.rows()[0]=='Start',t)
    A.tap('Start'); ck('Start opens the timer, already running',g.evaluate('cur')=='timer' and g.evaluate('!!S.log')); g.evaluate('typeof tStop=="function"&&tStop();go("home")'); g.wait_for_timeout(200)
    t=A.ask('Make a 20 mark test on Force'); ck('a paper on Force: says what it will be','20-mark Physics paper on Force' in t,t); A.tap('Open it in Practice')
    q=g.evaluate('({c:cur,s:SUBS[QS],t:$("qc").value,k:$("qk").value,i:QSRC,on:[$("qgi"),$("qgo")].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight})[0]})'); ck('Practice is filled in, with its button on screen',q=={'c':'q','s':'Physics','t':'Force','k':'20','i':'i','on':True},q); ck('the Ask box has closed',not A.shown())
    A.ask('phy ka paper bana do'); A.tap('Open it in Practice'); ck('Hinglish: a Physics paper',g.evaluate('[cur,SUBS[QS],$("qc").value].join()')=='q,Physics,'); g.click('#qgi'); g.wait_for_function('$("qo").textContent.length>300',timeout=8000); ck('and Make my paper makes it','Physics' in g.inner_text('#qo'))
    t=A.ask('When is Chemistry?'); ck('when is Chemistry: date, time, length, days left','Fri, 12 Mar' in t and '2 hours' in t and 'days left' in t,t); t=A.ask('How many days left?'); ck('how many days left','English Language' in t and 'days left' in t,t)
    # saving waits for a tap
    n=g.evaluate('S.mocks.length'); t=A.ask('I got 62 in Physics'); ck('a mark: asks before saving','Save 62 in Physics in My test marks?' in t and g.evaluate('S.mocks.length')==n,t)
    g.locator(A.inp).press('Enter'); g.wait_for_timeout(200); ck('Enter alone does not save, it moves to the button',g.evaluate('S.mocks.length')==n and 'Save this mark' in g.evaluate('document.activeElement.textContent'),g.evaluate('document.activeElement.textContent'))
    g.keyboard.press('Enter'); g.wait_for_timeout(300); m=g.evaluate('S.mocks[0]'); ck('then it saves and says so',m and m['s']=={'Physics':62} and re.match(r'Test on \d+ \w+$',m['n']) and 'Saved in My test marks' in A.text(),(m,A.text()))
    A.tap('Undo'); ck('Undo takes it back',g.evaluate('S.mocks.length')==n and 'Nothing was saved' in A.text(),A.text())
    A.ask('chem 45/80 and maths 71'); A.tap('Save these marks'); ck('two marks go into one test, out of 100',g.evaluate('S.mocks[0].s')=={'Chemistry':56.5,'Mathematics':71},g.evaluate('S.mocks[0].s')); A.tap('Open My test marks'); ck('and My test marks shows them',g.evaluate('cur')=='lk' and '56.5' in g.evaluate('[...document.querySelectorAll("#p-lk input")].map(e=>e.value).join()+document.getElementById("p-lk").innerText'))
    t=A.ask("I'm weak in Trigonometry"); ck('weak: asks first','mark Trigonometry as weak' in t and not g.evaluate('S.conf["Mathematics|Trigonometry"]'),t); A.tap('Mark it weak and practise it'); ck('then marks it and fills in Practice',g.evaluate('[S.conf["Mathematics|Trigonometry"],cur,$("qc").value].join()')=='1,q,Trigonometry')
    t=A.ask('How do I use the planner?'); ck('how to use the planner: up to three steps and a button',1<g.locator(A.box+' ol li').count()<4 and A.rows()[0]=='Open Planner',(t,A.rows())); A.tap('Open Planner'); ck('which opens it',g.evaluate('cur')=='plan')
    for q,c in (('What is my best of 5?','bf'),('Where do I lose marks?','ml'),('Check my letter','ck'),('Check my answer','ck'),('Get answers for a paper','a')):
        A.ask(q); g.locator(A.inp).press('Enter'); g.wait_for_timeout(450); ck(f'"{q}" opens the right tool',g.evaluate('cur')==c and (q!='Check my letter' or g.is_visible('#fmt')),g.evaluate('cur'))
    t=A.ask('I lost 3 marks in Force'); A.tap('Fill it in for me'); ck('lost marks: the form is filled in and nothing is saved yet',g.evaluate('[cur,$("lks").value,$("lkc").value,$("lkm").value,S.leaks.length].join()')=='ml,Physics,Force,3,0',g.evaluate('[cur,$("lks").value,$("lkc").value,$("lkm").value,S.leaks.length].join()'))
    k=g.evaluate('JSON.stringify(S)'); t=A.ask('delete all my marks'); ck('it cannot delete anything','can’t delete anything' in t and A.rows()[0]=='Open Account' or 'can’t delete' in t,(t,A.rows())); A.tap(A.rows()[0]); ck('and it did not',json.loads(g.evaluate('JSON.stringify(S)'))==json.loads(k) and g.evaluate('cur')=='acc')
    t=A.ask('pizza'); ck('not understood: says so and gives three choices','I am not sure what you mean' in t and len(A.rows())==3,(t,A.rows()))
    A.ask('<img src=x onerror="window.HACK=1">'); A.ask('I got 62 in <b onclick=HACK=1>physics'); ck('typed code is shown as text, never run',g.evaluate('window.HACK===undefined') and g.locator(A.box+' img').count()==0)
    # finding things by name works as before
    bad=[]
    for q,want in (('trigonometry','Trigonometry'),('electrolysis','Electrolysis'),('Physics','Physics'),('planner','Planner'),('checkl','Checklist'),('study timer','Study timer'),('mock records','My test marks'),('triginometry','Trigonometry'),('backup','')):
        A.ask(q); r=A.rows()
        if not r or (want and r[0]!=want): bad.append((q,r[:2]))
    ck('chapters, subjects and tools are still found by name, on top',not bad,bad); A.ask('electrolysis'); g.locator(A.inp).press('Enter'); g.wait_for_timeout(500); ck('Enter opens the chapter in the checklist',g.evaluate('[cur,$("find").value].join()')=='list,Electrolysis')
    # keyboard
    A.open('keys'); g.locator(A.inp).press('ArrowDown'); g.locator(A.inp).press('ArrowDown'); ck('arrow keys move along the choices',g.evaluate('b=>[...document.querySelectorAll(b+" [data-i]")].findIndex(e=>e.classList.contains("on"))',A.box)==2); g.locator(A.inp).press('Escape'); g.wait_for_timeout(300); ck('Escape closes it',not A.shown())
    # someone in trouble
    g.evaluate('localStorage.setItem(kk(),"AQ.test")'); sent=fakeai(g,lambda q:'x'); before=g.evaluate('JSON.stringify([S,Object.keys(localStorage)])')
    for q in ('I want to kill myself','i cant cope anymore','jeene ka mann nahi hai'):
        t=A.ask(q); ck(f'"{q}": kind words and the helpline','14416' in t and 'someone you trust' in t and not A.rows() and g.get_attribute(A.box+' a.akp','href')=='tel:14416',t); g.locator(A.inp).press('Enter'); g.wait_for_timeout(150)
        ck(f'"{q}": no study tips, nothing sent, nothing kept','14416' in A.text() and not re.search(r'paper|chapter|study|practise',A.text(),re.I) and not sent and g.evaluate('JSON.stringify([S,Object.keys(localStorage)])')==before,A.text())
    g.screenshot(path=OUT+f's2_{nm.replace(" ","_")}_care.png'); g.evaluate('localStorage.removeItem(kk())')
    # no key: a study question still gets something useful
    t=A.ask("What is Ohm's law?"); r=A.rows(); ck('a study question without a key: the notes, common mistakes, a practice paper, then a small link for the key',r[0].startswith('Read the notes on Current') and r[1].startswith('See common mistakes in Current') and r[2].startswith('Practise Current') and r[-1]=='Get a free AI key' and g.evaluate('b=>[...document.querySelectorAll(b+" button")].pop().classList.contains("sm")',A.box),r)
    g.mouse.move(1,1); m=g.evaluate('b=>[...document.querySelectorAll(b+" button.p")].length',A.box); ck('one highlighted button in an answer',m==1,m); A.shut()
    g.context.set_offline(True); A.ask('make a chemistry paper'); A.tap('Open it in Practice'); ck('works with no internet',g.evaluate('[cur,SUBS[QS]].join()')=='q,Chemistry'); g.context.set_offline(False)
    ck('nothing typed was sent anywhere',not calls,calls[:3]); ck('no sideways scrolling',not g.evaluate(WIDE))
    importold(g); ck('an old backup still opens with everything in it',g.evaluate(SEE)); t=A.ask('kya padhu'); ck('and Ask uses it: the weak chapter first','Force' in t,t); A.ask('I am weak in Force'); ck('a chapter already marked weak is not marked again','already marked weak' in A.text(),A.text())
    ck('no errors',not [e for e in er if 'ERR_INTERNET_DISCONNECTED' not in e],er[:3]); b.close()

def doubts(p,ck0,w,h):
    ph=w<700; ck=lambda n,ok,i='':ck0(f'{"phone" if ph else "computer"} AI: {n}',ok,i); b,g,er=ctx(p,w,h,OUT); start(g); A=Box(g,ph); mode=['ok']
    def say(q): return None if mode[0]=='limit' else 'First think about [the law](https://evil.example/x). <img src=x onerror="HACK=1"> Current is **2 A** ⚠ VERIFY'
    sent=fakeai(g,say); g.evaluate('localStorage.setItem(kk(),"AQ.test");S.name="Asha Rao";S.marks={Physics:"41"};save()')
    t=A.ask("What is Ohm's law? mail me at asha@example.com or 98765 43210"); ck('before the first use it says where the question goes','goes to Google, whose key you added' in t and not sent,t); A.tap('Get an answer'); g.wait_for_selector(A.box+' .aka:not(.akw)'); t=A.text()
    ck('the answer shows, with a next step','Current is 2 A' in t and '⚠ VERIFY' in t and any(r.startswith('Practise Current') for r in A.rows()),(t,A.rows())); ck('it says it is from AI','Written by AI' in t)
    q=sent[0]; ck('only the question, subject and chapter are sent','Subject: Physics' in q and 'Chapter: Current Electricity' in q and "Ohm's law" in q and not re.search(r'Asha|asha@|98765|41|tester|a@b\.co',q),q[-300:]); ck('it is asked to be short, Class 10 level and honest','Class 10' in q and '110 words' in q and 'not sure' in q and 'VERIFY' in q)
    ck('AI text cannot add links or run code',g.locator(A.box+' .aka a').count()==0 and g.locator(A.box+' .aka img').count()==0 and g.evaluate('window.HACK===undefined')); g.screenshot(path=OUT+f's2_{"phone" if ph else "computer"}_answer.png')
    ck('one main button',g.locator(A.box+' button.p').count()==1)
    t=A.ask('A 6 V battery is joined to a 3 ohm resistor. Find the current'); ck('the first-use line is not repeated','whose key you added' not in t); ck('a homework question offers a hint',A.rows()[0]=='Get a hint',A.rows()); A.tap('Get a hint'); g.wait_for_selector('text=Show the next step'); ck('hint: told not to give the answer','ONLY one helpful hint' in sent[-1] and 'Do not give the answer' in sent[-1]); ck('then next step or full answer',A.rows()[:2]==['Show the next step','Show the full answer'],A.rows())
    A.tap('Show the next step'); g.wait_for_timeout(500); ck('next step: knows the hint','ONLY the next step' in sent[-1] and 'Hints already given' in sent[-1]); A.tap('Show the full answer'); g.wait_for_timeout(500); ck('full answer, then practice','full answer with short working' in sent[-1] and 'Show the full answer' not in A.rows(),A.rows())
    ck('chats are on this device only, not in the account',g.evaluate('!!localStorage["icse_ask:"+USER]&&!JSON.stringify(S).includes("battery")')); A.shut(); A.open(); ck('they can be opened again','My last questions' in A.rows(),A.rows()); A.tap('My last questions'); ck('and are all there','battery' in A.text() and 'Ohm' in A.text()); A.tap('Clear these questions'); ck('one tap clears them',g.evaluate('!localStorage["icse_ask:"+USER]') and 'My last questions' not in A.rows(),A.rows())
    mode[0]='limit'; A.ask('Why does ice float'); A.tap('Get an answer'); g.wait_for_selector('text=limit',timeout=20000); t=A.text(); ck('limit used up: plain words and something else to do','free AI limit is used up' in t and A.rows()[0].startswith(('Practise','Make a practice')) and not re.search(r'429|quota|error',t,re.I),(t,A.rows())); ck('a question that failed is not kept',g.evaluate('!localStorage["icse_ask:"+USER]'))
    mode[0]='ok'; g.context.set_offline(True); A.ask('Why does ice float'); A.tap('Get an answer'); g.wait_for_timeout(500); ck('offline: says so, with something else to do','offline' in A.text() and len(A.rows())>0,A.text()); g.context.set_offline(False)
    A.ask('Why does ice float'); A.tap('Get an answer'); g.wait_for_selector(A.box+' .aka:not(.akw)'); g.evaluate('localStorage.setItem("icse_ask:someone","[]")'); n=len(sent); A.ask('i want to die'); g.locator(A.inp).press('Enter'); g.wait_for_timeout(400); ck('someone in trouble: never sent to the AI',len(sent)==n and '14416' in A.text())
    ck('no errors',not [e for e in er if '429' not in e and 'DISCONNECTED' not in e],er[:3]); b.close()

main([(screen,(360,780,None)),(screen,(1280,800,None)),(screen,(360,780,'light')),(screen,(1280,800,'light')),(doubts,(360,780)),(doubts,(1280,800)),(rules,())])
