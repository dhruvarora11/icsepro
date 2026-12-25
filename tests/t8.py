import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__)); ROOT=_os.path.dirname(HERE)
import json, time
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8766/index.html'
res=[]
def check(n,ok,info=''):
    res.append((n,ok)); print(('PASS ' if ok else 'FAIL ')+n+((' | '+str(info)[:300]) if info else ''),flush=True)
def patch(r):
    body=open(ROOT+'/index.html',encoding='utf-8').read()
    body=body.replace('https://generativelanguage.googleapis.com/v1beta/models/','https://fakegem.test/v1beta/models/')
    r.fulfill(status=200,body=body,headers={'content-type':'text/html; charset=utf-8'})
H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_context(viewport={'width':390,'height':844}).new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    log=[]; mode={'v':'ok'}
    def gem(route,req):
        if req.method=='OPTIONS': return route.fulfill(status=204,headers=H)
        if 'pageSize' in req.url: return route.fulfill(status=200,headers={**H,'content-type':'application/json'},body='{}')
        model=req.url.split('/models/')[1].split(':')[0]
        j=json.loads(req.post_data); lvl=(j.get('generationConfig',{}).get('thinkingConfig') or {}).get('thinkingLevel')
        log.append((model,lvl,j.get('generationConfig',{}).get('maxOutputTokens')))
        v=mode['v']
        if v=='first_503' and model=='gemini-3.6-flash': return route.fulfill(status=503,headers={**H,'content-type':'application/json'},body='{}')
        if v=='no_minimal_36' and model=='gemini-3.6-flash' and lvl=='minimal': return route.fulfill(status=400,headers={**H,'content-type':'application/json'},body='{"error":{"message":"minimal not supported"}}')
        if v=='hang36' and model=='gemini-3.6-flash': time.sleep(14); return route.abort()
        sse=''.join('data: '+json.dumps({'candidates':[{'content':{'parts':[{'text':t}]}}]})+'\r\n\r\n' for t in ['Hello ','from ',model])
        return route.fulfill(status=200,headers={**H,'content-type':'text/event-stream'},body=sse)
    pg.route('**/fakegem.test/**',gem)
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={**H,'content-type':'application/json'},body='{}') if r.request.method!='OPTIONS' else r.fulfill(status=204,headers=H))
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
    pg.route('**/index.html',patch)
    pg.goto(BASE); pg.wait_for_timeout(500)
    pg.evaluate('''()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y"}}));localStorage.setItem("icse_cur","tester")}''')
    pg.goto(BASE); pg.wait_for_timeout(900)
    pg.evaluate('localStorage.setItem(kk(),"AQ.test")')
    def run(fast=0,min_=0):
        log.clear()
        return pg.evaluate('''async([fast,mn])=>{window.aiFast=fast;window.aiMin=mn;const t0=Date.now();let out=null,err=null;try{out=await viaKey("hello",null,x=>{})}catch(e){err=e.message}finally{window.aiFast=0;window.aiMin=0}return{out,err,ms:Date.now()-t0}}''',[fast,min_])

    # A: the answer checker (quick mode)
    mode['v']='ok'; r=run(1); l=list(log)
    check('checker: first request goes to gemini-3.6-flash with minimal thinking, one request only',len(l)==1 and l[0][0]=='gemini-3.6-flash' and l[0][1]=='minimal',(l,r))
    check('checker: output cap leaves room for thinking (2000)',l and l[0][2]==2000,l)
    check('checker: answer returned',r['out']=='Hello from gemini-3.6-flash',r)

    # B: first model busy -> second model asked at its lowest valid level, no wasted error request
    mode['v']='first_503'; r=run(1); l=list(log)
    m38=[x for x in l if x[0]=='gemini-3.8-flash']
    check('checker: first model busy, falls to gemini-3.8-flash',r['out']=='Hello from gemini-3.8-flash',(r,l))
    check('checker: gemini-3.8-flash is asked for low (never the unsupported minimal)',len(m38)==1 and m38[0][1]=='low',m38)

    # C: general quick-mode flows (aiMin) on gemini-3.8-flash: low first time, no error hop
    mode['v']='ok'; r=run(0,1); l=list(log)
    check('papers (aiMin): gemini-3.8-flash gets low on the first try, one request',len(l)==1 and l[0][0]=='gemini-3.8-flash' and l[0][1]=='low',(l,r))
    # normal flow unchanged
    r=run(0,0); l=list(log)
    check('normal flow: gemini-3.8-flash first, low thinking, one request',len(l)==1 and l[0][0]=='gemini-3.8-flash' and l[0][1]=='low' and l[0][2] is None,(l,r))

    # D: a model that refuses minimal is remembered, so the error hop happens only once
    mode['v']='no_minimal_36'; pg.reload(); pg.wait_for_timeout(900); pg.evaluate('localStorage.setItem(kk(),"AQ.test")')
    r=run(1); l=list(log)
    check('refused minimal: one error then low works',[(x[0],x[1]) for x in l]==[('gemini-3.6-flash','minimal'),('gemini-3.6-flash','low')] and r['out'],(l,r))
    r=run(1); l=list(log)
    check('refused minimal: remembered, second check goes straight to low',[(x[0],x[1]) for x in l]==[('gemini-3.6-flash','low')] and r['out'],(l,r))

    check('no page errors',not errs,errs)
    b.close()
bad=[n for n,ok in res if not ok]
print('\nTOTAL',len(res),'FAILED',bad)
