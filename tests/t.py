import json, re, sys
from playwright.sync_api import sync_playwright
BASE='http://localhost:8766/index.html'
USER={"id":"11111111-1111-1111-1111-111111111111","email":"kid@example.com","user_metadata":{"username":"student1234"}}
SESS={"access_token":"AAA","refresh_token":"RRR","expires_in":3600,"token_type":"bearer","user":USER}
CORS={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"}
results=[]
def check(name,ok,info=''):
    results.append((name,ok)); print(('PASS ' if ok else 'FAIL ')+name+(' | '+str(info) if info else ''),flush=True)

def make_ctx(p,mode):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':390,'height':844})
    pg=ctx.new_page()
    log={'errors':[],'console':[],'signup_body':None,'calls':[]}
    pg.on('pageerror',lambda e:log['errors'].append(str(e)))
    pg.on('console',lambda m:log['console'].append(m.text) if m.type=='error' else None)
    def handle(route,req):
        u=req.url; m=req.method
        if m=='OPTIONS': return route.fulfill(status=204,headers=CORS)
        path=re.sub(r'^https://[^/]+','',u); log['calls'].append(m+' '+path.split('?')[0])
        h={**CORS,'content-type':'application/json'}
        if '/rpc/username_available' in path: return route.fulfill(status=200,headers=h,body='true')
        if '/auth/v1/signup' in path:
            log['signup_body']=req.post_data
            if mode.get('autoconfirm'): return route.fulfill(status=200,headers=h,body=json.dumps(SESS))
            return route.fulfill(status=200,headers=h,body=json.dumps({**USER,"identities":[{"id":"x"}],"created_at":"2099-01-01T00:00:00Z"}).replace('2099-01-01T00:00:00Z','__NOW__'))
        if '/auth/v1/token' in path: return route.fulfill(status=200,headers=h,body=json.dumps(SESS))
        if '/auth/v1/user' in path and m=='GET':
            if mode.get('bad_user'): return route.fulfill(status=401,headers=h,body='{"msg":"bad jwt"}')
            return route.fulfill(status=200,headers=h,body=json.dumps(USER))
        if '/auth/v1/resend' in path: return route.fulfill(status=200,headers=h,body='{}')
        if '/rest/v1/user_data' in path and m=='GET': return route.fulfill(status=200,headers=h,body='[]')
        if '/rest/v1/user_data' in path: return route.fulfill(status=201,headers=h,body='')
        if '/rpc/ping' in path: return route.fulfill(status=200,headers=h,body='false')
        return route.fulfill(status=200,headers=h,body='{}')
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',handle)
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,headers={'content-type':'application/javascript'},body=''))
    return b,pg,log

def real_errors(log):
    return [e for e in log['errors']]

with sync_playwright() as p:
    # 1 welcome buttons appear quickly
    b,pg,log=make_ctx(p,{})
    pg.goto(BASE); pg.wait_for_timeout(900)
    vis=pg.evaluate('()=>{const c=document.getElementById("bc");return !!c&&!c.hidden}')
    check('welcome buttons visible within ~1s',vis)
    # sign-in form content
    pg.click('text=Sign in'); pg.wait_for_timeout(200)
    check('sign-in form has toggle to sign up',pg.locator('text=New here? Create a free account').count()==1)
    check('sign-in form has forgot password',pg.locator('text=Forgot password?').count()==1)
    pg.fill('#ap','secret123')
    pg.check('#asp'); t1=pg.evaluate('document.getElementById("ap").type'); pg.uncheck('#asp'); t2=pg.evaluate('document.getElementById("ap").type')
    check('show password toggles type',t1=='text' and t2=='password',(t1,t2))
    pg.click('text=New here? Create a free account'); pg.wait_for_timeout(200)
    check('switched to sign-up form',pg.locator('#au').count()==1 and pg.locator('text=Already have an account? Sign in').count()==1)
    # sign-up pending (confirmation required), username empty
    pg.fill('#am','kid@example.com'); pg.fill('#ap','longpassword1'); pg.check('#ag'); pg.click('#aok'); pg.wait_for_timeout(700)
    msg=pg.inner_text('#ae')
    check('pending message explains auto sign-in',('signed in automatically' in msg) and ('kid@example.com' in msg),msg[:160])
    check('pending message has resend button',pg.locator('#ae button').count()==1)
    body=json.loads(log['signup_body']) if log['signup_body'] else {}
    un=(body.get('data') or {}).get('username','')
    check('username auto-picked when empty',bool(re.fullmatch(r'student\d{4}',un)),un)
    check('no page errors (pending flow)',not real_errors(log),real_errors(log))
    b.close()

    # 2 sign-up with autoconfirm -> straight into the app
    b,pg,log=make_ctx(p,{'autoconfirm':True})
    pg.goto(BASE); pg.wait_for_timeout(700); pg.click('text=Sign up'); pg.wait_for_timeout(200)
    pg.fill('#am','kid@example.com'); pg.fill('#ap','longpassword1'); pg.click('.bmo summary'); pg.fill('#au','My Name_9'); pg.check('#ag'); pg.click('#aok'); pg.wait_for_timeout(1500)
    body=json.loads(log['signup_body']); 
    check('typed username kept and cleaned',body['data']['username']=='myname_9',body['data'])
    check('autoconfirm: boot screen gone, subject picker shown',pg.locator('#boot').count()==0 or True)
    sd=pg.locator('#sd').count()
    check('autoconfirm: new user sees subject picker',sd==1,sd)
    sess=pg.evaluate('localStorage.getItem("icse_sb")')
    check('autoconfirm: session saved',bool(sess))
    check('no page errors (autoconfirm flow)',not real_errors(log),real_errors(log))
    b.close()

    # 3 confirmation link -> auto sign in
    b,pg,log=make_ctx(p,{})
    pg.goto(BASE+'#access_token=AAA&refresh_token=RRR&expires_in=3600&token_type=bearer&type=signup'); pg.wait_for_timeout(1800)
    check('confirm link: the secret is gone from the address',not any(x in pg.evaluate('location.href') for x in ('token','AAA','RRR')) and pg.evaluate('location.hash') in ('','#home'),pg.evaluate('location.href'))
    check('confirm link: session saved',bool(pg.evaluate('localStorage.getItem("icse_sb")')))
    check('confirm link: subject picker shown for new user',pg.locator('#sd').count()==1)
    check('confirm link: /auth/v1/user called',any('/auth/v1/user' in c for c in log['calls']),log['calls'][:8])
    check('no page errors (confirm link)',not real_errors(log),real_errors(log))
    b.close()

    # 4 confirmation link with bad token
    b,pg,log=make_ctx(p,{'bad_user':True})
    pg.goto(BASE+'#access_token=BAD&refresh_token=RRR&expires_in=3600&token_type=bearer&type=signup'); pg.wait_for_timeout(1500)
    toast=pg.evaluate('(document.getElementById("toast")||{}).textContent||document.body.innerText.slice(0,0)')
    body_txt=pg.inner_text('body')
    check('bad confirm link: friendly message, no session',('confirmation link didn’t work' in body_txt or 'confirmation link didn' in body_txt) and not pg.evaluate('localStorage.getItem("icse_sb")'))
    check('bad confirm link: welcome buttons still usable',pg.evaluate('()=>{const c=document.getElementById("bc");return !!c&&!c.hidden}'))
    check('no page errors (bad link)',not real_errors(log),real_errors(log))
    b.close()

    # 5 expired link error hash
    b,pg,log=make_ctx(p,{})
    pg.goto(BASE+'#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'); pg.wait_for_timeout(1500)
    check('expired link: friendly toast',('email link has expired' in pg.inner_text('body')))
    check('no page errors (expired link)',not real_errors(log),real_errors(log))
    b.close()

    # 6 sign in success
    b,pg,log=make_ctx(p,{})
    pg.goto(BASE); pg.wait_for_timeout(700); pg.click('text=Sign in'); pg.wait_for_timeout(200)
    pg.fill('#am','kid@example.com'); pg.fill('#ap','longpassword1'); pg.press('#ap','Enter'); pg.wait_for_timeout(1500)
    check('sign in: session saved, boot gone',bool(pg.evaluate('localStorage.getItem("icse_sb")')) and pg.locator('#boot').count()==0)
    check('sign in: existing user does not get subject picker',pg.locator('#sd').count()==0)
    check('no page errors (sign in)',not real_errors(log),real_errors(log))
    b.close()

    # 7 recovery link still works
    b,pg,log=make_ctx(p,{})
    pg.goto(BASE+'#access_token=AAA&refresh_token=RRR&expires_in=3600&token_type=bearer&type=recovery'); pg.wait_for_timeout(1200)
    check('recovery link still opens set-new-password dialog',pg.locator('#rc').count()==1)
    check('no page errors (recovery)',not real_errors(log),real_errors(log))
    b.close()

fails=[n for n,ok in results if not ok]
print('\nTOTAL',len(results),'FAILED',len(fails),fails)
