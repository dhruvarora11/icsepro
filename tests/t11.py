import os as _os
import time
from playwright.sync_api import sync_playwright
_os.makedirs('/tmp/pp',exist_ok=True)
BASE='http://127.0.0.1:8766/index.html'
res=[]
def check(n,ok,info=''):
    res.append((n,ok)); print(('PASS ' if ok else 'FAIL ')+n+((' | '+str(info)[:300]) if info else ''),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for label,vp in [('desktop',{'width':1280,'height':800}),('phone',{'width':390,'height':844})]:
        ctx=b.new_context(viewport=vp); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}'))
        pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
        # boot screen title
        pg.goto(BASE); pg.wait_for_timeout(350)
        mid=pg.evaluate('(()=>{const e=document.querySelector("#boot .bt");return {t:e.innerText,lab:e.getAttribute("aria-label"),w:e.offsetWidth,u:e.querySelectorAll(".scr-u").length}})()')
        pg.screenshot(path=f'/tmp/pp/boot_mid_{label}.png')
        pg.wait_for_timeout(2600)
        end=pg.evaluate('(()=>{const e=document.querySelector("#boot .bt");return {t:e.innerText,w:e.offsetWidth,sp:e.querySelectorAll("span").length}})()')
        check(label+': boot title scrambles mid-way',mid['u']>0 and mid['t']!='ICSE PRO',mid)
        check(label+': aria-label keeps the real words',mid['lab']=='ICSE PRO',mid['lab'])
        check(label+': boot title ends as real text, width unchanged, spans removed',end['t']=='ICSE PRO' and abs(end['w']-mid['w'])<1 and end['sp']==0,(mid['w'],end))
        # signed in: section headings
        pg.evaluate('''()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y"}}));localStorage.setItem("icse_cur","tester")}''')
        pg.goto(BASE); pg.wait_for_timeout(700)
        hs=pg.evaluate('''[...document.querySelectorAll("#p-home .card > h2:not(#hi)")].slice(0,2).map(h=>({t:h.innerText,h:h.offsetHeight,w:h.offsetWidth,u:h.querySelectorAll(".scr-u").length}))''')
        pg.screenshot(path=f'/tmp/pp/home_mid_{label}.png')
        samples=[]
        for i in range(12):
            pg.wait_for_timeout(110)
            samples.append(pg.evaluate('[...document.querySelectorAll("#p-home .card > h2:not(#hi)")].slice(0,2).map(h=>[Math.round(h.offsetHeight),Math.round(h.offsetWidth*10)/10])'))
        pg.wait_for_timeout(2500)
        fin=pg.evaluate('''[...document.querySelectorAll("#p-home .card > h2:not(#hi)")].slice(0,2).map(h=>({t:h.innerText,h:h.offsetHeight,w:h.offsetWidth,k:h.querySelectorAll(".scr-c,.scr-k").length}))''')
        check(label+': home headings were animating',any(x['u']>0 for x in hs),hs)
        stable=all(abs(s[j][0]-fin[j]['h'])<1 and abs(s[j][1]-fin[j]['w'])<1.5 for s in samples for j in range(2))
        check(label+': no size change or line change while decoding',stable,(samples[:3],[(f['h'],f['w']) for f in fin]))
        check(label+': final text correct and spans cleaned up',fin[0]['t'].startswith('📅 YOUR ICSE 2027 TIMETABLE') or 'TIMETABLE' in fin[0]['t'].upper(),fin)
        check(label+': cleanup',all(f['k']==0 for f in fin),fin)
        # other page heading animates when opened
        pg.evaluate('go("timer")'); pg.wait_for_timeout(150)
        u=pg.evaluate('document.querySelector("#tcard > h2").querySelectorAll(".scr-u").length')
        check(label+': heading on another page animates when opened',u>0,u)
        pg.wait_for_timeout(2600)
        pg.evaluate('go("home")'); pg.wait_for_timeout(150)
        u2=pg.evaluate('document.querySelectorAll("#p-home .card > h2 .scr-u").length')
        check(label+': runs only once per page view',u2==0,u2)
        check(label+': no page errors',not errs,errs)
        ctx.close()
    # reduced motion
    ctx=b.new_context(viewport={'width':1280,'height':800},reduced_motion='reduce'); pg=ctx.new_page()
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}'))
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
    pg.goto(BASE); pg.wait_for_timeout(150)
    t=pg.evaluate('document.querySelector("#boot .bt").innerText'); n=pg.evaluate('document.querySelectorAll(".scr-c").length')
    check('reduced motion: shows final text at once',t=='ICSE PRO' and n==0,(t,n))
    b.close()
print('PASSED',sum(1 for _,o in res if o),'/',len(res))
