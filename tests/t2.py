import json, re
from playwright.sync_api import sync_playwright
BASE='http://localhost:8766/index.html'
res=[]
def check(n,ok,info=''):
    res.append((n,ok)); print(('PASS ' if ok else 'FAIL ')+n+((' | '+str(info)[:220]) if info else ''),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_context(viewport={'width':390,'height':844}).new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/aidmlkowlusxudotheof.supabase.co/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*','content-type':'application/json'},body='{}') if r.request.method!='OPTIONS' else r.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}))
    pg.route('**/_vercel/**',lambda r:r.fulfill(status=200,body='',headers={'content-type':'application/javascript'}))
    # enter a device-only account so the app is usable
    pg.goto(BASE); pg.wait_for_timeout(600)
    pg.evaluate('''()=>{sessionStorage.setItem("booted",1);const a={};a.tester={s:"x",h:"y"};localStorage.setItem("icse_acc",JSON.stringify(a));localStorage.setItem("icse_cur","tester")}''')
    pg.goto(BASE); pg.wait_for_timeout(900)
    pg.evaluate('''()=>{window.__P=[];window.ask=async()=>async(p,o)=>{window.__P.push(p);if(o&&o.onText)o.onText({text:"MOCK OUTPUT"});return{text:"MOCK OUTPUT"}}}''')
    check('page loads without errors',not errs,errs)
    pg.evaluate('go("q")'); pg.wait_for_timeout(300)
    # ---- UI toggles ----
    btns=pg.evaluate('[...document.querySelectorAll("#qt button")].map(b=>b.textContent)')
    check('five test types listed',btns==["Practice","Chapterwise test","Full mock: Section A","Full mock: Section B","Full mock: whole paper"],btns)
    def ui(T):
        pg.evaluate(f'QT="{T}";render()'); pg.wait_for_timeout(100)
        return pg.evaluate('''()=>({qcw:getComputedStyle(document.getElementById("qcw")).display,qmw:getComputedStyle(document.getElementById("qmw")).display,qm:getComputedStyle(document.getElementById("qm")).display,max:document.getElementById("qk").max,go:document.getElementById("qgo").textContent,h:document.getElementById("qth").textContent,mh:document.getElementById("qmh").textContent})''')
    u=ui('c'); check('practice: chapters, type and marks visible',u['qcw']!='none' and u['qmw']!='none' and u['qm']!='none' and u['max']=='80',u)
    u=ui('t'); check('chapter test: chapters visible, paper-type hidden, marks capped at 40',u['qcw']!='none' and u['qmw']!='none' and u['qm']=='none' and u['max']=='40' and u['mh']=='Total marks',u)
    for T in 'abf':
        u=ui(T); check(f'mock {T}: no chapters or marks needed',u['qcw']=='none' and u['qmw']=='none',u)
    u=ui('c'); check('back to practice restores everything',u['qcw']!='none' and u['qm']!='none' and u['max']=='80' and u['go']=='Make my paper',u)
    # ---- generation ----
    def gen(sub,T,chap='',qm='q',k=20,diff=1):
        pg.evaluate(f'window.__P=[];QS={sub};QT="{T}";QM="{qm}";QD={diff};render();document.getElementById("qc").value={json.dumps(chap)};document.getElementById("qk").value={k}')
        pg.evaluate('genQ()'); pg.wait_for_timeout(500)
        return pg.evaluate('window.__P')
    P=gen(0,'t'); check('chapter test needs a chapter (no AI call)',len(P)==0,len(P))
    P=gen(0,'t','Force, Work Power and Energy',k=25)
    check('chapter test prompt (Physics)',len(P)==1 and 'CHAPTER TEST of exactly 25 marks' in P[0] and 'Chapter(s): Force, Work Power and Energy' in P[0] and 'time allowed 40 minutes' in P[0] and 'maximum marks 25' in P[0],P[0][-900:] if P else '')
    P=gen(3,'a')
    check('mock A (Maths): 40 marks, 1 h 30 min, whole syllabus',len(P)==1 and 'maximum marks 40' in P[0] and 'suggested time 1 hour 30 minutes' in P[0] and 'the whole ICSE Class 10 Mathematics syllabus' in P[0] and 'Banking (Recurring Deposit)' in P[0] and 'Do not write Section B' in P[0],P[0][1500:2600] if P else '')
    P=gen(6,'b')
    check('mock B (Computer Applications): 60 marks from Question 3',len(P)==1 and 'maximum marks 60' in P[0] and 'from Question 3 onward' in P[0] and 'suggested time 1 hour 10 minutes' in P[0] and 'Elementary Concept of Objects and Classes' in P[0] or 'Constructors' in P[0],P[0][-1400:] if P else '')
    P=gen(0,'f')
    check('full mock (Physics): two parallel parts',len(P)==2 and 'ONLY THE FIRST PART' in P[0] and 'maximum marks 80' in P[0] and 'time allowed 2 hours' in P[0] and 'ONLY SECTION B' in P[1] and 'from Question 4 onward' in P[1],[x[-300:] for x in P])
    P=gen(5,'f')
    check('full mock (English Literature): uses the syllabus list',len(P)==2 and 'Julius Caesar' in P[0] and 'Julius Caesar' in P[1],'')
    P=gen(7,'a')
    check('mock A (History & Civics): generic pattern, no empty fields',len(P)==1 and 'undefined' not in P[0] and 'NaN' not in P[0] and 'Chapter(s): the whole ICSE Class 10 History & Civics syllabus' in P[0],'')
    allp=[]
    for s in range(10):
        for T in 'abf':
            allp+=gen(s,T)
    check('no undefined/NaN in any mock prompt (10 subjects x 3 mocks)',all('undefined' not in x and 'NaN' not in x for x in allp) and len(allp)==10*3+10,len(allp))
    # ---- existing modes unchanged ----
    P=gen(0,'c','Force',qm='q',k=20); check('practice questions mode unchanged',len(P)==1 and 'Generate about 20 marks of practice questions' in P[0] and 'Chapter(s): Force' in P[0])
    P=gen(0,'c','Force',qm='p',k=20); check('practice paper (20 marks) unchanged',len(P)==1 and 'Create a complete model paper of 20 marks' in P[0])
    P=gen(0,'c','Force',qm='p',k=60); check('practice paper (60 marks) still splits in two',len(P)==2 and 'FIRST HALF' in P[0] and 'SECOND HALF' in P[1])
    P=gen(0,'c','',qm='q'); check('practice without chapters covers the whole syllabus',len(P)==1 and 'the whole ICSE Class 10 Physics syllabus' in P[0],P[0][:300] if P else '')
    # ---- history labels ----
    gen(3,'a'); h=pg.evaluate('S.hist[0]'); check('history entry for mock A',h['t']=='Mock A' and 'Mock Section A' in h['n'],h)
    gen(0,'t','Force',k=20); h=pg.evaluate('S.hist[0]'); check('history entry for chapter test',h['t']=='Test' and h['n'].startswith('Physics · Test: Force'),h)
    gen(0,'f'); h=pg.evaluate('S.hist[0]'); check('history entry for full mock',h['t']=='Mock' and h['o'].startswith('MOCK OUTPUT'),h)
    out=pg.evaluate('document.getElementById("qo").textContent'); check('output area shows result',out.strip().startswith('MOCK OUTPUT'),out[:50])
    check('no page errors across all runs',not errs,errs)
    b.close()
print('\nTOTAL',len(res),'FAILED',[n for n,ok in res if not ok])
