"""Stage 1, step 0: the simpler first look. First screen, first visit, tabs, Home, Practice, old names, old data."""
import concurrent.futures as cf, json, re
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8766/index.html'; CH='/usr/bin/google-chrome'
USER={"id":"11111111-1111-1111-1111-111111111111","email":"kid@example.com","user_metadata":{"username":"student1234"}}
SESS={"access_token":"AAA","refresh_token":"RRR","expires_in":3600,"token_type":"bearer","user":USER}
CORS={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"}
LOCAL='''()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y",e:"a@b.co"}}));localStorage.setItem("icse_cur","tester")}'''
# what a student who used the site before this change has on the device
OLD={"ch":{"Physics":["Force","My own chapter"]},"cats":["Study","Notes","PYQs","Revision"],"ex":{"Physics":"2027-03-08"},"done":{"Physics|Force|Study":True},"tasks":[{"id":"t1","s":"Physics","c":"Force","k":"Study","m":30,"date":"2026-01-05","d":0}],
 "conf":{"Physics|Force":1},"log":{"2026-01-05":45},"hist":[],"leaks":[{"d":"2026-01-05","s":"Physics","c":"Force","m":3,"r":"Missing units","n":"old note"}],"mocks":[{"n":"Old pre-board","d":"2026-01-06","m":{"Physics":71}}],"marks":{"Physics":"77"},"bft":"90","subs":["Physics","Mathematics"]}

def day(n):
    return f'''new Date(Date.now()+198e5+{n}*864e5).toISOString().slice(0,10)'''

def ctx(p,w,h,out,theme=None,challenges=None):
    b=p.chromium.launch(executable_path=CH,args=['--no-sandbox'])
    c=b.new_context(viewport={'width':w,'height':h},has_touch=w<700,is_mobile=w<700,accept_downloads=True); g=c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e))); g.on('console',lambda m:er.append('console: '+m.text) if m.type=='error' else None)
    def handle(route,req):
        if req.method=='OPTIONS': return route.fulfill(status=204,headers=CORS)
        u=req.url; H={**CORS,'content-type':'application/json'}
        body='{}'
        if 'username_available' in u: body='true'
        elif '/auth/v1/signup' in u or '/auth/v1/token' in u: body=json.dumps(SESS)
        elif '/auth/v1/user' in u: body=json.dumps(USER)
        elif '/rest/v1/user_data' in u: body='[]'
        elif '/rest/v1/challenges' in u: body=json.dumps(challenges or [])
        elif '/rpc/ping' in u: body='false'
        elif 'challenge_next' in u: body='[]'
        return route.fulfill(status=200,headers=H,body=body)
    g.route('**/*supabase.co/**',handle); g.route('**/_vercel/**',lambda r:r.fulfill(status=200,headers={'content-type':'application/javascript'},body=''))
    if theme: c.add_init_script(f'if(!localStorage.getItem("icse_ui"))localStorage.setItem("icse_ui",JSON.stringify({{theme:"{theme}"}}))')
    return b,g,er
def start(g,data=None,extra=''):
    g.goto(BASE); g.evaluate(LOCAL)
    if data is not None: g.evaluate('d=>localStorage.setItem("icse10:tester",JSON.stringify(d))',data)
    if extra: g.evaluate(extra)
    g.goto(BASE); g.wait_for_timeout(1300)
PAGES='home list plan q more ck a lk ml ia bf timer ch acc'.split()
# buttons that look like the main one, counted by the colour the student sees
MAIN='''()=>{const a=document.createElement("button");a.className="p";a.textContent="x";document.body.append(a);const c=getComputedStyle(a).backgroundColor;a.remove();const top=[...document.querySelectorAll(".pbox")].find(e=>e.getClientRects().length)||document.getElementById("boot")||document;
 return [...top.querySelectorAll("button,a")].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!="hidden"&&getComputedStyle(e).backgroundColor==c&&e.textContent.trim()).map(e=>e.textContent.trim())}'''
SMALL='''()=>{const o=[];document.querySelectorAll("main button,main a,main select,main summary,header button,#dock button").forEach(e=>{if(e.closest("footer,.out,p"))return;const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility=="hidden")return;const b=getComputedStyle(e,"::after");const ex=Math.max(0,b.content!="none"&&b.position=="absolute"?parseFloat(b.height)||0:0);if(Math.max(r.height,ex)<43.5)o.push((e.id||e.textContent.trim().slice(0,24)||e.getAttribute("aria-label"))+" "+Math.round(r.height))});return o}'''
TINY='''()=>{const o=new Set(),w=document.createTreeWalker(document.querySelector(".pg.on"),4);let n;while(n=w.nextNode()){const t=n.textContent.trim(),e=n.parentElement;if(t.length<2||!e.getClientRects().length||e.closest("svg,.katex"))continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f<12)o.add(t.slice(0,24)+" "+f)}return [...o]}'''

def first(p,out):
    """a new student: first screen to a paper"""
    R=[]; ck=lambda n,ok,i='':R.append((n,bool(ok),i))
    for w,h,nm in ((360,780,'phone'),(1280,800,'computer')):
        b,g,er=ctx(p,w,h,out); taps=[0]
        def tap(s): taps[0]+=1; g.click(s)
        g.goto(BASE); g.wait_for_timeout(700); t=g.inner_text('#boot')
        ck(f'{nm}: first screen says what the site is','Free study planner and practice papers for ICSE Class 10' in t,t[:200])
        ck(f'{nm}: no loading log or joke lines',not re.search(r'readiness|who gave you|warning|loading|\[ ?ok',t,re.I),t[:300])
        ck(f'{nm}: three short points, then Sign up and Sign in',g.locator('.bpt li').count()==3 and g.locator('#boot button').all_inner_texts()==['Sign up','Sign in'],g.locator('#boot button').all_inner_texts())
        ck(f'{nm}: first screen has one highlighted button',g.evaluate(MAIN)==['Sign up'],g.evaluate(MAIN))
        ck(f'{nm}: no guest way in',not re.search(r'guest|without an account|try it',t,re.I))
        tap('#boot button:has-text("Sign up")'); g.fill('#am','kid@example.com'); g.fill('#ap','longpassword1'); tap('#ag'); tap('#aok'); g.wait_for_selector('#sd')
        ck(f'{nm}: first visit asks only for the subjects',g.locator('#sd h2').inner_text()=='Which subjects do you take?' and g.locator('.pbox:visible').count()==1)
        g.wait_for_timeout(400); tap('#sdb'); g.wait_for_timeout(700)
        ck(f'{nm}: then straight to Home, nothing on top',g.evaluate('cur')=='home' and g.locator('.pbox:visible').count()==0)
        tap('#nxt button.p'); g.wait_for_function('document.querySelector("#qo .md")',timeout=8000); g.wait_for_timeout(500)
        q=g.inner_text('#qo'); ck(f'{nm}: a practice paper in {taps[0]} taps, nothing typed after sign-up',taps[0]<=5 and 'Question 1' in q and 'Mathematics' in q,(taps[0],q[:80]))
        ck(f'{nm}: the paper is on screen',g.evaluate('document.getElementById("qo").getBoundingClientRect().top<innerHeight*.7'))
        ck(f'{nm}: Answers are one tap away',g.locator('#qkb').inner_text().strip()=='Show the answers')
        ck(f'{nm}: no errors on the way',not er,er[:3]); b.close()
    return R

def pages(p,out,w,h,theme):
    """every page: one highlighted button, no sideways scroll, tap size, readable text"""
    R=[]; nm=f'{"phone" if w<700 else "computer"} {theme or "dark"}'; ck=lambda n,ok,i='':R.append((f'{nm}: {n}',bool(ok),i))
    b,g,er=ctx(p,w,h,out,theme); start(g)
    many={}; wide=[]; low={}; tiny={}; off=[]
    for k in PAGES:
        g.evaluate(f'go("{k}")'); g.wait_for_timeout(420)
        m=g.evaluate(MAIN); 
        if len(m)!=(0 if k in ('list','more','ia','bf') else 1): many[k]=m
        if g.evaluate('document.documentElement.scrollWidth>innerWidth+1'): wide.append(k)
        if g.evaluate('scrollY')>2: off.append(k)
        if w<700:
            s=g.evaluate(SMALL); low.update({k:s} if s else {})
        s=g.evaluate(TINY); tiny.update({k:s} if s else {})
    ck('one highlighted button on every page that has a main action, none elsewhere',not many,many); ck('no sideways scrolling',not wide,wide); ck('every page opens at its top',not off,off); ck('no text under 12 px',not tiny,tiny)
    if w<700: ck('everything to tap is at least 44 px high',not low,low)
    ck('five tabs',g.evaluate('[...document.querySelectorAll("#nav button")].map(e=>e.textContent)')==['Home','Checklist','Planner','Practice','More'] )
    if w<700: ck('the same five in the bottom bar',[x.strip() for x in g.locator('.dkp button').all_inner_texts()]==['Home','Checklist','Planner','Practice','More'],g.locator('.dkp button').all_inner_texts())
    g.evaluate('go("more")'); g.wait_for_timeout(300)
    ck('More lists each tool with one line',[x.split('\n')[0] for x in g.locator('#mol .mr:visible').all_inner_texts()]==['Check my answer','Get answers for a paper','My test marks','Where I lose marks','Projects and practicals','Best of 5 percentage','Study timer','Boss challenge'],g.locator('#mol .mr:visible').all_inner_texts())
    g.click('#mol .mr:has-text("Study timer")'); g.wait_for_timeout(300); ck('a line in More opens its tool',g.evaluate('cur')=='timer')
    g.evaluate('go("home")'); g.wait_for_timeout(300); H=g.inner_text('#p-home')
    ck('Home: next step, next exam, tasks, in that order',0<=H.find('Do this next')<H.find('Next exam')<H.find('Today’s tasks')<H.find('See my progress'),H[:300])
    ck('Home: progress is closed and there are no zeros',not g.evaluate('document.getElementById("prg").open') and not re.search(r'(^|\s)0(%| min| of|/)',H),H[:400])
    ck('Home: one button in "Do this next"',g.locator('#nxt button').count()==1)
    g.click('#acb'); g.wait_for_timeout(250); A=g.inner_text('#acm')
    ck('account menu holds the account tools',all(x in A for x in ('My subjects','My account and backup','Sign out')),A); g.keyboard.press('Escape')
    ck('Escape closes the account menu',not g.locator('#acm').is_visible())
    ck('no errors on any page',not er,er[:3]); b.close(); return R

def names(p,out,w,h):
    """old names in search, old links, number keys, the AI key"""
    R=[]; nm='phone' if w<700 else 'computer'; ck=lambda n,ok,i='':R.append((f'{nm}: {n}',bool(ok),i))
    b,g,er=ctx(p,w,h,out); start(g)
    ck('no key icon and no key in the account menu before an AI tool is used',g.evaluate('(()=>{acMenu();const t=document.getElementById("acm").innerText;acShut();return !/key/i.test(t)&&!/🔑/.test(document.querySelector("header").innerText)})()'))
    want={'answer check':'ck','answer key':'a','mock records':'lk','mark-leak tracker':'ml','leak':'ml','projects':'ia','best of 5':'bf','timer':'timer','challenge':'ch','check my answer':'ck','my test marks':'lk','backup':'acc','exam timetable':'home',**({'trigonometry':'list'} if w<700 else {})}
    bad={}
    for q,k in want.items():
        g.evaluate('go("plan")'); g.wait_for_timeout(120)
        if w<700:
            g.click('#dock .dks'); g.wait_for_timeout(350); g.locator('#dock input').fill(q); g.wait_for_timeout(250); g.keyboard.press('Enter')
        else:
            g.keyboard.press('Control+k'); g.wait_for_timeout(150); g.keyboard.type(q); g.wait_for_timeout(150); g.keyboard.press('Enter')
        g.wait_for_timeout(450); c=g.evaluate('cur')
        if c!=k: bad[q]=c
        g.keyboard.press('Escape')
    ck('old and new names both find each tool',not bad,bad)
    bad={}
    for k in ('lk','ck','a','timer','bf','ia','plan','list','q','ch'):
        g.goto('about:blank'); g.goto(BASE+'#'+k); g.wait_for_timeout(650)
        if g.evaluate('cur')!=k: bad[k]=g.evaluate('cur')
    ck('old links still open the right page',not bad,bad)
    if w>700:
        g.evaluate('go("home")'); r=[]
        for n in '234561': g.keyboard.press(n); g.wait_for_timeout(150); r.append(g.evaluate('cur'))
        ck('number keys open the same pages as before',r==['list','plan','timer','q','a','home'],r)
        g.evaluate('go("home")'); g.keyboard.press('Tab'); seen=set()
        for _ in range(26): seen.add(g.evaluate('(document.activeElement.innerText||document.activeElement.ariaLabel||"").trim().split("\\n")[0]')); g.keyboard.press('Tab')
        ck('Home works with the Tab key',{'More','Account','Make my first paper','Plan my day','See my progress'}<=seen,sorted(seen))
    g.evaluate('go("ck")'); g.wait_for_timeout(500); G=g.inner_text('#p-ck .keygate')
    ck('an AI tool explains the key when opened, with a way without one','free AI key' in G and 'optional' in G and 'without a key' in G,G)
    g.click('#p-ck .keygate button:has-text("without a key")'); g.wait_for_timeout(1500); ck('that way makes a paper',g.evaluate('cur')=='q' and 'Question 1' in g.inner_text('#qo'))
    ck('no errors',not er,er[:3]); b.close(); return R

def practice(p,out):
    R=[]; ck=lambda n,ok,i='':R.append((n,bool(ok),i))
    b,g,er=ctx(p,360,780,out); start(g); g.evaluate('go("q")'); g.wait_for_timeout(700)
    v=g.evaluate('''()=>({o:document.getElementById("qop").open,b:[...document.querySelectorAll("#p-q .fg button")].filter(e=>e.offsetParent).map(e=>e.textContent),src:QSRC,s:SUBS[QS]})''')
    ck('Practice: options closed, one button, no AI, a subject already picked',v=={'o':False,'b':['Make my paper'],'src':'i','s':'Mathematics'},v)
    ck('Practice: the main button is in view without scrolling',g.evaluate('(()=>{const r=[...document.querySelectorAll("#p-q .fg button.p")].find(e=>e.offsetParent).getBoundingClientRect(),d=document.querySelector("#dock .dkp").getBoundingClientRect();return r.top>0&&r.bottom<=d.top+1})()'))
    g.click('#p-q .chip:has-text("Chemistry")'); g.wait_for_timeout(200); g.click('#p-q .chip:has-text("Mole Concept")'); g.wait_for_timeout(200)
    ck('Practice: the line above the button says what will be made','Chemistry' in g.inner_text('#qsum') and 'Mole Concept' in g.inner_text('#qsum'),g.inner_text('#qsum'))
    g.click('#p-q .fg button.p:visible'); g.wait_for_timeout(1500); q=g.inner_text('#qo'); ck('Practice: makes that paper','Chemistry' in q and 'Mole Concept' in q,q[:160])
    g.evaluate('go("home");go("q");document.getElementById("qop").open=true'); g.click('#qt button:has-text("Chapterwise")'); g.evaluate('qSub(0)'); g.wait_for_timeout(200); n=g.evaluate('document.getElementById("qo").dataset.raw'); g.click('#p-q .fg button.p:visible'); g.wait_for_timeout(500)
    ck('Practice: a chapter test still asks for a chapter',g.evaluate('document.getElementById("qo").dataset.raw')==n and 'Pick at least one' in g.inner_text('#p-q'))
    # the list of chapters the no-AI papers leave out must match the question files
    d=g.evaluate('''async()=>{const o={};for(const s of QGEN.subjects()){await QGEN.load(s);for(const c of SYL[s].split("|")){QGEN.setUser("probe");const v=QGEN.build({sub:s,mode:"c",chaps:c.replace(/,/g,""),marks:10,diff:1,qm:"q"}),can=v.ok&&(v.chaps||[]).length==1&&v.chaps[0]==c;if(can!=!!noAI(s,c))o[s+"|"+c]=[can,!!noAI(s,c),v.chaps||v.why]}}return o}''')
    ck('Practice: suggestions only offer chapters that work without AI',not {k:x for k,x in d.items() if x[1]},d)
    ck('Practice: no errors',not er,er[:3]); b.close(); return R

def olddata(p,out):
    R=[]; ck=lambda n,ok,i='':R.append((n,bool(ok),i))
    see='''()=>({l:S.leaks.length&&S.leaks[0].n,m:S.mocks[0].n,mk:S.marks.Physics,ch:S.ch.Physics.includes("My own chapter"),dn:!!S.done["Physics|Force|Study"],w:S.conf["Physics|Force"],lg:S.log["2026-01-05"],su:S.subs.join(),t:S.tasks.some(x=>x.id=="t1")})'''
    full={'l':'old note','m':'Old pre-board','mk':'77','ch':True,'dn':True,'w':1,'lg':45,'su':'Physics,Mathematics','t':True}
    b,g,er=ctx(p,1280,800,out); start(g,OLD,'localStorage.setItem("icse_ui",JSON.stringify({theme:"aurora",bg:"full"}))')
    ck('old save: everything is still there',g.evaluate(see)==full,g.evaluate(see))
    ck('old save: a chosen background is kept',g.evaluate('JSON.parse(localStorage.getItem("icse_ui")).bg')=='full')
    g.evaluate('go("ml")'); g.wait_for_timeout(300); ck('old save: lost marks show in the new page','Missing units' in g.inner_text('#p-ml'))
    g.evaluate('go("lk")'); g.wait_for_timeout(300); ck('old save: mock marks show in My test marks','Old pre-board' in g.evaluate('document.getElementById("p-lk").innerHTML'))
    ck('old save: not asked for subjects again',g.locator('#sd').count()==0); ck('old save: no errors',not er,er[:3]); b.close()
    b,g,er=ctx(p,360,780,out); start(g)
    ck('new student: calm background',g.evaluate('document.documentElement.dataset.bg||document.documentElement.dataset.amb||(JSON.parse(localStorage.getItem("icse_ui")||"{}").bg)||"calm"')=='calm')
    g.evaluate('go("acc")'); g.wait_for_timeout(400)
    with g.expect_file_chooser() as f: g.click('button:has-text("Open a backup")')
    f.value.set_files({'name':'old.json','mimeType':'application/json','buffer':json.dumps({'v':1,'user':'x','data':OLD}).encode()}); g.wait_for_timeout(900)
    ck('old backup file opens with everything in it',g.evaluate(see)==full,g.evaluate(see))
    for k in PAGES: g.evaluate(f'go("{k}")'); g.wait_for_timeout(120)
    ck('old backup: every page opens without errors',not er,er[:3]); b.close(); return R

def boss(p,out):
    """the daily boss challenge keeps working, as one small link on Home and a line in More"""
    R=[]; ck=lambda n,ok,i='':R.append((n,bool(ok),i))
    import datetime as dt
    d=(dt.datetime.now(dt.timezone.utc)+dt.timedelta(hours=5,minutes=30)).strftime('%Y-%m-%d'); rows=[{'id':i,'day':d,'sub':s,'chaps':'Force','mins':40,'marks':20} for i,s in ((1,'Physics'),(2,'Biology'))]
    b,g,er=ctx(p,360,780,out,None,rows); g.goto(BASE); g.wait_for_timeout(600); g.click('#boot button:has-text("Sign up")'); g.fill('#am','kid@example.com'); g.fill('#ap','longpassword1'); g.click('#ag'); g.click('#aok'); g.wait_for_selector('#sd'); g.wait_for_timeout(400); g.click('#sdb'); g.wait_for_timeout(900)
    t=g.inner_text('#dcc'); H=g.inner_text('#p-home'); ck('boss challenge: one small link on Home, below the tasks','Today: Physics or Biology' in t and g.locator('#dcc button').count()==1 and H.find('Boss challenge')>H.find('Today’s tasks'),t)
    ck('boss challenge: Home still has one highlighted button',len(g.evaluate(MAIN))==1,g.evaluate(MAIN))
    g.click('#dcc button'); g.wait_for_timeout(500); ck('boss challenge: the link opens the page with both papers',g.evaluate('cur')=='ch' and g.locator('#dcb .dcr').count()==2)
    g.mouse.move(2,300); g.wait_for_timeout(300); ck('boss challenge: one highlighted button there',len(g.evaluate(MAIN))==1,g.evaluate(MAIN)); ck('boss challenge: no errors',not er,er[:3]); b.close(); return R

JOBS=[(first,()),(pages,(360,780,None)),(pages,(1280,800,None)),(pages,(360,780,'light')),(names,(360,780)),(names,(1280,800)),(practice,()),(olddata,()),(boss,())]
def run(j):
    f,a=j
    with sync_playwright() as p:
        try: return f(p,'/tmp/',*a)
        except Exception as e: return [(f'{f.__name__}{a} ran to the end',False,str(e)[:300])]
bad=0
with cf.ThreadPoolExecutor(4) as ex:
    for R in ex.map(run,JOBS):
        for n,ok,i in R: bad+=not ok; print(('PASS ' if ok else 'FAIL ')+n+('' if ok else ' | '+str(i)),flush=True)
print('FAILED',bad)
