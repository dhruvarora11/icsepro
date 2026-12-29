import json, re
from playwright.sync_api import sync_playwright
BASE='http://localhost:8766/index.html'
USER={"id":"11111111-1111-1111-1111-111111111111","email":"kid@example.com","user_metadata":{"username":"student1234"}}
CORS={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"}
results=[]
def check(name,ok,info=''):
    results.append((name,ok)); print(('PASS ' if ok else 'FAIL ')+name+(' | '+str(info) if info else ''),flush=True)

def make(p,state):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_context(viewport={'width':390,'height':844}).new_page()
    log={'errors':[],'signups':0,'resends':0,'recovers':0}
    pg.on('pageerror',lambda e:log['errors'].append(str(e)))
    def handle(route,req):
        m=req.method
        if m=='OPTIONS': return route.fulfill(status=204,headers=CORS)
        path=re.sub(r'^https://[^/]+','',req.url)
        h={**CORS,'content-type':'application/json'}
        if '/rpc/username_available' in path: return route.fulfill(status=200,headers=h,body='true')
        if '/auth/v1/signup' in path:
            log['signups']+=1
            e=state.get('signup')
            if e: return route.fulfill(status=429,headers=h,body=json.dumps(e))
            return route.fulfill(status=200,headers=h,body=json.dumps({**USER,"identities":[{"id":"x"}],"created_at":"2099-01-01T00:00:00Z"}))
        if '/auth/v1/resend' in path:
            log['resends']+=1
            e=state.get('resend')
            if e: return route.fulfill(status=429,headers=h,body=json.dumps(e))
            return route.fulfill(status=200,headers=h,body='{}')
        if '/auth/v1/recover' in path:
            log['recovers']+=1
            e=state.get('recover')
            if e: return route.fulfill(status=429,headers=h,body=json.dumps(e))
            return route.fulfill(status=200,headers=h,body='{}')
        if '/auth/v1/token' in path:
            e=state.get('token')
            if e: return route.fulfill(status=400,headers=h,body=json.dumps(e))
            return route.fulfill(status=200,headers=h,body='{}')
        if '/rpc/ping' in path: return route.fulfill(status=200,headers=h,body='false')
        return route.fulfill(status=200,headers=h,body='{}')
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',handle)
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,headers={'content-type':'application/javascript'},body=''))
    return b,pg,log

GLOBAL={"code":429,"error_code":"over_email_send_rate_limit","msg":"email rate limit exceeded"}
COOL={"code":429,"error_code":"over_email_send_rate_limit","msg":"For security purposes, you can only request this after 42 seconds."}
IPLIM={"code":429,"error_code":"over_request_rate_limit","msg":"Request rate limit reached"}

def to_signup(pg):
    pg.goto(BASE); pg.wait_for_timeout(900)
    pg.click('text=Sign in'); pg.wait_for_timeout(150)
    pg.click('text=New here? Create a free account'); pg.wait_for_timeout(150)
    pg.fill('#am','kid@example.com'); pg.fill('#ap','longpassword1'); pg.check('#ag')

def msg(pg): return pg.evaluate('document.getElementById("ae")?document.getElementById("ae").textContent:""')
def btn(pg): return pg.evaluate('(()=>{const b=document.getElementById("aok");return b?{t:b.textContent,d:b.disabled}:null})()')

with sync_playwright() as p:
    # 1 the site-wide hourly email cap
    st={'signup':GLOBAL}; b,pg,log=make(p,st); to_signup(pg)
    pg.click('#aok'); pg.wait_for_timeout(600)
    m=msg(pg); bt=btn(pg)
    check('hourly cap: honest message, not blaming the student',"email service is busy" in m and "isn’t your fault" in m,m)
    check('hourly cap: no raw code or "too many attempts"',"429" not in m and "over_" not in m.lower() and "too many attempts" not in m.lower())
    check('hourly cap: Enter button locked with a countdown',bt and bt['d'] and re.search(r'Create my account \(\d+s\)',bt['t']),bt)
    pg.click('#aok',force=True,timeout=1500) if False else None
    n0=log['signups']; pg.evaluate('document.getElementById("aok").click()'); pg.wait_for_timeout(300)
    check('hourly cap: locked button cannot re-send while counting down',log['signups']==n0,(n0,log['signups']))
    pg.focus('#ap'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    check('hourly cap: pressing Enter on the keyboard is also blocked during the countdown',log['signups']==n0,(n0,log['signups']))
    pg.wait_for_timeout(21500)
    bt=btn(pg)
    check('hourly cap: button unlocks after the countdown',bt and not bt['d'] and bt['t']=='Create my account',bt)
    st['signup']=None; pg.click('#aok'); pg.wait_for_timeout(700)
    m=msg(pg)
    check('after the cap clears the same form signs up (pending email)',"Account created" in m and "We emailed a link" in m,m)
    bt=btn(pg)
    check('after a successful sign-up the button is locked ~60s (no repeat email)',bt and bt['d'] and re.search(r'Create my account \((5\d|60)s\)',bt['t']),bt)
    check('no page errors (hourly cap)',not log['errors'],log['errors'])
    b.close()

    # 2 one email per address per minute
    st={'signup':COOL}; b,pg,log=make(p,st); to_signup(pg)
    pg.click('#aok'); pg.wait_for_timeout(600)
    m=msg(pg); bt=btn(pg)
    check('per-address cooldown: says to wait 42 seconds',"Wait 42 seconds" in m,m)
    check('per-address cooldown: countdown starts at ~42',bt and bt['d'] and re.search(r'Create my account \((4[0-2]|3\d)s\)',bt['t']),bt)
    check('no page errors (cooldown)',not log['errors'],log['errors'])
    b.close()

    # 3 per-network limit
    st={'signup':IPLIM}; b,pg,log=make(p,st); to_signup(pg)
    pg.click('#aok'); pg.wait_for_timeout(600)
    m=msg(pg)
    check('network limit: message mentions shared wi-fi, nothing raw',"your network" in m and "Wi-Fi" in m and "429" not in m,m)
    b.close()

    # 4 resend flow after sign-up: success locks the button, error shows the wait
    st={}; b,pg,log=make(p,st); to_signup(pg)
    pg.click('#aok'); pg.wait_for_timeout(600)
    rb=pg.locator('text=Resend confirmation email')
    check('resend button shown after sign-up and locked for a minute',rb.count()==1 and pg.evaluate('[...document.querySelectorAll("#ae button")].every(x=>x.disabled)'))
    st['resend']=COOL
    pg.evaluate('document.querySelector("#ae button").disabled=false'); pg.click('#ae button'); pg.wait_for_timeout(500)
    m=msg(pg)
    check('resend hit by cooldown: shows wait text and a locked resend button',"Wait 42 seconds" in m and pg.evaluate('[...document.querySelectorAll("#ae button")].some(x=>x.disabled&&/Resend confirmation email \\(\\d+s\\)/.test(x.textContent))'),m[:140])
    b.close()

    # 5 password reset: lock after send, wait text on limit
    st={'recover':GLOBAL}; b,pg,log=make(p,st)
    pg.goto(BASE); pg.wait_for_timeout(900); pg.click('text=Sign in'); pg.wait_for_timeout(150); pg.click('text=Forgot password?'); pg.wait_for_timeout(150)
    pg.fill('#fe','kid@example.com'); pg.click('#fok'); pg.wait_for_timeout(500)
    fe=pg.evaluate('document.getElementById("fer").textContent'); fb=pg.evaluate('(()=>{const b=document.getElementById("fok");return {t:b.textContent,d:b.disabled}})()')
    check('reset link hit by the hourly cap: honest message and countdown',"email service is busy" in fe and fb['d'] and re.search(r'Send reset link \(\d+s\)',fb['t']),(fe[:80],fb))
    st['recover']=None
    b.close()
    b,pg,log=make(p,{})
    pg.goto(BASE); pg.wait_for_timeout(900); pg.click('text=Sign in'); pg.wait_for_timeout(150); pg.click('text=Forgot password?'); pg.wait_for_timeout(150)
    pg.fill('#fe','kid@example.com'); pg.click('#fok'); pg.wait_for_timeout(500)
    fe=pg.evaluate('document.getElementById("fer").textContent'); fb=pg.evaluate('(()=>{const b=document.getElementById("fok");return {t:b.textContent,d:b.disabled}})()')
    check('reset link sent: success text and button locked ~60s',"reset link is on its way" in fe and fb['d'],(fe[:60],fb))
    check('no page errors (reset)',not log['errors'],log['errors'])
    b.close()

    # 6 sign-in with an unconfirmed email still offers resend, and ordinary wrong password is unchanged
    st={'token':{"code":400,"error_code":"email_not_confirmed","msg":"Email not confirmed"}}; b,pg,log=make(p,st)
    pg.goto(BASE); pg.wait_for_timeout(900); pg.click('text=Sign in'); pg.wait_for_timeout(150)
    pg.fill('#am','kid@example.com'); pg.fill('#ap','longpassword1'); pg.click('#aok'); pg.wait_for_timeout(500)
    check('unconfirmed email: message + resend button still shown',"Confirm your email first" in msg(pg) and pg.locator('text=Resend confirmation email').count()==1)
    b.close()
    st={'token':{"code":400,"error_code":"invalid_credentials","msg":"Invalid login credentials"}}; b,pg,log=make(p,st)
    pg.goto(BASE); pg.wait_for_timeout(900); pg.click('text=Sign in'); pg.wait_for_timeout(150)
    pg.fill('#am','kid@example.com'); pg.fill('#ap','wrongpass99'); pg.click('#aok'); pg.wait_for_timeout(500)
    bt=btn(pg)
    check('wrong password: plain message and button usable straight away',"Wrong email or password" in msg(pg) and bt and not bt['d'] and bt['t']=='Sign in',(msg(pg),bt))
    b.close()

bad=[n for n,ok in results if not ok]
print('\nTOTAL',len(results),'FAILED',bad)
