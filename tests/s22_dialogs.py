"""Every pop-up window: it has a name, the keyboard stays inside, Escape and its Close button do the same, and the keyboard goes back to the button that opened it."""
from kit import *
from cloudkit import Cloud
DATA={'subs':['Physics','Chemistry','Mathematics'],'tasks':[{'id':'a','s':'Physics','c':'Force','k':'Study','m':25,'d':False,'date':'@0','pri':1,'sp':0}]}
IN='''i=>{const d=document.getElementById(i),a=document.activeElement;return !!d&&d.contains(a)&&a!==d}'''
UP='''i=>{const d=document.getElementById(i);return !!d&&d.isConnected&&getComputedStyle(d).display!="none"}'''
BEHIND='''i=>[...document.body.children].filter(n=>n.id!=i&&!/SCRIPT|STYLE|NOSCRIPT/.test(n.nodeName)&&!n.inert&&n.getClientRects().length&&!n.classList.contains("toast")).map(n=>n.id||n.nodeName)'''
OPENER='''()=>{const a=document.activeElement;return a?(a.id||"")+"|"+(a.getAttribute("onclick")||"")+"|"+a.textContent.trim().slice(0,30):""}'''
# name, id, the page, the button that opens it, its Close button, what a screen reader says
WIN=[('subjects','sd','list','button[onclick="subjDlg()"]',None,'Which subjects do you take?'),('syllabus','ed','list','button[onclick="editSyl()"]','#edc','Edit syllabus and categories'),('new task','td','plan','#pdd button:has-text("Add task")','#tdcl','New task'),
 ('username','unb','acc','#unq','#unc','Change your username'),('AI key','kd','acc','#zz4','#kcl','Use your own AI key'),('recovery email','em','acc','button[onclick="myMail()"]','#emc','Recovery email'),
 ('cloud account','ug','acc','#zz1','#ugc','Move to a cloud account'),('colours','ts','acc','#zz2','#tcl','Colours and background'),('one subject','sj','acc','#zz3','button:has-text("Close")','Physics')]
MORE='''()=>{[["zz1","upgradeDlg()"],["zz2","theme()"],["zz3","pSubjOpen('Physics')"],["zz4","keyOpen()"]].forEach(([i,f])=>{const b=document.createElement("button");b.id=i;b.textContent=i;b.setAttribute("onclick",f);document.getElementById("accb").append(b)})}'''
def data(g): return g.evaluate('d=>JSON.parse(JSON.stringify(d).replaceAll("@0",new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)))',DATA)
def begin(p,w,h,theme=None):
    b,g,er=ctx(p,w,h,OUT,theme); g.goto(BASE); start(g,data(g)); g.evaluate(MORE); g.evaluate('$("syc").open=true'); return b,g,er
def settle(g,ms=450): g.wait_for_timeout(ms)
def tabs(g,i,key,n=60):
    """press Tab n times: how many times the keyboard left the window, and how many different controls it reached"""
    out=0; seen=set()
    for k in range(n):
        g.keyboard.press(key); out+=not g.evaluate(IN,i); seen.add(g.evaluate('(()=>{const a=document.activeElement;return (a.id||"")+a.nodeName+[...document.querySelectorAll("*")].indexOf(a)})()'))
    return out,len(seen)

def windows(p,ck,w,h,theme):
    b,g,er=begin(p,w,h,theme); D=[]; g.on('dialog',lambda d:(D.append(d.message),d.accept()))
    for nm,i,page,opener,close,name in WIN:
        n=f'{w} {nm}: '; g.evaluate('p=>go(p)',page); settle(g,250); o=g.locator(opener).first; o.scroll_into_view_if_needed(); o.focus(); was=g.evaluate(OPENER); g.keyboard.press('Enter'); settle(g)
        if not g.evaluate(UP,i): ck(n+'opens with the keyboard',False); continue
        a=g.evaluate('i=>{const d=document.getElementById(i);return[d.getAttribute("role"),d.getAttribute("aria-modal"),d.getAttribute("aria-label")||""]}',i); ck(n+'it is a window with a name',a[:2]==['dialog','true'] and a[2].startswith(name),a)
        ck(n+'the keyboard starts inside',g.evaluate(IN,i),g.evaluate(OPENER)); x=g.evaluate(BEHIND,i); ck(n+'nothing behind it can be reached',not x,x); f,s=tabs(g,i,'Tab'),tabs(g,i,'Shift+Tab'); ck(n+'60 times Tab and 60 times back stay inside',f[0]==s[0]==0 and f[1]==s[1]>0,(f,s)); g.keyboard.press('Control+k'); g.wait_for_timeout(80); ck(n+'Ask does not open over it',g.evaluate('$("pal").hidden'))
        g.keyboard.press('Escape'); settle(g); ck(n+'Escape closes it',not g.evaluate(UP,i)); ck(n+'and the keyboard is back on the button',g.evaluate(OPENER)==was,(g.evaluate(OPENER),was)); ck(n+'and the page can be used again',g.evaluate('!document.querySelector("main").inert&&!document.querySelector("header").inert&&!DL.length'))
        if close:
            g.keyboard.press('Enter'); settle(g); g.locator(f'#{i} {close}').click(); settle(g); ck(n+'its own button closes it the same way',not g.evaluate(UP,i) and g.evaluate(OPENER)==was,(g.evaluate(UP,i),g.evaluate(OPENER)))
    ck(f'{w}: no question was asked for these',not D,D)
    # the changes made in the syllabus are kept, by Escape as by Close
    g.evaluate('go("list");flt=0;render()'); g.locator('button[onclick="editSyl()"]').first.click(); settle(g); g.locator('#edl input').first.fill('Force changed'); g.keyboard.press('Escape'); settle(g); ck(f'{w} syllabus: Escape keeps the changes, as Close does',g.evaluate('S.ch[SUBS[0]][0]')=='Force changed',g.evaluate('S.ch[SUBS[0]][0]'))
    # the planner is drawn again when a task is saved: the keyboard still finds its place
    g.evaluate('go("plan")'); settle(g,250); o=g.locator('#pdd button:has-text("Add task")').first; o.focus(); g.keyboard.press('Enter'); settle(g); g.keyboard.type('Pack my bag'); g.keyboard.press('Enter'); settle(g); ck(f'{w} new task: after saving, the keyboard is on Add task again',g.evaluate('S.tasks.length')==2 and 'Add task' in g.evaluate(OPENER),g.evaluate(OPENER))
    # a window over a window
    g.evaluate('pSubjOpen("Physics")'); settle(g); g.locator('#sj button:has-text("Add task")').focus(); g.keyboard.press('Enter'); settle(g); ck(f'{w}: a second window covers the first',g.evaluate(UP,'td') and g.evaluate('$("sj").inert') and g.evaluate(IN,'td')); g.keyboard.type('Second'); g.keyboard.press('Enter'); settle(g); ck(f'{w}: saving goes back to the first one, drawn again',g.evaluate(UP,'sj') and not g.evaluate(UP,'td') and not g.evaluate('$("sj").inert') and g.evaluate(IN,'sj') and g.evaluate('document.querySelector("main").inert'),g.evaluate(OPENER))
    g.keyboard.press('Escape'); settle(g); ck(f'{w}: and Escape closes that one',not g.evaluate(UP,'sj') and not g.evaluate('document.querySelector("main").inert'))
    # colours: the keyboard stays on the choice just made
    g.evaluate('theme()'); settle(g); g.locator('#ts [data-t]').nth(2).focus(); g.keyboard.press('Enter'); g.wait_for_timeout(200); ck(f'{w} colours: the keyboard stays on the colour chosen',g.evaluate('document.activeElement.dataset.t===document.querySelector("#ts .sw .on").dataset.t')); g.screenshot(path=f'{OUT}s22_ts_{w}.png'); g.keyboard.press('Escape'); settle(g)
    # from the Account menu
    if w>700:
        g.focus('#acb'); g.keyboard.press('Enter'); g.wait_for_timeout(200); g.keyboard.press('Enter'); settle(g); ck('menu: My subjects opens from the Account menu',g.evaluate(UP,'sd')); g.keyboard.press('Escape'); settle(g); ck('menu: and the keyboard goes back to Account',g.evaluate('document.activeElement.id')=='acb',g.evaluate(OPENER))
    ck(f'{w}: no errors',not er,er); b.close()

def password(p,ck):
    """a new password: the link works once, so closing asks first"""
    b,g,er=begin(p,390,844); D=[]; yes=[0]; g.on('dialog',lambda d:(D.append(d.message),d.accept() if yes[0] else d.dismiss())); n='password: '
    g.evaluate('CL.rec={access_token:"A",refresh_token:"R",expires_in:3600};recDlg()'); settle(g); ck(n+'the first box is ready',g.evaluate('document.activeElement.id')=='rp1'); f=tabs(g,'rc','Tab',20); ck(n+'the keyboard stays inside',f[0]==0 and f[1]==4,f); g.keyboard.press('Escape'); settle(g); ck(n+'Escape asks first',len(D)==1 and 'new link' in D[0] and g.evaluate(UP,'rc'),D); g.click('#rpc'); settle(g); ck(n+'Cancel asks too',len(D)==2 and g.evaluate(UP,'rc')); yes[0]=1; g.click('#rpc'); settle(g); ck(n+'and closes on yes',not g.evaluate(UP,'rc')); ck(n+'no errors',not er,er); b.close()

def swipe(g,x0,y,x1,steps=12):
    c=g.context.new_cdp_session(g); c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y}]})
    for k in range(1,steps+1): c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*k/steps,'y':y}]}); g.evaluate('new Promise(r=>setTimeout(r,16))')
    c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); g.wait_for_timeout(700)
def swipes(p,ck):
    b,g,er=begin(p,390,844)
    for nm,i,page,opener,close,name in WIN:
        g.evaluate('p=>go(p)',page); settle(g,250); o=g.locator(opener).first; o.scroll_into_view_if_needed(); o.click(); settle(g,600); r=g.evaluate('i=>{const r=document.querySelector("#"+i+">.pbox").getBoundingClientRect();return[r.top,r.height]}',i); y=r[0]+22
        swipe(g,60,y,150); mid=g.evaluate(UP,i); swipe(g,60,y,350); ck(f'swipe: {nm} stays for a short swipe and closes with a long one',mid and not g.evaluate(UP,i) and not g.evaluate('DL.length||document.querySelector("main").inert'),(mid,g.evaluate(UP,i)))
    g.evaluate('go("acc")'); g.click('#zz3'); settle(g,600); g.mouse.click(195,60); settle(g); ck('swipe: a tap outside still closes the week of one subject',not g.evaluate(UP,'sj')); g.click('#unq'); settle(g,600); g.mouse.click(195,60); settle(g); ck('swipe: but not a window with typing in it',g.evaluate(UP,'unb')); g.keyboard.press('Escape')
    g.evaluate('go("home")'); settle(g,300); swipe(g,300,420,60); ck('swipe: the tabs can still be swiped',g.evaluate('cur')=='list',g.evaluate('cur')); ck('swipe: no errors',not er,er); b.close()

TEN='S.subs&&S.subs.length==10&&S.subs.every((s,i)=>s==ALL[i]&&(S.ch[s]||[]).length>3)'
def subjects(p,ck,how,w,h):
    """a new student who closes the first question goes on with the ten usual subjects"""
    b,g,er=ctx(p,w,h,OUT); n=f'new student, {how}: '; C=Cloud(None); C.attach(g); g.add_init_script('''window.TT=[];new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>n.classList&&n.classList.contains("toast")&&TT.push(n.textContent)))).observe(document,{childList:true,subtree:true})''')
    if how=='email link': g.goto(BASE+'#access_token=AAA&refresh_token=RRR&expires_in=3600&type=signup')
    else:
        g.goto(BASE); g.wait_for_selector('#bc button')
        if how=='online': g.click('#bc button:has-text("Sign up")'); g.fill('#am','kid@example.com'); g.fill('#ap','longpassword1'); g.click('#ag'); g.click('#aok')
        else: g.evaluate('legacyForm("up")'); g.fill('#au','newkid'); g.fill('#am','kid@example.com'); g.fill('#ap','longpassword1'); g.click('#ag'); g.click('#bc button.p')
    g.wait_for_selector('#sd',timeout=20000); settle(g); ck(n+'the subjects are asked for, and the keyboard is there',g.evaluate(IN,'sd')); g.locator('#sd input').first.click(); g.keyboard.press('Escape'); settle(g,1100)
    ck(n+'Escape goes on into the site',not g.evaluate(UP,'sd') and g.locator('#boot').count()==0 and g.evaluate('cur')=='home'); ck(n+'with the ten usual subjects',g.evaluate(TEN),g.evaluate('S.subs')); ck(n+'and says where to change them',g.evaluate('TT.includes("You can change your subjects in Checklist")'),g.evaluate('TT'))
    g.evaluate('go("list");$("syc").open=true'); settle(g,400); g.locator('button[onclick="subjDlg()"]').first.click(); settle(g,2600); g.evaluate('TT=[]'); g.locator('#sd input').first.click(); g.keyboard.press('Escape'); settle(g); ck(n+'later, Escape changes nothing',g.evaluate(TEN) and g.evaluate('TT')==[],g.evaluate('[S.subs,TT]')); g.locator('button[onclick="subjDlg()"]').first.click(); settle(g); g.locator('#sd input').first.click(); g.click('#sdb'); settle(g); ck(n+'and saving does',g.evaluate('S.subs.length')==9)
    g.reload(); g.wait_for_timeout(1300); ck(n+'it is not asked again',not g.evaluate(UP,'sd') and g.evaluate('S.subs.length')==9); ck(n+'no errors',not er,er); b.close()

def keys(p,ck):
    b,g,er=begin(p,1366,850); g.evaluate('go("home")'); bad=[]
    for k in '1234567890': g.keyboard.press(k); g.wait_for_timeout(40); g.evaluate('cur')!='home' and bad.append(k)
    ck('keys: numbers do nothing',not bad,bad); g.evaluate('go("timer");document.activeElement.blur()'); g.keyboard.press('Space'); g.wait_for_timeout(100); a=g.evaluate('T.run'); g.keyboard.press('Space'); g.wait_for_timeout(100); ck('keys: Space starts and pauses the timer',a and not g.evaluate('T.run'))
    g.click('#tcard .chip:has-text("45 min")'); g.keyboard.press('Space'); g.wait_for_timeout(100); ck('keys: also after a click on a length',g.evaluate('T.run') and g.evaluate('T.tot')==2700,g.evaluate('[T.run,T.tot]')); g.focus('#sb'); g.keyboard.press('Shift+Tab'); g.keyboard.press('Space'); g.wait_for_timeout(150); ck('keys: on a button reached with Tab, Space presses that button',not g.evaluate('T.run') and g.inner_text('#clock')=='45:00',g.inner_text('#clock'))
    g.evaluate('editSyl()'); settle(g); g.locator('#edc').focus(); g.keyboard.press('Space'); settle(g); ck('keys: in a window, Space does not start the timer',not g.evaluate('T.run') and not g.evaluate(UP,'ed')); g.keyboard.press('Control+k'); g.wait_for_timeout(200); ck('keys: Ctrl+K still opens Ask',not g.evaluate('$("pal").hidden')); g.keyboard.press('Escape'); ck('keys: no errors',not er,er); b.close()
    b,g,er=ctx(p,1366,850,OUT); g.goto(BASE); g.wait_for_selector('#bc button'); t=g.inner_text('#bc'); g.keyboard.press('2'); g.wait_for_timeout(100); ck('keys: numbers do nothing on the first screen',g.inner_text('#bc')==t); b.close()

def labels(p,ck):
    """every box on the sign-in screens has its name above it, a ticked box shows a tick, and the main button is on the screen"""
    TICK='(()=>{const e=$("%s"),b=getComputedStyle(e,"::before"),r=e.getBoundingClientRect();return r.width>=18&&b.display!="none"&&parseFloat(b.width)>=10&&b.display!="inline"&&b.clipPath=="inset(0px)"})()'
    NAMES='[...document.querySelectorAll("#bc input:not([type=checkbox]),.pbox input:not([type=checkbox]):not(#pi):not(#ki)")].filter(e=>e.checkVisibility()).map(e=>{const l=e.labels[0];if(!l)return "no label "+e.id;const a=l.getBoundingClientRect(),b=e.getBoundingClientRect();return a.height>0&&a.bottom<=b.top+1&&parseFloat(getComputedStyle(l).fontSize)>=14?l.textContent:"bad place "+e.id})'
    for w,h in ((390,844),(1366,850)):
        b,g,er=ctx(p,w,h,OUT); g.goto(BASE); g.wait_for_selector('#bc button'); n=f'labels {w}: '
        g.evaluate('authForm("up")'); g.wait_for_timeout(450); r=g.evaluate(NAMES); ck(n+'sign up',r==['Email','Password (8 or more characters)'],r); ck(n+'the main button is on the screen without scrolling',g.evaluate('$("aok").getBoundingClientRect().bottom<=innerHeight&&$("boot").scrollTop==0'),g.evaluate('$("aok").getBoundingClientRect().bottom')); g.click('.bmo summary'); r=g.evaluate(NAMES); ck(n+'and the username',r[-1:]==['Username (optional)'],r)
        g.click('#ag'); g.wait_for_timeout(350); ck(n+'a ticked box shows a tick',g.evaluate(TICK%'ar') and g.evaluate(TICK%'ag')); g.click('#ag'); g.wait_for_timeout(350); ck(n+'and an empty one does not',not g.evaluate(TICK%'ag')); ck(n+'no sideways scrolling, one highlighted button',not g.evaluate(WIDE) and g.evaluate(MAIN)==['Create my account'],g.evaluate(MAIN))
        g.evaluate('authForm("in")'); r=g.evaluate(NAMES); ck(n+'sign in',r==['Email','Password'],r); g.evaluate('forgotForm()'); r=g.evaluate(NAMES); ck(n+'reset',r==['Email'],r); g.evaluate('legacyForm("up")'); r=g.evaluate(NAMES); ck(n+'device account',r==['Username','Email, to reset your password later','Password (6 or more characters)'],r); g.evaluate('lForgotForm()'); r=g.evaluate(NAMES); ck(n+'device account reset',r==['Username','Email','New password (6 or more characters)'],r)
        g.evaluate('authForm("in")'); g.focus('#bc .bk'); g.keyboard.press('Enter'); g.wait_for_timeout(200); ck(n+'Enter on Back only goes back',not g.locator('#am').count()); g.evaluate('S.x=1'); start(g,data(g))
        for f,want in (('upgradeDlg()',['Username','Email','Password (8 or more characters)']),('CL.rec={};recDlg()',['New password (8 or more characters)','New password again']),('emailDlg()',['Email']),('nameDlg()',['New username'])): g.evaluate(f); settle(g); r=g.evaluate(NAMES); ck(n+f.split('(')[0].split(';')[-1],r==want,r); 'upgrade' in f and (g.click('#ugg'),g.wait_for_timeout(350),ck(n+'the tick shows in a window too',g.evaluate(TICK%'ugg'))); g.evaluate('closeDlg(DL[0].el,1)'); settle(g)
        ck(n+'no errors',not er,er); b.close()

def week(p,ck,w,h):
    """the week: each day is a button, the box around it is not, and tapping or dropping anywhere in the box still works"""
    b,g,er=begin(p,w,h); n=f'week {w}: '; g.evaluate('go("plan");PD=today();renderTasks(true)'); settle(g); r=g.evaluate('[...document.querySelectorAll(".pdy")].map(d=>[d.hasAttribute("tabindex")||d.hasAttribute("role"),d.querySelector(".pdh").nodeName,d.querySelectorAll("button button,[role=button] button").length])'); ck(n+'the day is a button and the box is not',len(r)==7 and all(x==[False,'BUTTON',0] for x in r),r)
    x=g.evaluate('(()=>{const b=document.querySelector(".pdy.sel .pdh");return [b.getAttribute("aria-pressed"),b.getAttribute("aria-current"),b.textContent]})()'); ck(n+'it says the day, the tasks and that it is chosen',x[:2]==['true','date'] and '0 of 1 tasks done' in x[2],x)
    g.evaluate('document.querySelectorAll(".pdy .pdh")[2].focus()'); d=g.evaluate('document.activeElement.closest(".pdy").dataset.d'); g.keyboard.press('Enter'); settle(g); ck(n+'Enter opens that day and the keyboard stays on it',g.evaluate('PD')==d and g.evaluate('document.activeElement.className=="pdh"&&document.activeElement.closest(".pdy").dataset.d')==d,g.evaluate(OPENER)); g.evaluate('document.querySelectorAll(".pdy .pdh")[4].focus()'); d=g.evaluate('document.activeElement.closest(".pdy").dataset.d'); g.keyboard.press('Space'); settle(g); ck(n+'and so does Space',g.evaluate('PD')==d)
    e=g.locator('.pdy').nth(3); e.scroll_into_view_if_needed(); bx=e.bounding_box(); d=e.get_attribute('data-d'); g.mouse.click(bx['x']+bx['width']/2,bx['y']+bx['height']-14); settle(g); ck(n+'a tap low in the box opens the day too',g.evaluate('PD')==d)
    if w>860:
        g.evaluate('PD=today();renderTasks(true)'); i=g.evaluate('[...document.querySelectorAll(".pdy")].findIndex(d=>d.dataset.d==today())'); j=(i+1)%7 if i<6 else 5; g.locator('.pdy').nth(i).locator('.pmt').drag_to(g.locator('.pdy').nth(j)); settle(g); ck(n+'a task can still be dragged to another day',g.evaluate('S.tasks[0].date')==g.locator('.pdy').nth(j).get_attribute('data-d')); g.locator('.pdy').nth(j).hover(); g.locator('.pdy').nth(j).locator('.padd').click(); settle(g); ck(n+'the plus opens a new task',g.evaluate(UP,'td')); g.keyboard.press('Escape'); settle(g)
    g.evaluate('S.tasks[0].date=today();save();go("home");render()'); settle(g); ck(n+'Home: the task is a button beside its tick, not around it',g.evaluate('(()=>{const t=document.querySelector("#hol .td");return !t.hasAttribute("role")&&t.querySelector(".tn").getAttribute("role")=="button"&&!t.querySelector(".tn .ck")})()')); g.focus('#hol .td .tn'); g.keyboard.press('Enter'); settle(g); ck(n+'and Enter opens the timer for it',g.evaluate('cur')=='timer' and g.evaluate('S.curId')=='a'); ck(n+'no errors',not er,er); b.close()

if __name__=='__main__': main([(windows,(390,844,'dark')),(windows,(1366,850,'light')),(password,()),(swipes,()),(subjects,('online',390,844)),(subjects,('email link',1366,850)),(subjects,('device only',390,844)),(keys,()),(labels,()),(week,(390,844)),(week,(1366,850))])
