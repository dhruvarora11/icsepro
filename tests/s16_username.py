"""Changing the username, online and on a device-only account, and the common mistakes a student knows being the same on every device."""
import json
from kit import *
import kit
from cloudkit import Cloud, SIGNED
ME='cloud:11111111-1111-1111-1111-111111111111'
ROW={"ch":{"Physics":["Force","Sound"]},"cats":["Study","Notes","PYQs","Revision"],"ex":{},"done":{"Physics|Force|Notes":True},"tasks":[],"conf":{},"log":{},"hist":[],"subs":["Physics","Mathematics"],"ts":1000,"name":"student1234"}
TOAST='[...document.querySelectorAll(".toast")].map(t=>t.textContent).join()'

def dev(p,C,w=390,h=844,th=None,before='',js=''):
    b,g,er=ctx(p,w,h,OUT,th); C.attach(g); g.goto(kit.BASE); g.evaluate(before or SIGNED)
    if js: g.evaluate(js)
    g.goto(kit.BASE); g.wait_for_timeout(1400); return b,g,er
def open_(g): g.evaluate('go("acc")'); g.wait_for_timeout(300); g.click('#unq'); g.wait_for_selector('#uni')
def try_(g,v): g.fill('#uni',v); g.click('#uns'); g.wait_for_timeout(350); return g.inner_text('#une') if g.query_selector('#une') else ''

def online(p,ck,w,h,th):
    ph=w<700; n=f'online {w}: '; C=Cloud({'json':ROW,'ts':1000}); b,g,er=dev(p,C,w,h,th)
    g.evaluate('go("acc")'); g.wait_for_timeout(300); t=g.inner_text('#accb'); ck(n+'the account page says what the username is and how to sign in','Your username is student1234. You sign in with your email.' in t,t[:400]); look(g,ck,ph,1,n+'account page')
    g.click('#unq'); g.wait_for_timeout(200); ck(n+'the box opens with the name in it, ready to type over',g.evaluate('[document.activeElement.id,$("uni").value,getSelection().toString()||$("uni").value.slice($("uni").selectionStart,$("uni").selectionEnd),$("unb").getAttribute("role")]')==['uni','student1234','student1234','dialog'],g.evaluate('[document.activeElement.id,$("uni").value]')); look(g,ck,ph,1,n+'the box'); g.screenshot(path=OUT+f'name_{w}.png')
    for v,say in (('ab','3 or more'),('two words','no spaces'),('नाम_मेरा','English letters'),('a-b-c','letters, numbers'),('<b>x</b>','letters, numbers'),('student1234','your username now'),('STUDENT1234','your username now')): t=try_(g,v); ck(n+f'“{v}” is refused in plain words',say in t,t)
    ck(n+'none of these were sent anywhere',C.asked==[],C.asked)
    t=try_(g,'Taken_Name'); ck(n+'a name someone else has is refused',t=='That username is taken. Try another' and g.evaluate('UN()')=='student1234' and g.input_value('#uni')=='Taken_Name',t); g.type('#uni','x'); ck(n+'the message goes away while typing',g.inner_text('#une')=='')
    C.asked.clear(); g.fill('#uni','  Aarav_07 '); g.press('#uni','Enter'); g.wait_for_timeout(500); ck(n+'a good name is saved with Enter, in small letters, for the student who is signed in',C.asked==[['aarav_07','Bearer AAA']] and not g.query_selector('#unb'),C.asked); ck(n+'it says so','Your username is now aarav_07' in g.evaluate(TOAST),g.evaluate(TOAST)); ck(n+'the keyboard is back on the button',g.evaluate('document.activeElement.id')=='unq')
    ck(n+'the page shows it','Your username is aarav_07.' in g.inner_text('#accb')); g.click('#acb'); ck(n+'the menu shows it',g.inner_text('#acm b')=='aarav_07'); g.keyboard.press('Escape'); g.evaluate('go("home")'); g.wait_for_timeout(200); ck(n+'Home greets with it',g.inner_text('#hi').endswith(', aarav_07'),g.inner_text('#hi'))
    g.evaluate('push()'); g.wait_for_timeout(500); ck(n+'the work is untouched and still in the same place',C.row['json']['name']=='aarav_07' and C.row['json']['done']==ROW['done'] and g.evaluate('USER')==ME)
    g.goto(kit.BASE); g.wait_for_timeout(1200); ck(n+'it is still there after opening the site again',g.evaluate('[UN(),S.name,!!S.done["Physics|Force|Notes"],CL.sess().refresh_token].join()')=='aarav_07,aarav_07,true,RRR',g.evaluate('[UN(),S.name].join()')); ck(n+'no errors',not er,er)
    # what can go wrong on the way
    open_(g); C.down=True; t=try_(g,'new_name'); ck(n+'no internet: it says so and changes nothing','Check your internet' in t and g.evaluate('UN()')=='aarav_07' and g.is_enabled('#uns') and g.inner_text('#uns')=='Save username',t); C.down=False
    C.rename=404; t=try_(g,'new_name'); ck(n+'if the server cannot do it yet, it says so','can’t be changed just now' in t,t); C.rename=500; t=try_(g,'new_name'); ck(n+'a server problem is explained','short problem' in t,t); C.rename=200
    g.keyboard.press('Escape'); g.wait_for_timeout(100); ck(n+'Escape closes the box',not g.query_selector('#unb')); open_(g); g.click('#unc'); ck(n+'and so does Close',not g.query_selector('#unb') and g.evaluate('UN()')=='aarav_07')
    # the search box
    search(g,ph,'change my username'); g.wait_for_timeout(300); r=bool(g.query_selector('#unb'))
    if not r: g.locator('button:visible:has-text("Change my username")').first.click(); g.wait_for_timeout(300)
    ck(n+'the search box finds it',bool(g.query_selector('#unb'))); b.close()

def keep(p,ck):
    """signed in only until the browser is closed, a sign-in that has run out, another tab"""
    C=Cloud({'json':ROW,'ts':1000}); b,g,er=dev(p,C,before=SIGNED.replace('localStorage','sessionStorage')); open_(g); try_(g,'aarav_07'); ck('keep: someone who did not stay signed in still does not',g.evaluate('[!!localStorage.getItem("icse_sb"),JSON.parse(sessionStorage.getItem("icse_sb")).user.user_metadata.username].join()')=='false,aarav_07'); b.close()
    C=Cloud({'json':ROW,'ts':1000}); b,g,er=dev(p,C); open_(g); g.route('**/auth/v1/token**',lambda r:r.fulfill(status=400,headers=kit.CORS,body='{}')); C.rename=401; t=try_(g,'aarav_07'); ck('keep: a sign-in that has run out is explained','Sign out, then sign in again' in t,t); b.close()
    C=Cloud({'json':ROW,'ts':1000}); b,g,er=dev(p,C); h=g.context.new_page(); C.attach(h); h.goto(kit.BASE); h.wait_for_timeout(1200); open_(g); try_(g,'aarav_07'); g.wait_for_timeout(500); ck('keep: another open tab shows the new name too',h.evaluate('UN()+S.name')=='aarav_07aarav_07',h.evaluate('UN()+S.name')); b.close()

KEYS='''()=>Object.keys(localStorage).filter(k=>/tester|new_me/.test(k)).sort()'''
def device(p,ck,w,h,th):
    """an account that is only on this device: the name is also how the student signs in"""
    ph=w<700; n=f'device {w}: '; b,g,er=ctx(p,w,h,OUT,th); g.goto(kit.BASE)
    g.evaluate('''async()=>{sessionStorage.setItem("booted",1);const s="salt",h=await hp("secret12",s);localStorage.setItem("icse_acc",JSON.stringify({tester:{s,h,e:"a@b.co"},other:{s:"o",h:"o"}}));localStorage.setItem("icse_cur","tester");localStorage.setItem("icse10:other",'{"name":"other"}');
      for(const [k,v] of [["icse_key:","AQ.key"],["icse_ask:",'[1]'],["icse_os:",'{"L":{"a":1}}'],["icse_tc:",'{"s":{"p01":5},"k":{"p02":7},"off":1}'],["icse_seen_v3_",'{"s":{"q":1},"c":3}'],["icse_qfp_v1_",'["f"]']])localStorage.setItem(k+"tester",v);localStorage.setItem("icse_ask:new_me","[\\"left by someone else\\"]")}''')
    g.evaluate('d=>localStorage.setItem("icse10:tester",JSON.stringify(d))',{**OLD,'name':'tester'}); g.goto(kit.BASE); g.wait_for_timeout(1300); open_(g); t=g.inner_text('#unb'); ck(n+'it says that the sign-in name changes','you will sign in with the new username' in t and 'You sign in with your username.' in g.inner_text('#unt'),t); look(g,ck,ph,1,n+'the box')
    t=try_(g,'other'); ck(n+'another account on this device keeps its name','already used on this device' in t and g.evaluate('USER')=='tester' and g.evaluate('localStorage.getItem("icse10:other")')=='{"name":"other"}',t)
    was=g.evaluate('["icse_key:","icse_os:","icse_seen_v3_","icse_qfp_v1_"].map(k=>localStorage.getItem(k+"tester"))'); try_(g,'new_me'); K=g.evaluate(KEYS); ck(n+'every key moved, and none is left under the old name',not g.query_selector('#unb') and not any('tester' in k for k in K) and {'icse10:new_me','icse_key:new_me','icse_ask:new_me','icse_os:new_me','icse_seen_v3_new_me','icse_qfp_v1_new_me'}<=set(K),K); ck(n+'with the same things inside',g.evaluate('["icse_key:","icse_os:","icse_seen_v3_","icse_qfp_v1_"].map(k=>localStorage.getItem(k+"new_me"))')==was and g.evaluate('localStorage.getItem("icse_ask:new_me")')=='[1]')
    ck(n+'the account list has the new name and the recovery email',g.evaluate('[Object.keys(AC()).sort().join(),AC().new_me.e,localStorage.icse_cur].join()')=='new_me,other,a@b.co,new_me',g.evaluate('localStorage.icse_acc')); g.evaluate('S.done["Physics|Sound|Study"]=true;save()'); g.goto(kit.BASE); g.wait_for_timeout(1200); ck(n+'the work is all there after opening the site again',g.evaluate(SEE) and g.evaluate('[USER,S.name,!!S.done["Physics|Sound|Study"],getKey()].join()')=='new_me,new_me,true,AQ.key',g.evaluate('[USER,S.name].join()'))
    g.evaluate('tcUse()'); g.evaluate('tcGo("Physics")'); g.wait_for_timeout(500); ck(n+'the mistakes this student knew are still known',g.inner_text('#tcn').startswith('You know 1 of') and g.evaluate('S.tk')=={'p02':7},g.evaluate('S.tk')); ck(n+'no errors',not er,er)
    g.evaluate('signOut()'); g.click('#sog'); g.wait_for_timeout(600); g.wait_for_function('typeof legacyForm=="function"&&!USER&&!!$("bc")'); g.wait_for_timeout(500); IN='''async u=>{legacyForm("in");$("au").value=u;$("ap").value="secret12";await legacyAuth("in");return $("ae")?$("ae").textContent:""}'''; t=g.evaluate(IN,'tester'); ck(n+'the old name no longer signs in',t=='Wrong username or password',t); g.evaluate(IN,'new_me'); g.wait_for_timeout(600); ck(n+'the new name does, with the same password',g.evaluate('USER')=='new_me' and g.evaluate(SEE)); b.close()

def full(p,ck):
    """no room for a second copy: nothing may be lost"""
    b,g,er=ctx(p,390,800,OUT); start(g,OLD); g.evaluate('''()=>{const real=Storage.prototype.setItem;window.realSet=real;Storage.prototype.setItem=function(k,v){if(k=="icse_acc")throw new DOMException("full","QuotaExceededError");return real.call(this,k,v)}}'''); open_(g); t=try_(g,'new_me'); K=g.evaluate(KEYS)
    ck('full: it says there is no space','not enough space' in t,t); ck('full: the account and the work stay as they were',g.evaluate('USER+S.name')!='new_menew_me' and 'icse10:tester' in K and not any('new_me' in k for k in K) and g.evaluate('!!AC().tester') and g.evaluate(SEE),K); g.evaluate('()=>{Storage.prototype.setItem=realSet}'); g.goto(kit.BASE); g.wait_for_timeout(1100); ck('full: and after opening the site again',g.evaluate('USER')=='tester' and g.evaluate(SEE)); b.close()
    b,g,er=ctx(p,390,800,OUT); start(g,OLD); h=g.context.new_page(); h.goto(kit.BASE); h.wait_for_timeout(1000); open_(g); try_(g,'new_me'); h.wait_for_timeout(1500); ck('full: another open tab follows the new name, so nothing is saved under the old one',h.evaluate('USER')=='new_me' and not any('tester' in k for k in g.evaluate(KEYS)),g.evaluate(KEYS)); b.close()

def known(p,ck):
    """what a student knows moves with them"""
    C=Cloud({'json':ROW,'ts':1000}); NOTE='''()=>localStorage.setItem("icse_tc:%s",'{"s":{"p01":9},"k":{"p01":%d,"%s":20000,"zz":5,"p05":"x"},"off":1}')'''
    A=dev(p,C,js=NOTE%(ME,20000,'p02')); B=dev(p,C,1200,800,js=NOTE%(ME,20005,'p03')); a,c=A[1],B[1]; see=lambda g:(g.evaluate('go("home");tcGo("Physics")'),g.wait_for_timeout(600),g.evaluate('push()'),g.wait_for_timeout(500))
    see(a); ck('known: what was kept on the device before moves into the saved work, and only real cards',C.row['json'].get('tk')=={'p01':20000,'p02':20000},C.row['json'].get('tk')); ck('known: the device keeps only which cards were shown and the switch',a.evaluate(f'JSON.parse(localStorage.getItem("icse_tc:{ME}"))')=={'s':{'p01':9},'off':1},a.evaluate(f'localStorage.getItem("icse_tc:{ME}")'))
    see(c); ck('known: two devices are joined, with the later day',C.row['json']['tk']=={'p01':20005,'p02':20000,'p03':20000},C.row['json']['tk']); ck('known: the second device shows all of them',c.inner_text('#tcn').startswith('You know 3 of'),c.inner_text('#tcn')); ck('known: the page says where it is saved','What you know is saved with your account.' in c.inner_text('#mlc'))
    a.evaluate('cloudInit()'); a.wait_for_timeout(600); ck('known: the first device counts them without opening the page again',a.inner_text('#tcn').startswith('You know 3 of'),a.inner_text('#tcn'))
    c.evaluate('()=>{document.querySelector(".tcd[data-c=Force]").open=true}'); c.click('[data-know="p01"]'); c.evaluate('push()'); c.wait_for_timeout(500); a.evaluate('cloudInit()'); a.wait_for_timeout(600); ck('known: taken back on one is taken back on the other','p01' not in C.row['json']['tk'] and a.inner_text('#tcn').startswith('You know 2 of'),[C.row['json']['tk'],a.inner_text('#tcn')])
    with c.expect_download() as d: c.evaluate('exportData()')
    f=json.load(open(d.value.path(),encoding='utf8')); c.evaluate('S.tk={};save()'); importold(c,f['data']); ck('known: a backup brings them back',c.evaluate('S.tk')=={'p02':20000,'p03':20000},c.evaluate('S.tk')); ck('known: no errors',not A[2] and not B[2],[A[2],B[2]]); A[0].close(); B[0].close()
    b,g,er=ctx(p,390,844,OUT); start(g,{'hist':[{'n':'o','t':'Q','o':'p'}],'tk':'<b>'}); g.evaluate('tcGo("Physics")'); g.wait_for_timeout(500); ck('known: a broken note starts again at 0',g.inner_text('#tcn').startswith('You know 0 of')); g.click('#tcq5'); g.click('#tcsh'); g.click('#tcok'); g.wait_for_timeout(150); ck('known: and works from there',g.evaluate('Object.keys(S.tk).length')==1); g.evaluate('go("home");tcGo("Physics")'); g.wait_for_timeout(400); g.click('#tcb2') if g.query_selector('#tcb2') else None; ck('known: a device-only account is told the truth','What you know is saved on this device only.' in g.inner_text('#mlc'),g.inner_text('#mlc')[-300:]); ck('known: odd, no errors',not er,er); b.close()

def cards(p,ck):
    """where each new card says it comes from"""
    b,g,er=ctx(p,390,844,OUT); start(g,{'hist':[{'n':'o','t':'Q','o':'p'}],'subs':['Commercial Applications','Economic Applications','Hindi','English Literature']}); go_=lambda s,c:(g.evaluate('([s,c])=>tcGo(s,SYL[s].split("|").find(x=>x.startsWith(c)))',[s,c]),g.wait_for_timeout(500)); T=lambda:g.inner_text('.tcd[open]')
    for s,c,k in (('Commercial Applications','Insurance','From the examiners’ report on the 2025 Commercial Studies exam, Question 3'),('Economic Applications','Consumer','From the examiners’ report on the 2024 Economics exam, Question 8'),('Hindi','साहित्य सागर: कविता 3','From the examiners’ report on the 2018 exam, Question 9'),('English Literature','Prose: The Last Lesson','From the examiners’ report on the 2025 exam, Question 5')): go_(s,c); ck(f'cards: {c} names its report',k in T(),T()[:400])
    for s,c in (('Commercial Applications','Types of'),('Economic Applications','International'),('Hindi','साहित्य सागर: कविता 2'),('Hindi','साहित्य सागर: कहानी 3'),('Hindi','व्याकरण: संधि')): go_(s,c); t=T(); ck(f'cards: {c} says we wrote it and claims no report','We wrote this one ourselves. It is not from a CISCE report.' in t and 'What can go wrong' in t and 'What goes wrong' not in t and 'From the examiners' not in t,t[:300]); look(g,ck,1,1,'cards: '+c)
    g.evaluate('tcGo("Commercial Applications")'); g.wait_for_timeout(300); A=g.evaluate('[...$("mlc").querySelectorAll("p.mu a")].map(x=>x.textContent)'); ck('cards: every report is linked, a sister subject by its name',A==['2018 (Commercial Studies)','2019 (Commercial Studies)','2024 (Commercial Studies)','2025 (Commercial Studies)','2026'],A)
    g.evaluate('go("q")'); g.wait_for_timeout(500); ok=g.evaluate('()=>localStorage.removeItem("icse_tc:tester")||TC.pre("Economic Applications",["International Trade"],1)'); t=g.inner_text('#tcv'); ck('cards: before a paper no examiner is named for our own card','to avoid' in t and 'examiners' not in t.lower(),[ok,t[:300],g.evaluate('[cur,SUBS.join(),$("tcv").innerHTML.length,$("p-q").className]')]); ck('cards: no errors',not er,er); b.close()

if __name__=='__main__': main([(online,(390,844,'light')),(online,(1280,860,'dark')),(keep,()),(device,(390,844,'dark')),(device,(1280,860,'light')),(full,()),(known,()),(cards,())])
