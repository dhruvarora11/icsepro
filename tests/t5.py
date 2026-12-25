import json, re
from playwright.sync_api import sync_playwright
BASE='http://localhost:8766/index.html'
res=[]
def check(n,ok,info=''):
    res.append((n,ok)); print(('PASS ' if ok else 'FAIL ')+n+((' | '+str(info)[:260]) if info else ''),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':390,'height':844}); pg=ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    reqs=[]; pg.on('request',lambda r:reqs.append(r.url))
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}') if r.request.method!='OPTIONS' else r.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}))
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
    pg.goto(BASE); pg.wait_for_timeout(600)
    pg.evaluate('''()=>{sessionStorage.setItem("booted",1);const a={};a.tester={s:"x",h:"y"};localStorage.setItem("icse_acc",JSON.stringify(a));localStorage.setItem("icse_cur","tester")}''')
    pg.goto(BASE); pg.wait_for_timeout(900)
    pg.evaluate('''()=>{window.__P=[];window.ask=async()=>async(p,o)=>{window.__P.push(p);if(o&&o.onText)o.onText({text:"MOCK OUTPUT"});return{text:"MOCK OUTPUT"}}}''')
    check('page loads without errors',not errs,errs)
    check('engine loaded, 3 subjects',pg.evaluate('typeof QGEN=="object"&&QGEN.subjects().join()'),pg.evaluate('QGEN.subjects().join()'))
    check('subject files are NOT loaded on page open',not any('qgen-' in u for u in reqs),[u for u in reqs if 'qgen-' in u])
    pg.evaluate('go("q")'); pg.wait_for_timeout(300)
    def st(sub,T='c'):
        pg.evaluate(f'QS={sub};QT="{T}";render()'); pg.wait_for_timeout(250)
        return pg.evaluate('''()=>({seg:getComputedStyle(document.getElementById("qsrc")).display,segn:document.querySelectorAll("#qsrc button").length,on:(document.querySelector("#qsrc button.on")||{}).textContent,go:getComputedStyle(document.getElementById("qgo")).display,gi:getComputedStyle(document.getElementById("qgi")).display,hint:document.getElementById("qsrch").textContent.slice(0,60),sg:[...document.querySelectorAll("#sg .chip")].length})''')
    u=st(3); check('Maths: source chooser shows, Instant is on, instant button visible, AI button hidden',u['seg']!='none' and u['segn']==2 and u['on'].startswith('⚡') and u['gi']!='none' and u['go']=='none',u)
    u=st(4); check('English Language: no chooser, AI button only',u['seg']=='none' and u['gi']=='none' and u['go']!='none',u)
    u=st(2); check('Biology: AI only',u['gi']=='none' and u['go']!='none',u)
    # ---- the key gate is untouched for AI buttons, free for the instant one ----
    pg.evaluate('QS=3;QSRC="i";render()'); pg.wait_for_timeout(1500)
    gate=pg.evaluate('''()=>({go:document.getElementById("qgo").className,gi:document.getElementById("qgi").className,note:(document.querySelector("#p-q .keygate")||{}).innerText||""})''')
    check('no key: AI button locked, instant button NOT locked',('nokey' in gate['go']) and ('nokey' not in gate['gi']),gate)
    check('gate notice says instant needs no key',('Instant papers need no key' in gate['note']),gate['note'][:120])
    check('instant mode: the notice is the short one',('Unlock this with a FREE AI key' not in gate['note']),len(gate['note']))
    pg.evaluate('QS=3;QSRC="a";render()'); pg.wait_for_timeout(1500)
    g2=pg.evaluate('(document.querySelector("#p-q .keygate")||{}).innerText||""')
    check('AI mode: full key steps are shown',('Unlock this with a FREE AI key' in g2) and ('Pick' in g2),g2[:100])
    pg.evaluate('QSRC="i";render()'); pg.wait_for_timeout(1500)
    # ---- build every subject x mode, no AI calls ----
    def inst(sub,T,chap='',qm='q',k=20,diff=1,wait=900):
        pg.evaluate(f'window.__P=[];QS={sub};QT="{T}";QM="{qm}";QD={diff};QSRC="i";render();document.getElementById("qc").value={json.dumps(chap)};document.getElementById("qk").value={k}')
        pg.evaluate('instQ()'); pg.wait_for_timeout(wait)
        return pg.evaluate('''()=>{const q=document.getElementById("qo");return{raw:q.dataset.raw||"",src:q.dataset.src||"",key:(q.dataset.key||"").length,txt:q.innerText.slice(0,120),ai:window.__P.length}}''')
    for sub,name in [(3,'Mathematics'),(0,'Physics'),(1,'Chemistry')]:
        for T in 'abf':
            r=inst(sub,T,wait=1200 if T=='a' and sub==3 else 800)
            check(f'{name} mock {T}: instant paper + key, no AI',r['src']=='qgen' and r['key']>500 and r['ai']==0 and ('SECTION B' in r['raw'] if T=='b' else 'Question 1' in r['raw']),{k:r[k] for k in('src','key','ai')})
    r=inst(0,'t','Force, Machines',k=20); check('Physics chapter test (Force, Machines)',r['src']=='qgen' and 'Force' in r['raw'] and r['ai']==0,r['raw'][:100].replace('\n',' '))
    r=inst(1,'c','Mole Concept and Stoichiometry',qm='q',k=15); check('Chemistry practice questions',r['src']=='qgen' and r['key']>100,r['raw'][:100].replace('\n',' '))
    r=inst(3,'c','Matrices, Trigonometry',qm='p',k=40); check('Maths practice full paper (40 marks)',r['src']=='qgen' and r['ai']==0,r['raw'][:100].replace('\n',' '))
    # chapter checks
    before=pg.evaluate('document.getElementById("qo").dataset.raw'); r=inst(3,'t','',k=20,wait=400); check('chapter test without a chapter asks for one (nothing new built)',r['raw']==before and r['ai']==0)
    r=inst(3,'t','Poetry and drama',k=20); check('unknown chapter: friendly message with covered chapters',"couldn’t match" in pg.evaluate('document.getElementById("qo").innerText.replace(/\\u2019/g,"’")') and pg.evaluate('document.querySelectorAll("#qo .chip").length')>10,pg.evaluate('document.getElementById("qo").innerText')[:150])
    # sugg chips are the covered chapters
    u=st(3,'c'); check('instant mode suggests the covered Maths chapters',u['sg']>=15,u['sg'])
    # ---- answer key toggle ----
    inst(0,'a'); pg.evaluate('toKey()'); pg.wait_for_timeout(300)
    k=pg.evaluate('''()=>({d:getComputedStyle(document.getElementById("qko")).display,t:document.getElementById("qko").innerText.slice(0,60),b:document.getElementById("qkb").textContent,vf:getComputedStyle(document.getElementById("qvf")).display,go:document.querySelector("#p-a.on")?1:0})''')
    check('answer key opens under the paper, no AI, no page change',k['d']!='none' and 'Answer key' in k['t'] and 'Hide' in k['b'] and k['vf']=='none' and k['go']==0,k)
    pg.evaluate('toKey()'); pg.wait_for_timeout(200); check('answer key hides again',pg.evaluate('getComputedStyle(document.getElementById("qko")).display')=='none')
    # ---- history restores paper and key ----
    inst(3,'a'); inst(1,'a')
    pg.evaluate('loadH(1)'); pg.wait_for_timeout(200)
    h=pg.evaluate('''()=>{const q=document.getElementById("qo");return{src:q.dataset.src,key:(q.dataset.key||"").length,t:q.innerText.slice(0,60)}}''')
    check('history entry brings back paper and key',h['src']=='qgen' and h['key']>300 and 'Mathematics' in h['t'],h)
    # ---- no repeats: 40 Maths + Physics papers in a row via the page ----
    seen=set(); dup=0
    for i in range(40):
        pg.evaluate(f'QS={3 if i%2 else 0};QT="{"f" if i%4<2 else "a"}";QSRC="i";render()'); pg.evaluate('instQ()'); pg.wait_for_timeout(120)
        raw=pg.evaluate('document.getElementById("qo").dataset.raw||""')
        for blk in re.split(r'\n(?=\((?:[ivx]+|[a-z])\) )',raw)[1:]:
            s=re.sub(r'\s+',' ',blk).strip()
            if len(s)>25:
                if s in seen: dup+=1
                seen.add(s)
    check('40 papers in the page: no question block repeated',dup==0 and len(seen)>1200,(dup,len(seen)))
    # ---- AI path unchanged ----
    pg.evaluate('window.__P=[];QS=3;QT="t";QSRC="a";render();document.getElementById("qc").value="Matrices";document.getElementById("qk").value=25'); pg.evaluate('genQ()'); pg.wait_for_timeout(600)
    a=pg.evaluate('''()=>({p:window.__P.length,src:document.getElementById("qo").dataset.src||"",vf:getComputedStyle(document.getElementById("qvf")).display,kb:document.getElementById("qkb").textContent,note:document.getElementById("qfn").textContent.slice(0,20)})''')
    check('AI-written path still calls the AI and clears instant state',a['p']==1 and a['src']=='' and a['vf']!='none' and a['kb']=='🗝 Make answer key' and a['note'].startswith('AI-made'),a)
    # ---- biology via instQ falls back ----
    pg.evaluate('QS=2;render()'); pg.evaluate('instQ()'); pg.wait_for_timeout(300)
    check('Biology instQ falls back to AI mode',pg.evaluate('QSRC')=='a')
    # ---- exhaustion message ----
    pg.evaluate('QS=3;QT="t";QSRC="i";render();document.getElementById("qc").value="Mensuration";document.getElementById("qk").value=40')
    msg=''
    for i in range(120):
        pg.evaluate('instQ()'); pg.wait_for_timeout(60)
        msg=pg.evaluate('document.getElementById("qo").innerText')
        if 'used up' in msg: break
    check('when a chapter runs dry: honest message with two choices',('used up' in msg) and pg.evaluate('document.querySelectorAll("#qo button").length')==2,msg[:140])
    pg.evaluate('QS=3;QT="t";QSRC="i";render();document.getElementById("qc").value="Loci";document.getElementById("qk").value=30'); pg.evaluate('instQ()'); pg.wait_for_timeout(300)
    m2=pg.evaluate('document.getElementById("qo").innerText'); check('thin selection (Loci): clear message, nothing broken',('can’t build' in m2 or "can't build" in m2),m2[:160])
    check('no page errors during all of this',not errs,errs[:3])
    ctx.close(); b.close()
bad=[n for n,o in res if not o]; print('\nTOTAL',len(res),'FAILED',len(bad),bad)
