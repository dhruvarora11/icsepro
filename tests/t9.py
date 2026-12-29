import json, time
from playwright.sync_api import sync_playwright
BASE='http://127.0.0.1:8766/index.html'
res=[]
def check(n,ok,info=''):
    res.append((n,ok)); print(('PASS ' if ok else 'FAIL ')+n+((' | '+str(info)[:300]) if info else ''),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for label,vp in [('desktop',{'width':1280,'height':800}),('phone',{'width':390,'height':844})]:
        ctx=b.new_context(viewport=vp); pg=ctx.new_page()
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        mp4=[]; pg.on('request',lambda r:mp4.append(r.url) if '.mp4' in r.url else None)
        pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}'))
        pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
        pg.goto(BASE); pg.wait_for_timeout(500)
        pg.evaluate('''()=>{sessionStorage.setItem("booted",1);localStorage.setItem("icse_acc",JSON.stringify({tester:{s:"x",h:"y"}}));localStorage.setItem("icse_cur","tester")}''')
        pg.goto(BASE); pg.wait_for_timeout(900)
        # locked notice with no key
        pg.evaluate('go("ck")'); pg.wait_for_timeout(300)
        g=pg.evaluate('(()=>{const e=document.querySelector("#p-ck .keygate");return e?e.innerText:""})()')
        check(label+': locked notice is plain, says the key is optional and offers a way without it',('free pass' in g) and ('optional' in g) and ('Get a free key' in g) and ('without a key' in g) and ('quota' not in g.lower()),g[:240])
        st=pg.evaluate('$("aist")?$("aist").textContent:""')
        check(label+': "Your AI" card says what to do',('1-minute video' in st or 'video' in st) and 'Gemini' not in st,st)
        pg.evaluate('keyOpen()'); pg.wait_for_timeout(500)
        dlg=pg.evaluate('(()=>{const d=document.getElementById("kd");return {shown:getComputedStyle(d).display,txt:d.innerText,sw:d.scrollWidth,cw:d.clientWidth}})()')
        t=dlg['txt']
        check(label+': dialog opens with the new title',dlg['shown']!='none' and 'Get your free AI key' in pg.evaluate('document.getElementById("kd").textContent'))
        check(label+': explains the key as a free pass and says what "API key" means','free pass' in t and 'Google’s name for it' in t,t[:200])
        bad=[w for w in ['quota','developer terms','Gemini'] if w in t]
        check(label+': no confusing words (quota, developer terms, Gemini, project)',not bad,bad)
        check(label+': direct link to the keys page',pg.evaluate('!!document.querySelector("#kd a[href=\\"https://aistudio.google.com/apikey\\"]")'))
        check(label+': five numbered steps',pg.evaluate('document.querySelectorAll("#kd ol li").length')==5)
        check(label+': no sideways scrolling in the dialog',dlg['sw']<=dlg['cw']+1,dlg)
        v=pg.evaluate('(()=>{const v=document.getElementById("kguide");const r=v.getBoundingClientRect();return {pre:v.preload,src:v.querySelector("source").getAttribute("src"),poster:v.getAttribute("poster"),w:Math.round(r.width),h:Math.round(r.height),vw:innerWidth}})()')
        check(label+': video is there, fits the screen, loads nothing until played',v['pre']=='none' and v['w']<=v['vw'] and abs(v['w']/v['h']-16/9)<0.05 and not mp4,(v,mp4))
        ok=pg.evaluate('fetch("key-guide.jpg").then(r=>r.ok&&r.headers.get("content-type").startsWith("image"))')
        check(label+': poster image is served',ok)
        r=pg.evaluate('''async()=>{const v=document.getElementById("kguide");v.muted=true;const can=v.canPlayType('video/mp4; codecs="avc1.640028"');try{await v.play()}catch(e){return {err:String(e),can}}
          await new Promise(r=>setTimeout(r,2800));return {can,t:v.currentTime,vw:v.videoWidth,vh:v.videoHeight,d:v.duration,paused:v.paused,err:v.error&&v.error.code}}''')
        check(label+': video plays in Chrome (1280x720, about 70 s)',not r.get('err') and r['t']>1.5 and r['vw']==1280 and 68<r['d']<72,r)
        check(label+': video file was requested only after pressing play',any('key-guide.mp4' in u for u in mp4))
        pg.evaluate('document.getElementById("kcl").click()'); pg.wait_for_timeout(300)
        check(label+': closing the dialog pauses the video',pg.evaluate('document.getElementById("kguide").paused')==True)
        pg.evaluate('keyOpen()'); pg.wait_for_timeout(200)
        pg.evaluate('document.getElementById("kguide").play()'); pg.wait_for_timeout(500)
        pg.evaluate('keyDlg(0)'); pg.wait_for_timeout(200)
        check(label+': hiding it another way also pauses',pg.evaluate('document.getElementById("kguide").paused')==True)
        # key flow still works
        pg.evaluate('keyOpen()'); pg.wait_for_timeout(200)
        pg.route('**/generativelanguage.googleapis.com/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{"models":[]}'))
        pg.fill('#ki','AQ.'+'x'*40); pg.wait_for_timeout(1500)
        s=pg.evaluate('$("ks").textContent')
        check(label+': pasting a key still shows CONNECTED',s.startswith('● CONNECTED') and 'Google' in s,s)
        st=pg.evaluate('$("aist").textContent')
        check(label+': card says the key is on',('free AI key is on' in st),st)
        check(label+': no page errors',not errs,errs)
        ctx.close()
    b.close()
bad=[n for n,ok in res if not ok]
print('TOTAL',len(res),'FAILED',bad)
