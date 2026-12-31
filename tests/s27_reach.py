"""The best-of-5 sum in the guide and in the app, the way from one guide to the next, the first screen, and reporting a wrong question."""
import random,re
from kit import *
ROOT=os.environ.get('ICSE_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G=['best-of-5-calculator','icse-2027-timetable','icse-revision-plan','learn-from-lost-marks','practice-papers','study-planner','answer-checker','syllabus-checklist']; read=lambda f:open(os.path.join(ROOT,f),encoding='utf8').read()
SUB=['English Language','English Literature','Physics','Chemistry','Biology','History & Civics','Geography','Mathematics','Hindi','Computer Applications']

def sums(p,ck):
    """the guide and the app give the same percentage"""
    b,g,er=ctx(p,390,844,OUT); seen=[]; g.on('request',lambda r:seen.append(r.url)); g.goto(SITE+'guides/best-of-5-calculator.html')
    def guide(m):
        for i,s in enumerate(SUB): g.fill(f'#m{i}',str(m.get(s,'')))
        t=g.inner_text('#bo'); x=re.search(r'([\d.]+)%',t) or re.search(r'so far: ([\d.]+)',t); return x and x[1]
    ex={'English Language':80,'English Literature':85,'Physics':81,'Chemistry':78,'Biology':90,'History & Civics':70,'Geography':75,'Mathematics':95,'Hindi':88}
    ck('sum: the worked example gives 84.40% in the guide',guide(ex)=='84.40',g.inner_text('#bo')); t=g.inner_text('#bo'); ck('sum: and it says which marks count',all(x in t for x in ('English 83','Mathematics 95','Hindi 88','Science 83','History, Civics & Geography 73')),t)
    g.screenshot(path=OUT+'s27_guide.png',full_page=True); ck('sum: the guide fits a phone',not g.evaluate(WIDE)); r=g.evaluate('[...document.querySelectorAll("#bi input")].map(e=>[e.getBoundingClientRect().height>=44,!!document.querySelector(`label[for=${e.id}]`),parseFloat(getComputedStyle(e).fontSize)>=16])'); ck('sum: every box has a name and is easy to tap',all(all(x) for x in r) and len(r)==10,r)
    R=random.Random(5); sets=[]
    for k in range(20):
        few=k%4==3; names=[s for s in SUB if R.random()<(.45 if few else .93)]; sets.append({s:R.choice([R.randint(20,100),R.randint(40,199)/2]) for s in names} or {'Hindi':50})
    mine=[guide(m) for m in sets]
    g.fill('#m0','870'); ck('sum: a mark over 100 is not used, and it says so','Marks must be from 0 to 100' in g.inner_text('#be') and 'English Language' in g.inner_text('#be') and g.get_attribute('#m0','aria-invalid')=='true',g.inner_text('#be')); g.fill('#m0','80'); ck('sum: the message goes when the mark is right',g.inner_text('#be')=='')
    guide({}); ck('sum: no marks, no result',g.inner_text('#bo')==''); guide({'Physics':90}); ck('sum: it says how many subjects are missing, and that English counts','4 more to go' in g.inner_text('#bo') and 'English always counts' in g.inner_text('#bo'),g.inner_text('#bo'))
    ck('sum: nothing is kept',g.evaluate('localStorage.length+sessionStorage.length')==0); out=[u for u in seen if not u.startswith(SITE)]; ck('sum: and nothing is sent anywhere',not out,out); g.reload(); ck('sum: a second visit starts empty',g.input_value('#m0')=='')
    a=g.locator('.go .btn'); ck('sum: below it, the way to save the marks',a.count()==1 and a.get_attribute('href')=='../#bf' and 'Save your marks' in a.inner_text()); ck('sum: guide without errors',not er,er)
    b2,q,e2=ctx(p,390,844,OUT); q.emulate_media(reduced_motion='reduce'); start(q,{'subs':SUB}); theirs=[] # numbers do not count up
    for m in [ex]+sets: q.evaluate('go("bf")'); q.evaluate('m=>{SUBS.forEach((s,i)=>bfS(i,m[s]==null?"":String(m[s])))}',m); theirs.append(q.inner_text('#p-bf .big5').rstrip('%') if q.locator('#p-bf .big5').count() else None)
    ck('sum: the worked example gives 84.40% in the app too',theirs[0]=='84.40',theirs[0]); bad=[(m,a,c) for m,a,c in zip(sets,mine,theirs[1:]) if a!=c]; ck('sum: 20 other sets of marks agree',not bad and None not in mine,bad[:2]); q.screenshot(path=OUT+'s27_app.png')
    r=q.evaluate('''m=>{const r=mkCalc({s:m});return[r.avg,r.top.length,r.ent.length,r.ent.filter(e=>e.k.length).map(e=>e.n)]}''',ex); ck('sum: My test marks uses the same sum',r==[84.4,5,5,['English','Science','History, Civics & Geography']],r); ck('sum: app without errors',not e2,e2); b2.close(); b.close()

def guides(p,ck):
    """each guide leads on"""
    b,g,er=ctx(p,390,844,OUT)
    for f in G:
        g.goto(SITE+f'guides/{f}.html'); r=g.evaluate('({go:[...document.querySelectorAll(".go .btn")].map(a=>a.getAttribute("href")),b:document.querySelectorAll("main .btn").length,m:[...document.querySelectorAll(".more a")].map(a=>a.getAttribute("href"))})')
        ok=len(r['go'])==1==r['b'] and len(set(r['m']))>=2 and all(m[:-5] in G and m[:-5]!=f for m in r['m']); ck(f'guides: {f} has one next step and at least two other guides',ok,r)
    g.goto(SITE+'guides/practice-papers.html'); L=[(a.get_attribute('href'),a.inner_text().split(',')[0]) for a in g.locator('a.card').all()]; ck('guides: three papers to try',[x[1] for x in L]==['Physics','Chemistry','Mathematics'],L); words={h.inner_text():h.evaluate('e=>e.nextElementSibling.textContent') for h in g.locator('h3').all()}
    for u,s in L:
        g.goto('about:blank'); g.goto(SITE+'guides/'+u); g.wait_for_function('document.querySelector("#qo").textContent.length>200'); r=g.evaluate('({h:document.querySelector("#hd").textContent,s:document.querySelector("#sb").textContent,o:QGEN.openLink(location.hash.slice(1)).same,c:QGEN.chapters(QGEN.linkSub(location.hash.slice(1)))})')
        ck(f'guides: the {s} paper opens as it was made, and does not name a friend',r['o'] and r['h']==f'ICSE {s} practice paper' and '20 marks' in r['s'] and 'friend' not in r['s'] and 'they got' not in r['s'],r); w=words[s].replace('Study of Compounds: Hydrogen Chloride, Ammonia, Nitric Acid and Sulphuric Acid','Study of Compounds: Hydrogen Chloride · Study of Compounds: Ammonia · Study of Compounds: Nitric Acid · Study of Compounds: Sulphuric Acid').split(' · '); ck(f'guides: the {s} chapters are the ones the app has',w==r['c'],[x for x in w if x not in r['c']]+[x for x in r['c'] if x not in w])
    g.goto(SITE+'paper.html#'+L[0][0].split('#')[1]); g.wait_for_function('document.querySelector("#qo").textContent.length>200'); ck('guides: a paper from a friend still says so','Your friend sent you' in g.inner_text('#hd') and 'the same questions they got' in g.inner_text('#sb')); ck('guides: no errors',not er,er); b.close()

def first(p,ck,w,h):
    """the first screen: the two pages that need no account"""
    b,g,er=ctx(p,w,h,OUT); g.goto(BASE); g.wait_for_selector('#bc button.p'); g.wait_for_timeout(900); r=g.evaluate('[...document.querySelectorAll(".bfn a")].map(a=>[a.getAttribute("href"),a.getBoundingClientRect().height,a.getBoundingClientRect().top])'); n=f'first {w}: '
    ck(n+'the timetable and the puzzle, in one line',[x[0] for x in r]==['guides/icse-2027-timetable.html','daily.html'] and r[0][2]==r[1][2] and all(x[1]>=44 for x in r),r); r=g.evaluate('(()=>{const e=$("boot");return[e.scrollHeight,innerHeight,Math.round(document.querySelector(".bft").getBoundingClientRect().bottom)]})()'); ck(n+'everything fits without scrolling',r[2]<=r[1],r) if h>=800 else None
    g.screenshot(path=f'{OUT}s27_first_{w}.png'); ck(n+'one highlighted button, nothing too wide',g.locator('#boot button.p:visible').count()==1 and not g.evaluate(WIDE)); g.click('.bfn a >> nth=1'); g.wait_for_url('**/daily.html'); g.go_back(); g.wait_for_selector('.bfn a'); g.click('.bfn a >> nth=0'); g.wait_for_url('**/guides/icse-2027-timetable.html'); ck(n+'both open',True); ck(n+'no errors',not er,er); b.close()

def report(p,ck,w,h):
    """Something wrong? next to an answer"""
    b,g,er=ctx(p,w,h,OUT); n=f'report {w}: '; b.contexts[0].grant_permissions(['clipboard-read','clipboard-write']); start(g,{'subs':['Physics','Chemistry','Mathematics']}); clip=lambda:g.evaluate('navigator.clipboard.readText()').replace('\r','')
    g.evaluate('async()=>{QS=SUBS.indexOf("Physics");go("q");$("qc").value="Force, Sound";$("qk").value=20;QSRC="i";QT="c";QM="p";render();await instQ()}'); link=g.evaluate('$("qo").dataset.link'); g.evaluate('toKey()'); b1=g.locator('#qko button',has_text='Something wrong?'); b1.wait_for(); ck(n+'one link after the answer key',b1.count()==1)
    raw=g.evaluate('$("qko").dataset.raw'); ck(n+'it is not part of the copied answers','Something wrong' not in raw); b1.click(); g.wait_for_selector('.rpt select'); ck(n+'every part of the paper can be picked',g.evaluate('l=>QGEN.openLink(l).qs.reduce((n,q)=>n+q.parts.length,0)',link)==g.locator('.rpt option').count()); ck(n+'it says that nothing is sent','Nothing is sent from this page' in g.inner_text('.rpt'))
    def whole(t,i,j):
        """does the message hold enough to make the same question again?"""
        m=re.search(r'Question id: (\S+), seed: (\w{6})\nPaper: (\S+)/paper\.html#(\w+)\nIt begins: (.*)',t); return bool(m) and g.evaluate('([l,id,s,q,i,j])=>{const o=QGEN.openLink(l),p=o.qs[i].parts[j];return o.same&&l.slice(9,15)==s&&p.id==id&&q.length<=200&&p.q.replace(/\\s+/g," ").trim().startsWith(q)&&q.length>10}',[m[4],m[1],m[2],m[5],i,j])
    at=g.evaluate('l=>RPT.list(QGEN.openLink(l))',link); k=len(at)-1; g.select_option('.rpt select',str(k)); g.fill('.rpt textarea','The answer has the wrong unit'); g.click('.rpc'); g.wait_for_function('document.querySelector(".rps").textContent.startsWith("Copied")'); t=clip()
    ck(n+'the message has what the student wrote, the question, its id, its seed and the paper',t.startswith('Something is wrong in this question: The answer has the wrong unit\n') and at[k][2] in t and whole(t,at[k][0],at[k][1]),t); g.locator('.rpt').scroll_into_view_if_needed(); g.screenshot(path=f'{OUT}s27_report_{w}.png'); r=g.evaluate('[...document.querySelectorAll(".rpt button,.rpt a,.rpt select,.rpt textarea")].filter(e=>e.getBoundingClientRect().height<(innerWidth<700?43.5:30)).length'); ck(n+'easy to tap, and it fits',r==0 and not g.evaluate(WIDE),r)
    ck(n+'it leads to our Instagram, in a new tab',g.evaluate('(()=>{const a=document.querySelector(".rpt a");return[a.href,a.target,a.rel]})()')==['https://www.instagram.com/icse.pro/','_blank','noopener']); b1.click(); ck(n+'pressing it again closes it',g.locator('.rpt').count()==0 and b1.get_attribute('aria-expanded')=='false')
    # on the screen: only once the answer is shown, and about the question in view
    g.evaluate('l=>osGo(l)',link); g.wait_for_selector('.osc'); ck(n+'not before the answer is shown',g.locator('#osw').count()==0); g.click('#osd'); g.wait_for_selector('#osw'); g.click('#osw'); g.wait_for_selector('.rpt textarea'); ck(n+'on the screen it knows the question',g.locator('.rpt select').count()==0 and g.evaluate('document.activeElement.tagName')=='TEXTAREA'); g.click('.rpc'); g.wait_for_function('document.querySelector(".rps").textContent.startsWith("Copied")'); t=clip(); i=g.evaluate('ONS.state().r.at'); ck(n+'and the message is about it',whole(t,at[i][0],at[i][1]) and 'please check it' in t,t); g.click('#osn'); ck(n+'the next question starts without it',g.locator('.rpt').count()==0)
    g.evaluate('ONS.close()'); g.evaluate('$("qo").dataset.link="";$("qko").style.display="none";toKey()'); ck(n+'no link when a paper has no address',g.locator('#qko button',has_text='Something wrong?').count()==0); ck(n+'no errors',not er,er)
    g.goto(SITE+'paper.html#'+link); g.wait_for_function('document.querySelector("#qo").textContent.length>200'); ck(n+'shared paper: with the answers, not before',not g.locator('#rb').is_visible()); g.click('#kb'); g.click('#rb'); g.wait_for_selector('.rpt select'); g.fill('.rpt textarea','x'); g.click('.rpc'); g.wait_for_function('document.querySelector(".rps").textContent.startsWith("Copied")'); t=clip(); ck(n+'shared paper: the same message',whole(t,0,0),t); g.locator('.rpt').scroll_into_view_if_needed(); g.screenshot(path=f'{OUT}s27_paper_{w}.png'); ck(n+'shared paper: it fits',not g.evaluate(WIDE)); ck(n+'shared paper: no errors',not er,er); b.close()

if __name__=='__main__': main([(sums,()),(guides,()),(first,(390,844)),(first,(360,640)),(first,(1366,850)),(report,(390,844)),(report,(1366,850))])
