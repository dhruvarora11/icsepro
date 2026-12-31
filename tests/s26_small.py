"""The small repairs of January 2027: chapter names, tick boxes, subject colours, the days in a row, tasks of deleted chapters, impossible marks and tab titles."""
from kit import *

def names(p,ck):
    """F-05: no chapter twice, no | in a name"""
    b,g,er=ctx(p,1100,900,OUT); start(g,{'subs':['Physics','Chemistry']}); n=g.evaluate('S.ch.Physics.length'); add=lambda t:(g.evaluate('t=>{document.querySelectorAll(".toast").forEach(x=>x.remove());$("mSub").value="Physics";$("mCh").value=t;addCh()}',t),g.evaluate('[S.ch.Physics.length,S.ch.Physics.at(-1),[...document.querySelectorAll(".toast")].map(x=>x.textContent).join()]'))[1]
    for t in ('Force','force','  FORCE  ','work,  power and energy'): r=add(t); ck(f'names: {t!r} is not added again',r[0]==n and 'You already have this chapter' in r[2],r)
    r=add('A|B'); ck('names: | becomes /',r[:2]==[n+1,'A/B'],r); r=add('  Two   words '); ck('names: extra spaces go',r[1]=='Two words',r); r=add('x'*300); ck('names: at most 120 letters',len(r[1])==120,len(r[1])); r=add('   '); ck('names: nothing typed adds nothing',r[0]==n+3)
    # the editor of chapters
    g.evaluate('S.ch.Physics=["Force","Odd|name","Sound"];S.done={"Physics|Sound|Study":true};S.cats=["Study"];save();flt=SUBS.indexOf("Physics");editSyl()'); box=g.locator('#edl input'); box.nth(2).fill('force'); g.click('#edsv'); r=g.evaluate('[S.ch.Physics,S.done]')
    ck('editor: a name that is taken is refused, and the old name and its tick stay',r==[['Force','Odd|name','Sound'],{'Physics|Sound|Study':True}],r); ck('editor: and it says why',g.locator('.toast',has_text='You already have this chapter').count()>0); ck('editor: an odd name saved long ago stays as it is',r[0][1]=='Odd|name')
    box.nth(2).fill('Sound | waves'); g.click('#edsv'); r=g.evaluate('[S.ch.Physics[2],S.done]'); ck('editor: a new name keeps its ticks',r==['Sound / waves',{'Physics|Sound / waves|Study':True}],r); box.nth(0).fill('FORCE'); g.click('#edsv'); ck('editor: capitals can be changed',g.evaluate('S.ch.Physics[0]')=='FORCE')
    g.click('#edp'); g.fill('#edt','sound / waves\nLight\nlight\n\nHeat|cold'); g.click('#edpa'); g.click('#edsv'); r=g.evaluate('S.ch.Physics'); ck('editor: pasted lines are cleaned the same way',r==['FORCE','Odd|name','Sound / waves','Light','Heat/cold'],r); g.keyboard.press('Escape')
    # a syllabus sorted by the AI
    r=g.evaluate('''async()=>{window.ask=null;const o=S.ch.Physics.length,f=parseSyl.toString();$("syl").value="x";ask=async()=>({json:async()=>({Physics:["Light","LIGHT ","Atoms|1","Atoms/1"]})});await parseSyl();return[S.ch.Physics.slice(o),$("sylMsg").textContent]}'''); ck('AI list: cleaned the same way',r==[['Atoms/1'],''],r); ck('names: no errors',not er,er); b.close()

def boxes(p,ck):
    """F-06: a tick box can be put back"""
    b,g,er=ctx(p,1100,900,OUT); start(g,{'subs':['Physics']}); g.evaluate('S.ch.Physics.slice(0,5).forEach(c=>S.done[key("Physics",c,S.cats[0])]=true);save();go("list");render()'); a=g.evaluate('[S.cats.slice(),prog("Physics")]')
    g.evaluate('for(let e=document.querySelector("#cats");e;e=e.parentElement)if(e.tagName=="DETAILS")e.open=true'); L=g.evaluate('[...document.querySelectorAll("#cats button")].map(x=>x.getAttribute("aria-label"))'); ck('boxes: each × says what it removes',L==['Remove '+c for c in a[0]] and len(set(L))==len(L),L)
    g.locator('#cats button').first.click(); r=g.evaluate('[S.cats.slice(),prog("Physics")]'); ck('boxes: one is removed',r[0]==a[0][1:] and r[1][0]==0,r); ck('boxes: with Undo',a[0][0] in g.inner_text('#und')); g.locator('#und button').click(); r=g.evaluate('[S.cats.slice(),prog("Physics")]'); ck('boxes: Undo brings back the same place and count',r==a and a[1][0]==5,(r,a))
    g.evaluate('editSyl()'); L=g.evaluate('[...document.querySelectorAll("#edk button")].map(x=>x.getAttribute("aria-label"))'); ck('boxes: the same names in the editor',L==g.evaluate('CT("Physics").map(c=>"Remove "+c)'),L); ck('boxes: no errors',not er,er); b.close()

def colours(p,ck):
    """F-09: one colour for each subject, whichever subjects are chosen"""
    READ='''()=>{const o={};const put=(w,s,c)=>{c=(c||"").trim();if(c)o[w+" "+s]=c};go("list");render();document.querySelectorAll("#flt .chip").forEach(e=>put("filter",e.textContent,e.style.getPropertyValue("--c")));document.querySelectorAll("details.sub").forEach(e=>put("list",e.querySelector("summary span").firstChild.textContent,e.style.getPropertyValue("--c")));go("q");document.querySelectorAll("#qs .chip").forEach(e=>put("practice",e.textContent,e.style.getPropertyValue("--c")));go("home");document.querySelectorAll("#ttl .tt").forEach(e=>put("dates",e.querySelector("b+div,div b").textContent&&e.children[1].querySelector("b").textContent,e.style.getPropertyValue("--c")));go("ia");document.querySelectorAll(".ias").forEach(e=>put("projects",e.querySelector("h2").firstChild.textContent.trim(),e.style.getPropertyValue("--c")));SUBS.forEach(s=>put("planner",s,pCol(s)));return o}'''
    b,g,er=ctx(p,1100,900,OUT); start(g); a=g.evaluate(READ); g.evaluate('S.subs=["Chemistry","Geography","Hindi"];applySubs();save();render()'); z=g.evaluate(READ); bad={k:(a.get(k),v) for k,v in z.items() if a.get(k)!=v}; ck('colours: Chemistry, Geography and Hindi keep their colours on every page',not bad and len(z)>=15,(bad,len(z)))
    g.evaluate('S.subs=ALL.slice();applySubs();save();render()'); z=g.evaluate(READ); ck('colours: thirteen subjects, thirteen colours',len({v for k,v in z.items() if k.startswith('planner')})==13); s=open(os.path.join(ROOT,'index.html'),encoding='utf8').read(); ck('colours: the list of colours is read in one place',s.count('COL[')==2,s.count('COL[')); ck('colours: no errors',not er,er); b.close()

def days(p,ck):
    """F-10: papers and chapters count for the days in a row, not only the timer"""
    b,g,er=ctx(p,1100,900,OUT); start(g,{'subs':['Physics','Chemistry']}); D='const d=n=>{const x=new Date();x.setDate(x.getDate()-n);return ld(x)};const clr=()=>{S.log={};S.ev=[];S.rv={};S.dy={};LN.fresh()};'
    e=lambda js:g.evaluate('()=>{'+D+js+'}'); ck('days: nothing done, no days',e('clr();return streak()')==0)
    ck('days: a day with only a marked paper counts',e('clr();S.ev=[{d:d(0),s:"Physics",c:"Force",g:5,o:10,k:"p",p:"a"}];return streak()')==1); ck('days: a ticked chapter counts',e('clr();S.done={};go("list");render();document.querySelector("#chk0-0-0").click();return [streak(),Object.keys(S.dy)]')==[1,[e('return d(0)')]])
    ck('days: timer minutes still count',e('clr();S.log[d(0)]=25;return streak()')==1); ck('days: the three kinds make one row',e('clr();S.log[d(0)]=25;S.ev=[{d:d(1),s:"Physics",c:"Force",g:5,o:10,k:"x",p:"a"}];S.dy={[d(2)]:1};S.rv={"Physics|Sound":d(3)};S.log[d(5)]=10;return streak()')==4)
    ck('days: a row up to yesterday is kept until today is over',e('clr();S.dy={[d(1)]:1,[d(2)]:1};return streak()')==2); ck('days: a gap ends it',e('clr();S.dy={[d(2)]:1};return streak()')==0)
    ck('days: a session that ended yesterday counts for yesterday',e('clr();T.ch={s:"Physics",c:"Force"};S.curId=null;tCredit(20,d(1));T.ch=null;return [Object.keys(S.dy),S.rv["Physics|Force"]==d(1),streak()]')==[[e('return d(1)')],True,1]); ck('days: and an older day never hides a newer one',e('clr();S.rv={"Physics|Force":d(0)};LN.touch("Physics","Force",d(1));return S.rv["Physics|Force"]==d(0)'))
    r=e('clr();const A={...S,ts:1,dy:{[d(0)]:1,[d(1)]:1},log:{}},B={...S,ts:2,dy:{[d(0)]:1,[d(2)]:1},log:{}},J=CL.join({...S,ts:0,dy:{}},A,B);S=J;return [Object.keys(J.dy).length,streak()]'); ck('days: two devices joined do not count a day twice',r==[3,3],r); r=e('const A={...S,ts:1,dy:{[d(0)]:1}},B={...S,ts:2,dy:{[d(1)]:1}};return Object.keys(CL.join(null,A,B).dy).length'); ck('days: also without an earlier copy',r==2,r)
    ck('days: kept in the backup and online',g.evaluate('KEEP.includes("dy")')); ck('days: the words are calm',e('clr();S.dy={[d(0)]:1,[d(1)]:1};save();render();return acWho().includes("2 days in a row")')); ck('days: no errors',not er,er); b.close()

def tasks(p,ck):
    """F-11: a deleted chapter takes its planned tasks with it"""
    b,g,er=ctx(p,1100,900,OUT); start(g,{'subs':['Physics']}); g.evaluate('''()=>{const t=today(),m=(id,c,o)=>({id,s:"Physics",c,k:"Study",m:25,d:false,date:t,pri:1,sp:0,...o});S.tasks=[m("a","Force",{auto:1}),m("b","Sound",{auto:1}),m("c","Force",{auto:1,d:true}),m("d","Force",{}),m("e","Force",{auto:1,date:padd(t,1)}),{...m("f","Force",{custom:1,auto:1}),s:"Custom"},m("g","Sound",{auto:1})];save();render()}''')
    was=g.evaluate('JSON.stringify([S.tasks,S.ch.Physics])'); i=g.evaluate('S.ch.Physics.indexOf("Force")'); g.evaluate('i=>delCh(0,i)',i); r=g.evaluate('S.tasks.map(t=>t.id).join("")'); ck('tasks: the two unfinished ones of the planner go; finished ones and the student’s own stay',r=='bcdfg',r); ck('tasks: the message says so','its 2 tasks' in g.inner_text('#und'),g.inner_text('#und'))
    g.locator('#und button').click(); ck('tasks: Undo returns exactly the same tasks',g.evaluate('JSON.stringify([S.tasks,S.ch.Physics])')==was); g.evaluate('flt=0;editSyl()'); g.locator(f'#edl [data-x="{i}"]').click(); g.click('#edsv'); r=g.evaluate('S.tasks.map(t=>t.id).join("")'); ck('tasks: the same when it is removed in the editor',r=='bcdfg',r)
    g.locator('#edl input').first.fill('Sound renamed') if g.evaluate('S.ch.Physics[0]')=='Sound' else g.evaluate('()=>{const e=[...document.querySelectorAll("#edl input")].find(x=>x.value=="Sound");e.value="Sound renamed";e.dispatchEvent(new Event("input",{bubbles:true}))}'); g.click('#edsv'); r=g.evaluate('S.tasks.filter(t=>t.c=="Sound renamed").map(t=>t.id).join("")'); ck('tasks: a renamed chapter keeps its tasks',r=='bg',r); ck('tasks: no errors',not er,er); b.close()

def marks(p,ck):
    """F-12: a mark that cannot be right is refused, not changed"""
    b,g,er=ctx(p,1100,900,OUT); start(g,{'subs':['Physics','Chemistry']}); g.evaluate('S.marks={Physics:70};S.mocks=[{id:7,n:"Pre-board",s:{Physics:60},o:1}];save();mkR();render();go("bf")')
    def put(sel,v): g.evaluate('document.querySelectorAll(".toast").forEach(x=>x.remove())'); g.locator(sel).click(); g.keyboard.press('Control+a'); g.keyboard.type(v); g.keyboard.press('Tab'); g.wait_for_timeout(60); return g.evaluate('[S.marks.Physics,S.mocks[0].s.Physics,[...document.querySelectorAll(".toast")].some(x=>x.textContent=="Marks must be from 0 to 100")]')+[g.locator(sel).input_value()]
    for v in ('150','-20','950','e'): r=put('#bfi0',v); ck(f'best of 5: {v} leaves the old mark and says why',r==[70,60,True,'70'],r)
    r=put('#bfi0','abc'); ck('best of 5: abc leaves the old mark',r[0]==70 and r[3]=='70',r)
    r=put('#bfi0','87.5'); ck('best of 5: 87.5 is accepted',r==[87.5,60,False,'87.5'],r); r=put('#bfi0','0'); ck('best of 5: 0 and 100 are accepted',r[0]==0 and put('#bfi0','100')[0]==100,r); g.evaluate('go("lk")'); k='#mkl input[aria-label="Physics marks"]'
    for v in ('150','-20','e'): r=put(k,v); ck(f'my test marks: {v} leaves the old mark and says why',r[1:]==[60,True,'60'],r)
    r=put(k,'87.5'); ck('my test marks: 87.5 is accepted',r[1:]==[87.5,False,'87.5'],r); g.locator(k).fill(''); g.keyboard.press('Tab'); ck('my test marks: an empty box takes the mark away',g.evaluate('S.mocks[0].s.Physics')is None); ck('marks: no errors',not er,er); b.close()

def titles(p,ck):
    """F-13: every page has its own name in the tab"""
    b,g,er=ctx(p,1100,900,OUT); g.goto(BASE); g.wait_for_timeout(500); ck('titles: signed out, the long title for search engines stays',g.title().startswith('ICSE Pro: free ICSE Class 10'),g.title()); start(g,{'subs':['Physics']}); T={}
    for k in ('home','list','plan','q','more','ck','a','lk','ml','ia','bf','pr','timer','ch','acc'): g.evaluate('k=>go(k)',k); g.wait_for_timeout(60); T[k]=g.title()
    ck('titles: fifteen pages, fifteen titles',len(set(T.values()))==15 and all(t.endswith(' · ICSE Pro') for t in T.values()) and T['q']=='Practice · ICSE Pro',T); g.go_back(); g.wait_for_timeout(150); ck('titles: Back brings the earlier one',g.title()==T['ch'],g.title())
    g.evaluate('go("timer");tStart()'); g.wait_for_timeout(700); g.evaluate('go("bf")'); g.wait_for_timeout(700); ck('titles: a running timer shows its time on every page',g.title().endswith(' · Focus') and g.title()[2]==':',g.title()); g.evaluate('tStart()'); g.wait_for_timeout(150); ck('titles: and the page again when it is paused',g.title()==T['bf'],g.title()); ck('titles: no errors',not er,er); b.close()

ROOT=os.environ.get('ICSE_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def google(p,ck):
    """I-04: no connection to Google before a student with an AI key opens a page that uses it"""
    b,g,er=ctx(p,390,844,OUT); L='document.querySelectorAll(\'link[href*="googleapis"]\').length'; seen=[]; g.on('request',lambda r:'google' in r.url and seen.append(r.url)); g.goto(BASE); g.wait_for_timeout(600); ck('Google: nothing on the first screen',g.evaluate(L)==0 and not seen,seen)
    start(g,{'subs':['Physics']}); g.evaluate('go("ck")'); ck('Google: nothing without a key',g.evaluate(L)==0); g.evaluate('localStorage.setItem(kk(),"AIzaTEST");go("home")'); ck('Google: a key alone changes nothing',g.evaluate(L)==0); g.evaluate('go("ck");go("a");go("ck")'); ck('Google: once, when Check my answer opens with a key',g.evaluate(L)==1); ck('Google: no errors',not er,er); b.close()

if __name__=='__main__': main([(f,()) for f in (google,names,boxes,colours,days,tasks,marks,titles)])
