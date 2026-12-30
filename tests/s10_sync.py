"""Saving online: work done on two devices is joined, and nothing a student did is lost.
cloudkit.py is a pretend account server that keeps the row and follows the same rules as the real one."""
from kit import *
import kit, json, datetime
D5,D6,D9=[(datetime.date.today()+datetime.timedelta(n)).isoformat() for n in(-5,-4,-1)]
from cloudkit import Cloud, SIGNED
ROW={"ch":{"Physics":["Force","Sound"]},"cats":["Study","Notes","PYQs","Revision"],"ex":{},"done":{"Physics|Force|Notes":True},"tasks":[{"id":"t1","s":"Physics","c":"Force","k":"Study","m":30,"date":D5,"d":False},{"id":"t2","s":"Physics","c":"Sound","k":"Study","m":30,"date":D5,"d":False}],"conf":{"Physics|Force":1},"log":{D5:20},"hist":[],"subs":["Physics","Mathematics"],"ts":1000,"name":"s"}
def dev(p,C,w=1200):
    b,g,er=ctx(p,w,800,OUT); C.attach(g); g.goto(kit.BASE); g.evaluate(SIGNED); g.goto(kit.BASE); g.wait_for_timeout(1400); return b,g,er
def push(g,js): g.evaluate('async()=>{'+js.replace('@5',D5).replace('@6',D6).replace('@9',D9)+';save();await push()}'); g.wait_for_timeout(250)
def two(p,ck):
    C=Cloud({'json':ROW,'ts':1000}); D=[dev(p,C),dev(p,C)]; A,B=D[0][1],D[1][1]; J=lambda:C.row['json']
    ck('opening the site fills in the exam dates once and saves nothing else',C.puts<=1,C.puts)
    push(A,'S.mocks=[{id:1,n:"Pre-board",s:{Physics:80}}];S.done["Physics|Force|Study"]=true;S.log["@5"]=45;S.log["@6"]=10;S.leaks=[{d:"@5",s:"Physics",c:"Force",m:1,r:"Missing units",n:""}]')
    push(B,'S.done["Physics|Force|PYQs"]=true;S.log["@5"]=50;S.log["@6"]=5;S.leaks=[{d:"@5",s:"Physics",c:"Sound",m:2,r:"Silly mistake",n:""}];S.tasks=S.tasks.filter(t=>t.id!="t2");S.tasks.push({id:"t3",s:"Physics",c:"Force",k:"PYQs",m:20,date:"@6",d:false})')
    j=J(); ck('two devices: marks saved on the first are kept',bool(j.get('mocks')) and j['mocks'][0]['s']=={'Physics':80},j.get('mocks')); ck('two devices: ticks from both are kept',all(j['done'].get('Physics|Force|'+k) for k in('Notes','Study','PYQs')),j['done'])
    ck('two devices: study minutes are added up',j['log']=={D5:75,D6:15},j['log']); ck('two devices: mistakes from both are kept',len(j['leaks'])==2,j['leaks']); ck('two devices: a deleted task stays deleted and a new one is there',[t['id'] for t in j['tasks']]==['t1','t3'],j['tasks'])
    ck('two devices: the second one shows the first one’s work',B.evaluate('S.mocks[0].n+"|"+!!S.done["Physics|Force|Study"]')=='Pre-board|true'); ck('two devices: the save really was refused once',C.clash==1,C.clash)
    A.evaluate('cloudInit()'); A.wait_for_timeout(500); ck('two devices: both end up the same',A.evaluate('CL.can(pack().c)')==B.evaluate('CL.can(pack().c)')); n=C.puts; A.evaluate('cloudInit()'); A.wait_for_timeout(400); ck('two devices: reading again saves nothing',C.puts==n)
    # the same task ticked on one and moved on the other; the same rating changed on both
    push(A,'S.tasks.find(t=>t.id=="t1").d=true;S.conf["Physics|Force"]=2'); push(B,'S.tasks.find(t=>t.id=="t1").date="@9";S.conf["Physics|Force"]=3;delete S.done["Physics|Force|Notes"]'); j=J(); t=next(x for x in j['tasks'] if x['id']=='t1')
    ck('same task: the tick and the new day are both kept',t['d'] is True and t['date']==D9,t); ck('same rating: the later one wins',j['conf']['Physics|Force']==3); ck('a tick taken off stays off','Physics|Force|Notes' not in j['done'])
    # renaming a chapter, changing the tick boxes
    A.evaluate('cloudInit()'); A.wait_for_timeout(400); push(A,'S.ch.Physics=["Force and Moments","Sound"];S.catsBy={Physics:["Summary"]}'); push(B,'S.ch.Physics.push("My chapter")'); j=J(); ck('chapters: a new name and a new chapter are both kept',j['ch']['Physics']==['Force and Moments','Sound','My chapter'],j['ch']); ck('own tick boxes are kept',j['catsBy']=={'Physics':['Summary']})
    # no internet
    C.down=True; push(A,'S.done["Physics|Sound|Study"]=true;S.marks={Physics:"66"}'); ck('offline: it says so',A.evaluate('$("syn").textContent').lower().startswith('local only'),A.evaluate('$("syn").textContent')); A.goto(kit.BASE); A.wait_for_timeout(900); ck('offline: still there after a reload',A.evaluate('!!S.done["Physics|Sound|Study"]'))
    C.down=False; push(B,'S.done["Physics|Sound|Revision"]=true'); A.evaluate('dispatchEvent(new Event("online"))'); A.wait_for_timeout(700); j=J(); ck('back online: both kept without pressing anything',j['done'].get('Physics|Sound|Study') and j['done'].get('Physics|Sound|Revision') and j.get('marks')=={'Physics':'66'},j['done'])
    # another device saves at the very moment this one does
    def sneak(): C.row={'json':{**C.row['json'],'bft':'91','ts':C.row['ts']+5},'ts':C.row['ts']+5}
    A.evaluate('cloudInit()'); A.wait_for_timeout(300); C.before=sneak; push(A,'S.done["Physics|Sound|PYQs"]=true'); j=J(); ck('a save in the same second: both kept',j.get('bft')=='91' and j['done'].get('Physics|Sound|PYQs'),[j.get('bft'),j['done']])
    # saves asked for while one is still on its way
    A.evaluate('async()=>{S.bfc="English";save();const a=push();S.bfc="Science";S.done["x|y|z"]=true;save();await Promise.all([a,push()])}'); A.wait_for_timeout(300); j=J(); ck('quick changes: the last one is saved',j.get('bfc')=='Science' and j['done'].get('x|y|z'))
    # papers in Recent keep their answers on the device that made them
    A.evaluate('async()=>{S.hist=[{n:"P1",t:"x",o:"one",k:"KEY",l:"L1"}];save();await push()}'); push(B,'S.hist.unshift({n:"P2",t:"x",o:"two",k:"K2",l:"L2"})'); A.evaluate('cloudInit()'); A.wait_for_timeout(500); ck('Recent: papers from both, answers kept here',A.evaluate('S.hist.map(h=>h.l+(h.k||"")).join()')=='L2,L1KEY',A.evaluate('S.hist.map(h=>h.l+(h.k||"")).join()')); ck('Recent: answers are not sent online','KEY' not in json.dumps(J()))
    ck('two devices: no errors',not D[0][2] and not [e for e in D[1][2] if 'ERR_FAILED' not in e] or all('Failed to load' in e or 'ERR_FAILED' in e for e in D[0][2]+D[1][2]),D[0][2]+D[1][2])
    for x in D: x[0].close()
def first(p,ck):
    """a device that used the site before this change has no shared copy yet"""
    C=Cloud({'json':{**ROW,'ts':9000,'done':{'Physics|Sound|Notes':True},'tasks':[]},'ts':9000}); b,g,er=ctx(p,390,800,OUT); C.attach(g); g.goto(kit.BASE); g.evaluate(SIGNED); g.evaluate('d=>localStorage.setItem("icse10:cloud:11111111-1111-1111-1111-111111111111",JSON.stringify(d))',{**ROW,'ts':8000,'mocks':[{'n':'Old pre-board','s':{'Physics':71}}],'leaks':[{'d':D5,'s':'Physics','c':'Force','m':3,'r':'Missing units','n':''}],'log':{D5:45}}); g.goto(kit.BASE); g.wait_for_timeout(1500); j=C.row['json']
    ck('first time: ticks from both copies',j['done'].get('Physics|Sound|Notes') and j['done'].get('Physics|Force|Notes'),j['done']); ck('first time: marks and mistakes only this device had are kept',len(j.get('mocks',[]))==1 and len(j.get('leaks',[]))==1); ck('first time: the plan comes from the newer copy',j['tasks']==[]); ck('first time: minutes are not counted twice',j['log']=={D5:45},j['log'])
    # the owner's own row never gets the private note of which copy this is
    ck('no working notes are sent online','bs' not in j); n=C.puts; g.goto(kit.BASE); g.wait_for_timeout(1300); ck('opening it again saves nothing',C.puts==n,[n,C.puts])
    # two tabs of one browser, with an old shared copy left by the other tab
    g.evaluate('()=>{const k="icse_base:"+UK,x=JSON.parse(localStorage.getItem(k));x.t+=7;x.j.done["Physics|Sound|Study"]=true;localStorage.setItem(k,JSON.stringify(x))}'); C.row={'json':{**C.row['json'],'done':{**C.row['json']['done'],'Physics|Sound|Study':True},'ts':C.row['ts']+7},'ts':C.row['ts']+7}; g.goto(kit.BASE); g.wait_for_timeout(1300); ck('two tabs: work saved by the other tab is not taken for a deletion',C.row['json']['done'].get('Physics|Sound|Study') and g.evaluate('!!S.done["Physics|Sound|Study"]'))
    # a new account
    C2=Cloud(); b2,g2,_=dev(p,C2,390); ck('new account: the first save makes the row',C2.puts==1 and C2.row and C2.row['ts']>0,C2.puts); b2.close(); b.close()
def fresh(p,ck):
    """a phone that never had this account: whatever is on it, the work online is safe"""
    row={**ROW,'subs':['Physics','Mathematics'],'tasks':[{**ROW['tasks'][0],'date':D9}],'mocks':[{'id':7,'n':'Pre-board','s':{'Physics':80}}],'ts':5000}; C=Cloud({'json':row,'ts':5000}); b,g,er=ctx(p,390,800,OUT); C.attach(g); g.goto(kit.BASE); g.wait_for_timeout(900)
    g.evaluate('d=>localStorage.setItem("icse10",JSON.stringify(d))',{'ch':{'Physics':['Force','Sound','Light']},'tasks':[{'id':'g1','s':'Physics','c':'Sound','k':'Study','m':20,'date':D9,'d':True}],'done':{'Physics|Sound|Study':True},'conf':{},'log':{D9:25},'hist':[],'subs':['Biology'],'ts':9999999999999}); g.evaluate(SIGNED); g.goto(kit.BASE); g.wait_for_timeout(1500); j=C.row['json']
    ck('new phone: work done before signing in joins the account',j['done']=={'Physics|Force|Notes':True,'Physics|Sound|Study':True} and sorted(t['id'] for t in j['tasks'])==['g1','t1'],[j['done'],j['tasks']]); ck('new phone: subjects, chapters and marks online are not replaced',j['subs']==['Physics','Mathematics'] and j['ch']['Physics']==['Force','Sound'] and len(j['mocks'])==1,[j['subs'],j['ch']['Physics']]); ck('new phone: that work is not left behind for the next account',g.evaluate('localStorage.getItem("icse10")===null')); ck('new phone: no working notes online','nw' not in j and 'bs' not in j); b.close()
    # the first read fails, the student already adds something, and only then the internet comes back
    C=Cloud({'json':row,'ts':5000}); C.down=True; b,g,er=ctx(p,390,800,OUT); C.attach(g); g.goto(kit.BASE); g.evaluate(SIGNED); g.goto(kit.BASE); g.wait_for_timeout(1200); g.evaluate('()=>{S.tasks.push({id:"n1",s:"Physics",c:"Force",k:"Study",m:20,date:today(),d:false});save()}'); C.down=False; g.evaluate('async()=>{await push()}'); g.wait_for_timeout(500); j=C.row['json']; ck('slow internet on a new phone: nothing online is lost',sorted(t['id'] for t in j['tasks'])==['n1','t1'] and len(j['mocks'])==1 and j['subs']==['Physics','Mathematics'],j['tasks']); b.close()
def small(p,ck):
    b,g,er=ctx(p,1200,800,OUT); start(g,{**OLD,'catsBy':{'Physics':['Summary','Sums']},'xw':1})
    # a backup and back again
    with g.expect_download() as d: g.evaluate('exportData()')
    f=json.load(open(d.value.path(),encoding='utf8')); g.evaluate('S=DEF();save()'); importold(g,f['data']); ck('backup: own tick boxes and the exam plan choice come back',g.evaluate('[S.catsBy.Physics.join(),S.xw]')==['Summary,Sums',1],g.evaluate('[S.catsBy,S.xw]')); ck('backup: everything else as well',g.evaluate(SEE))
    # deleting a chapter by accident
    g.evaluate('go("list")'); g.wait_for_timeout(300); g.evaluate('S.leaks.push({d:today(),s:"Physics",c:"My own chapter",m:2,r:"Silly mistake",n:""});S.tasks.push({id:"q1",s:"Physics",c:"My own chapter",k:"Sums",m:20,date:today(),d:false});S.done["Physics|My own chapter|Sums"]=true;save();render()')
    g.evaluate('document.querySelector(".sub").open||document.querySelector(".sub>summary").click()'); r=g.locator('.ch',has_text='My own chapter'); r.locator('.chx').click(); g.wait_for_timeout(300); r.locator('.dl').click(); g.wait_for_timeout(200); ck('delete: the chapter goes and the list stays open',g.evaluate('S.ch.Physics.join()+document.querySelector(".sub").open')=='Forcetrue'); g.click('#und button'); ck('delete: Undo puts it back in its place with its ticks',g.evaluate('S.ch.Physics.join()+S.done["Physics|My own chapter|Sums"]')=='Force,My own chaptertrue')
    g.evaluate('delCh(SUBS.indexOf("Physics"),0)'); g.keyboard.press('Tab'); g.locator('#und button').focus(); g.keyboard.press('Enter'); ck('delete: Undo works from the keyboard',g.evaluate('S.ch.Physics[0]')=='Force')
    # a new name for a chapter
    g.evaluate('flt=SUBS.indexOf("Physics");editSyl()'); g.locator('#edl input').nth(1).fill('Force part 2'); g.click('#edsv'); g.wait_for_timeout(200); ck('rename: ticks, tasks and mistakes all move with it',g.evaluate('[!!S.done["Physics|Force part 2|Sums"],S.tasks.find(t=>t.id=="q1").c,S.leaks[1].c].join()')=='true,Force part 2,Force part 2',g.evaluate('[S.tasks,S.leaks]')); g.evaluate('$("ed").remove()')
    # sections stay the way they were left
    g.evaluate('go("list")'); q='details.fold[data-f="syc"]'; w=g.evaluate(f"document.querySelector('{q}').open"); g.click(q+'>summary'); g.wait_for_timeout(400); g.reload(); g.wait_for_timeout(1200); ck('sections: open or closed is remembered',g.evaluate(f"document.querySelector('{q}').open")!=w)
    # a paper that came from another device (no answers with it), or an old one
    g.evaluate('async()=>{QS=SUBS.indexOf("Physics");QT="c";QSRC="i";$("qc").value="Force";render();go("q");await instQ();window.K0=S.hist[0].k;delete S.hist[0].k;save()}'); g.evaluate('loadH(0)'); g.wait_for_timeout(900); ck('Recent: a paper from another device has its answers again',g.evaluate('S.hist[0].k===K0&&$("qo").dataset.key===K0&&K0.length>20')); ck('one id is used once',g.evaluate('(()=>{const a=[...document.querySelectorAll("[id]")].map(e=>e.id);return a.filter((x,i)=>a.indexOf(x)!=i)})()')==[],g.evaluate('(()=>{const a=[...document.querySelectorAll("[id]")].map(e=>e.id);return a.filter((x,i)=>a.indexOf(x)!=i)})()')); ck('small: no errors',not er,er); b.close()
def rules(p,ck):
    b,g,er=ctx(p,390,800,OUT); g.goto(kit.BASE); g.wait_for_timeout(700); J=lambda b_,l,r:g.evaluate('([b,l,r])=>CL.join(b,l,r)',[b_,l,r])
    ck('join: order of keys does not matter',g.evaluate('CL.can({b:1,a:{d:2,c:3}})==CL.can({a:{c:3,d:2},b:1})')); ck('join: nothing changed gives the same',J({'a':1},{'a':1,'ts':5},{'a':1,'ts':5})=={'a':1,'ts':5})
    r=J({'tasks':[{'id':1},{'id':2}]},{'tasks':[{'id':1,'d':1},{'id':2}],'ts':2},{'tasks':[{'id':2}],'ts':3}); ck('join: a task ticked here and deleted there is kept',{'id':1,'d':1} in r['tasks'],r)
    r=J({'leaks':[{'m':1},{'m':1}]},{'leaks':[{'m':1},{'m':1},{'m':1}],'ts':1},{'leaks':[{'m':1}],'ts':2}); ck('join: equal mistakes are counted one by one',len(r['leaks'])==2,r); r=J({'x':[1]},{'x':'text','ts':1},{'x':{'a':1},'ts':2}); ck('join: different kinds of value do not break it',r['x']=={'a':1},r)
    r=J({'ia':{'Physics':[{'t':'Write up','d':0,'due':''}]}},{'ia':{'Physics':[{'t':'Write up','d':1,'due':''}]},'ts':1},{'ia':{'Physics':[{'t':'Write up','d':0,'due':'2027-01-02'}]},'ts':2}); ck('join: a project ticked here and dated there',r['ia']['Physics']==[{'t':'Write up','d':1,'due':'2027-01-02'}],r); ck('join: a big account joins quickly',g.evaluate('''()=>{const mk=n=>({ts:n,tasks:Array.from({length:600},(_,i)=>({id:"t"+i+(i>590?n:""),s:"Physics",c:"Force",d:false,date:"@5"})),leaks:Array.from({length:400},(_,i)=>({d:"@5",s:"P",c:"c"+i,m:1})),done:Object.fromEntries(Array.from({length:900},(_,i)=>["P|c"+i+"|Study",true]))}),b=mk(0),t=performance.now();for(let i=0;i<5;i++)CL.join(b,mk(1),mk(2));return (performance.now()-t)/5}''')<60); b.close()
if __name__=='__main__': main([(two,()),(first,()),(fresh,()),(small,()),(rules,())])
