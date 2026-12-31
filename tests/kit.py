"""What the Stage 1 tests share: a pretend student, a browser with no real servers, and the checks every page must pass.
run.py says where the site copy, Chrome and the output folder are."""
import concurrent.futures as cf, json, os, traceback
from playwright.sync_api import sync_playwright
SITE=os.environ.get('ICSE_BASE','http://127.0.0.1:8766/'); BASE=SITE+'index.html'; CH=os.environ.get('ICSE_CHROME','/usr/bin/google-chrome'); OUT=os.environ.get('ICSE_SHOTS','/tmp/')
USER={"id":"11111111-1111-1111-1111-111111111111","email":"kid@example.com","user_metadata":{"username":"student1234"}}
SESS={"access_token":"AAA","refresh_token":"RRR","expires_in":3600,"token_type":"bearer","user":USER}
CORS={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"}
LOCAL='''()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y",e:"a@b.co"}}));localStorage.setItem("icse_cur","tester");localStorage.setItem("icse_tc:tester",'{"off":1}')}'''
# (the cards before a paper are switched off here, so that each test looks at one thing; s5_traps.py switches them on)
# what a student who used the site before this change has on the device
OLD={"ch":{"Physics":["Force","My own chapter"]},"cats":["Study","Notes","PYQs","Revision"],"ex":{"Physics":"2027-03-08"},"done":{"Physics|Force|Study":True},"tasks":[{"id":"t1","s":"Physics","c":"Force","k":"Study","m":30,"date":"2026-01-05","d":0}],
 "conf":{"Physics|Force":1},"log":{"2026-01-05":45},"hist":[],"leaks":[{"d":"2026-01-05","s":"Physics","c":"Force","m":3,"r":"Missing units","n":"old note"}],"mocks":[{"n":"Old pre-board","d":"2026-01-06","m":{"Physics":71}}],"marks":{"Physics":"77"},"bft":"90","subs":["Physics","Mathematics"]}

def day(n):
    """n days from today in India, as JavaScript"""
    return f'''new Date(Date.now()+198e5+{n}*864e5).toISOString().slice(0,10)'''

# A fixed sleep is too short on a busy computer. This waits until the page itself is at rest, however long that takes there:
# the time asked for has passed by the page's own clock (so every timer the app set before it has run), no file is still on its way,
# no animation with an end is still moving, and two frames have been drawn. What never ends (a request nobody answers) stops holding it up after 6 seconds.
REST='''async n=>{await new Promise(r=>setTimeout(r,n));const t=performance.now(),busy=()=>document.readyState!="complete"||document.getAnimations().some(a=>a.playState=="running"&&a.effect&&isFinite(a.effect.getComputedTiming().endTime));
 while(busy()&&performance.now()-t<6000)await new Promise(r=>setTimeout(r,30));await new Promise(r=>{const e=setTimeout(r,300);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(e);r()}))})}'''
def rest(g):
    """gives this page the wait above under the old name, g.wait_for_timeout"""
    old=g.wait_for_timeout; out=set()
    g.on('request',lambda r:out.add(r)); g.on('requestfinished',lambda r:out.discard(r)); g.on('requestfailed',lambda r:out.discard(r))
    def wait(ms):
        for k in range(3):
            try: g.evaluate(REST,ms); break
            except Exception as e:  # the page was opened again meanwhile: wait on the new one
                if 'context was destroyed' not in str(e) and 'navigat' not in str(e): raise
        for k in range(120):
            if not out: break
            old(50)
        else: out.clear()
    g.wait_for_timeout=wait

# Undo goes away after 7 seconds. A busy computer can need longer than that for one click, so in the tests it stays for a minute.
KEEPUNDO='{const t=window.setTimeout;window.setTimeout=(f,m,...a)=>t(f,m===7000&&f&&f.name=="end"?60000:m,...a)}'

def ctx(p,w,h,out,theme=None,challenges=None):
    b=p.chromium.launch(executable_path=CH,args=['--no-sandbox','--host-resolver-rules=MAP *.supabase.co ~NOTFOUND, MAP *.googleapis.com ~NOTFOUND'])
    c=b.new_context(viewport={'width':w,'height':h},has_touch=w<700,is_mobile=w<700,accept_downloads=True); g=c.new_page(); er=[]; g.set_default_timeout(30000); g.set_default_navigation_timeout(60000); rest(g); g.add_init_script(KEEPUNDO)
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
PAGES='home list plan q more ck a lk ml ia bf pr timer ch acc'.split()
# buttons that look like the main one, counted by the colour the student sees
MAIN='''()=>{const a=document.createElement("button");a.className="p";a.textContent="x";document.body.append(a);const c=getComputedStyle(a).backgroundColor;a.remove();const top=[...document.querySelectorAll(".pbox")].find(e=>e.getClientRects().length)||document.getElementById("boot")||document;
 return [...top.querySelectorAll("button,a")].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!="hidden"&&getComputedStyle(e).backgroundColor==c&&e.textContent.trim()).map(e=>e.textContent.trim())}'''
SMALL='''()=>{const o=[];document.querySelectorAll("main button,main a,main select,main summary,header button,#dock button").forEach(e=>{if(e.closest("footer,.out,p"))return;const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility=="hidden")return;const b=getComputedStyle(e,"::after");const ex=Math.max(0,b.content!="none"&&b.position=="absolute"?parseFloat(b.height)||0:0);if(Math.max(r.height,ex)<43.5)o.push((e.id||e.textContent.trim().slice(0,24)||e.getAttribute("aria-label"))+" "+Math.round(r.height))});return o}'''
TINY='''()=>{const o=new Set(),w=document.createTreeWalker(document.querySelector(".pg.on"),4);let n;while(n=w.nextNode()){const t=n.textContent.trim(),e=n.parentElement;if(t.length<2||!e.getClientRects().length||e.closest("svg,.katex"))continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f<12)o.add(t.slice(0,24)+" "+f)}return [...o]}'''
WIDE='document.documentElement.scrollWidth>innerWidth+1'

def look(g,ck,phone,main=1,where=''):
    """the checks every screen must pass, as it stands now"""
    w=where and where+': '
    g.mouse.move(1,1); g.wait_for_timeout(260); m=g.evaluate(MAIN)
    ck(w+('one highlighted button' if main==1 else f'{main} highlighted buttons'),len(m)==main,m); ck(w+'no sideways scrolling',not g.evaluate(WIDE)); t=g.evaluate(TINY); ck(w+'no text under 12 px',not t,t)
    if phone: s=g.evaluate(SMALL); ck(w+'everything to tap is at least 44 px high',not s,s)

def importold(g,data=None):
    """open an old backup file the way a student does"""
    g.evaluate('go("acc")'); g.wait_for_timeout(400)
    with g.expect_file_chooser() as f: g.click('button:has-text("Open a backup")')
    f.value.set_files({'name':'old.json','mimeType':'application/json','buffer':json.dumps({'v':1,'user':'x','data':data or OLD}).encode()}); g.wait_for_timeout(900)
SEE='''()=>S.leaks.length&&S.leaks[0].n=="old note"&&S.mocks[0].n=="Old pre-board"&&S.marks.Physics=="77"&&S.ch.Physics.includes("My own chapter")&&!!S.done["Physics|Force|Study"]&&S.conf["Physics|Force"]==1&&S.log["2026-01-05"]==45&&S.tasks.some(x=>x.id=="t1")'''

def search(g,phone,q,enter=True):
    if phone: g.click('#dock .dks'); g.wait_for_timeout(350); g.locator('#dock input').fill(q)
    else: g.keyboard.press('Control+k'); g.wait_for_timeout(150); g.keyboard.type(q)
    g.wait_for_timeout(250)
    if enter: g.keyboard.press('Enter'); g.wait_for_timeout(450)

def fakeai(g,answer):
    """a pretend Google AI. answer(prompt) gives the text, or None when the free limit is used up. Returns the list of prompts it was sent"""
    got=[]
    def h(route,req):
        if req.method=='OPTIONS': return route.fulfill(status=204,headers=CORS)
        p=' '.join(x.get('text','') for c in json.loads(req.post_data or '{}').get('contents',[]) for x in c.get('parts',[])); got.append(p); t=answer(p)
        if t is None: return route.fulfill(status=429,headers={**CORS,'content-type':'application/json'},body='{"error":{"code":429,"message":"You exceeded your current quota per day","status":"RESOURCE_EXHAUSTED"}}')
        j=json.dumps({'candidates':[{'content':{'parts':[{'text':t}]},'finishReason':'STOP'}]})
        return route.fulfill(status=200,headers={**CORS,'content-type':'text/event-stream' if 'stream' in req.url else 'application/json'},body='data: '+j+'\r\n\r\n' if 'stream' in req.url else j)
    g.route('**/generativelanguage.googleapis.com/**',h); return got

def main(jobs,many=4):
    """run each job in its own browser, a few at a time, and print what passed"""
    many=min(many,int(os.environ.get('ICSE_MANY') or 4))
    def run(j):
        f,a=j; R=[]
        with sync_playwright() as p:
            try: f(p,lambda n,ok,i='':R.append((n,bool(ok),i)),*a)
            except Exception as e: at=[x for x in traceback.extract_tb(e.__traceback__) if '<' not in x.filename and 'playwright' not in x.filename and 'kit' not in x.filename]; R.append((f'{f.__name__}{a} ran to the end',False,f'line {[x.lineno for x in at]} '+str(e)[:400].replace('\n',' ')))
        return R
    bad=0
    with cf.ThreadPoolExecutor(many) as ex:
        for R in ex.map(run,jobs):
            for n,ok,i in R: bad+=not ok; print(('PASS ' if ok else 'FAIL ')+n+('' if ok else ' | '+str(i)),flush=True)
    print('FAILED',bad)
