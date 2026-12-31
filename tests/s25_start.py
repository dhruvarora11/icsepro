"""Starting up when a file cannot load, and signing out with or without leaving work on the device."""
from kit import *
from cloudkit import Cloud,SIGNED
ROOT=os.environ.get("ICSE_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEED=['cloud.js','md.js','figs.js','learn.js','qgen.js']; CARD='#nst'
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
        if f=='md.js': m=g.evaluate(MAIN); ck(n+'one highlighted button, nothing under 12 px, no sideways scrolling',m==['Try again'] and not g.evaluate(WIDE) and g.evaluate('getComputedStyle(document.getElementById("nsp")).fontSize>="12px"'),m); g.screenshot(path=f'{OUT}s25_{"in" if on else "out"}_{w}.png')
        stop[0]=None; g.click(CARD+' button'); g.wait_for_timeout(900); ck(n+f+': Try again opens the site once the file is back',not g.query_selector(CARD) and opened(g))
        if on: ck(n+f+': the saved work is as it was',g.evaluate('S.log["2026-01-05"]==45&&S.conf["Physics|Force"]==1'))
    er.clear()
    for how[0] in ('abort','half'):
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

if __name__=='__main__': main([(blocked,(1,390,844,'dark')),(blocked,(0,390,844,'light')),(blocked,(1,1366,850,'light')),(blocked,(0,1366,850,'dark')),(slow,())])
