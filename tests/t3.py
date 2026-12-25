import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__)); ROOT=_os.path.dirname(HERE)
import json, time
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8766/index.html'
res=[]
def check(n,ok,info=''):
    res.append((n,ok)); print(('PASS ' if ok else 'FAIL ')+n+((' | '+str(info)[:260]) if info else ''),flush=True)
def patch(r):
    body=open(ROOT+'/index.html',encoding='utf-8').read()
    body=body.replace('https://generativelanguage.googleapis.com/v1beta/models/','http://127.0.0.1:8777/v1beta/models/')
    assert 'window.aiFast?9000:45000' in body and '+75000,TI=40000' in body
    body=body.replace('window.aiFast?9000:45000','window.aiFast?3000:3000').replace('+75000,TI=40000','+4000,TI=2500')
    r.fulfill(status=200,body=body,headers={'content-type':'text/html; charset=utf-8'})
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessRespectPreflightResults,LocalNetworkAccessPermissionPolicy'])
    pg=b.new_context(viewport={'width':390,'height':844}).new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}') if r.request.method!='OPTIONS' else r.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}))
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
    pg.route('**/index.html',patch)
    pg.goto(BASE); pg.wait_for_timeout(500)
    pg.evaluate('''()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y"}}));localStorage.setItem("icse_cur","tester")}''')
    pg.goto(BASE); pg.wait_for_timeout(900)
    check('page loads without errors',not errs,errs)
    def run(scn,stream=True,viaAsk=False):
        pg.evaluate(f'localStorage.setItem(kk(),"AQ.{scn}")')
        js='''async()=>{window.aiCut=0;const t0=Date.now();let seen="",err=null,out=null;try{
          if(%s){const sm=await ask();const r=await sm("hello",%s);out=r}
          else out=await viaKey("hello",null,%s)}catch(e){err=e.message||String(e)}
          return{ms:Date.now()-t0,out,err,cut:window.aiCut,seen}}'''%('true' if viaAsk else 'false','{onText:()=>{}}' if stream else '{}','x=>{}' if stream else 'null')
        return pg.evaluate(js)
    r=run('ok'); check('normal: streamed answer returned fast',r['out']=='Hello from gemini-3.8-flash' and r['ms']<2500 and not r['cut'],r)
    r=run('ok',stream=False); check('normal: non-streamed answer returned',r['out']=='Hello from gemini-3.8-flash',r)
    r=run('hang1'); check('first model hangs: switches to next model after ~3s',r['out']=='Hello from gemini-3.6-flash' and 2500<r['ms']<7000,r)
    pg.evaluate('window.aiFast=1'); r=run('hang36'); pg.evaluate('window.aiFast=0')
    check('quick mode (answer checker): stuck first model is dropped and gemini-3.8-flash answers',r['out']=='Hello from gemini-3.8-flash' and 2500<r['ms']<7000,r)
    r=run('five03'); check('first model 503: falls back to next model',r['out']=='Hello from gemini-3.6-flash' and r['ms']<6000,r)
    t0=time.time(); r=run('hangall'); check('all models hang: stops with a clear message, not forever',r['out'] is None and r['err'] and 'not your key and not ICSE Pro' in r['err'] and 6000<r['ms']<14000,r)
    r=run('stall'); check('stream stalls mid-way: keeps the partial text and flags it',r['out']=='PART1 PART2 ' and r['cut']==1 and r['ms']<6000,r)
    r=run('hangjson',stream=False); check('non-stream body never finishes: falls back to next model',r['out']=='JSON from gemini-3.6-flash' and 3500<r['ms']<9000,r)
    r=run('stall',viaAsk=True); check('ask(): truncated flag is passed on',r['out'] and r['out']['truncated'] is True and r['out']['text']=='PART1 PART2 ',r)
    r=run('ok',viaAsk=True); check('ask(): normal answer not flagged',r['out'] and r['out']['truncated'] is False,r)
    # ---- UI: stream() shows the cut-off note and streamPar combines ----
    pg.evaluate('localStorage.setItem(kk(),"AQ.stall")')
    pg.evaluate('go("q")'); pg.wait_for_timeout(200)
    pg.evaluate('stream($("qo"),"Create a complete model paper of 20 marks")'); pg.wait_for_timeout(5500)
    h=pg.evaluate('$("qo").innerHTML'); check('stream(): partial text + cut-off note shown',('PART1' in h) and ('cut off' in h) and 'Google' in h,h[:200])
    pg.evaluate('localStorage.setItem(kk(),"AQ.ok")')
    pg.evaluate('window.__m=[];streamPar($("qo"),["a answer key part one","a answer key part two"],0)'); pg.wait_for_timeout(1500)
    h=pg.evaluate('$("qo").textContent'); check('streamPar(): both parts joined',h.count('Hello from')>=2,h[:120])
    check('streamPar(min=0) leaves thinking level alone',pg.evaluate('window.aiMin')==0)
    # ---- genA: long keys are split in two ----
    pg.evaluate('''()=>{window.__P=[];window.__M=[];window.ask=async()=>async(p,o)=>{window.__P.push(p);window.__M.push(window.aiMin);if(o&&o.onText)o.onText({text:"KEY "+window.__P.length});return{text:"KEY "+window.__P.length}}}''')
    A=''.join(f"Question {i}. (a) Explain concept number {i} in detail with a suitable example. [3]\n(b) State two properties related to concept {i}. [2]\n" for i in range(1,6))
    B=''.join(f"Question {i}. Describe the working of device {i} with a neat labelled diagram. [10]\n" for i in range(6,11))
    paper="**Physics Full mock**\nTime: 2 hours  Maximum marks: 80\n\n**SECTION A (40 marks)**\n"+A*6+"\n\n**SECTION B (40 marks)**\n"+B*6
    def gen_a(txt):
        pg.evaluate('window.__P=[];window.__M=[]'); pg.evaluate(f'go("a");document.getElementById("at").value={json.dumps(txt)};files.length=0;genA()'); pg.wait_for_timeout(700)
        return pg.evaluate('({P:window.__P,M:window.__M})')
    g=gen_a(paper)
    check('long paper with Section B: answer key is written in two parallel parts',len(g['P'])==2,len(g['P']))
    if len(g['P'])==2:
        pa,pb=g['P']
        ba=pa.split(' only):\n',1)[1]; bb=pb.split(' only):\n',1)[1]
        check('part 1 holds Section A only; part 2 holds Section B only',('SECTION A' in ba and 'SECTION B' not in ba and 'Describe the working of device 6' not in ba) and ('SECTION B' in bb and 'SECTION A' not in bb and 'Explain concept number 1 in detail' not in bb) and len(ba)+len(bb)>=len(paper)-5,(len(ba),len(bb),len(paper)))
        check('both parts keep the examiner prompt, marking style and ⚠ VERIFY rule',all('senior ICSE examiner' in x and '⚠ VERIFY' in x and 'marks split per step' in x for x in g['P']))
        check('each part says the other part is done separately',('Section A, up to the heading SECTION B' in pa and 'do not write anything for it' in pa) and ('Section B, from the heading SECTION B onward' in pb))
        check('answer-key parts do not use minimal thinking',all(x in (0,None,False) for x in g['M']),g['M'])
    g=gen_a("Question 1. Define work. [2]\nQuestion 2. State the law of floatation. [2]\nSECTION B\nQuestion 3. Short.")
    check('short paper: single request as before',len(g['P'])==1 and 'for the question paper below:' in g['P'][0],len(g['P']))
    g=gen_a(A*3+"\n\n"+B*3)
    check('long paper without a Section B heading: single request as before',len(g['P'])==1)
    g=gen_a(paper.replace('**SECTION B (40 marks)**','**Section B (40 marks)**'))
    check('heading case does not matter',len(g['P'])==2)
    g=gen_a("SECTION B\n"+B*10)
    check('Section B heading at the very top is not split',len(g['P'])==1)
    check('no page errors across all runs',not errs,errs)
    b.close()
print('\nTOTAL',len(res),'FAILED',[n for n,ok in res if not ok])
