import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__)); ROOT=_os.path.dirname(HERE)
import json, time, urllib.request
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8766/index.html'; G='http://127.0.0.1:8778'
res=[]
def check(n,ok,info=''):
    res.append((n,ok)); print(('PASS ' if ok else 'FAIL ')+n+((' | '+str(info)[:330]) if info else ''),flush=True)
def log(): return json.loads(urllib.request.urlopen(G+'/_log').read())
def reset(): urllib.request.urlopen(G+'/_reset').read()
def patch(r):
    body=open(ROOT+'/index.html',encoding='utf-8').read()
    body=body.replace('https://generativelanguage.googleapis.com/v1beta/models/',G+'/v1beta/models/')
    r.fulfill(status=200,body=body,headers={'content-type':'text/html; charset=utf-8'})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults,LocalNetworkAccessPermissionPolicy'])
    pg=b.new_context(viewport={'width':390,'height':844}).new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}'))
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
    pg.route('**/index.html',patch)
    pg.goto(BASE); pg.wait_for_timeout(500)
    pg.evaluate('''()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y"}}));localStorage.setItem("icse_cur","tester")}''')
    pg.goto(BASE); pg.wait_for_timeout(900)
    def fresh(hd=1200,rt=300,ti=None):
        pg.evaluate('(a)=>{GOOD="";for(const k in DEAD)delete DEAD[k];for(const k in COOL)delete COOL[k];for(const k in NOMIN)delete NOMIN[k];NOMIN["gemini-3.8-flash"]=1;window.aiHD=a[0];window.aiRT=a[1];window.aiTI=a[2]||0}',[hd,rt,ti])
        reset()
    def run(spec,fast=1):
        return pg.evaluate('''async(a)=>{localStorage.setItem(kk(),a.k);window.aiFast=a.f;const t0=Date.now();let out=null,err=null,stats=[],parts=[];const iv=setInterval(()=>stats.push(window.aiStat),100);
          try{out=await viaKey("hello",null,x=>{parts.push(x)})}catch(e){err=e.message}finally{window.aiFast=0;clearInterval(iv)}
          return{out,err,ms:Date.now()-t0,used:window.aiUsed,stats:[...new Set(stats)].filter(x=>x),cut:window.aiCut,n:parts.length}}''',{'k':'AQ.'+spec,'f':fast})
    models=lambda l:[x['model'].replace('gemini-','') for x in l]
    # A: everything fine
    fresh(); r=run('default=ok'); l=log()
    check('A all fine: one request to gemini-3.6-flash, answer comes back fast',models(l)==['3.6-flash'] and r['out']=='Hello from gemini-3.6-flash' and r['ms']<3000,(models(l),r))
    check('A: minimal thinking, 2000 token cap',l[0]['lvl']=='minimal' and l[0]['mo']==2000,l[0])
    # B: first model refuses (503): next one starts at once, no waiting
    fresh(hd=6000); r=run('3.6=503,default=ok'); l=log()
    check('B first model says overloaded: second model answers at once',r['out']=='Hello from gemini-3.8-flash' and r['ms']<5000 and models(l)==['3.6-flash','3.8-flash'],(models(l),r))
    check('B: second model asked for low thinking (never the unsupported minimal)',l[1]['lvl']=='low',l[1])
    # C: first model hangs: next one starts after the hedge delay, slow one is not waited for
    fresh(hd=3000); r=run('3.6=hang,3.8=slow1,default=ok'); l=log()
    check('C first model hangs: second asked after the short delay and wins',r['out']=='Hello from gemini-3.8-flash' and 3800<r['ms']<9000 and models(l)==['3.6-flash','3.8-flash'],(models(l),r))
    check('C: student sees a progress line while waiting',any('another AI model' in x for x in r['stats']),r['stats'])
    # D: first model is just slow (4 s): second one is asked after the delay and answers first
    fresh(hd=1200); r=run('3.6=slow4,default=ok'); l=log()
    check('D slow first model: faster second model wins, text is not mixed',r['out']=='Hello from gemini-3.8-flash' and r['ms']<3900,r)
    # E: three models busy, fourth works; next check starts with the one that worked
    fresh(); r=run('3.6=503,3.8=503,3.5=503,3.1=ok'); l=log()
    check('E falls through to the fourth model',r['out']=='Hello from gemini-3.1-flash-lite' and r['used']=='gemini-3.1-flash-lite',(models(l),r))
    reset(); r2=run('3.6=503,3.8=503,3.5=503,3.1=ok'); l2=log()
    check('E: the next check starts with the model that worked, busy ones are tried last',models(l2)[0]=='3.1-flash-lite' and r2['out']=='Hello from gemini-3.1-flash-lite' and len(l2)==1,models(l2))
    # F: everything overloaded: clear message, bounded number of requests
    fresh(rt=300); r=run('default=503'); l=log()
    check('F everything overloaded: short honest message, no raw codes',r['out'] is None and r['err'] and 'overloaded' in r['err'] and 'not your key' in r['err'] and '503' not in r['err'],r['err'])
    check('F: bounded requests (at most 8) and quick',len(l)<=8 and r['ms']<5000,(len(l),r['ms']))
    # G: all fail once, then work: second round recovers
    fresh(rt=300); r=run('default=fail1'); l=log()
    check('G recovers on the second round',r['out'] is not None and r['out'].startswith('Hello from') and 5<len(l)<=8,(len(l),r))
    check('G: progress line says Google is busy and trying again',any('trying again' in x for x in r['stats']),r['stats'])
    # H: 429 on the first model
    fresh(); r=run('3.6=429,default=ok'); l=log()
    check('H first model at its limit: next model answers',r['out']=='Hello from gemini-3.8-flash' and models(l)==['3.6-flash','3.8-flash'],(models(l),r))
    # I: model not found: skipped now and never asked again
    fresh(); r=run('3.6=404,default=ok'); reset(); r2=run('3.6=404,default=ok'); l2=log()
    check('I missing model is skipped, and not asked again next time',r['out']=='Hello from gemini-3.8-flash' and models(l2)==['3.8-flash'],(r['out'],models(l2)))
    # J: invalid key: stops at once with a clear message
    fresh(); r=run('default=badkey'); l=log()
    check('J wrong key: clear message, no long wait',r['out'] is None and 'rejected your key' in (r['err'] or '') and r['ms']<2500,(r,len(l)))
    # K: minimal thinking refused with a 400: lower level is used, remembered
    fresh(); r=run('3.6=think400,default=ok'); l=log()
    check('K model refuses minimal: retried with low and answers',r['out']=='Hello from gemini-3.6-flash' and [x['lvl'] for x in l]==['minimal','low'],[(x['model'],x['lvl']) for x in l])
    # L: stream stalls after the winner started: partial text kept and flagged
    fresh(ti=1500); r=run('3.6=stall,default=ok')
    check('L stream stalls after starting: partial text is kept and flagged',r['out']=='PART1 PART2 ' and r['cut']==1 and r['ms']<4500,r)
    # M: non-fast path (paper writing) untouched: still sequential, one request
    fresh(); r=run('default=ok',fast=0); l=log()
    check('M papers path unchanged: one request to gemini-3.8-flash',models(l)==['3.8-flash'] and r['out']=='Hello from gemini-3.8-flash',(models(l),r))
    # P: everything hangs: gives up at the overall limit
    fresh(hd=500); pg.evaluate('window.aiDL=2500;window.aiCAP=20000'); r=run('default=hang'); l=log()
    check('P everything hangs: gives up at the overall limit with the honest message',r['out'] is None and 'overloaded' in (r['err'] or '') and 2300<r['ms']<9000 and len(l)<=5,(len(l),r))
    pg.evaluate('window.aiDL=0;window.aiCAP=0')
    # N: the real checker button: progress line while waiting, then result, with note when a lighter model answered
    fresh(hd=1000); pg.evaluate('localStorage.setItem(kk(),"AQ.3.6=hang,3.8=503,3.5=slow2,default=ok")')
    pg.evaluate('go("ck")'); pg.fill('#ckq','State Newton’s second law.'); pg.fill('#cka','Force equals mass times acceleration.'); pg.fill('#ckm','3')
    pg.evaluate('window.aiCAP=20000'); pg.click('#p-ck button[onclick^=ckGo]'); pg.wait_for_timeout(1500)
    sub=pg.evaluate('(()=>{const e=document.querySelector("#cko .tk-sub");return e?e.textContent:""})()')
    check('N checker shows progress while Google is slow',('another AI model' in sub),sub)
    pg.wait_for_function('document.getElementById("cko").dataset.raw',timeout=15000); pg.wait_for_timeout(400)
    try: pg.wait_for_function('document.getElementById("cko").innerText.includes("lighter AI model")',timeout=5000)
    except Exception: pass
    o=pg.evaluate('document.getElementById("cko").innerText')
    check('N result shows, with the lighter-model note',('Hello from gemini-3.1-flash-lite' in o) and ('lighter AI model' in o),o[:300])
    pg.evaluate('localStorage.setItem(kk(),"AQ.default=ok")'); fresh()
    pg.click('#p-ck button[onclick^=ckGo]'); pg.wait_for_function('document.getElementById("cko").dataset.raw&&document.getElementById("cko").innerText.includes("3.6-flash")',timeout=10000)
    o=pg.evaluate('document.getElementById("cko").innerText')
    check('N normal run has no note',('lighter AI model' not in o),o[:120])
    check('no page errors',not errs,errs)
    b.close()
bad=[n for n,ok in res if not ok]
print('TOTAL',len(res),'FAILED',bad)
