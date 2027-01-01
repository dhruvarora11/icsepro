"""The living background (alive.js) and the small answers to a mouse, a finger, the keyboard and real progress.
It is decoration, so half of this checks that it stays out of the way."""
from kit import *
I='LIVE.info()'; HAS='!!document.querySelector("#amb canvas")'; UI='JSON.parse(localStorage.getItem("icse_ui")||"{}")'
TASKS='S.tasks=[["a1","Physics","Force"],["a2","Mathematics","Matrices"]].map(x=>({id:x[0],s:x[1],c:x[2],k:"Study",m:30,date:today(),d:0}));save();render();go("home")'
ME={'subs':['Physics','Mathematics','Chemistry','Biology']}
def until(g,js,ms=15000):
    try: g.wait_for_function(js,timeout=ms,polling=50); return True
    except Exception: return False
def ready(g): return until(g,'window.LIVE&&'+I+'.running&&'+I+'.dots>0')
def pc(p,data=ME,ui=''): b,g,er=ctx(p,1366,850,OUT); start(g,data,f"localStorage.setItem('icse_ui',JSON.stringify({ui}))" if ui else ''); return b,g,er
# a place in the left margin where there is only background, away from the marks
SPOT='''()=>{const m=LIVE.info().marks;for(let y=820;y>140;y-=12)for(const x of [60,90,120,40]){const e=document.elementFromPoint(x,y);if((e==document.body||e==document.documentElement||e.matches("main"))&&m.every(k=>Math.hypot(k.x-x,k.y-y)>100))return [x,y]}}'''
LINE='''()=>{const m=LIVE.info().marks;for(const e of document.querySelectorAll("#p-home h1,#p-home h2,#p-home h3,#p-home p,#p-home b")){const r=e.getBoundingClientRect(),x=Math.round(document.querySelector("#his").getBoundingClientRect().left-30),y=Math.round(r.top+r.height/2);if(r.width<90||r.top<90||r.bottom>innerHeight-20)continue;const u=document.elementFromPoint(x,y);if((u==document.body||u==document.documentElement||u.matches("main"))&&m.every(k=>Math.abs(k.y-y)>60||Math.abs(k.x-x)>150))return [x,Math.round(r.left+r.width*.8),y]}}'''

def choices(p,ck):
    b,g,er=pc(p); ck('new student: the background is there',ready(g)); ck('new student: it moves a medium amount',g.evaluate('LIVE.level()')=='medium'); ck('new student: sounds are off',g.evaluate('document.documentElement.dataset.snd')=='off')
    n=g.evaluate(I+'.dots'); g.evaluate('theme()'); g.wait_for_timeout(300); ck('window: Medium is marked',g.evaluate('document.querySelector("#ts [data-bg=medium]").getAttribute("aria-checked")')=='true')
    g.click('#ts [data-bg=low]'); g.wait_for_timeout(100); lo=g.evaluate(I+'.dots'); g.click('#ts [data-bg=high]'); g.wait_for_timeout(100); hi=g.evaluate(I+'.dots'); ck('window: low, medium and high differ',lo<n<hi,[lo,n,hi]); ck('window: the keyboard stays on the choice',g.evaluate('document.activeElement.dataset.bg')=='high')
    g.goto(BASE); ready(g); ck('the choice is kept after opening the site again',g.evaluate('LIVE.level()')=='high')
    g.goto(SITE+'about.html'); ready(g); ck('the reading pages follow the same choice',g.evaluate('LIVE.level()')=='high')
    g.goto(BASE); ready(g); g.evaluate('theme()'); g.wait_for_timeout(300); g.click('#ts [data-k=bg]'); g.wait_for_timeout(100); ck('window: off takes it away',not g.evaluate(HAS) and g.evaluate('!document.querySelector("#ts .bgm")'))
    g.goto(SITE+'about.html'); g.wait_for_timeout(500); ck('off: the reading pages are plain too',not g.evaluate(HAS)); g.goto(BASE); g.wait_for_timeout(900); ck('off is kept',not g.evaluate(HAS))
    g.evaluate('theme()'); g.wait_for_timeout(300); g.click('#ts [data-k=bg]'); g.wait_for_timeout(100); ck('window: on brings it back at the same amount',g.evaluate(HAS) and g.evaluate('LIVE.level()')=='high')
    g.click('#ts [data-k=lite]'); g.wait_for_timeout(100); ck('low-power mode stops it',not g.evaluate(HAS)); g.click('#ts #trs'); g.wait_for_timeout(200); ck('Reset look brings the first settings back',g.evaluate(HAS) and g.evaluate('LIVE.level()')=='medium' and g.evaluate(UI+'.lvl')=='')
    g.keyboard.press('Escape'); g.wait_for_timeout(300)
    for q,want in (('background: off','off'),('background: moves a lot','high'),('background: moves a little','low')): search(g,False,q,False); g.locator('#pl button',has_text=q[0].upper()+q[1:]).click(); ck(f'Ask: "{q}"',until(g,f'LIVE.level()=="{want}"',4000),g.evaluate('LIVE.level()'))
    ck('choices: no errors',not er,er[:3]); b.close()

def older(p,ck):
    """what was chosen when there were four backgrounds"""
    for old,want in (('interactive','high'),('full','high'),('ambient','low'),('calm','low'),('off','off')):
        b,g,er=pc(p,ui='{theme:"ocean",bg:"%s"}'%old); g.wait_for_timeout(300); ck(f'old choice "{old}" becomes {want}',g.evaluate('LIVE.level()')==want and g.evaluate('document.documentElement.dataset.theme')=='ocean' and not er,[g.evaluate('LIVE.level()'),er[:2]])
        if old=='off': g.goto(SITE+'guides/index.html'); g.wait_for_timeout(400); ck('old choice "off" counts on the reading pages',not g.evaluate(HAS))
        b.close()

def mouse(p,ck):
    b,g,er=pc(p); ready(g); x,y=g.evaluate(SPOT)
    g.mouse.move(x,y-40); g.mouse.move(x,y,steps=6); ck('mouse: the light comes to the pointer',until(g,f'Math.hypot({I}.light[0]-{x},{I}.light[1]-{y})<12&&{I}.pointer>.5'),g.evaluate(I)); ck('mouse: the layers shift',until(g,I+'.shift>.3'))
    S0=[]
    for k in range(3): g.mouse.click(x,y); S0.append(g.evaluate(I+'.sides')); g.wait_for_timeout(60)
    ck('click: a triangle, a square, a pentagon',S0==[3,4,5],S0); ck('click: rings and sparks leave again',until(g,I+'.rings==0&&'+I+'.sparks==0'))
    n=g.evaluate(I+'.sides'); q=g.locator('#p-home .card').first.bounding_box(); g.mouse.click(q['x']+q['width']-30,q['y']+20); ck('click on a card: the background stays quiet',g.evaluate(I+'.sides')==n and g.evaluate(I+'.rings')==0)
    ck('it never takes a click',g.evaluate('''()=>{for(let x=10;x<innerWidth;x+=40)for(let y=10;y<innerHeight;y+=40)if(document.elementFromPoint(x,y).closest("#amb,#rdl"))return false;return getComputedStyle(document.getElementById("amb")).pointerEvents=="none"}'''))
    g.mouse.dblclick(x,y); ck('double click: dots gather into a figure that has a name',until(g,I+'.figure>.8&&'+I+'.says.length>6'),g.evaluate(I)); ck('double click: and let go again',until(g,I+'.figure==0'))
    g.wait_for_timeout(700); g.mouse.move(x,y); g.mouse.down(); ck('holding pulls the dots in',until(g,I+'.well>.5')); g.mouse.up(); ck('letting go frees them',until(g,I+'.well<.1')); ck('holding: text can be selected again',g.evaluate('document.body.style.userSelect')=='')
    # from beside a line of text that has no mark next to it: at once, and after a wait long enough to count as holding
    for wait in (0,600):
        x1,x2,y1=g.evaluate(LINE); n=g.evaluate(I+'.sides'); g.mouse.move(x1,y1); g.mouse.down(); g.wait_for_timeout(wait); g.mouse.move(x2,y1,steps=4); ok=until(g,'String(getSelection()).length>5',3000); t=g.evaluate('String(getSelection())')
        ck(f'dragging from the margin selects text, {wait} ms after the press',ok and until(g,I+'.well<.1'),[t,x1,y1]); g.mouse.up(); g.wait_for_timeout(120); ck('and draws nothing',g.evaluate(I+'.sides')==n); g.evaluate('getSelection().removeAllRanges()')
    g.evaluate('getSelection().removeAllRanges()')
    g.mouse.dblclick(x,y); ck('a double click beside the text selects nothing',g.evaluate('String(getSelection())')==''); until(g,I+'.figure==0'); g.mouse.move(x,y); g.wait_for_timeout(600)
    m=g.evaluate('''()=>LIVE.info().marks.findIndex(k=>{const e=document.elementFromPoint(k.x,k.y);return k.x>20&&k.x<innerWidth-20&&k.y>130&&k.y<innerHeight-40&&(e==document.body||e==document.documentElement||e.matches("main"))})''')
    at=lambda:g.evaluate(f'(k=>[k.x,k.y,k.n,k.far])({I}.marks[{m}])'); k=at(); g.mouse.move(k[0],k[1]); g.wait_for_timeout(500); k=at(); g.mouse.click(k[0],k[1]); ck('a mark says what it is',g.evaluate(I+'.says')==k[2],[k,g.evaluate(I+'.says')])
    k=at(); g.mouse.move(k[0],k[1]); g.mouse.down(); g.mouse.move(k[0]+30,k[1]+10,steps=2); g.mouse.move(k[0]+90,k[1]+30,steps=3); far=at()[3]; g.mouse.up(); ck('a mark can be picked up',far>50,far); ck('and comes home by itself',until(g,f'{I}.marks[{m}].far<2',20000),at())
    ck('mouse: no errors',not er,er[:3]); b.close()

def keys(p,ck):
    b,g,er=pc(p); ready(g); g.mouse.move(5,845); g.evaluate('document.activeElement.blur()')
    for k in range(4): g.keyboard.press('Tab')
    ck('Tab: the light goes to what has the focus',until(g,f'(()=>{{const r=document.activeElement.getBoundingClientRect();return Math.hypot({I}.light[0]-r.left-r.width/2,{I}.light[1]-r.top-r.height/2)<14}})()'),g.evaluate(I+'.light'))
    g.evaluate('go("ck")'); g.wait_for_timeout(300); g.locator('#ckq').click(); n=g.evaluate(I+'.sides'); g.keyboard.type('What is a 1 2 3 moment?'); ck('typing does nothing to the background',g.evaluate(I+'.sides')==n and g.input_value('#ckq')=='What is a 1 2 3 moment?')
    g.evaluate('acMenu()'); g.wait_for_timeout(500); ck('Account menu: every line is fully there',g.evaluate('[...document.querySelectorAll("#acm button")].every(e=>getComputedStyle(e).opacity=="1")&&document.activeElement.closest("#acm")!=null')); ck('keys: no errors',not er,er[:3]); b.close()

def finger(p,ck):
    b,g,er=ctx(p,390,844,OUT); start(g,ME); ready(g); ck('phone: it is there, with fewer dots',0<g.evaluate(I+'.dots')<=34,g.evaluate(I+'.dots')); cd=g.context.new_cdp_session(g)
    y=g.evaluate('()=>{for(let y=80;y<760;y++)if([6,7].every(x=>{const e=document.elementFromPoint(x,y);return e==document.body||e==document.documentElement||e.matches("main,.pg")}))return y}'); T=lambda t,x,y:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y}] if t!='touchEnd' else []})
    g.touchscreen.tap(6,y); ck('tap: a figure is drawn',g.evaluate(I+'.sides')==3,g.evaluate(I)); g.wait_for_timeout(300)
    T('touchStart',200,500); 
    for k in range(8): T('touchMove',200-k*2,500-k*25)
    ck('a finger carries the light, also while the page scrolls',until(g,I+'.pointer>.2'),g.evaluate(I)); ck('the page still scrolls under it',until(g,'scrollY>60'),g.evaluate('scrollY')); T('touchEnd',0,0); ck('and the light goes out after it',until(g,I+'.pointer<.1'))
    for k in PAGES: g.evaluate('k=>go(k)',k); g.wait_for_timeout(120); ck(f'phone {k}: no sideways scrolling',not g.evaluate(WIDE))
    g.evaluate('theme()'); g.wait_for_timeout(400); s=g.evaluate('[...document.querySelectorAll("#ts button")].filter(e=>e.getBoundingClientRect().height<44).map(e=>e.textContent)'); ck('phone: everything in the window is at least 44 px high',not s,s); ck('finger: no errors',not er,er[:3]); b.close()

def quiet(p,ck):
    b,g,er=pc(p); ready(g); ck('a quiet moment: dots draw something by themselves',until(g,I+'.figure>.3',20000)); g.mouse.move(700,300); ck('and make way when somebody is back',until(g,I+'.figure==0',4000))
    ck('nothing starts by itself while the timer runs or a paper is answered',g.evaluate('()=>{const a=LIVE.rest();T.run=true;const b=LIVE.rest();T.run=false;go("q");const d=document.createElement("div");d.className="osc";document.getElementById("p-q").append(d);const c=LIVE.rest();d.remove();go("home");return [a,b,c]}')==[False,True,True])
    g.evaluate('()=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"))}'); ck('hidden tab: it stops',until(g,'!'+I+'.running')); g.evaluate('()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"))}'); ck('and goes on when the tab is back',until(g,I+'.running'))
    for k in range(40): g.evaluate('k=>go(k)',PAGES[k%15])
    g.evaluate('()=>{for(let i=0;i<20;i++){uiPref("bg",i%2?"on":"off")}}'); g.wait_for_timeout(200); ck('going round the site and switching it often leaves one background',g.evaluate('document.querySelectorAll("#amb").length')==1); ck('quiet: no errors',not er,er[:3]); b.close()

def still(p,ck):
    """for people who asked their device for less motion"""
    b,g,er=ctx(p,1366,850,OUT); g.emulate_media(reduced_motion='reduce'); start(g,ME); g.wait_for_timeout(600); ck('less motion: one still picture',g.evaluate(HAS) and not g.evaluate(I+'.running')); x,y=g.evaluate(SPOT); g.mouse.move(x,y,steps=3); g.mouse.click(x,y); g.mouse.dblclick(x,y); g.wait_for_timeout(200); i=g.evaluate(I)
    ck('less motion: clicks draw nothing',i['rings']==0 and i['figure']==0 and not i['says'],i); g.evaluate('go("plan")'); g.wait_for_timeout(200); q=g.locator('.pdy').nth(1).bounding_box(); g.mouse.move(q['x']+5,q['y']+5); g.mouse.move(q['x']+20,q['y']+9); g.wait_for_timeout(100); ck('less motion: nothing leans',g.evaluate('!document.querySelector(".tl")'))
    g.goto(SITE+'daily.html'); g.wait_for_timeout(300); ck('the daily puzzle: nothing starts by itself',g.evaluate('LIVE.rest()')); g.goto(SITE+'guides/index.html'); g.wait_for_timeout(400); ck('less motion: the reading pages are still and fully there',g.evaluate('!LIVE.info().running&&[...document.querySelectorAll("main>*")].every(e=>getComputedStyle(e).opacity=="1")')); ck('less motion: no errors',not er,er[:3]); b.close()

def sounds(p,ck):
    b,g,er=pc(p); ready(g); g.evaluate(TASKS); g.wait_for_timeout(500); x,y=g.evaluate(SPOT); g.mouse.click(x,y); g.locator('#p-home .td .ck').first.click(); g.wait_for_timeout(200); ck('sounds: silent until somebody wants them',g.evaluate('!LIVE.played'))
    g.evaluate(TASKS); g.evaluate('theme()'); g.wait_for_timeout(300); g.click('#ts [data-k=snd]'); g.wait_for_timeout(100); ck('sounds: switching them on is heard',g.evaluate('LIVE.played')=='ok'); g.keyboard.press('Escape'); g.wait_for_timeout(400)
    x,y=g.evaluate(SPOT); g.mouse.click(x,y); ck('sounds: the background',g.evaluate('LIVE.played')=='tap'); g.wait_for_timeout(200)
    g.locator('#p-home .td .ck').first.click(); ck('sounds: a finished task, and it passes through the background',until(g,'LIVE.played=="tick"',3000) and g.evaluate(I+'.rings')>0,g.evaluate('LIVE.played')); g.wait_for_timeout(900)
    g.locator('#p-home .td .ck').first.click(); ck('sounds: the last task of the day fills the bar',until(g,'LIVE.played=="done"',3000),g.evaluate('LIVE.played')); g.wait_for_timeout(600); g.evaluate('LIVE.played=""'); g.evaluate('go("list");go("home")'); g.wait_for_timeout(500); ck('sounds: a full bar is not celebrated again on the next visit',g.evaluate('LIVE.played')=='')
    g.goto(BASE); ready(g); ck('sounds: the choice is kept',g.evaluate('document.documentElement.dataset.snd')=='on'); ck('sounds: no errors',not er,er[:3]); b.close()

def light(p,ck):
    """cards, buttons and the header: nothing at rest, an answer under the mouse"""
    b,g,er=pc(p); ready(g); g.mouse.move(2,845); g.wait_for_timeout(600); O='(q,s)=>getComputedStyle(document.querySelector(q),s).opacity'
    ck('at rest: no light on cards or the header',all(g.evaluate(f'()=>({O})("{q}","{s}")')=='0' for q,s in (('#p-home .card','::before'),('#p-home .card','::after'),('header','::after'))))
    q=g.locator('#p-home .card').first.bounding_box(); g.mouse.move(q['x']+300,q['y']+40); g.mouse.move(q['x']+320,q['y']+40,steps=3); ck('card: the light is where the mouse is',until(g,f'getComputedStyle(document.querySelector("#p-home .card"),"::before").opacity=="1"&&Math.abs(parseInt(document.querySelector("#p-home .card").style.getPropertyValue("--mx"))-320)<3'))
    g.mouse.move(640,60,steps=3); ck('header: so is its line',until(g,'getComputedStyle(document.querySelector("header"),"::after").opacity=="1"&&document.querySelector("header").style.getPropertyValue("--hx")=="640px"'))
    g.evaluate('go("plan")'); g.wait_for_timeout(500); d=g.locator('.pdy').nth(2).bounding_box(); g.mouse.move(d['x']+10,d['y']+10); g.mouse.move(d['x']+14,d['y']+14,steps=3); ck('planner day: it leans a little',until(g,'/rotateX/.test((document.querySelector(".tl")||{style:{}}).style.transform)')); g.mouse.move(3,845); ck('and lies flat again',until(g,'!document.querySelector(".tl,.tlb")&&[...document.querySelectorAll(".pdy")].every(e=>!e.style.transform)'))
    g.evaluate('uiPref("tilt","off")'); g.mouse.move(d['x']+14,d['y']+14,steps=3); g.wait_for_timeout(200); ck('Card highlight off: no lean and no light',g.evaluate('!document.querySelector(".tl")&&getComputedStyle(document.querySelector("#p-plan .card"),"::before").display=="none"')); g.mouse.move(3,845)
    g.evaluate('go("q")'); g.wait_for_timeout(300); ck('Practice: the marks lean to the subject',g.evaluate('SUBS[QS]==LIVE.info().topic')); g.evaluate('qSub(SUBS.indexOf("Biology"))'); ck('and follow it',g.evaluate(I+'.topic')=='Biology'); n=g.evaluate(I+'.marks.map(m=>m.n)'); ck('no mark is there twice',len(n)==len(set(n)),n); g.evaluate('go("home")'); ck('Home: a mix again',g.evaluate(I+'.topic')=='')
    ck('light: no errors',not er,er[:3]); b.close()

def everywhere(p,ck):
    b,g,er=ctx(p,1366,850,OUT); g.goto(BASE); ready(g); ck('first screen: the background is inside it, behind the card',g.evaluate('document.getElementById("amb").parentNode.id=="boot"&&!!document.elementFromPoint(430,300).closest(".bwrap")'))
    start(g,ME); ready(g); ck('then it moves to the page',g.evaluate('document.getElementById("amb").parentNode==document.body&&document.querySelectorAll("#amb").length==1'))
    for f in ('about','privacy','terms','404','daily','paper','challenge','guides/index','guides/answer-checker','guides/best-of-5-calculator','guides/icse-2027-timetable','guides/icse-revision-plan','guides/learn-from-lost-marks','guides/practice-papers','guides/study-planner','guides/syllabus-checklist'):
        g.goto(SITE+f+'.html'); ok=ready(g); i=g.evaluate('()=>{const a=document.querySelectorAll("#amb");return [a.length,a[0]&&a[0].getAttribute("aria-hidden"),a[0]&&getComputedStyle(a[0]).pointerEvents,document.documentElement.scrollWidth>innerWidth+1]}'); ck(f'{f}: the same background, out of the way',ok and i==[1,'true','none',False],i)
    ck('short reading page: no line at the top',True if g.evaluate('document.documentElement.scrollHeight>innerHeight*1.7') else g.evaluate('document.getElementById("rdl").hidden')); g.goto(SITE+'privacy.html'); ready(g); g.evaluate('scrollTo(0,document.documentElement.scrollHeight)'); ck('long reading page: the line at the top is full at the end',until(g,'(()=>{const r=document.getElementById("rdl").getBoundingClientRect();return r.width>innerWidth*.98})()'),g.evaluate('document.getElementById("rdl").getBoundingClientRect().width')); g.wait_for_timeout(600); ck('reading pages: everything is fully there once it is on the screen',g.evaluate('[...document.querySelectorAll("main>*")].every(e=>getComputedStyle(e).opacity=="1"&&!e.getAnimations().length)'))
    g.emulate_media(media='print'); ck('paper: nothing of it is printed',g.evaluate('getComputedStyle(document.getElementById("amb")).display=="none"&&[...document.querySelectorAll("main>*")].every(e=>getComputedStyle(e).opacity=="1")')); ck('everywhere: no errors',not er,er[:3]); b.close()

def without(p,ck):
    """it is only decoration: when its file cannot load, everything else works"""
    b,g,er=ctx(p,1100,850,OUT); g.route('**/alive.js*',lambda r:r.abort()); start(g,ME); g.evaluate(TASKS); g.wait_for_timeout(600); ck('without the file: no background',g.evaluate('!window.LIVE&&!document.getElementById("amb")')); g.locator('#p-home .td .ck').first.click(); g.wait_for_timeout(300); ck('without the file: ticking works',g.evaluate('S.tasks.filter(t=>t.d).length')==1)
    g.evaluate('theme()'); g.wait_for_timeout(300); g.click('#ts [data-bg=low]'); ck('without the file: the choice is still kept',g.evaluate(UI+'.lvl')=='low'); g.goto(SITE+'daily.html'); g.wait_for_timeout(500); ck('without the file: the puzzle works',g.locator('#os label').count()>=3); bad=[e for e in er if 'ERR_FAILED' not in e]; ck('without the file: no other errors',not bad,bad[:3]); b.close()

if __name__=='__main__': main([(f,()) for f in (quiet,choices,mouse,finger,sounds,everywhere,light,older,still,keys,without)])
