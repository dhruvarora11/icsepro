"""Feature 6: the night-before sheet. One A4 page in black and white for every paper, for a student with no data and for one with a lot."""
import re
from kit import *
ALLS=["Physics","Chemistry","Biology","Mathematics","English Language","English Literature","Computer Applications","History & Civics","Geography","Hindi","Economics","Economic Applications","Commercial Applications"]
LONG='A very long chapter name that a student typed by hand, to see what happens to it here'
LOTS='''L=>{SUBS.forEach((s,k)=>{S.ch[s].forEach((c,i)=>{S.conf[s+"|"+c]=1;LR.forEach((r,j)=>S.leaks.push({d:today(),s,c,m:1+(i+j)%4,r,n:"n"}))});for(let i=0;i<4;i++){const c=i+" "+L;S.ch[s].push(c);S.conf[s+"|"+c]=1;S.leaks.push({d:today(),s,c,m:900,r:LR[i],n:""})}S.exM[s]=1;S.ex[s]="2027-03-"+(10+k)});save();render()}'''
def pages(g): return len(re.findall(rb'/Type\s*/Page\b',g.pdf(format='A4')))
def tall(g,w,h):
    """how much of the page is used, from 0 to 1"""
    g.emulate_media(media='print'); g.set_viewport_size({'width':688,'height':1039}); r=g.evaluate('$("nbo").getBoundingClientRect().height/1039'); return r
def back(g,w,h): g.emulate_media(media='null'); g.set_viewport_size({'width':w,'height':h})

def one(p,ck,w,h,data):
    n=f'one page {w} {data}: '; b,g,er=ctx(p,w,h,OUT); start(g,{"subs":ALLS}); bad=[]; most=0
    if data=='lots': g.evaluate(LOTS,LONG)
    g.evaluate('tcUse()')
    if data=='lots': g.evaluate('()=>{const z=x=>x.w.length+x.d.length;TC.pick=(s,c,n)=>TRAPS.filter(x=>x.s==s).sort((a,b)=>z(b)-z(a)).slice(0,n)}')
    for s in ALLS:
        g.evaluate('s=>nbGo(s)',s); g.wait_for_timeout(120)
        if data=='lots': g.fill('#nbn','W'*40)
        k=pages(g); u=tall(g,w,h); t=g.inner_text('#nbo'); seen=g.evaluate('[...document.querySelectorAll("#p-plan *,header,footer,#dock,.toast,#amb")].filter(e=>!e.closest("#nbo")&&!e.contains($("nbo"))&&e.getClientRects().length&&e.innerText!=="").map(e=>e.id||e.className).slice(0,4)')
        ink=g.evaluate('[...document.querySelectorAll("#nbo,#nbo *")].filter(e=>{const c=getComputedStyle(e);return c.color!="rgb(0, 0, 0)"||!["rgba(0, 0, 0, 0)","rgb(255, 255, 255)"].includes(c.backgroundColor)}).length'); back(g,w,h); most=max(most,u)
        if k!=1 or u>.93: bad.append([s,k,round(u,2)])
        if seen or ink: bad.append([s,'also prints',seen,ink])
        for x in ('Starts at','15 minutes to read','Be in your seat by','admit card','cisce.org','How to share','first 15 minutes'):
            if x not in t: bad.append([s,'no',x])
        if re.search(r'undefined|NaN|null|\[object',t): bad.append([s,'broken text',t[:200]])
    ck(n+'every paper prints on exactly one A4 page, in black on white, with nothing else on it',not bad,bad[:5]); ck(n+f'with room to spare (at most {most:.0%} of the page)',most<=.93); ck(n+'no errors',not er,er); b.close()

def facts(p,ck):
    b,g,er=ctx(p,1100,800,OUT); start(g,{"subs":ALLS}); g.evaluate('nbGo()'); g.wait_for_timeout(500)
    r=g.evaluate('''()=>{const o=[];for(const s of SUBS){const p=NB.pat(s),r=TTX[s];if(p.t.reduce((a,x)=>a+x[1],0)!=r[2]*60)o.push(s+" minutes do not add up");const m=p.t.map(x=>{const k=x[0].match(/\\((\\d+) marks( each)?\\)/);if(!k)return 0;const n={four:4,five:5,Four:4}[(x[0].match(/four|five|Four/)||[])[0]]||1;return +k[1]*(k[2]?n:1)}).reduce((a,x)=>a+x,0);if(m&&m!=(s=="Computer Applications"?100:80))o.push(s+" marks "+m)}return o}''')
    ck('facts: the minutes add up to the length of each paper, and the marks to its total',not r,r)
    r=g.evaluate('''()=>SUBS.map(s=>{$("nbs").value=s;$("nbs").onchange();const t=$("nbo").innerText,r=TTX[s];return[s,t.includes(String(pd(r[0]).getDate())+" "+["January","February","March","April"][pd(r[0]).getMonth()]+" 2027"),t.includes(r[2]+" hours"),t.includes(ttTime(r[1]))]}).filter(x=>x.includes(false))'''); ck('facts: date, time and length are the ones in the official timetable',not r,r)
    ck('facts: the seat time is 30 minutes before',g.evaluate('$("nbs").value="Physics",$("nbs").onchange(),$("nbo").innerText').count('9:45')==1)
    ck('facts: nothing says official or predicted',not re.search(r'predict|sure to come|guarantee|\bofficial\b',g.inner_text('#nbv'),re.I)); ck('facts: no advice to write on the question paper',not g.evaluate('/underline|circle the word|highlight/i.test(JSON.stringify(LT)+JSON.stringify(TRAPS))'))
    # what a student saved
    t=g.inner_text('#nbo'); ck('own: with no data it says so gently and still gives chapters and tips','Chapters worth a last look' in t and 'Easy marks to save' in t and g.locator('#nbo ul').first.locator('li').count()==4 and 'you marked' not in t,t)
    g.evaluate('''()=>{S.conf["Physics|Force"]=1;S.conf["Physics|Machines"]=3;S.leaks=[{d:today(),s:"Physics",c:"Sound",m:9,r:"Missing units",n:""},{d:today(),s:"Physics",c:"Sound",m:2,r:"Ran out of time",n:""},{d:today(),s:"Physics",c:"Spectrum",m:4,r:"Silly mistake",n:"",src:"p"}];$("nbs").onchange()}'''); L=g.evaluate('[...$("nbo").querySelectorAll("ul")].map(u=>[...u.children].map(x=>x.innerText))')
    ck('own: weakest chapters come from lost marks and weak flags, in order',[x.split(':')[0] for x in L[0]]==['Sound','Force','Spectrum'],L[0]); ck('own: each says why',L[0][0].endswith('you lost marks here') and L[0][1].endswith('you marked it weak'),L[0])
    ck('own: mistakes to avoid are from those chapters',g.evaluate('''()=>[...$("nbo").querySelectorAll("ul")][1].innerText.split("\\n").filter(Boolean).every(x=>TRAPS.some(t=>["Sound","Force","Spectrum"].includes(t.c)&&x.startsWith(t.w)))'''),L[1]); ck('own: the top reasons come first, practice counting half',[x.split(':')[0] for x in L[2]]==['Missing units','Ran out of time','Silly mistake'] or [x.split(':')[0] for x in L[2]]==['Missing units','Silly mistake','Ran out of time'],L[2])
    g.evaluate('S.conf={"Physics|Force":1};S.leaks=[];$("nbs").onchange()'); L=g.evaluate('[...$("nbo").querySelector("ul").children].map(x=>x.innerText)'); ck('own: one weak chapter is topped up to three, and says why',len(L)==3 and L[0].startswith('Force') and all('many students find it tough' in x for x in L[1:]),L)
    g.evaluate('S.ch.Physics.unshift("<img src=x onerror=HACK=1>");S.conf["Physics|<img src=x onerror=HACK=1>"]=1;$("nbs").onchange()'); g.fill('#nbn','<b>Me</b>'); g.wait_for_timeout(200); ck('own: typed names and chapters are only text',g.evaluate('typeof HACK')=='undefined' and '<b>Me</b>' in g.inner_text('#nbo') and not g.locator('#nbo img').count())
    ck('own: the name is not saved anywhere',not g.evaluate('JSON.stringify(localStorage).includes("Me</b>")')); g.fill('#nbn',''); ck('own: and there is no name unless it is typed',g.locator('.nbh>p').count()==0)
    ck('facts: no errors',not er,er); b.close()

def use(p,ck,w,h,th):
    ph=w<700; n=f'use {w} {th}: '; b,g,er=ctx(p,w,h,OUT,th); start(g,{}); g.evaluate('go("plan")'); g.wait_for_timeout(500); g.evaluate('window.print=()=>{window.PRINTED=1}'); look(g,ck,ph,1,n+'Planner'); g.click('#nbr button'); g.wait_for_selector('#nbo'); g.wait_for_timeout(900)
    ck(n+'the button in Planner opens the next paper',g.locator('#nbo').is_visible() and g.input_value('#nbs')=='English Language' and not g.locator('#pcal').is_visible()); look(g,ck,ph,1,n+'the sheet'); g.screenshot(path=f'{OUT}s6_sheet_{w}_{th}.png',full_page=True)
    ck(n+'papers are in the order of the exams',g.evaluate('[...$("nbs").options].map(o=>TTX[o.value][0])')==sorted(g.evaluate('[...$("nbs").options].map(o=>TTX[o.value][0])')))
    g.select_option('#nbs','Hindi'); ck(n+'another paper can be picked','3 hours' in g.inner_text('#nbo') and '4 March 2027' in g.inner_text('#nbo')); g.click('#nbp'); ck(n+'the main button prints',g.evaluate('window.PRINTED')==1)
    g.click('#nbx'); g.wait_for_timeout(250); ck(n+'Back to Planner works',g.locator('#pcal').is_visible() and g.evaluate('$("nbv").innerHTML==""')); g.evaluate('nbGo("Physics")'); g.wait_for_timeout(300); g.evaluate('go("home")'); g.evaluate('go("plan")'); ck(n+'leaving it closes it',g.locator('#pcal').is_visible())
    g.evaluate('nbGo("Physics")'); g.wait_for_timeout(300); g.click(('#dock' if ph else '#nav')+' button:has-text("Planner")'); g.wait_for_timeout(300); ck(n+'tapping Planner again shows Planner',g.locator('#pcal').is_visible())
    # Home shows it only near an exam (and no more once that paper is over, which happens at half past twelve)
    over=g.evaluate('exNow().m>=TTX["English Language"][2]*60+15+615')
    g.evaluate('go("home")'); g.wait_for_timeout(300); f=lambda d:(g.evaluate('d=>{S.exM["English Language"]=1;S.ex["English Language"]=padd(today(),d);save();render()}',d),g.wait_for_timeout(300),g.locator('#nex button:has-text("Night-before sheet")').count())[2]
    ck(n+'Home offers it from three days before a paper, not earlier',[f(4),f(3),f(0),f(1)]==[0,1,0 if over else 1,1]); look(g,ck,ph,1,n+'Home near an exam'); g.click('#nex button:has-text("Night-before")'); g.wait_for_selector('#nbo'); g.wait_for_timeout(500); ck(n+'and opens that paper',g.input_value('#nbs')=='English Language' and 'You typed a different date' in g.inner_text('#nbo'))
    search(g,ph,'night before sheet for physics'); g.wait_for_timeout(700); ck(n+'Ask opens it for the paper that was named',g.locator('#nbs').count()==1 and g.input_value('#nbs')=='Physics',g.evaluate('cur'))
    ck(n+'no errors',not er,er); b.close()

def rest(p,ck):
    b,g,er=ctx(p,390,800,OUT); start(g,{"hist":[]}); importold(g); g.evaluate('nbGo("Physics")'); g.wait_for_timeout(500); t=g.inner_text('#nbo'); ck('rest: an old backup works, and its weak chapter and reason are used',g.evaluate(SEE) and 'Force: you marked it weak and lost marks here' in t and 'Missing units' in t,t[:500])
    ck('rest: nothing new is saved',g.evaluate('!Object.keys(S).some(k=>/^nb/.test(k))&&!Object.keys(localStorage).some(k=>/nb|sheet/.test(k))')); 
    # after the last paper
    g.evaluate('SUBS.forEach(s=>{S.exM[s]=1;S.ex[s]=padd(today(),-3)});render();NB.close();nbGo()'); g.wait_for_timeout(400); ck('rest: after the last paper it still opens',g.locator('#nbo h3').count()==1); g.evaluate('NB.close()')
    # the cards are missing
    b.close(); b,g,er=ctx(p,390,800,OUT); start(g,{}); g.route('**/traps.js*',lambda r:r.abort()); g.evaluate('nbGo("Physics")'); g.wait_for_timeout(500); t=g.inner_text('#nbo'); ck('rest: without the cards the rest is still there','Mistakes to avoid' not in t and 'How to share' in t,t[:300]); b.close()
    # printing a practice paper is as before
    b,g,er=ctx(p,1100,800,OUT); start(g,{}); g.evaluate('''async()=>{QS=SUBS.indexOf("Physics");$("qc").value="Force";render();qtUI();go("q");await instQ()}'''); g.wait_for_timeout(600); g.emulate_media(media='print'); t=g.inner_text('#p-q'); ck('rest: a practice paper still prints, without the buttons','Force' in g.inner_text('#qo') and g.locator('#qo').is_visible() and 'Make my paper' not in t and 'Answer on screen' not in t,t[:300]); ck('rest: no errors',not er,er); b.close()

if __name__=='__main__': main([(one,(1280,800,'none')),(one,(1280,800,'lots')),(one,(390,800,'lots')),(facts,()),(use,(360,780,'light')),(use,(1280,800,'dark')),(rest,())])
