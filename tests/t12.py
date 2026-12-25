import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__)); ROOT=_os.path.dirname(HERE)
import json, urllib.request
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8766/index.html'; G='http://127.0.0.1:8778'
res=[]
def check(n,ok,info=''):
    res.append((n,ok)); print(('PASS ' if ok else 'FAIL ')+n+((' | '+str(info)[:300]) if info else ''),flush=True)
def log(): return json.loads(urllib.request.urlopen(G+'/_log').read())
def reset(): urllib.request.urlopen(G+'/_reset').read()
def patch(r):
    body=open(ROOT+'/index.html',encoding='utf-8').read().replace('https://generativelanguage.googleapis.com/v1beta/models/',G+'/v1beta/models/')
    r.fulfill(status=200,body=body,headers={'content-type':'text/html; charset=utf-8'})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults,LocalNetworkAccessPermissionPolicy'])
    pg=b.new_context(viewport={'width':390,'height':844}).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}'))
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
    pg.route('**/index.html',patch)
    pg.goto(BASE); pg.wait_for_timeout(400)
    pg.evaluate('''()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y"}}));localStorage.setItem("icse_cur","tester")}''')
    pg.goto(BASE); pg.wait_for_timeout(900)
    pg.evaluate('()=>{localStorage.setItem(kk(),"AQ.default=ok")}')
    check('answer key accepts PDFs',pg.get_attribute('#af','accept')=='image/*,application/pdf,.pdf')
    check('answer checker accepts PDFs',pg.get_attribute('#ckf','accept')=='image/*,application/pdf,.pdf')
    pg.evaluate('go("a")'); pg.wait_for_timeout(300)
    pg.set_input_files('#af',HERE+'/q.pdf'); pg.wait_for_timeout(300)
    th=pg.evaluate('document.getElementById("thumbs").innerText')
    check('PDF shows as a file chip with its name',pg.evaluate('document.querySelectorAll("#thumbs .th.pdf").length')==1 and 'q.pdf' in th,th)
    reset(); pg.evaluate('genA()'); pg.wait_for_timeout(2500)
    l=log(); out=pg.evaluate('document.getElementById("ao").innerText')
    check('answer key sends the PDF to the AI as application/pdf',l and any(m[0]=='application/pdf' and m[1]>100 for m in l[0]['mimes']),[x['mimes'] for x in l])
    check('answer key shows the AI reply',out.strip().startswith('Hello from'),out[:80])
    # remove chip
    pg.click('#thumbs .th.pdf button'); check('PDF can be removed',pg.evaluate('files.length')==0)
    # oversize
    _p=HERE+'/big.pdf'
    if not _os.path.exists(_p): open(_p,'wb').write(b'%PDF-1.4\n'+b'0'*16000000)
    pg.set_input_files('#af',_p); pg.wait_for_timeout(400)
    check('PDF over 15 MB is refused with a clear message',pg.evaluate('files.length')==0 and '15 MB' in pg.evaluate('document.body.innerText'),pg.evaluate('files.length'))
    # image still fine
    import base64
    png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
    open(HERE+'/x.png','wb').write(png)
    pg.set_input_files('#af',HERE+'/x.png'); pg.wait_for_timeout(300)
    check('photos still work',pg.evaluate('document.querySelectorAll("#thumbs img").length')==1)
    reset(); pg.evaluate('genA()'); pg.wait_for_timeout(2500); l=log()
    check('photo sent as image',l and any(m[0].startswith('image/') for m in l[0]['mimes']),[x['mimes'] for x in l][:2])
    # mixed photo + pdf
    pg.set_input_files('#af',HERE+'/q.pdf'); pg.wait_for_timeout(300)
    reset(); pg.evaluate('genA()'); pg.wait_for_timeout(2500); l=log()
    ms=[m[0] for m in l[0]['mimes']] if l else []
    check('photo and PDF together are both sent',('application/pdf' in ms) and any(x.startswith('image/') for x in ms),ms)
    # answer checker with a PDF answer
    pg.evaluate('go("ck")') if pg.evaluate('typeof go=="function"') else None
    pg.evaluate('''()=>{document.getElementById("ckq").value="Define osmosis.";document.getElementById("cka").value=""}''')
    pg.set_input_files('#ckf',HERE+'/q.pdf'); pg.wait_for_timeout(300)
    reset(); pg.evaluate('ckGo()'); pg.wait_for_timeout(3000); l=log()
    check('answer checker sends a PDF answer',l and any(m[0]=='application/pdf' for m in l[0]['mimes']),[x['mimes'] for x in l][:2])
    check('no page errors',not errs,errs)
    b.close()
print('TOTAL',len(res),'FAILED',[n for n,o in res if not o])
