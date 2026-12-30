"""Feature 7: the exam plan. The right paper, the right days and a sensible plan on pretend dates before, during and after the exams, in Indian time."""
import datetime as D
from kit import *
ALLS=["Physics","Chemistry","Biology","Mathematics","English Language","English Literature","Computer Applications","History & Civics","Geography","Hindi","Economics","Economic Applications","Commercial Applications"]
# date and length of each paper, typed again here on purpose so that a slip in the site shows up
PAP={"English Language":("2027-02-15",2),"English Literature":("2027-02-18",2),"Mathematics":("2027-02-22",3),"History & Civics":("2027-02-26",2),"Geography":("2027-03-01",2),"Hindi":("2027-03-04",3),"Physics":("2027-03-08",2),"Chemistry":("2027-03-12",2),"Biology":("2027-03-15",2),"Computer Applications":("2027-03-17",2),"Economic Applications":("2027-03-17",2),"Commercial Applications":("2027-03-17",2),"Economics":("2027-03-31",2)}
def at(t): return D.datetime.fromisoformat(t+':00+05:30')
def when(g,t): g.clock.set_fixed_time(at(t))
def dates(a,b):
    x=D.date.fromisoformat(a)
    while x<=D.date.fromisoformat(b): yield x.isoformat(); x+=D.timedelta(1)
MINE='''()=>{const a=(o)=>S.tasks.push(Object.assign({id:"mine"+S.tasks.length,s:"Physics",c:"Force",k:"Revision",m:30,d:false,auto:0,pri:1,sp:0},o));
 for(let i=0;i<70;i+=3)a({date:padd("2027-01-28",i),title:"My own task "+i,custom:1});a({date:"2027-03-06",auto:1,sp:12,c:"Sound"});a({date:"2027-03-06",auto:1,d:true,c:"Machines"});a({date:"2027-03-06",auto:0,c:"Calorimetry"});save()}'''
OWN='JSON.stringify(S.tasks.filter(t=>/^mine/.test(t.id)))'
ONE='''()=>{const q=XW.state();if(!q)return{in:xwIn()};XW.plan();const T=S.tasks.filter(t=>t.x&&!t.d),b=((S.pt&&S.pt.h)||4)*60;
 return{in:xwIn(),n:q.N.map(x=>x.s),f:q.f&&q.f.s,D:q.D,on:q.on,left:XW.left(q),T:T.map(t=>[t.date,t.s,t.m,t.c]),own:S.tasks.filter(t=>/^mine/.test(t.id)&&q.D.includes(t.date)).reduce((a,t)=>{a[t.date]=(a[t.date]||0)+t.m;return a},{}),same:T.length!=new Set(T.map(t=>[t.date,t.s,t.c,t.k].join())).size}}'''

def walk(p,ck,name,subs,own=None):
    """every day from before the first paper to after the last one, in the morning and in the afternoon"""
    n=name+': '; b,g,er=ctx(p,1100,800,OUT); P={s:PAP[s] for s in subs}
    if own: P.update({s:(d,PAP[s][1]) for s,d in own.items()})
    when(g,'2027-01-20T09:00'); start(g,{"subs":subs}); g.evaluate('o=>{S.xw=1;for(const s in o){S.exM[s]=1;S.ex[s]=o[s]}save()}',own or {}); g.evaluate(MINE); mine=g.evaluate(OWN); g.evaluate('useJS("exams.js?v=1")'); g.wait_for_timeout(300)
    first=min(d for d,_ in P.values()); last=max(d for d,_ in P.values()); bad=[]; seen=set(); k=0
    for d in dates('2027-01-28','2027-04-04'):
        for hm in ('09:00','14:00'):
            when(g,d+'T'+hm); r=g.evaluate(ONE); k+=1; now=at(d+'T'+hm); left=sorted((x,s) for s,(x,h) in P.items() if at(x+'T10:15')+D.timedelta(hours=h,minutes=15)>now)
            want=(D.date.fromisoformat(first)-D.date.fromisoformat(d)).days<=14 and bool(left)
            if r['in']!=want: bad.append([d,hm,'offered',r['in']]); continue
            if not left:
                if 'n' in r: bad.append([d,hm,'still going',r['n']])
                continue
            nx=left[0][0]; N={s for x,s in left if x==nx}; F=[s for x,s in left if x>nx]; seen|=N
            if set(r['n'])!=N: bad.append([d,hm,'next',r['n'],N])
            if (r['f'] or '')!=(F[0] if F else '') and not (F and r['f'] in F and P[r['f']][0]==P[F[0]][0]): bad.append([d,hm,'after',r['f'],F[:1]])
            if r['D']!=[x for x in dates(d,nx)][:-1]: bad.append([d,hm,'days',r['D'][:3]])
            if r['same']: bad.append([d,hm,'the same task twice on a day'])
            over={s for s in P if s not in {y for _,y in left}}
            for x in r['D']:
                L=[t for t in r['T'] if t[0]==x]; m=sum(t[2] for t in L); mn=sum(t[2] for t in L if t[1] in N); o=r['own'].get(x,0); eve=x==r['D'][-1]
                if any(t[1] in over for t in L): bad.append([d,hm,x,'a finished paper is planned'])
                if m+o>240+5 and L: bad.append([d,hm,x,'too much',m,o])
                if eve and (m>150 or any(t[1] not in N for t in L)): bad.append([d,hm,x,'evening before is not light',m,{t[1] for t in L}])
                if L and mn*2<=m: bad.append([d,hm,x,'most time is not for the next paper',mn,m])
                if not L and o<120: bad.append([d,hm,x,'an empty day'])
    ck(n+f'the right paper, days and plan on all {k} pretend mornings and afternoons',not bad,bad[:6]); ck(n+'every paper gets its turn',seen==set(subs),seen); ck(n+'tasks the student made, changed, started or ticked are never touched',g.evaluate(OWN)==mine); ck(n+'no errors',not er,er); b.close()

def plans(p,ck):
    b,g,er=ctx(p,1100,800,OUT); when(g,'2027-03-05T09:00'); start(g,{"subs":["Physics","Chemistry","Biology"]}); g.evaluate('S.xw=1;S.conf["Physics|Spectrum"]=1;S.conf["Physics|Force"]=3;S.leaks=[{d:today(),s:"Physics",c:"Sound",m:9,r:"Missing units",n:""}];CT("Physics").forEach(k=>S.done[key("Physics","Machines",k)]=true);save();useJS("exams.js?v=1").then(()=>XW.plan())'); g.wait_for_timeout(500)
    L=g.evaluate('S.tasks.map(t=>[t.date,t.s,t.c,t.k,t.m,t.wk])'); f=[x[2] for x in L if x[0]=='2027-03-05']; ck('plan: weak chapters come first',set(f[:2])=={'Spectrum','Sound'},f); ck('plan: a finished chapter comes after the unfinished ones',all(x[2]!='Machines' for x in L if x[0]=='2027-03-05'),f); ck('plan: a strong chapter waits',all(x[2]!='Force' for x in L if x[0]=='2027-03-05'))
    ck('plan: the evening before is revision in short pieces',all(x[3]=='Revision' and x[4]<=40 for x in L if x[0]=='2027-03-07'),[x for x in L if x[0]=='2027-03-07'])
    ck('plan: a little time goes to the paper after it',{x[1] for x in L}=={'Physics','Chemistry'},{x[1] for x in L}); a=len(L); g.evaluate('XW.plan()'); ck('plan: planning again replaces the old plan, it does not pile up',g.evaluate('S.tasks.length')==a)
    m=lambda d:g.evaluate('d=>S.tasks.filter(t=>t.date==d).reduce((a,t)=>a+t.m,0)',d); g.evaluate('S.pt.h=8;XW.plan()'); ck('plan: it follows the study time a day',m('2027-03-06')==480,m('2027-03-06')); g.evaluate('S.tg["2027-03-06"]=120;XW.plan()'); ck('plan: and the time set for one day',m('2027-03-06')==120,m('2027-03-06')); g.evaluate('S.tg={};S.pt.h=4')
    when(g,'2027-03-05T20:00'); g.evaluate('XW.plan()'); ck('plan: it does not plan past 10 at night',m('2027-03-05')==120,m('2027-03-05')); g.evaluate('S.tasks=[];S.ch.Physics=[];XW.plan()'); ck('plan: a subject with no chapters still gets time',g.evaluate('S.tasks.some(t=>t.s=="Physics"&&t.title=="Revise Physics")')); g.evaluate('renderTasks(true)')
    # Plan my day in other places follows it too
    when(g,'2027-03-05T09:00'); g.evaluate('S.tasks=[];S.ch.Physics=SYL.Physics.split("|");save();go("plan");plan()'); g.wait_for_timeout(400); ck('plan: "Plan my day" on Home and in Ask makes the exam plan while it is on',g.evaluate('S.tasks.length>3&&S.tasks.every(t=>t.x)')); g.evaluate('S.xw=0;S.tasks=[];plan()'); g.wait_for_timeout(300); ck('plan: and the usual plan when it is off',g.evaluate('S.tasks.length>0&&S.tasks.every(t=>!t.x)'))
    when(g,'2027-03-13T09:00'); g.evaluate('S.tasks=[];plan()'); ck('plan: the usual plan leaves out papers that are over',g.evaluate('S.tasks.length>0&&S.tasks.every(t=>t.s=="Biology")'),g.evaluate('[...new Set(S.tasks.map(t=>t.s))]')); ck('plan: no errors',not er,er); b.close()

def use(p,ck,w,h,th):
    ph=w<700; n=f'use {w} {th}: '; b,g,er=ctx(p,w,h,OUT,th); vis=lambda q:g.locator(q).count()>0 and g.locator(q).first.is_visible()
    when(g,'2027-01-25T09:00'); start(g,{}); g.evaluate('go("plan")'); g.wait_for_timeout(500); ck(n+'weeks before the exams there is nothing new',g.evaluate('$("xwc").innerHTML==""&&!window.XW&&$("xwb").hidden') and vis('#pcal')); g.evaluate('go("home")'); g.wait_for_timeout(200); ck(n+'and nothing on Home',not vis('#nex button:has-text("exam plan")'))
    when(g,'2027-02-04T09:00'); g.evaluate('go("plan")'); g.wait_for_selector('#xwy'); g.wait_for_timeout(400); look(g,ck,ph,1,n+'the offer'); ck(n+'the offer says how many days','first paper is in 11 days' in g.inner_text('#xwc'))
    g.click('#xwz'); g.wait_for_timeout(300); ck(n+'Not now puts it away',not vis('#xwc') and vis('#pcal')); g.reload(); g.wait_for_timeout(1300); g.evaluate('go("plan")'); g.wait_for_timeout(500); ck(n+'and it stays away',not vis('#xwc .card')); g.click('#pmo>summary'); g.wait_for_timeout(300); g.click('#xwb'); g.wait_for_selector('#xwp'); g.wait_for_timeout(500)
    ck(n+'it is still under More options',vis('#xwp')); ck(n+'it takes the place of the week',not vis('#pcal') and not vis('#p-plan>.ph .p')); look(g,ck,ph,1,n+'the plan, empty'); g.click('#xwp'); g.wait_for_timeout(900); look(g,ck,ph,1,n+'the plan'); t=g.inner_text('#xwc'); ck(n+'days, tasks and the paper are listed','Today' in t and '4 h' in t and 'Light evening' in g.evaluate('$("xwc").textContent') and 'English Language paper' in t and 'After that: English Literature on Thu, 18 Feb, with 2 days in between.' in t.replace('\n',' '),t); ck(n+'only a week shows at first',g.locator('.xwl>.xwd').count()==7 and '4 more days' in t)
    g.screenshot(path=f'{OUT}s7_exams_{w}_{th}.png',full_page=True)
    g.click('.xwm>summary'); g.wait_for_timeout(200); g.click('.xwm .xwd >> nth=1'); g.wait_for_timeout(500); ck(n+'tapping a day shows its tasks','Friday, 12 Feb' in g.inner_text('#pdd') and g.locator('.xwm[open] .xwd.on').count()==1,g.inner_text('#pdd')[:80])
    g.locator('.xwl>.xwd').nth(2).focus(); g.keyboard.press('Enter'); g.wait_for_timeout(400); ck(n+'days work with the keyboard and keep their place','Saturday, 6 Feb' in g.inner_text('#pdd') and g.evaluate('document.activeElement.dataset.d')=='2027-02-06')
    g.click('.xwo>summary'); g.wait_for_timeout(200); look(g,ck,ph,1,n+'More options'); g.fill('#xwh','6'); g.keyboard.press('Tab'); g.click('#xwr'); g.wait_for_timeout(500); ck(n+'the study time can be changed','6 h' in g.locator('.xwl>.xwd').nth(1).inner_text())
    g.click('#xwg'); g.wait_for_timeout(400); ck(n+'the main button starts the next task',g.evaluate('cur=="timer"&&T.run')); g.evaluate('tReset();go("plan")'); g.wait_for_timeout(400); g.click('.xwe button'); g.wait_for_selector('#nbo'); ck(n+'the night-before sheet opens for that paper',g.input_value('#nbs')=='English Language'); g.evaluate('go("plan")'); g.wait_for_timeout(300)
    if not vis('#xwx'): g.click('.xwo>summary'); g.wait_for_timeout(200)
    k=g.evaluate('S.tasks.length'); g.click('#xwx'); g.wait_for_timeout(400); ck(n+'the week comes back with the same tasks',vis('#pcal') and not vis('#xwc .card') and g.evaluate('S.tasks.length')==k); look(g,ck,ph,1,n+'the week again')
    g.evaluate('go("home")'); g.wait_for_timeout(300); g.click('#nex button:has-text("exam plan")'); g.wait_for_selector('#xwt'); g.wait_for_timeout(300); ck(n+'Home has a link to it when the exams are near',vis('#xwt')); g.evaluate('go("home")'); search(g,ph,'exam plan'); g.wait_for_timeout(900); ck(n+'Ask opens it',vis('#xwt'),g.evaluate('cur')); ck(n+'no errors',not er,er); b.close()

def clock(p,ck):
    b,g,er=ctx(p,390,800,OUT); when(g,'2027-03-07T16:00'); start(g,{"subs":["Physics","Chemistry","Mathematics"],"xw":1}); home=lambda:(g.evaluate('go("home");render()'),g.wait_for_timeout(950),g.inner_text('#nxt'))[2]; see=lambda:g.inner_text('#xwc').replace('\xa0',' ')
    g.evaluate('go("plan")'); g.wait_for_selector('#xwt'); ck('clock: hours until the paper','18 hours left' in see(),see()[:90]); ck('clock: it says the paper is next','Physics' in see() and 'Plan today for Physics' in see())
    when(g,'2027-03-07T18:00'); t=home(); ck('clock: Home the evening before points to the sheet','night-before sheet' in t and 'Physics is tomorrow at 10:15' in t.replace('\xa0',' '),t); g.click('#nxt button'); g.wait_for_selector('#nbo'); ck('clock: and opens it for that paper',g.input_value('#nbs')=='Physics')
    when(g,'2027-03-08T08:15'); t=home(); ck('clock: Home on the morning of the paper','All the best for Physics' in t,t); g.evaluate('go("plan")'); g.wait_for_timeout(400); ck('clock: two hours left that morning, and the sheet is the main button','2 hours left' in see() and g.locator('#xws').is_visible(),see()[:120]); look(g,ck,1,1,'clock: the morning of a paper')
    when(g,'2027-03-08T11:00'); g.evaluate('XW.tick()'); g.wait_for_timeout(300); ck('clock: during the paper','On now' in see() and 'All the best' in see(),see()[:120]); ck('clock: Home during the paper has no button',g.locator('#nxt button').count()==0 or 'on now' not in home())
    when(g,'2027-03-08T12:29'); g.evaluate('go("plan");XW.tick()'); g.wait_for_timeout(300); ck('clock: the paper lasts until reading time and 2 hours are over','On now' in see()); when(g,'2027-03-08T12:31'); g.evaluate('XW.tick()'); g.wait_for_timeout(400); t=see(); ck('clock: then it moves on by itself, without asking how it went','Chemistry' in t and '3 days 21 hours left' in t and 'how did' not in t.lower(),t[:160])
    t=home(); ck('clock: Home moves on too','Chemistry' in g.inner_text('#nex') and 'Physics' not in t,t); search(g,True,'when is my next exam',False); g.wait_for_timeout(500); t=g.evaluate('document.body.innerText'); ck('clock: and Ask','Your next paper: Chemistry' in t.replace('\n',' '),t[-600:]); g.keyboard.press('Escape')
    when(g,'2027-03-12T12:31'); g.evaluate('go("plan");renderTasks(true)'); g.wait_for_timeout(400); ck('clock: after the last paper the week is back',g.locator('#pcal').is_visible() and g.evaluate('$("xwc").innerHTML==""&&!$("p-plan").classList.contains("xwn")')); ck('clock: Home says well done','All your papers are over' in home()); g.evaluate('xwGo()'); g.wait_for_timeout(300); ck('clock: asking for it then says why not','no paper left' in g.evaluate('document.body.innerText'))
    ck('clock: no errors',not er,er); b.close()
    # a device set to another country still counts in Indian time
    b,g,er=ctx(p,390,800,OUT); g.context.new_cdp_session(g).send('Emulation.setTimezoneOverride',{'timezoneId':'America/New_York'}); when(g,'2027-03-08T08:15'); start(g,{"subs":["Physics","Chemistry"],"xw":1}); g.evaluate('go("plan")'); g.wait_for_selector('#xwt'); ck('clock: a device on New York time shows the same',g.inner_text('#xwt').replace('\xa0',' ')=='2 hours left',g.inner_text('#xwt')); ck('clock: no errors there',not er,er); b.close()

def rest(p,ck):
    b,g,er=ctx(p,390,800,OUT); when(g,'2027-03-05T09:00'); start(g,{"hist":[]}); importold(g); g.evaluate('go("plan")'); g.wait_for_selector('#xwy'); ck('rest: an old backup works, and the plan is only offered',g.evaluate(SEE) and g.evaluate('S.xw===undefined')); g.click('#xwy'); g.wait_for_selector('#xwp'); g.click('#xwp'); g.wait_for_timeout(500); ck('rest: the old task and marks are still there',g.evaluate(SEE) and g.evaluate('S.tasks.some(t=>t.id=="t1")'))
    k=g.evaluate('JSON.stringify(S.tasks)'); g.wait_for_timeout(400); g.reload(); g.wait_for_timeout(1300); g.evaluate('go("plan")'); g.wait_for_timeout(500); ck('rest: it is all there after a refresh',g.evaluate('JSON.stringify(S.tasks)')==k and g.locator('#xwg').is_visible())
    # odd saved values
    for v in ('"yes"','null','{}','2'): g.evaluate('v=>{S.xw=JSON.parse(v);renderTasks(true)}',v); g.wait_for_timeout(120)
    ck('rest: odd saved values do no harm',not er and g.locator('#pcal').is_visible(),er); g.evaluate('S.ch.Physics=["<img src=x onerror=HACK=1>"];S.tasks=[];S.xw=1;useJS("exams.js?v=1").then(()=>XW.plan())'); g.wait_for_timeout(500); ck('rest: typed chapter names are only text',g.evaluate('typeof HACK')=='undefined'); ck('rest: no errors',not er,er); b.close()
    b,g,er=ctx(p,390,800,OUT); when(g,'2027-03-05T09:00'); g.route('**/exams.js*',lambda r:r.abort()); start(g,{"xw":1}); g.evaluate('go("plan")'); g.wait_for_timeout(600); ck('rest: if the file cannot load, the usual planner is there',g.locator('#pcal').is_visible() and g.locator('#p-plan>.ph .p').is_visible()); g.evaluate('xwGo()'); g.wait_for_timeout(500); ck('rest: and it says so in plain words','could not load' in g.evaluate('document.body.innerText')); b.close()

if __name__=='__main__': main([(walk,('every subject',ALLS)),(walk,('three subjects',["Mathematics","Hindi","Economics"])),(walk,('one subject',["Biology"])),(walk,('back to back',["Physics","Chemistry","Biology","Mathematics"],{"Physics":"2027-03-08","Chemistry":"2027-03-09","Biology":"2027-03-10","Mathematics":"2027-03-10"})),(plans,()),(use,(360,780,'dark')),(use,(1280,800,'light')),(clock,()),(rest,())])
