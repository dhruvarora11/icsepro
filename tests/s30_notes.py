"""The Notes page: every chapter of every subject opens and fits a phone, and everything a student can do there works."""
import json, pathlib, subprocess, sys
from kit import *
import kit
from cloudkit import Cloud, SIGNED
HERE=pathlib.Path(__file__).resolve().parent
H1={'hist':[{'n':'o','t':'Q','o':'p'}]}
# tables, formulas and lists that stick out of the page. A wide formula or program may scroll inside its own box, a page may not
OUTSIDE='''()=>{const o=[];document.querySelectorAll(".nta1 table,.nta1 .katex,.nta1 .ntf li,.nta1 .nte li,.nta1 .fig svg").forEach(e=>{if(e.closest(".ntk")||e.className=="katex"&&e.closest("table,.katex-display,li,.mj"))return;
 const q=e.closest(".nta1").getBoundingClientRect().right,x=e.getBoundingClientRect();if(x.width&&x.right>q+6)o.push(e.tagName+" +"+Math.round(x.right-q)+" "+e.textContent.slice(0,40))});
 if(document.documentElement.scrollWidth>innerWidth+1)o.push("the page scrolls sideways");if(document.querySelector(".nta1 .katex-error"))o.push("a broken formula");if(document.querySelectorAll(".nta1 .nts").length<5)o.push("parts are missing");
 const t=document.querySelector(".nta1").innerText;if(/undefined|\\bNaN\\b|\\[object|```|\\*\\*\\w/.test(t))o.push("raw marks: "+t.match(/.{0,30}(undefined|\\bNaN\\b|\\[object|```|\\*\\*\\w).{0,30}/)[0]);return o}'''
TITLE='()=>(document.querySelector("#p-notes .nth1 h2")||{}).textContent'
def until(g,js,a=None,n=200):
    for i in range(n):
        if g.evaluate(js,a): return True
        g.evaluate('()=>new Promise(r=>setTimeout(r,40))')
    return False
def op(g,s,c,at=''):
    g.evaluate('([s,c,at])=>{const h=document.querySelector("#p-notes .nth1 h2");if(h)h.textContent="";ntGo(s,c,at)}',[s,c,at]); return until(g,'c=>{const h=document.querySelector("#p-notes .nth1 h2");return !!h&&h.textContent==c&&!!document.querySelector(".nta1 .nts")}',c)

def every(p,ck,subs,w,th):
    """every chapter of these subjects, one after the other"""
    b,g,er=ctx(p,w,844,OUT,th); start(g,{**H1,'subs':subs})
    g.add_style_tag(content='.wf,.wf :not(.katex):not(.katex *){font-family:Verdana,"DejaVu Sans",sans-serif!important}')
    for s in subs:
        L=g.evaluate('s=>SYL[s].split("|")',s); bad=[]
        for c in L:
            if not op(g,s,c): bad.append(c+': did not open'); continue
            until(g,'()=>!document.querySelector("#ntmi .mu")'); r=g.evaluate(OUTSIDE)
            if r: bad.append(c+': '+'; '.join(r))
            for how,on in (('a phone with wide letters','x.classList.add("wf")'),('the biggest letters','x.classList.remove("wf");x.classList.replace("z0","z2")')):  # a table gets smaller by itself, so that nobody has to scroll sideways
                g.evaluate('()=>{const x=document.querySelector(".nta1");'+on+';return new Promise(r=>setTimeout(r,70))}'); r=g.evaluate(OUTSIDE)
                for _ in range(25):  # the page does this just after the letters change, later on a busy computer
                    if not r: break
                    g.wait_for_timeout(80); r=g.evaluate(OUTSIDE)
                if r: bad.append(f'{c}, {how}: '+'; '.join(r))
        ck(f'{s}: all {len(L)} chapters open at {w} and fit',not bad,bad)
    ck(f'{subs[0]} and the next: no errors',not er,er[:3]); b.close()

def files(p,ck):
    for f,a in (('notes.py',['--check']),('notes_pdf.py',['--check']),('notes_java.py',[])):
        r=subprocess.run([sys.executable,str(HERE/f),*a],capture_output=True,text=True,encoding='utf-8',env={**os.environ,'PYTHONUTF8':'1'}); ck('files: '+f+' finds no problem',r.returncode==0,(r.stdout+r.stderr)[-900:])

def look7(p,ck,w,h,th):
    """every kind of page in Notes passes what each screen of the site must pass"""
    ph=w<700; n=f'{w} {th}: '; b,g,er=ctx(p,w,h,OUT,th); start(g,{**H1,'subs':['Physics','Hindi','Mathematics']}); g.evaluate('go("notes")'); until(g,'()=>!!document.querySelector(".ntls .mr")')
    look(g,ck,ph,0,n+'list'); ck(n+'the list has every chapter of the subject',g.locator('.ntls .mr').count()==12); g.screenshot(path=OUT+f's30_{w}_list.png')
    op(g,'Physics','Force'); g.wait_for_timeout(300); look(g,ck,ph,1,n+'chapter'); g.screenshot(path=OUT+f's30_{w}_chapter.png')
    for v,m in (('quick',1),('cards',1),('test',1)):
        g.click(f'.ntbar [data-v="{v}"]'); g.wait_for_timeout(200); look(g,ck,ph,m,n+v); g.screenshot(path=OUT+f's30_{w}_{v}.png')
    for v in ('forms','words'):
        g.evaluate('ntGo("Physics")'); until(g,'()=>!!document.querySelector("[data-v=forms]")'); g.click(f'[data-v="{v}"]'); ck(n+v+' opens',until(g,'()=>!!document.querySelector("#p-notes .nta1")')); look(g,ck,ph,0,n+v); g.screenshot(path=OUT+f's30_{w}_{v}.png')
    op(g,'Hindi','नया रास्ता'); g.wait_for_timeout(200); look(g,ck,ph,1,n+'Hindi'); ck(n+'Hindi notes have Hindi headings','परीक्षा के लिए' in g.inner_text('.nta1') and 'Exam tip' not in g.inner_text('.nta1'))
    g.evaluate('go("home")'); g.wait_for_timeout(500); look(g,ck,ph,1,n+'Home with Notes'); ck(n+'no errors',not er,er[:3]); b.close()

def use(p,ck,w):
    ph=w<700; b,g,er=ctx(p,w,844,OUT); start(g,{**H1,'subs':['Physics','Chemistry','Mathematics'],'cats':['Study','Notes','PYQs','Revision']}); T=lambda:g.evaluate(TITLE); J=g.evaluate; n=f'{w}: '
    # Home -> subject -> chapter -> next, and back again
    ck(n+'Home has a Notes card with each subject',J('[...document.querySelectorAll("#ntho .chip")].map(x=>x.textContent.trim())')==['Physics','Chemistry','Mathematics']); g.click('#ntho .chip:nth-child(2)'); ck(n+'a subject opens its chapters',until(g,'()=>document.querySelectorAll(".ntls .mr").length==12') and 'Chemistry' in g.inner_text('.ntli h2') and J('location.hash')=='#notes/chemistry')
    ck(n+'each chapter says how often it was asked','last 5 papers' in g.inner_text('.ntls .mr:nth-child(1)')); g.click('.ntls .mr:nth-child(2)'); until(g,'()=>!!document.querySelector(".nta1 .nts")'); ck(n+'a chapter opens',T()=='Chemical Bonding' and J('location.hash')=='#notes/chemistry/chemical-bonding'); ck(n+'it starts at the top',J('scrollY')==0)
    g.click('#ntnx'); until(g,'()=>((document.querySelector("#p-notes .nth1 h2")||{}).textContent||"").startsWith("Acids")'); ck(n+'Next opens the next chapter',T()=='Acids, Bases and Salts'); g.go_back(); until(g,'()=>!!document.querySelector(".ntls .mr")'); ck(n+'the back button goes to the list',g.locator('.ntls .mr').count()==12,J('location.hash'))
    # the search
    g.fill('#ntq','couple'); ck(n+'search finds a key word',until(g,'()=>document.querySelectorAll("#ntr .mr").length>0') and 'Force' in g.inner_text('#ntr .mr:nth-child(1)')); g.fill('#ntq','zzqx'); ck(n+'search with no result says what to do','Nothing found' in g.inner_text('#ntr')); g.fill('#ntq','centripetal'); g.click('#ntr .mr:nth-child(1)'); until(g,'()=>!!document.querySelector(".nta1 .nts")')
    ck(n+'a found word opens its chapter at that word',T()=='Force' and g.locator('.ntfl').count()==1 and J('(r=>r.top>0&&r.bottom<innerHeight)(document.querySelector(".ntfl").getBoundingClientRect())'))
    # bookmarks
    h=g.locator('.ntbm').nth(1).get_attribute('data-h'); g.locator('.ntbm').nth(1).click(); ck(n+'a bookmark is saved',J('k=>!!S.nt.b[k]','Physics|Force#'+h)); g.evaluate('ntGo("Physics")'); until(g,'()=>!!document.querySelector("#ntbk")'); g.click('#ntbk summary'); g.click('#ntbk [data-b]'); until(g,'()=>!!document.querySelector(".nta1 .nts")'); g.wait_for_timeout(150)
    ck(n+'and opens at that part',abs(J('document.getElementById("nts1").getBoundingClientRect().top')-90)<70,J('document.getElementById("nts1").getBoundingClientRect().top')); g.locator('.ntbm').nth(1).click(); ck(n+'a second tap takes it away',J('Object.keys(S.nt.b).length')==0)
    # hide the key words
    op(g,'Physics','Force'); g.click('#nthd'); c0=J('getComputedStyle(document.querySelector(".ntp b")).color'); g.locator('.ntp b').first.click(); c1=J('getComputedStyle(document.querySelector(".ntp b")).color'); ck(n+'key words hide, and one tap shows one',c0=='rgba(0, 0, 0, 0)' and c1!=c0,[c0,c1]); g.click('#nthd'); ck(n+'and all come back',J('getComputedStyle(document.querySelectorAll(".ntp b")[1]).color')!='rgba(0, 0, 0, 0)')
    g.click('#ntsz'); ck(n+'the words get bigger',J('getComputedStyle(document.querySelector(".nta1")).fontSize')=='18px'); g.click('#ntsz'); g.click('#ntsz')
    # progress while reading, Carry on, and a second visit
    ck(n+'opening is not reading',J('S.nt.p["Physics|Force"]')<40,J('S.nt.p')); J('()=>{const e=document.getElementById("nts3");e.scrollIntoView();return 1}'); ck(n+'reading moves the progress on',until(g,'()=>S.nt.p["Physics|Force"]>=10')); g.evaluate('()=>{S.nt.p["Physics|Force"]=45;save()}'); g.goto(BASE); g.wait_for_timeout(1300)
    ck(n+'Home says how far you are','45% read' in g.inner_text('#ntho')); g.click('#nthg'); until(g,'()=>!!document.querySelector(".nta1 .nts")'); g.wait_for_timeout(200); ck(n+'Carry on opens where you stopped',T()=='Force' and J('scrollY')>300,J('scrollY'))
    # finished: ticked in the checklist as well
    g.click('#ntrd'); g.wait_for_timeout(200); ck(n+'“I have read it” is saved',J('S.nt.p["Physics|Force"]')==100); ck(n+'the button then offers the way back','not read' in g.inner_text('#ntrd')); g.evaluate('ntGo("Physics")'); until(g,'()=>!!document.querySelector(".ntls .mr")'); ck(n+'the list shows it as read','1 of 12 chapters read' in g.inner_text('.ntli .hd') and g.locator('.ntls .mr .ntok').count()==1)
    # cards
    op(g,'Physics','Sound'); g.click('.ntbar [data-v="cards"]'); k=J('document.querySelector(".ntcard .mu").textContent'); N=int(k.split(' of ')[1].split('.')[0]); g.click('#ntc1'); g.click('#ntc1'); g.click('#ntc1'); g.click('#ntc0')
    for i in range(N-2): g.click('#ntc1'); g.click('#ntc1')
    ck(n+'cards: the end says how many you knew',f'You knew {N-1} of {N}' in g.inner_text('.ntcard') and '1 card still to learn' in g.inner_text('.ntcard'),g.inner_text('.ntcard')); g.click('#ntc1'); ck(n+'cards: only the missed one comes again','Card 1 of 1' in g.inner_text('.ntcard'))
    # the test at the end
    g.click('.ntbar [data-v="test"]'); q=g.locator('.ntq>li').count(); m=sum(J('[...document.querySelectorAll(".ntmk")].map(x=>+x.textContent)'))
    for i in range(q): g.locator('.ntsa').nth(i).click(); g.locator(f'#ntgm{i} button').last.click()
    ck(n+'test: answers open and the marks add up',f'{m} of {m}' in g.inner_text('#nttt') and 'Very good' in g.inner_text('#nttt'),g.inner_text('#nttt'))
    # practice, and a mistake in the notes
    g.click('#ntwr'); ck(n+'a mistake can be reported, and nothing is sent by itself','Nothing is sent from this page' in g.inner_text('#ntwb')); g.click('#ntpq'); g.wait_for_timeout(500); ck(n+'Practise this chapter opens Practice with it filled in',J('cur')=='q' and g.input_value('#qc')=='Sound',[J('cur'),g.input_value('#qc')])
    # the sheets
    g.evaluate('ntGo("Mathematics")'); until(g,'()=>!!document.querySelector("[data-v=forms]")'); g.click('[data-v="forms"]'); until(g,'()=>document.querySelectorAll("#p-notes .katex").length>15'); ck(n+'the formula sheet has the formulas',g.locator('#p-notes .katex').count()>15 and g.locator('#p-notes .nta1 .nts').count()>=12); g.click('#ntbb'); until(g,'()=>!!document.querySelector("[data-v=words]")'); g.click('[data-v="words"]'); until(g,'()=>!!document.querySelector("#ntkl")'); g.fill('#ntkq','median'); ck(n+'key words can be searched',0<J('[...document.querySelectorAll("#ntkl>div")].filter(x=>!x.hidden).length')<8)
    ck(n+'no errors',not er,er[:3]); b.close()

def ways(p,ck):
    """the other ways in: the checklist, Do this next, the Ask box, an address, More"""
    b,g,er=ctx(p,390,844,OUT); start(g,{**H1,'subs':['Physics','Hindi'],'ch':{'Physics':['Force','Sound','My own chapter'],'Hindi':['निबंध लेखन']},'syA':{'Hindi':1}}); J=g.evaluate
    g.evaluate('flt=0;go("list");render()'); g.wait_for_timeout(300); ck('checklist: one you added yourself has none',J('[...document.querySelectorAll(".ch")].filter(x=>x.textContent.includes("My own chapter")).every(x=>!x.querySelector(".chn,.chm"))'))
    g.locator('.chx').first.click(); g.wait_for_timeout(200); g.locator('.chm:visible').first.click(); ck('checklist: a tap on the chapter, then “Read the notes”, opens its notes',until(g,'()=>!!document.querySelector(".nta1 .nts")') and J(TITLE)=='Force' and J('cur')=='notes')
    g.evaluate('go("home")'); g.wait_for_timeout(400); t=J('NX.c'); g.click('#nxr'); ck('Do this next: “Read the notes” opens its chapter',until(g,'c=>(document.querySelector("#p-notes .nth1 h2")||{}).textContent==c&&!!document.querySelector(".nta1 .nts")',t),[J(TITLE),t])
    g.evaluate('go("plan")'); g.wait_for_timeout(300); g.click('.dkp [data-p="plan"]+[data-p="notes"]'); ck('the Notes tab beside Planner opens Notes, and it is marked',g.evaluate('document.querySelector(".dkp .on").dataset.p')=='notes' and until(g,'()=>cur=="notes"&&!!document.querySelector(".ntls .mr")'))
    for q,want in (('notes on force','Force'),('read notes of sound','Sound'),('निबंध लेखन notes','निबंध लेखन')):
        search(g,1,q,False); r=g.inner_text('#dock [data-i="0"]'); ck('Ask: '+q,want in r,r); g.locator('#dock [data-i="0"]').click(); ck('Ask: '+q+' opens it',until(g,f'()=>{{const h=document.querySelector("#p-notes .nth1 h2");return !!h&&h.textContent=="{want}"}}'),J(TITLE))
    for q,w in (('physics notes','physics notes'),('notes','Notes'),('formula sheet','Notes')): r=J('q=>{const i=()=>{},o=ASK.read(q,{subs:SUBS,ch:Object.fromEntries(SUBS.map(s=>[s,SYL[s].split("|")]))});return o.id+" "+o.t}',q); ck('Ask understands: '+q,r=='tool notes',r)
    for q in ('who issues currency notes','what are bank notes'): r=J('q=>{const o=ASK.read(q,{subs:SUBS,ch:{}});return o.id+" "+o.t}',q); ck('Ask does not open Notes for: '+q,'notes' not in r,r)
    for a,want in (('notes/physics/electro-magnetism','Electro-magnetism'),('notes/hindi/naya-raasta','नया रास्ता')): g.goto('about:blank'); g.goto(BASE+'#'+a); ck('the address #'+a+' opens its chapter',until(g,f'()=>{{const h=document.querySelector("#p-notes .nth1 h2");return !!h&&h.textContent=="{want}"}}'),J(TITLE))
    g.goto('about:blank'); g.goto(BASE+'#notes/physics/no-such-chapter'); ck('a wrong address shows the list',until(g,'()=>!!document.querySelector(".ntls .mr")')); ck('no errors',not er,er[:3]); b.close()

def wideway(p,ck):
    b,g,er=ctx(p,1280,860,OUT); start(g,{**H1,'subs':['Physics']}); g.evaluate('flt=0;go("list");render()'); g.wait_for_timeout(300); ck('checklist on a computer: each chapter has a Notes button',g.locator('.chn:visible').count()==12); g.locator('.chn:visible').nth(4).click(); ck('checklist on a computer: it opens the notes of that chapter',until(g,'()=>!!document.querySelector(".nta1 .nts")') and g.evaluate(TITLE)=='Refraction through Lens',g.evaluate(TITLE))
    t=g.inner_text('#ntdn'); ck('the end of a chapter shows the ticks of the checklist','Tick it in your checklist too' in t and 'Study' in t,t); g.click('#ntdn .chip'); ck('and a tap there ticks it',g.evaluate('!!S.done["Physics|Refraction through Lens|Study"]')); ck('checklist on a computer: no errors',not er,er[:3]); b.close()

def bad(p,ck):
    """when a file cannot be read, and on paper"""
    b,g,er=ctx(p,390,844,OUT); J=g.evaluate; off={'x':0}; g.route('**/notes/**',lambda r:r.abort() if off['x'] else r.continue_()); start(g,{**H1,'subs':['Physics']}); off['x']=1; g.evaluate('go("notes")'); ck('no internet: the page says so',until(g,'()=>document.getElementById("ntv").textContent.includes("could not load")')); off['x']=0; g.click('#ntag'); ck('no internet: Try again works',until(g,'()=>!!document.querySelector(".ntls .mr")'))
    off['x']=1; g.click('.ntls .mr:nth-child(3)'); ck('no internet: a chapter says so too',until(g,'()=>document.getElementById("ntv").textContent.includes("could not load")')); off['x']=0; g.click('#ntag'); ck('no internet: and opens later',until(g,'()=>!!document.querySelector(".nta1 .nts")') and J(TITLE)=='Machines'); ck('no internet: nothing else went wrong',not [e for e in er if 'ERR_FAILED' not in e],er)
    op(g,'Physics','Force'); g.emulate_media(media='print'); ck('print: the answers are on the paper',J('[...document.querySelectorAll(".ntan")].every(e=>getComputedStyle(e).display=="block")')); ck('print: no buttons',J('[...document.querySelectorAll("#p-notes button")].every(e=>!e.getClientRects().length)'),J('[...document.querySelectorAll("#p-notes button")].filter(e=>e.getClientRects().length).map(e=>e.textContent)')); ck('print: dark words on white',J('getComputedStyle(document.querySelector(".nta1 .ntp")).color')=='rgb(30, 27, 44)' and J('[...document.querySelectorAll("#p-notes,#p-notes .nta1")].every(e=>["rgba(0, 0, 0, 0)","rgb(255, 255, 255)"].includes(getComputedStyle(e).backgroundColor))')); b.close()

def pdfs(p,ck):
    """the button that opens a chapter as a PDF"""
    IS='async u=>{const r=await fetch(u),b=new Uint8Array(await r.arrayBuffer());return [r.status,String.fromCharCode(...b.slice(0,5)),b.length]}'
    for w,h,th in ((390,844,'dark'),(1280,860,'light')):
        b,g,er=ctx(p,w,h,OUT,th); start(g,{**H1,'subs':['Physics','Hindi','Mathematics']}); op(g,'Physics','Force'); q=g.locator('#ntpd'); z=q.bounding_box(); ck(f'{w}: a chapter has the button Open as PDF, near the top',q.inner_text().strip()=='Open as PDF' and round(z['height'],2)>=44 and z['y']<300,z)
        ck(f'{w}: it is not the highlighted button',g.evaluate('()=>{const c=e=>getComputedStyle(e).backgroundColor,d=document.createElement("i");d.style.background="var(--ac)";document.body.append(d);const a=c(d);d.remove();return a!=c(document.getElementById("ntpd"))}'))
        for s,c,f in (('Physics','Force','physics-force'),('Hindi',None,'hindi-'),('Mathematics',None,'mathematics-')):
            op(g,s,c or g.evaluate('s=>S.ch[s][0]',s)); u=q.get_attribute('href'); r=g.evaluate(IS,u); ck(f'{w}: {s}: the link leads to a real PDF',u.startswith('notes/pdf/'+f) and r[0]==200 and r[1]=='%PDF-' and r[2]>20000,[u,r])
        ck(f'{w}: it opens in a new tab, so the notes stay open',q.get_attribute('target')=='_blank' and q.get_attribute('rel')=='noopener'); ck(f'{w}: the PDF button: no errors',not er,er[:3]); b.close()

def lists(p,ck):
    """six chapters of the two Applications subjects joined the checklist; five older ones are not in the 2027 syllabus"""
    EA,CA='Economic Applications','Commercial Applications'; b,g,er=ctx(p,390,844,OUT); J=g.evaluate; g.goto(BASE); new=J('()=>SYN.filter(x=>x[0].endsWith("Applications")).map(x=>x.slice(0,2))'); ck('six chapters are new',len(new)==6,new); o=J('n=>Object.fromEntries(["Economic Applications","Commercial Applications"].map(s=>[s,SYL[s].split("|").filter(c=>!n.some(x=>x[0]==s&&x[1]==c))]))',new)
    start(g,{**H1,'subs':[EA,CA],'ch':o,'syA':{EA:1,CA:1},'ts':5000,'done':{EA+'|'+o[EA][0]+'|Study':True}}); ck('an old list gets them, in order',J('()=>["Economic Applications","Commercial Applications"].every(s=>S.ch[s].join("|")==SYL[s])'),J('S.ch')); ck('and keeps its ticks',J('k=>!!S.done[k]',EA+'|'+o[EA][0]+'|Study'))
    g.evaluate('([s,c])=>{flt=SUBS.indexOf(s);go("list");render();delCh(flt,S.ch[s].indexOf(c))}',new[0]); g.goto(BASE); g.wait_for_timeout(1300); ck('one that is deleted stays deleted',not J('([s,c])=>S.ch[s].includes(c)',new[0]))
    x=J('()=>OUT27'); T='Not in the official syllabus for 2027'; z=[]
    for s in x:
        g.evaluate('s=>{flt=SUBS.indexOf(s);go("list");render()}',s); g.wait_for_timeout(200)
        for c in J('s=>S.ch[s]',s):
            i=J('([s,c])=>SUBS.indexOf(s)+"-"+S.ch[s].indexOf(c)',[s,c]); g.click(f'[aria-controls="chb{i}"]'); g.wait_for_timeout(60); t=g.inner_text(f'#chb{i}')
            if (T in t)!=(c in x[s]): z.append([s,c,t])
            if T in t and 'You can delete this chapter' not in t: z.append([s,c,'no advice'])
    ck('the five older chapters say that they are not in the syllabus, and only those',not z and sum(map(len,x.values()))==5,z[:3]); ck('no errors',not er,er[:3]); b.close()

def two(p,ck):
    """two devices: what was read on one is there on the other, and nothing goes back"""
    C=Cloud({'json':{**H1,'subs':['Physics'],'ts':5000},'ts':5000}); V=[]
    for w in (390,1200): b,g,er=ctx(p,w,800,OUT); C.attach(g); g.goto(kit.BASE); g.evaluate(SIGNED); g.goto(kit.BASE); g.wait_for_timeout(1400); V.append((b,g,er))
    a,c=V[0][1],V[1][1]; a.evaluate('async()=>{S.nt={p:{"Physics|Force":80,"Physics|Sound":20},b:{"Physics|Force#X":5},k:{"Physics|Force":{couple:1}},l:"Physics|Force"};save();await push()}'); c.evaluate('async()=>{S.nt={p:{"Physics|Force":30,"Physics|Sound":60},b:{"Physics|Sound#Y":6},k:{"Physics|Sound":{echo:1}},l:"Physics|Sound"};save();await push()}')
    for g in (a,c): g.goto(kit.BASE); g.wait_for_timeout(1500)
    n=C.row['json']['nt']; ck('two devices: the further one counts',n['p']=={'Physics|Force':80,'Physics|Sound':60},n['p']); ck('two devices: both keep their bookmarks and cards',len(n['b'])==2 and len(n['k'])==2,n); ck('two devices: both show the same',a.evaluate('JSON.stringify(Object.entries(S.nt.p).sort())')==c.evaluate('JSON.stringify(Object.entries(S.nt.p).sort())'))
    for b,g,er in V: ck('two devices: no errors',not er,er[:3]); b.close()

if __name__=='__main__': main([(every,(['History & Civics','Geography'],390,'light')),(every,(['Mathematics','Physics'],390,'dark')),(every,(['Computer Applications','Chemistry'],360,'light')),(every,(['Biology','Hindi'],390,'light')),(every,(['Economics','Commercial Applications'],390,'light')),(every,(['English Language','English Literature','Economic Applications'],1280,'dark')),
    (use,(390,)),(use,(1280,)),(ways,()),(wideway,()),(bad,()),(pdfs,()),(lists,()),(two,()),(files,()),(look7,(390,844,'light')),(look7,(360,740,'dark')),(look7,(768,1024,'light')),(look7,(1280,860,'dark'))])
