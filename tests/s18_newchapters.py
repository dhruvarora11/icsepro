"""Two chapters that joined the lists later: Human Evolution and नया रास्ता. Students who already have a list get them once, and only once."""
import json
from kit import *
import kit
from cloudkit import Cloud, SIGNED
HE,NR='Human Evolution','नया रास्ता'
OLD='''()=>Object.fromEntries(["Biology","Hindi"].map(s=>[s,SYL[s].split("|").filter(c=>c!="Human Evolution"&&c!="नया रास्ता")]))'''
FULL='''()=>["Biology","Hindi"].every(s=>S.ch[s].join("|")==SYL[s])'''
TOASTS='''()=>{window.TT=[];new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>n.classList&&n.classList.contains("toast")&&!TT.includes(n.textContent)&&TT.push(n.textContent)))).observe(document,{childList:true,subtree:true})}'''
H1={'hist':[{'n':'o','t':'Q','o':'p'}]}
def lists(g):
    g.goto(kit.BASE); return g.evaluate(OLD)
def data(o,**k): return {**H1,'subs':['Biology','Hindi'],'ch':json.loads(json.dumps(o)),'syA':{'Biology':1,'Hindi':1},'ts':5000,'name':'tester',**k}
def again(g): g.goto(kit.BASE); g.wait_for_timeout(1300)

def here(p,ck):
    b,g,er=ctx(p,390,844,OUT); g.add_init_script('('+TOASTS+')()'); o=lists(g)
    start(g,{**H1,'subs':['Biology','Hindi']}); ck('new student: both chapters are in the list',g.evaluate(FULL) and HE in g.evaluate('S.ch.Biology') and NR in g.evaluate('S.ch.Hindi')); g.wait_for_timeout(2600); ck('new student: nothing is announced',g.evaluate('TT')==[],g.evaluate('TT'))
    g.evaluate('c=>{const i=S.ch.Hindi.indexOf(c);flt=SUBS.indexOf("Hindi");go("list");render();delCh(flt,i)}',NR); again(g); ck('new student: a chapter that is deleted stays deleted',NR not in g.evaluate('S.ch.Hindi') and HE in g.evaluate('S.ch.Biology'))
    D={'Biology|Pollution|Study':True,'Hindi|एकांकी संचय|Notes':True,'Biology|Human Population|Revision':True}
    start(g,data(o,done=D,conf={'Biology|Pollution':2})); r=g.evaluate('({d:S.done,c:S.conf,ts:S.ts,b:S.ch.Biology,h:S.ch.Hindi})'); ck('old list: both arrive in the order of the syllabus',g.evaluate(FULL),[r['b'],r['h']]); ck('old list: ticks and ratings are untouched, and the time of the last change too',r['d']==D and r['c']=={'Biology|Pollution':2} and r['ts']==5000,r)
    g.wait_for_timeout(2600); t=g.evaluate('TT'); ck('old list: it says what is new',len(t)==2 and 'New in Biology: Human Evolution' in t[0] and 'New in Hindi: नया रास्ता. Not one of your two books?' in t[1],t); s=g.evaluate(SMALL); ck('old list: the message can be tapped',g.is_visible('#und button') and g.inner_text('#und button')=='Remove' and not s,s); ck('old list: nothing is wider than the screen',not g.evaluate(WIDE)); g.screenshot(path=OUT+'new_390.png')
    g.click('#und button'); g.wait_for_timeout(300); ck('old list: “Remove” takes out only the novel',NR not in g.evaluate('S.ch.Hindi') and g.evaluate('S.ch.Hindi')==o['Hindi'] and HE in g.evaluate('S.ch.Biology') and 'Removed' in g.evaluate('TT.at(-1)')); again(g); g.wait_for_timeout(2600); ck('old list: it stays out, and nothing is said again',NR not in g.evaluate('S.ch.Hindi') and g.evaluate('TT')==[],g.evaluate('TT'))
    x=g.evaluate('()=>[...S.ch.Biology]'); g.evaluate('c=>{flt=SUBS.indexOf("Biology");go("list");render();delCh(flt,S.ch.Biology.indexOf(c))}',HE); ck('old list: the other Undo still says Undo',g.inner_text('#und button')=='Undo'); g.click('#und button'); g.wait_for_timeout(200); ck('old list: and puts the chapter back',g.evaluate('S.ch.Biology')==x)
    CASES=[('own names are not doubled',{'Biology':o['Biology']+['Evolution of man'],'Hindi':o['Hindi']+['Naya Raasta']},None),('the Hindi name without the matra too',{'Biology':['Theory of EVOLUTION']+o['Biology'],'Hindi':['नया रासता']+o['Hindi']},None),('a short list of one’s own is left alone',{'Biology':['Cells','Pollution'],'Hindi':['व्याकरण']},None),
      ('without the chapter before it, the new one goes last',{'Biology':[c for c in o['Biology'] if c!='Human Population'],'Hindi':[c for c in o['Hindi'] if c!='एकांकी संचय']},'last'),('own chapters stay where they are',{'Biology':['Mine']+o['Biology'],'Hindi':o['Hindi']+['मेरा']},'after'),('Hindi names from before 31 December',{'Biology':o['Biology'],'Hindi':[c.split(' (')[0] for c in o['Hindi']]},'full')]
    for n,c,w in CASES:
        start(g,data(c)); q=g.evaluate('S.ch'); ck('lists: '+n,(q['Biology'],q['Hindi'])==(c['Biology'],c['Hindi']) if w is None else (q['Biology'],q['Hindi'])==(c['Biology']+[HE],c['Hindi']+[NR]) if w=='last' else g.evaluate(FULL) if w=='full' else q['Biology'][q['Biology'].index('Human Population')+1]==HE and q['Hindi'][q['Hindi'].index('एकांकी संचय')+1]==NR and q['Biology'][0]=='Mine' and q['Hindi'][-1]=='मेरा',q)
    start(g,data({**o,'Hindi':[]},subs=['Biology'])); g.wait_for_timeout(2600); ck('lists: a subject the student does not take is not mentioned',all('Hindi' not in t for t in g.evaluate('TT')),g.evaluate('TT')); g.evaluate('()=>{S.subs=["Biology","Hindi"];applySubs()}'); ck('lists: broken data does no harm',g.evaluate('''()=>{const k=S;let ok=1;for(const x of [{},{ch:null},{ch:{Biology:"x",Hindi:[null,3]},syA:[]},{ch:{Biology:{}},syA:"q"}]){S=x;try{newCh(true);newCh(false)}catch(e){ok=String(e)}}S=k;return ok}''')==1)
    g.evaluate('()=>{S=DEF();S.subs=["Physics"];save()}'); importold(g,data(o)); ck('backup: an old backup file gets both',g.evaluate(FULL),g.evaluate('S.ch')); ck('no errors',not er,er); b.close()

def online(p,ck):
    b,g,er=ctx(p,390,844,OUT); o=lists(g); b.close(); D={'Biology|Pollution|Study':True}
    C=Cloud({'json':{**data(o,done=D),'cats':['Study','Notes','PYQs','Revision'],'ex':{},'log':{},'conf':{},'tasks':[]},'ts':5000}); V=[]
    for w in (390,1200):
        b,g,er=ctx(p,w,800,OUT); g.route('**/zz',lambda r:r.fulfill(body='')); C.attach(g); g.goto(kit.BASE); g.evaluate(SIGNED); V.append((b,g,er))
    # the second device opened the site before the new chapters existed, and has the old list and its base
    c=V[1][1]; c.evaluate('''j=>{const u="icse10:cloud:11111111-1111-1111-1111-111111111111";localStorage.setItem(u,JSON.stringify({...j,bs:5000}));localStorage.setItem("icse_base:"+u,JSON.stringify({t:5000,j}))}''',C.row['json'])
    a=V[0][1]; again(a); a.wait_for_timeout(1200); j=C.row['json']; ck('online: the saved copy gets both chapters by itself',HE in j['ch']['Biology'] and NR in j['ch']['Hindi'] and a.evaluate(FULL),j['ch']); ck('online: and keeps the ticks',{k:v for k,v in j['done'].items() if v}==D,j['done'])
    a.evaluate('c=>{flt=SUBS.indexOf("Hindi");go("list");render();delCh(flt,S.ch.Hindi.indexOf(c));}',NR); a.evaluate('push()'); a.wait_for_timeout(700); ck('online: deleting the novel is saved',NR not in C.row['json']['ch']['Hindi'])
    again(c); c.wait_for_timeout(1500); c.evaluate('S.done["Biology|Genetics|Study"]=true;save();push()'); c.wait_for_timeout(800); j=C.row['json']; ck('online: another device does not bring it back',NR not in c.evaluate('S.ch.Hindi') and NR not in j['ch']['Hindi'] and j['ch']['Biology'].count(HE)==1,[c.evaluate('S.ch.Hindi'),j['ch']]); ck('online: that device has the other new chapter once',c.evaluate('S.ch.Biology').count(HE)==1)
    again(a); a.wait_for_timeout(900); x,y=a.evaluate('S.ch'),c.evaluate('S.ch'); ck('online: and both devices agree in the end',x==y and a.evaluate('!!S.done["Biology|Genetics|Study"]'),[x,y,a.evaluate('S.done')]); V[1][0].close(); a.wait_for_timeout(600); n,w=C.puts,json.dumps(C.row['json'],sort_keys=True); again(a); a.wait_for_timeout(900); z=json.loads(w); ck('online: opening the site again saves nothing new',C.puts==n,[n,C.puts,{k:[z.get(k),C.row['json'].get(k)] for k in {*z,*C.row['json']} if z.get(k)!=C.row['json'].get(k)}])
    V[0][0].close(); ck('online: no errors',not V[0][2]+V[1][2],V[0][2]+V[1][2])
    for n,q in (('a new device gets both, even for an old account that never noted its lists',{}),('a new device does not bring back what was deleted',{'syA':{'Biology':1,'Hindi':1,'Hindi|'+NR:1,'Biology|'+HE:1}})):
        j={**data(o),**q}; j=j if q else {k:v for k,v in j.items() if k!='syA'}; C=Cloud({'json':j,'ts':5000}); b,g,er=ctx(p,390,844,OUT); C.attach(g); g.goto(kit.BASE); g.evaluate(SIGNED); again(g); g.wait_for_timeout(900); w=C.row['json']['ch']; ck('online: '+n,(g.evaluate(FULL) and HE in w['Biology'] and NR in w['Hindi']) if not q else (g.evaluate('S.ch.Hindi')==o['Hindi'] and w['Biology']==o['Biology']),w); b.close()
    # no internet: nothing is added until the saved copy can be read
    C=Cloud({'json':data(o),'ts':5000}); C.down=True; b,g,er=ctx(p,390,844,OUT); C.attach(g); g.goto(kit.BASE); g.evaluate(SIGNED); g.evaluate('''j=>{const u="icse10:cloud:11111111-1111-1111-1111-111111111111";localStorage.setItem(u,JSON.stringify({...j,bs:5000}));localStorage.setItem("icse_base:"+u,JSON.stringify({t:5000,j}))}''',C.row['json']); again(g); ck('offline: the list waits',HE not in g.evaluate('S.ch.Biology')); C.down=False; g.evaluate('cloudSync(1)'); g.wait_for_timeout(1200); ck('offline: and is filled in once online',g.evaluate(FULL) and HE in C.row['json']['ch']['Biology']); b.close()

def pages(p,ck,w,h,th):
    ph=w<700; n=f'pages {w}: '; b,g,er=ctx(p,w,h,OUT,th); start(g,{**H1,'subs':['Biology','Hindi']}); g.evaluate('flt=1;go("list");render()'); g.wait_for_timeout(300)
    op='c=>{const i=S.ch.Hindi.indexOf(c);document.querySelector(`[aria-controls="chb1-${i}"]`).click();return i}'; T='Schools teach two of the three Hindi books'
    i=g.evaluate(op,NR); g.wait_for_timeout(300); t=g.inner_text(f'#chb1-{i}'); ck(n+'the novel says that schools teach two of the three books',T in t and 'Delete chapter' in t,t); g.evaluate(f'document.getElementById("chb1-{i}").scrollIntoView({{block:"center"}})'); look(g,ck,ph,0,n+'Checklist'); g.screenshot(path=OUT+f'list_{w}.png')
    k=g.evaluate(op,'निबंध लेखन'); ck(n+'other chapters do not',T not in g.inner_text(f'#chb1-{k}')); g.click(f'#chb1-{i} .dl'); g.wait_for_timeout(300); e=g.evaluate('S.ch.Hindi.indexOf("एकांकी संचय")'); g.evaluate(op,'एकांकी संचय'); g.wait_for_timeout(200); ck(n+'with two books left, nothing is said',T not in g.inner_text(f'#chb1-{e}'))
    g.evaluate('()=>{S.ch.Hindi=SYL.Hindi.split("|");save();render();tcGo("Biology","Human Evolution")}'); g.wait_for_timeout(900); t=g.inner_text('.tcd[open]'); ck(n+'Human Evolution has 6 common mistakes',g.locator('.tcd[open] .tcc, .tcd[open] [data-id]').count()>=6 and 'From the examiners’ report on the 2025 Biology exam, Question 8' in t.replace('2025 exam','2025 Biology exam'),t[:700]); look(g,ck,ph,1,n+'Biology mistakes'); g.screenshot(path=OUT+f'bio_{w}.png')
    g.evaluate('c=>tcGo("Hindi",c)',NR); g.wait_for_timeout(900); t=g.inner_text('.tcd[open]'); ck(n+'नया रास्ता has 12',g.evaluate('c=>TRAPS.filter(x=>x.c==c).length',NR)==12 and 'पराया धन' in t,t[:500]); m=g.inner_text('.tcd[open] [data-id="n65"]'); ck(n+'what a report says about the whole paper names no question','report on the 2025 exam' in m and 'Question' not in m,m); look(g,ck,ph,1,n+'Hindi mistakes'); g.screenshot(path=OUT+f'novel_{w}.png'); ck(n+'no errors',not er,er); b.close()

if __name__=='__main__': main([(here,()),(online,()),(pages,(390,844,'light')),(pages,(1280,860,'dark')),(pages,(360,740,'dark'))])
