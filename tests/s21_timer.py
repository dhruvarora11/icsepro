"""The study timer: only real study time is added, each session once, and a refresh or a closed page loses nothing. The computer's clock is moved forward, so minutes pass in a moment."""
from kit import *
# the page's day starts at ten in the morning, so a test never runs over midnight unless it wants to
CLOCK='''(()=>{try{if(window.__ck)return;window.__ck=1;const D=Date,L=localStorage;if(L.getItem("t_off")===null){const n=new D();L.setItem("t_off",new D(n.getFullYear(),n.getMonth(),n.getDate(),10)-n)}
 const now=()=>D.now()+(+L.getItem("t_off")||0);window.Date=class extends D{constructor(...a){a.length?super(...a):super(now())}static now(){return now()}}}catch(e){}})()'''
DATA={"subs":["Physics","Biology"],"tasks":[{"id":"a","s":"Physics","c":"Force","k":"Study","m":25,"d":False,"date":"2026-01-05","pri":1,"sp":0},{"id":"b","s":"Biology","c":"Genetics","k":"Study","m":30,"d":False,"date":"2026-01-05","pri":1,"sp":0}]}
def begin(p,w,h,data=None,theme=None):
    b,g,er=ctx(p,w,h,OUT,theme); g.add_init_script(CLOCK); start(g,data or DATA); return b,g,er
def go(g,m,wait=1250): g.evaluate('m=>localStorage.setItem("t_off",+localStorage.getItem("t_off")+m*6e4)',m); g.wait_for_timeout(wait)
def at(g,h,m): g.evaluate('([h,m])=>{const n=new Date();localStorage.setItem("t_off",+localStorage.getItem("t_off")+(new Date(n.getFullYear(),n.getMonth(),n.getDate(),h,m)-n))}',[h,m])
def mins(g): return g.evaluate('Object.values(S.log||{}).reduce((a,x)=>a+x,0)')
def sp(g,i): return g.evaluate('i=>tById(i).sp||0',i)
def left(g):
    m,s=g.inner_text('#clock').split(':'); return int(m)*60+int(s)
def near(a,b): return b-8<=a<=b
def see(g): return dict(min=mins(g),n=g.evaluate('T.n'),mode=g.inner_text('#mode').strip().lower(),run=g.evaluate('T.run'),ask=g.is_visible('#tqs'),clock=g.inner_text('#clock'),label=g.inner_text('#tl'))
def fresh(g):
    """an empty timer, with nothing studied yet"""
    g.evaluate('tReset();S.log={};S.curId=null;T.ch=null;T.n=0;S.tasks.forEach(t=>{t.sp=0;t.d=false});$("fm").value=25;$("bm").value=5;tReset();save();go("timer");$("tl").textContent="Study session"'); g.wait_for_timeout(150)
TOAST='()=>{if(window.__t)return;window.__t=[];const o=toast;toast=function(m){__t.push(m);return o.apply(this,arguments)}}'

def rules(p,ck,w,h):
    n=f'{w}: '; b,g,er=begin(p,w,h); g.evaluate(TOAST); skip=lambda:(g.click('#tcard button:has-text("Skip")'),g.wait_for_timeout(1700)); done=lambda:g.evaluate('__t.some(x=>/session done/.test(x))')
    # Skip
    fresh(g); g.click('#sb'); g.wait_for_timeout(200); skip(); s=see(g); ck(n+'Skip straight away adds nothing',s['min']==0 and s['n']==0 and not s['ask'] and not done(),s); ck(n+'and starts the break',s['mode']=='break' and s['run'] and near(left(g),300),s)
    skip(); s=see(g); ck(n+'Skip in the break starts the next session',s['mode']=='focus' and s['run'] and near(left(g),1500) and s['min']==0,s)
    fresh(g); skip(); s=see(g); ck(n+'Skip on a timer that was never started adds nothing',s['min']==0 and s['n']==0 and not done(),s)
    fresh(g); g.evaluate('openTask("a")'); g.wait_for_timeout(200); go(g,7+40/60); skip(); s=see(g); ck(n+'Skip after 7:40 adds 7 minutes',s['min']==7 and sp(g,'a')==7,(s,sp(g,'a'))); ck(n+'but it is not a finished session',s['n']==0 and not s['ask'] and not done(),s); ck(n+'and the break has started',s['mode']=='break' and s['run'],s)
    # the time runs out
    fresh(g); g.evaluate('openTask("a")'); g.wait_for_timeout(200); go(g,25); s=see(g); ck(n+'a session that runs out adds 25 minutes',s['min']==25 and sp(g,'a')==25,s); ck(n+'counts as one session',s['n']==1 and done(),s); ck(n+'asks “Finished?” and starts the break',s['ask'] and 'Finished this chapter?' in g.inner_text('#tqs') and s['mode']=='break' and s['run'],s)
    g.evaluate('tSkip()'); g.wait_for_timeout(1700); s=see(g); ck(n+'skipping the break adds nothing more',s['min']==25 and s['n']==1,s)
    # Reset, another length, another task, done
    fresh(g); g.evaluate('openTask("a")'); g.wait_for_timeout(200); go(g,20); g.click('#tcard button:has-text("Reset")'); g.wait_for_timeout(200); s=see(g); ck(n+'Reset after 20 minutes adds 20',s['min']==20 and sp(g,'a')==20 and s['n']==0,s); ck(n+'and the clock is ready to start',s['clock']=='25:00' and not s['run'] and s['mode']=='focus' and not s['ask'],s)
    g.click('#tcard button:has-text("Reset")'); g.wait_for_timeout(100); ck(n+'a second Reset adds nothing',mins(g)==20,mins(g))
    fresh(g); g.click('#sb'); g.wait_for_timeout(200); go(g,12.5); g.click('#tcard .chip:has-text("45 min")'); g.wait_for_timeout(200); s=see(g); ck(n+'another length adds the 12 minutes studied',s['min']==12 and s['n']==0,s); ck(n+'and the new length is ready',s['clock']=='45:00' and not s['run'],s)
    fresh(g); g.evaluate('openTask("a")'); g.wait_for_timeout(200); go(g,9); g.evaluate('openTask("b")'); g.wait_for_timeout(300); s=see(g); ck(n+'another task: the 9 minutes go to the first one',(s['min'],sp(g,'a'),sp(g,'b'))==(9,9,0),(s,sp(g,'a'),sp(g,'b'))); ck(n+'and the new task starts',s['run'] and 'Genetics' in s['label'] and near(left(g),1800),s)
    go(g,4); g.evaluate('studyCh("Physics","Sound",25)'); g.wait_for_timeout(300); s=see(g); ck(n+'a chapter to study: the 4 minutes go to the task before',(s['min'],sp(g,'b'))==(13,4) and 'Sound' in s['label'] and s['run'] and not g.is_visible('#doneBtn'),(s,sp(g,'b')))
    fresh(g); g.evaluate('openTask("a")'); g.wait_for_timeout(200); go(g,10+20/60); g.click('#doneBtn'); g.wait_for_timeout(900); ck(n+'Mark task done adds the 10 minutes once',mins(g)==10 and sp(g,'a')==10 and g.evaluate('tById("a").d'),(mins(g),sp(g,'a')))
    # pause
    fresh(g); g.click('#sb'); g.wait_for_timeout(200); go(g,6); g.click('#sb'); g.wait_for_timeout(200); go(g,30); s=see(g); ck(n+'time does not run while it is paused',s['min']==0 and near(left(g),19*60) and not s['run'],s); skip(); ck(n+'Skip after a pause adds only the 6 minutes before it',mins(g)==6,mins(g))
    # lengths that make no sense
    g.evaluate('tReset();document.querySelector(".tmo").open=true'); bad=[]
    for i,v,want in (('fm','-5','1'),('fm','0','1'),('fm','0.5','1'),('fm','100000','180'),('fm','','25'),('fm','40','40'),('bm','-5','1'),('bm','0','1'),('bm','0.5','1'),('bm','100000','60'),('bm','','5')):
        g.fill('#'+i,v); g.press('#'+i,'Tab'); g.wait_for_timeout(80); got=(g.input_value('#'+i),g.inner_text('#clock'))
        if got[0]!=want or (i=='fm' and got[1]!=f'{int(want):02d}:00'): bad.append((i,v,got))
    ck(n+'any length typed becomes one that works, and the box shows it',not bad,bad); g.fill('#bm','100000'); g.press('#bm','Tab'); g.click('#sb'); g.wait_for_timeout(100); skip(); ck(n+'a break is never longer than an hour',near(left(g),3600),g.inner_text('#clock'))
    fresh(g); g.click('#sb'); g.wait_for_timeout(150); g.fill('#fm','-3'); g.press('#fm','Tab'); g.wait_for_timeout(100); ck(n+'a length typed while it runs waits for the next session',near(left(g),1500) and g.input_value('#fm')=='1' and g.evaluate('T.run'),g.inner_text('#clock')); g.evaluate('tReset()')
    look(g,ck,w<700,1,n+'the timer'); g.screenshot(path=f'{OUT}s21_timer_{w}.png'); ck(n+'no errors',not er,er); b.close()

def again(g,wait=1300): g.reload(); g.wait_for_timeout(wait)
def closed(p,ck):
    """refresh, close and open again, one tab"""
    b,g,er=begin(p,390,844); T='refresh: '
    fresh(g); g.evaluate('openTask("a")'); g.wait_for_timeout(200); go(g,12); again(g); g.evaluate('go("timer")'); g.wait_for_timeout(300); s=see(g); ck(T+'after 12 minutes 13 are left, and it is still running',780-20<=left(g)<=780 and s['run'] and s['mode']=='focus',s); ck(T+'nothing is added yet',s['min']==0,s); ck(T+'the task is still there',('Force' in s['label'] and g.is_visible('#doneBtn')),s)
    go(g,13); s=see(g); ck(T+'at the end the whole 25 minutes are added',s['min']==25 and sp(g,'a')==25 and s['n']==1 and s['ask'],s); again(g); g.evaluate('go("timer")'); g.wait_for_timeout(300); s=see(g); ck(T+'the break carries on, and nothing is added twice',s['min']==25 and s['mode']=='break' and s['run'] and s['n']==1,s)
    fresh(g); g.click('#sb'); g.wait_for_timeout(200); go(g,5); g.click('#sb'); g.wait_for_timeout(200); go(g,60); again(g); s=see(g); ck(T+'a paused timer stays paused',near(left(g),1200) and not s['run'] and s['min']==0,s)
    fresh(g); g.evaluate('studyCh("Physics","Sound",45)'); g.wait_for_timeout(200); go(g,10); again(g); s=see(g); ck(T+'a chapter and its length are kept',2100-20<=left(g)<=2100 and 'Sound' in s['label'] and g.input_value('#fm')=='45',s); g.evaluate('tReset()'); ck(T+'and Reset then adds the 10 minutes',mins(g)==10,mins(g))
    # closed, and the end came meanwhile
    T='closed: '; url=g.url; fresh(g); g.evaluate('openTask("a")'); g.wait_for_timeout(200); g.goto('about:blank'); 
    g.goto(BASE); g.wait_for_timeout(300); g.goto(SITE+'robots.txt'); go(g,30,50); g.goto(BASE); g.wait_for_timeout(1300); s=see(g); ck(T+'30 minutes later exactly 25 are added',s['min']==25 and sp(g,'a')==25,s); ck(T+'the timer has stopped, ready for the next session',not s['run'] and s['mode']=='focus' and s['clock']=='25:00' and s['n']==1,s); g.evaluate('go("timer")'); g.wait_for_timeout(300); ck(T+'and it asks “Finished?”',g.is_visible('#tqs') and 'Finished this chapter?' in g.inner_text('#tqs'),g.inner_text('#tcard')); look(g,ck,True,1,T+'the question'); g.screenshot(path=OUT+'s21_closed.png'); again(g); ck(T+'opening it again adds nothing',mins(g)==25,mins(g))
    fresh(g); g.evaluate('T.mode="Focus"'); g.click('#tcard button:has-text("Skip")'); g.wait_for_timeout(1500); g.goto(SITE+'robots.txt'); go(g,30,50); g.goto(BASE); g.wait_for_timeout(1300); s=see(g); ck(T+'a break that ended adds nothing and waits for you',s['min']==0 and not s['run'] and s['mode']=='focus' and s['clock']=='25:00' and s['n']==0,s)
    # over midnight
    fresh(g); at(g,23,20); g.evaluate('S.log={};openTask("a")'); d=g.evaluate('today()'); g.goto(SITE+'robots.txt'); go(g,9*60,50); g.goto(BASE); g.wait_for_timeout(1300); ck(T+'the minutes go to the day they were studied on',g.evaluate('S.log')=={d:25} and g.evaluate('today()')!=d and g.evaluate('T.n')==0,(g.evaluate('S.log'),d))
    # a saved clock that makes no sense
    bad=[]
    for r in ('x','null','[]','{}','{"m":"Focus"}','{"m":"Focus","t":-5,"l":1,"k":1}','{"m":"Focus","t":1500,"l":99999,"k":1,"r":1,"e":9e15}','{"m":"Focus","t":1500,"l":600,"k":1,"r":1,"e":9e15,"id":"zz","ch":{"s":"<b>","c":5},"f":-3,"b":"x"}','{"m":"<img src=x>","t":1500,"l":1,"k":1}'):
        g.evaluate('r=>{S.log={};save();localStorage.setItem("icse_tm:tester",r)}',r); again(g,500); s=see(g)
        if s['min'] or not 0<=left(g)<=1500 or s['mode']!='focus': bad.append((r,s))
    ck(T+'a broken saved clock does no harm',not bad,bad); ck(T+'no errors',not er,er); b.close()

def tabs(p,ck):
    """the same account open in two tabs"""
    b,g,er=begin(p,1366,850); T='two tabs: '; c=g.context; N='**/_vercel/**'
    c.route(N,lambda r:r.fulfill(status=200,headers={'content-type':'application/javascript'},body='')); c.add_init_script(CLOCK); c.add_init_script('sessionStorage.setItem("booted",1)')
    def tab():
        k=c.new_page(); rest(k); k.on('pageerror',lambda e:er.append(str(e))); k.goto(BASE); k.wait_for_timeout(900); return k
    fresh(g); g.evaluate('openTask("a")'); g.wait_for_timeout(200); g.goto(SITE+'robots.txt'); go(g,30,50); h=c.new_page(); rest(h); g.evaluate('u=>{location.href=u}',BASE); h.goto(BASE); g.wait_for_timeout(1500); h.wait_for_timeout(1500); A,B=see(g),see(h); ck(T+'both opened after the end: 25 minutes are added once',A['min']==25 and B['min']==25 and json.loads(g.evaluate('localStorage.getItem("icse10:tester")'))['log'] and sp(g,'a')==25,(A,B)); ck(T+'and both are ready to start',not A['run'] and not B['run'] and A['clock']==B['clock']=='25:00',(A,B))
    fresh(g); g.wait_for_timeout(300); g.evaluate('openTask("a")'); h.wait_for_timeout(700); s=see(h); ck(T+'a timer started in one also runs in the other',s['run'] and near(left(h),1500) and 'Force' in s['label'],s)
    go(g,25,2200); h.wait_for_timeout(1500); A,B=see(g),see(h); ck(T+'when it ends in both, 25 minutes are added once',(A['min'],B['min'],sp(g,'a'),sp(h,'a'))==(25,25,25,25),(A,B)); ck(T+'and both show the break',A['mode']==B['mode']=='break' and A['run'] and B['run'],(A,B))
    fresh(g); g.wait_for_timeout(300); g.evaluate('openTask("a")'); h.wait_for_timeout(500); go(g,20); g.evaluate('go("timer")'); g.click('#tcard button:has-text("Reset")'); h.wait_for_timeout(600); A,B=see(g),see(h); ck(T+'Reset in one stops the other, and 20 minutes are added once',A['min']==B['min']==20 and not B['run'] and B['clock']=='25:00',(A,B)); h.evaluate('tSkip()'); h.wait_for_timeout(300); ck(T+'Skip in the other then adds nothing',mins(h)==20,mins(h))
    ck(T+'no errors',not er,er); b.close()

def account(p,ck):
    """the saved clock belongs to one account"""
    b,g,er=begin(p,390,844); T='account: '; g.on('dialog',lambda d:d.accept()); fresh(g); g.evaluate('openTask("a")'); g.wait_for_timeout(200); go(g,12); r=g.evaluate('reLocal("newname")'); ck(T+'the username can change while the timer runs',r=='',r); again(g); s=see(g); ck(T+'and the timer is kept',780-20<=left(g)<=780 and s['run'] and 'Force' in s['label'],s)
    K='()=>Object.keys(localStorage).filter(k=>k.endsWith(":tester")||k.endsWith("_tester"))'; ck(T+'nothing is left under the old name',g.evaluate(K)==[],g.evaluate(K)); go(g,13); ck(T+'the 25 minutes are added',mins(g)==25,mins(g))
    g.evaluate('openTask("b")'); g.wait_for_timeout(200); g.evaluate('localStorage.setItem("icse_acc",JSON.stringify({...AC(),other:{s:"x",h:"y"}}));localStorage.setItem("icse10:other",JSON.stringify({subs:["Physics"]}));localStorage.setItem("icse_cur","other")'); again(g); s=see(g); ck(T+'another account on this device starts with its own clock',not s['run'] and s['clock']=='25:00' and s['min']==0,s)
    g.evaluate('localStorage.setItem("icse_cur","newname")'); again(g); ck(T+'and the first one finds its own again',g.evaluate('T.run') and 'Genetics' in g.inner_text('#tl'),see(g))
    g.evaluate('wipe()'); g.wait_for_timeout(1500); L=g.evaluate('Object.keys(localStorage).filter(k=>k.endsWith("newname"))'); ck(T+'deleting my data removes the clock too',L==[],L); ck(T+'no errors',not er,er); b.close()

if __name__=='__main__': main([(rules,(390,844)),(rules,(1366,850)),(closed,()),(tabs,()),(account,())])
