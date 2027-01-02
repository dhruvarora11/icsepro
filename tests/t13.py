import json,os
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); BASE='http://127.0.0.1:8766/index.html'; OUT='/tmp/pp'; os.makedirs(OUT,exist_ok=True); res=[]
def check(n,ok,i=''): res.append((n,bool(ok))); print(('PASS ' if ok else 'FAIL ')+n+' | '+str(i)[:260],flush=True)
def setup(b,vp,**k):
    c=b.new_context(viewport=vp,**k); pg=c.new_page(); pg.errs=[]; pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}'))
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
    pg.goto(BASE); pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/f_boot_{vp['width']}.png")
    pg.evaluate('()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y"}}));localStorage.setItem("icse_cur","tester")}')
    pg.goto(BASE); pg.wait_for_timeout(1500); return pg
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=setup(b,{'width':1280,'height':850})
    check('scramble removed',pg.evaluate('document.querySelectorAll("[class*=scr-]").length')==0)
    pg.screenshot(path=OUT+'/f_home.png')
    # rolling
    v=pg.evaluate('''async()=>{document.getElementById("prg").open=true;S.log[today()]=5;render();document.getElementById("stats").scrollIntoView({block:"center",behavior:"instant"});await new Promise(r=>setTimeout(r,900));S.log[today()]=60;render();const a=[];for(let i=0;i<12;i++){await new Promise(r=>setTimeout(r,100));a.push([...document.querySelectorAll("#stats .stat")].find(e=>/Minutes/.test(e.textContent)).querySelector("b").textContent)}return a}''')
    check('stats roll and land on the right number',v[-1]=='60' and len(set(v))>2 and [int(z) for z in v]==sorted(int(z) for z in v),v)
    # glide
    n=pg.evaluate('''async()=>{document.querySelector("#nav").children[1].dispatchEvent(new MouseEvent("click",{bubbles:true,detail:1}));await new Promise(r=>setTimeout(r,90));const g=document.querySelectorAll("#nav .glp").length;await new Promise(r=>setTimeout(r,800));return[g,document.querySelectorAll(".glp,.gl").length,cur]}''')
    check('tab pill glides then cleans up',n[0]==1 and n[1]==0 and n[2]=='list',n)
    w0=pg.evaluate('$("find").offsetWidth'); pg.screenshot(path=OUT+'/f_list.png'); pg.focus('#find'); pg.wait_for_timeout(500); w1=pg.evaluate('$("find").offsetWidth')
    check('search expands on focus',w1>w0,(w0,w1))
    # hold
    pg.evaluate('window.__w=0;window.wipe=()=>{__w++};go("home")'); pg.evaluate('''()=>{let e=$("wipeB");while(e){if(e.tagName=="DETAILS")e.open=true;if(e.classList.contains("pg"))go(e.id.slice(2));e=e.parentElement}}''')
    pg.locator('#wipeB').scroll_into_view_if_needed(); pg.click('#wipeB'); a=pg.evaluate('__w'); bx=pg.locator('#wipeB').bounding_box(); pg.mouse.move(bx['x']+20,bx['y']+10); pg.mouse.down(); pg.wait_for_timeout(1050); pg.mouse.up(); c=pg.evaluate('__w'); pg.focus('#wipeB'); pg.keyboard.press('Enter'); d=pg.evaluate('__w')
    check('delete needs a hold; a tap does nothing; keyboard works',(a,c,d)==(0,1,2),(a,c,d))
    # button progress + handoff
    pg.evaluate('()=>{localStorage.setItem(kk(),"AQ.test");kbUpdate()}')
    q=pg.evaluate('''async()=>{go("a");const o=window.ask;let go1;window.ask=async()=>{const f=async(p,o)=>{await new Promise(r=>go1=r);o.onText({text:"Hello"});return{text:"Hello done"}};f.limits=async()=>({images:true});return f};$("at").value="Q1. Define osmosis";const b=document.querySelector('[onclick="genA()"]');b.click();await new Promise(r=>setTimeout(r,700));const x=[b.classList.contains("busy"),new DOMMatrix(getComputedStyle(b.querySelector(".bpr")).transform).a>0,!!$("ao").querySelector(".think")];go1();await new Promise(r=>setTimeout(r,900));window.ask=o;return x.concat(b.classList.contains("busy"),!!b.querySelector(".bpr"),$("ao").innerText)}''')
    check('AI button becomes progress then resets, skeleton hands over',q[:3]==[True]*3 and q[3:5]==[False,False] and 'Hello done' in q[5],q)
    # favourites
    f=pg.evaluate('''()=>{S.hist=[];for(let i=0;i<10;i++)S.hist.push({n:"P"+i,t:"Paper",o:"x"});render();go("q");favH(9);for(let i=0;i<5;i++){S.hist.unshift({n:"N"+i,t:"Paper",o:"x"});S.hist=capH(S.hist)}render();return[S.hist.length,S.hist.some(h=>h.n=="P9"),document.querySelectorAll("#hist .hrt.on").length]}''')
    check('favourite paper is kept, others capped at 10',f==[11,True,1],f)
    pg.locator('#hist').scroll_into_view_if_needed(); pg.screenshot(path=OUT+'/f_hist.png')
    check('no page errors (desktop)',not pg.errs,pg.errs)
    # malicious backup
    X='<img src=x onerror="window.__x=1">'; Y='" onfocus=window.__x=1 autofocus x="'; Z="');window.__x=1;//"
    for nm,P in [('html',X),('attribute',Y),('script',Z)]:
        data={'ch':{P:[P],'Physics':[P,'Force']},'cats':[P,'Notes'],'ex':{'Physics':'2027-03-08',P:P},'done':{P:1},'tasks':[{'id':P,'title':P,'desc':P,'s':P,'c':P,'k':P,'date':'2026-12-25','d':False,'pri':P,'m':30,'sp':0},{'id':'ok1','title':P,'s':'Physics','c':P,'date':P,'due':P,'d':False}],'conf':{P:P},'log':{P:P},'hist':[{'n':P,'t':P,'o':P+'\n```svg\n<svg onload="window.__x=1"><script>window.__x=1</script></svg>\n```'}],'subs':['Physics',P],'name':P,'th':P,'ia':[{'id':P,'n':P,'t':P,'s':P,'d':P}],'leaks':[{'id':P,'s':P,'r':P,'c':P,'m':P,'t':P,'d':P,'n':P}],'mocks':[{'id':P,'n':P,'name':P,'d':P,'m':{P:P}}],'marks':{P:P},'exM':P,'pt':P,'tg':{P:P}}
        raw=json.dumps({'v':1,'data':data}).replace('"v": 1','"v":1,"__proto__":{"polluted":1}').replace('"ch": {','"ch": {"__proto__":{"polluted":1},',1)
        open('/tmp/evil.json','w').write(raw)
        ctx=setup(b,{'width':1280,'height':850}); ctx.evaluate('()=>{window.__x=0}')
        with ctx.expect_file_chooser() as fc: ctx.evaluate('importData()')
        fc.value.set_files('/tmp/evil.json'); ctx.wait_for_timeout(500)
        ctx.evaluate('''async()=>{for(const [k] of PG){try{go(k);render()}catch(e){}await new Promise(r=>setTimeout(r,60))}try{loadH(0)}catch(e){}try{taskDlg("ok1")}catch(e){}try{palette(true)}catch(e){}}'''); ctx.wait_for_timeout(500)
        bad=ctx.evaluate('''()=>[...document.querySelectorAll("*")].filter(e=>[...e.attributes].some(a=>/^on/.test(a.name)&&/__x=1/.test(a.value))).map(e=>e.outerHTML.slice(0,160)).slice(0,6)''')
        check(f'hostile backup ({nm}) runs no code',ctx.evaluate('window.__x')==0 and not bad and ctx.evaluate('({}).polluted===undefined'),(ctx.evaluate('window.__x'),bad)); print('   render errors:',ctx.errs[:2]); ctx.context.close()
    # normal backup round trip
    r=pg.evaluate('''()=>{const a={ch:{Physics:["Newton's laws & (g)"]},tasks:[{id:"ab1",title:"Sums a-b",d:true}],hist:[{o:"```svg\\n<svg></svg>\\n```"}]};return JSON.stringify(cleanImp(a,"",0))==JSON.stringify(a)}''')
    check('ordinary backup is unchanged',r)
    # phone
    m=setup(b,{'width':390,'height':844},has_touch=True,is_mobile=True); m.screenshot(path=OUT+'/f_phone.png')
    o=[]
    for k in ['home','list','plan','timer','q','a','ck','lk','bf']:
        m.evaluate('(k)=>go(k)',k); m.wait_for_timeout(150); o.append((k,m.evaluate('document.documentElement.scrollWidth')))
    check('phone: no sideways scroll',all(x[1]<=390 for x in o),o)
    m.evaluate('go("lk")'); m.wait_for_timeout(700); nv=m.evaluate('(()=>{const b=document.querySelector("#nav button.on"),r=b.getBoundingClientRect();return[b.innerText,r.left>=0&&r.right<=390,b.scrollWidth<=b.offsetWidth+1]})()'); m.screenshot(path=OUT+'/f_nav.png'); check('phone: open tab shows its full name, in view',nv[1] and nv[2],nv)
    m.evaluate('go("plan")'); m.wait_for_timeout(300); m.screenshot(path=OUT+'/f_phone_plan.png')
    m.evaluate('taskDlg()'); m.wait_for_timeout(700); g=m.evaluate('''()=>{const x=document.querySelector('#td>.pbox').getBoundingClientRect();return[x.left,x.width,Math.round(x.bottom),innerHeight]}''')
    m.screenshot(path=OUT+'/f_sheet.png'); check('phone: dialog is a bottom sheet',g[0]==0 and g[1]==390 and abs(g[2]-g[3])<=1,g)
    y=m.evaluate('''async()=>{const w=()=>new Promise(r=>setTimeout(r,60));$("td").remove();await w();const g=document.querySelectorAll("[inert]>.pbox").length,i=document.querySelectorAll("#td").length;taskDlg();await w();const l=!!$("td");$("td").remove();await new Promise(r=>setTimeout(r,500));return[g,i,l,document.querySelectorAll("body>[inert]:not(#dwr)").length]}''')
    check('dialog closes smoothly and leaves nothing behind',y==[1,0,True,0],y)
    check('no page errors (phone)',not m.errs,m.errs)
    b.close()
print('TOTAL',len(res),'FAILED',[n for n,o in res if not o])
