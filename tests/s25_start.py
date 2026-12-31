"""Starting up when a file cannot load, and signing out with or without leaving work on the device."""
from kit import *
from cloudkit import Cloud,SIGNED
ROOT=os.environ.get("ICSE_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEED=['cloud.js','figs.js','learn.js','bf5.js','qgen.js']; CARD='#nst'
DATA={'subs':['Physics','Chemistry'],'log':{'2026-01-05':45},'conf':{'Physics|Force':1}}
def opened(g): return g.evaluate('(()=>{const b=document.getElementById("boot");return !!(b&&b.getClientRects().length&&document.querySelector("#bc button"))||!!(typeof S!="undefined"&&document.querySelector("#nxt")&&document.querySelector("#nxt").textContent.trim())})()')
def sess(g,on): g.evaluate('localStorage.clear();sessionStorage.clear()'); on and (g.evaluate(LOCAL),g.evaluate('d=>localStorage.setItem("icse10:tester",JSON.stringify(d))',DATA))

def blocked(p,ck,on,w,h,theme):
    b,g,er=ctx(p,w,h,OUT,theme); n=('signed in' if on else 'signed out')+': '; stop=[None]; how=['abort']
    def r(route,q):
        f=q.url.split('/')[-1].split('?')[0]
        if f!=stop[0]: return route.fallback()
        if how[0]=='abort': return route.abort()
        if how[0]=='404': return route.fulfill(status=404,body='no')
        t=open(os.path.join(ROOT,f),encoding='utf8').read(); return route.fulfill(status=200,headers={'content-type':'application/javascript'},body=t[:len(t)//2])
    g.route('**/*.js*',r); g.goto(BASE); sess(g,on)
    for f in NEED:
        for how[0] in ('abort','404','half'):
            stop[0]=f; g.goto(BASE); g.wait_for_timeout(500); c=g.query_selector(CARD); t=c.inner_text() if c else ''; ck(f'{n}without {f} ({how[0]}) a message says so','did not load fully' in t and 'Check your internet, then try again' in t and g.is_visible(CARD+' button'),t or g.inner_text('body')[:80])
        ck(n+f+': the button is ready, and Tab stays on it',g.evaluate('document.activeElement.id')=='nsb'); g.keyboard.press('Tab'); ck(n+f+': still on it',g.evaluate('document.activeElement.id')=='nsb')
        if f=='figs.js': m=g.evaluate(MAIN); ck(n+'one highlighted button, nothing under 12 px, no sideways scrolling',m==['Try again'] and not g.evaluate(WIDE) and g.evaluate('getComputedStyle(document.getElementById("nsp")).fontSize>="12px"'),m); g.screenshot(path=f'{OUT}s25_{"in" if on else "out"}_{w}.png')
        stop[0]=None; g.click(CARD+' button'); g.wait_for_timeout(900); ck(n+f+': Try again opens the site once the file is back',not g.query_selector(CARD) and opened(g))
        if on: ck(n+f+': the saved work is as it was',g.evaluate('S.log["2026-01-05"]==45&&S.conf["Physics|Force"]==1'))
    er.clear()
    for how[0] in ('abort','half'):
        stop[0]='md.js'; g.goto(BASE); g.wait_for_timeout(900); ck(f'{n}without md.js ({how[0]}) the site still opens, with plain text',not g.query_selector(CARD) and opened(g) and not g.evaluate('!!window.MD'))
        stop[0]='ask.js'; g.goto(BASE); g.wait_for_timeout(900); ck(f'{n}without ask.js ({how[0]}) the site still opens',not g.query_selector(CARD) and opened(g))
        if on:
            for q in PAGES: g.evaluate('p=>go(p)',q)
            g.evaluate('go("home")'); search(g,w<700,'plan my day',False); g.wait_for_timeout(300); ck(n+'and Ask says that it could not load','Ask could not load' in g.inner_text('body')); g.keyboard.press('Escape')
    ck(n+'no errors in the site itself',not [e for e in er if 'ERR_FAILED' not in e and 'Unexpected end' not in e and 'Invalid or unexpected' not in e and 'missing' not in e],er); b.close()

def slow(p,ck):
    b,g,er=ctx(p,390,844,OUT); g.goto(BASE); sess(g,1); held=[]; g.route('**/learn.js*',lambda r:held.append(r)); g.goto(BASE,wait_until='commit')
    w=lambda ms:g.evaluate('n=>new Promise(r=>setTimeout(r,n))',ms)
    w(8000); ck('slow: after 8 seconds nothing is said yet',not g.query_selector(CARD)); w(5500); ck('slow: after 12 seconds the message is there',bool(g.query_selector(CARD)) and 'did not load fully' in g.inner_text(CARD)); held[0].fallback(); w(1800)
    ck('slow: when the file does arrive, the message goes and the site opens',not g.query_selector(CARD) and opened(g)); ck('slow: no errors',not er,er); b.close()

UID='11111111-1111-1111-1111-111111111111'
KEYS='()=>[...Object.keys(localStorage),...Object.keys(sessionStorage)]'
FILL='''()=>{const u=USER,L=localStorage;S.subs=["Physics","Chemistry"];S.log["2026-01-05"]=45;S.conf["Physics|Force"]=1;S.tasks=[{id:"a",s:"Physics",c:"Force",k:"Study",m:25,d:true,date:today(),pri:1,sp:0}];S.mk=S.mk||[];save();applySubs();render();
 L.setItem("icse_key:"+u,"AQ.test");L.setItem("icse_ask:"+u,"[]");L.setItem("icse_seen_v3_"+u,"[]");L.setItem("icse_qfp_v1_"+u,"[]");L.setItem("icse_daily","{}");L.setItem("icse_os:"+u,JSON.stringify({x:{l:"x"}}))}'''
def menu(g): g.click('#acb'); g.click('#acm button:has-text("Sign out")'); g.wait_for_timeout(450)
def cloud(p,ck,w,h):
    """an online account: sign out, and sign out with nothing left behind"""
    n=f'sign out {w}: '; C=Cloud(None); b,g,er=ctx(p,w,h,OUT); C.attach(g); asked=[]; g.on('dialog',lambda d:(asked.append(d.message),d.accept())); g.goto(BASE); g.evaluate(SIGNED); g.goto(BASE); g.wait_for_timeout(1300); g.evaluate(FILL); g.wait_for_timeout(300)
    menu(g); t=g.inner_text('#so'); ck(n+'there are two ways to sign out',g.is_visible('#sog') and g.is_visible('#sor') and 'Sign out and remove my work from this device' in t); ck(n+'it says what cannot come back','your AI key, your daily puzzle results and papers you have not finished' in t,t); ck(n+'one highlighted button, no sideways scrolling, big enough to tap',g.evaluate(MAIN)==['Sign out'] and not g.evaluate(WIDE) and g.evaluate('[...document.querySelectorAll("#so button")].every(b=>b.getBoundingClientRect().height>=44)'),g.evaluate(MAIN)); g.screenshot(path=f'{OUT}s25_so_{w}.png')
    g.keyboard.press('Escape'); g.wait_for_timeout(400); ck(n+'Escape changes nothing',g.evaluate('!!USER&&!$("so")'))
    # no internet: nothing goes
    C.down=True; g.evaluate('S.log["2026-01-06"]=30;save()'); was=sorted(g.evaluate(KEYS)); puts=C.puts; menu(g); g.click('#sor'); g.wait_for_function('$("soe").textContent!=""',timeout=30000); ck(n+'without internet it says so','nothing was removed' in g.inner_text('#soe'),g.inner_text('#soe')); ck(n+'and removes nothing',sorted(g.evaluate(KEYS))==was and g.evaluate('!!USER&&S.log["2026-01-06"]==30') and C.puts==puts,g.evaluate(KEYS)); ck(n+'and the buttons work again',g.is_enabled('#sor') and g.is_enabled('#sog') and 'remove my work' in g.inner_text('#sor'))
    # back online: the newest work is saved first, and a running timer too
    C.down=False; g.evaluate('T.mode="Focus";T.x=0;T.tot=1500;T.left=1500-7*60;T.run=true;T.end=Date.now()+T.left*1e3;S.curId="a";tmPut()'); g.click('#sor'); g.wait_for_selector('#boot #bc button',timeout=15000); g.wait_for_timeout(500); k=g.evaluate(KEYS); ck(n+'nothing of this student is left',not [x for x in k if UID in x or x in('icse_sb','icse_daily','icse_cur')],k); J=C.row['json']; ck(n+'the newest work was saved before',J['log'].get('2026-01-06')==30 and J['log'].get('2026-01-05')==45 and 7 in J['log'].values(),J['log'])
    g.click('#bc button:has-text("Sign in")'); g.fill('#am','kid@example.com'); g.fill('#ap','longpassword1'); g.keyboard.press('Enter'); g.wait_for_function('typeof USER!="undefined"&&!!USER&&!$("boot")'); g.wait_for_timeout(1200); ck(n+'signing in again brings the work back',g.evaluate('S.log["2026-01-05"]==45&&S.log["2026-01-06"]==30&&S.conf["Physics|Force"]==1&&S.tasks.length==1&&S.tasks[0].d&&S.tasks[0].sp==7&&S.subs.length==2'),g.evaluate('[S.log,S.tasks,S.subs]'))
    menu(g); g.click('#sog'); g.wait_for_selector('#boot #bc button'); g.wait_for_timeout(400); k=g.evaluate(KEYS); ck(n+'the plain way leaves the work here',any(UID in x for x in k) and 'icse_sb' not in k,k); ck(n+'no other question was asked',not asked,asked); ck(n+'no errors',not [e for e in er if 'ERR_FAILED' not in e and 'Failed to load' not in e],er); b.close()

def tabs2(p,ck):
    """the site is open in a second tab: that tab must not write the work back"""
    C=Cloud(None); b,g,er=ctx(p,1100,800,OUT); C.attach(g); g.goto(BASE); g.evaluate(SIGNED); g.goto(BASE); g.wait_for_timeout(1200); g.evaluate(FILL); q=g.context.new_page(); C.attach(q); q.goto(BASE); q.wait_for_timeout(1300); q.evaluate('S.log["2026-01-07"]=5;save()'); g.wait_for_timeout(300)
    menu(g); g.click('#sor'); g.wait_for_selector('#boot #bc button',timeout=15000); q.wait_for_selector('#boot #bc button',timeout=15000); q.wait_for_timeout(5000); k=g.evaluate(KEYS); ck('two tabs: the other tab signs out too, and writes nothing back',not [x for x in k if UID in x or x=='icse_sb'],k); ck('two tabs: its last change is not lost',C.row['json']['log'].get('2026-01-07')==5,C.row['json']['log']); b.close()

def late(p,ck,first):
    """the work is taken off the device while a save of the other tab is still on its way. Its answer lands just before that tab hears of it, or just after"""
    n='two tabs, a late save '+('before' if first else 'after')+': '; C=Cloud(None); b,g,er=ctx(p,1100,800,OUT); C.attach(g); g.goto(BASE); g.evaluate(SIGNED); g.goto(BASE); g.wait_for_timeout(1200); g.evaluate(FILL); q=g.context.new_page(); C.attach(q); q.goto(BASE); q.wait_for_timeout(1300)
    # what cloudWork does when the server has answered: setBase(what was sent, its time)
    q.evaluate('first=>addEventListener("storage",e=>{if(e.key==UK&&e.newValue===null){setBase(JSON.parse(pack().j),S.ts);sessionStorage.setItem("landed",1)}},first)',first)
    menu(g); g.click('#sor'); g.wait_for_selector('#boot #bc button'); q.wait_for_selector('#boot #bc button'); q.wait_for_timeout(1000); k=g.evaluate(KEYS)
    ck(n+'it did land',q.evaluate('sessionStorage.getItem("landed")')=='1'); ck(n+'the work stays off this device',not [x for x in k if UID in x or x=='icse_sb'],k); ck(n+'and is still in the account',C.row['json']['log'].get('2026-01-05')==45,C.row['json']['log']); b.close()

def local(p,ck):
    b,g,er=ctx(p,390,844,OUT); g.goto(BASE); start(g,DATA); menu(g); t=g.inner_text('#so'); ck('device only: one way to sign out, and it says the work is only here','only on this device' in t and not g.locator('#sor').count(),t); g.click('#sog'); g.wait_for_selector('#boot #bc button'); g.wait_for_timeout(400); ck('device only: the work is still here',g.evaluate('JSON.parse(localStorage.getItem("icse10:tester")).log["2026-01-05"]')==45); ck('device only: no errors',not er,er); b.close()

if __name__=='__main__': main([(blocked,(1,390,844,'dark')),(blocked,(0,390,844,'light')),(blocked,(1,1366,850,'light')),(blocked,(0,1366,850,'dark')),(slow,()),(cloud,(390,844)),(cloud,(1366,850)),(tabs2,()),(late,(True,)),(late,(False,)),(local,())])
