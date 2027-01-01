"""The account server is down for a while (planned repairs, an error, no answer): the site opens, nobody is signed out, nothing is lost,
and the work goes online by itself when the server is back. A real "no" from the server still signs the student out."""
from kit import *
import kit, json
from cloudkit import Cloud, SIGNED
ROW={"ch":{"Physics":["Force","Sound"]},"cats":["Study","Notes","PYQs","Revision"],"ex":{},"done":{"Physics|Force|Notes":True},"tasks":[],"conf":{},"log":{},"hist":[],"subs":["Physics","Mathematics"],"ts":1000,"name":"s"}
# the app's long waits (20 seconds for an answer, and the time before it asks again) are ten times shorter here, and the page notes how long it meant to wait
FAST='{const t=window.setTimeout;window.LATER=[];window.setTimeout=(f,m,...a)=>{if(m>=10000&&/cloudSync/.test(String(f)))LATER.push(Math.round(m/1000));return t(f,m>=10000?m/10:m,...a)}}'
WAYS={'no connection':None,'no answer':'hang','error page':(503,'text/html','<html>Service unavailable</html>'),'database error':(500,'application/json','{"code":500,"error_code":"unexpected_failure","msg":"Database error granting user"}'),
 'too slow':(504,'application/json','{"code":"PGRST003","message":"Timed out acquiring connection from connection pool."}'),'a page in between':(403,'text/html','<html>Blocked for now</html>'),'the door is locked':(401,'application/json','{"message":"Invalid API key"}')}
RUNOUT='()=>{const s=JSON.parse(localStorage.getItem("icse_sb"));s.expires_at=1;localStorage.setItem("icse_sb",JSON.stringify(s))}'
def nap(g,ms): g.evaluate('n=>new Promise(r=>setTimeout(r,n))',ms)
def server(g,C):
    """C.way says how the server fails now; 'ok' is the usual pretend server"""
    C.way='ok'; C.attach(g); g.add_init_script(FAST)
    def h(route,req):
        if C.way=='ok' or req.method=='OPTIONS': return route.fallback()
        w=WAYS[C.way]
        if w=='hang': return
        if not w: return route.abort()
        route.fulfill(status=w[0],headers={**kit.CORS,'content-type':w[1]},body=w[2])
    g.route('**/*supabase.co/**',h)
def student(p,w=390):
    C=Cloud({'json':dict(ROW),'ts':1000}); b,g,er=ctx(p,w,800,OUT); server(g,C); g.goto(kit.BASE); g.evaluate(SIGNED); g.goto(kit.BASE); g.wait_for_function('$("syn").textContent=="Saved"'); return C,b,g,er
def saved(C,g,k,s=20):
    for i in range(s*5):
        if C.row['json']['done'].get(k): return True
        nap(g,200)
def down(p,ck,way,w):
    n=way+': '; C,b,g,er=student(p,w); C.way=way; g.evaluate(RUNOUT)  # the sign-in has to be renewed just then
    g.goto(kit.BASE,wait_until='load'); g.wait_for_selector('#nxt',state='attached'); ck(n+'the site opens',g.is_visible('#p-home') and not g.query_selector('#boot'))
    g.evaluate('()=>{S.done["Physics|Sound|Study"]=true;save();push()}'); g.wait_for_function('$("syn").textContent=="Local only"'); ck(n+'the student is still signed in',g.evaluate('!!CLU&&!!CL.sess()'))
    g.evaluate('go("ch")'); g.wait_for_selector('#p-ch button:has-text("Try again")'); ck(n+'the challenge page says what is wrong',g.evaluate('/Couldn’t reach|server’s side/.test($("dcb").textContent)'),g.inner_text('#dcb')); g.evaluate('go("home")')
    g.goto(kit.BASE,wait_until='load'); ck(n+'the work is there when the site is opened again',g.evaluate('!!S.done["Physics|Sound|Study"]&&!!CLU'))
    # another device saved meanwhile; then the server is back, and this student only keeps the page open
    g.wait_for_function('$("syn").textContent=="Local only"'); C.row={'json':{**C.row['json'],'done':{**C.row['json']['done'],'Physics|Force|PYQs':True},'ts':C.row['ts']+5},'ts':C.row['ts']+5}; C.way='ok'
    ck(n+'it is saved by itself when the server is back',saved(C,g,'Physics|Sound|Study')); g.wait_for_function('$("syn").textContent=="Saved"'); d=C.row['json']['done']; ck(n+'work from the other device is kept too',d.get('Physics|Force|PYQs') and d.get('Physics|Force|Notes'),d)
    bad=[e for e in er if 'Failed to load resource' not in e]; ck(n+'no errors',not bad,bad); b.close()
def calm(p,ck):
    C,b,g,er=student(p); C.way='no connection'; g.evaluate('()=>{LATER.length=0;S.done["Physics|Sound|Study"]=true;save();push()}'); g.wait_for_function('LATER.length>3',timeout=60000); L=g.evaluate('LATER')
    ck('it waits longer each time before it asks again',all(.7*x<=y<=1.3*x for x,y in zip((20,40,80,160),L)),L); g.evaluate('csN=40;LATER.length=0;push()'); g.wait_for_function('LATER.length'); L=g.evaluate('LATER[0]'); ck('and never longer than about 5 minutes',200<=L<=380,L)
    C.way='ok'; g.evaluate('push()'); ck('a save that works is still saved at once',saved(C,g,'Physics|Sound|Study',5)); g.evaluate('()=>{LATER.length=0}'); nap(g,2500); ck('and nothing more is asked afterwards',g.evaluate('LATER.length+csN')==0); b.close()
def door(p,ck):
    """signing in while the server has trouble: the student is never blamed for it"""
    b,g,er=ctx(p,390,800,OUT); C=Cloud(); server(g,C); g.goto(kit.BASE); g.wait_for_selector('#bc button'); g.wait_for_timeout(500)
    def go(m):
        g.evaluate('m=>authForm(m)',m); g.fill('#am','kid@example.com'); g.fill('#ap','longpass123')
        if m=='up': g.check('#ag')
        g.click('#aok'); g.wait_for_function('$("ae").textContent'); return g.inner_text('#ae')
    for way,say in(('database error','short problem'),('error page','short problem'),('no connection','Couldn’t reach the server')):
        C.way=way
        for m in('in','up'): t=go(m); ck(f'{way}, sign {m}: the true reason',say in t,t)
    C.way='ok'; g.route('**/auth/v1/signup**',lambda r:r.fulfill(status=500,headers={**kit.CORS,'content-type':'application/json'},body='{"code":500,"error_code":"unexpected_failure","msg":"Database error saving new user"}')); t=go('up'); ck('a name that is taken is still explained','username is taken' in t,t); b.close()
def refused(p,ck):
    C,b,g,er=student(p); g.evaluate('()=>{S.done["Physics|Sound|Study"]=true;save()}'); g.route('**/auth/v1/token**',lambda r:r.fulfill(status=400,headers={**kit.CORS,'content-type':'application/json'},body='{"code":400,"error_code":"refresh_token_not_found","msg":"Invalid Refresh Token: Refresh Token Not Found"}')); g.evaluate(RUNOUT); g.goto(kit.BASE,wait_until='load')
    g.wait_for_selector('#boot'); ck('a real no from the server signs the student out',g.evaluate('!CLU&&!CL.sess()')); ck('and the work stays on the device',g.evaluate('!!JSON.parse(localStorage.getItem("icse10:cloud:11111111-1111-1111-1111-111111111111")).done["Physics|Sound|Study"]')); b.close()
if __name__=='__main__': main([(down,(w,1366 if i%3==1 else 390)) for i,w in enumerate(WAYS)]+[(calm,()),(door,()),(refused,())])
