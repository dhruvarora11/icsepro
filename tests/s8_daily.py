"""Feature 8: the daily puzzle. The same question for everyone on a date in India, three tries, a share text that gives nothing away, and no effect on normal papers.
daily.json holds the puzzles of the first 120 days. They must never change, because people will have shared their results. To add days: python s8_daily.py save"""
import datetime as D, hashlib, re, sys
from kit import *
HERE=os.path.dirname(os.path.abspath(__file__)); U=SITE+'daily.html'; SAVED=os.path.join(HERE,'daily.json')
def when(g,t): g.clock.set_fixed_time(D.datetime.fromisoformat(t+'+05:30'))
def ready(g): g.wait_for_selector('.op'); g.wait_for_timeout(350)
def pz(g): return g.evaluate('DAILY.puzzle(DAILY.number())')
def pick(g,i): g.click(f'#o{i}'); g.click('#ck button'); g.wait_for_timeout(150)
MANY='''async a=>{for(const s of ["Physics","Chemistry","Mathematics"])await QGEN.load(s);return Array.from({length:a[1]-a[0]+1},(_,i)=>DAILY.puzzle(a[0]+i))}'''
def key(z): return z and [z['n'],z['s'],z['c'],hashlib.sha1(json.dumps([z['q'],z['o'],z['r']],ensure_ascii=False).encode()).hexdigest()[:12]]

def same(p,ck):
    b,g,er=ctx(p,1100,800,OUT); when(g,'2027-02-01T09:00:00'); g.goto(U); ready(g); L=g.evaluate(MANY,[1,400]); K=[key(z) for z in L]
    ck('same: every day for more than a year has a puzzle',all(L)); old=json.load(open(SAVED,encoding='utf8')); ck('same: the saved puzzles have not changed',K[:len(old)]==old,[a for a,z in zip(old,K) if a!=z][:3])
    ck('same: Physics, Chemistry and Maths take turns',all(z['s']==['Physics','Chemistry','Mathematics'][i%3] for i,z in enumerate(L)))
    bad=[z['n'] for z in L if len(set(z['o']))!=4 or not 0<=z['r']<4 or len(z['w'])!=4 or z['w'][z['r']] or re.search(r'NaN|undefined|\[object',str(z))]; ck('same: four different choices and one right answer each',not bad,bad[:5])
    far={}; near=[]
    for z in L:
        k=z['q']+'|'.join(sorted(z['o']))
        if z['n']-far.get(k,-999)<120: near.append((far[k],z['n'],k[:90]))
        far[k]=z['n']
    ck('same: a question does not come back for months',not near,near[:4])
    ck('same: every chapter name is one the app knows',not g.evaluate('''async L=>{const t=await(await fetch("index.html")).text(),a=t.indexOf("const SYL={"),S=eval("("+t.slice(a+10,t.indexOf("};",a)+1)+")");return L.filter(z=>!S[z.s].split("|").includes(z.c)).map(z=>z.c)}''',L))
    miss=g.evaluate('DAILY.list.flatMap(([s,l])=>l.filter(i=>!Object.values(QGEN.db[s]).flat().some(x=>x.id==s.slice(0,3)+"~"+i&&x.type=="mcq")).map(i=>s+i))'); ck('same: every name on the fixed lists exists',not miss,miss)
    ck('same: a new question maker does not change any day',[key(z) for z in g.evaluate('''async a=>{for(const s of ["Physics","Chemistry","Mathematics"])for(let i=0;i<9;i++)QGEN.gen(s,Object.keys(QGEN.db[s])[0],"zz"+i,"mcq",1,1,u=>({q:"new",a:"1",w:["2","3","4"]}));return Array.from({length:120},(_,i)=>DAILY.puzzle(i+1))}''',0)]==K[:120])
    # the right answer really is right: work a few kinds out again
    n=0; wrong=[]
    for z in L:
        m=re.match(r'If the .* is (doubled|tripled|halved|made four times as large).*, the potential energy becomes|A body falls freely from a height of ([\d.]+) m\. The speed',z['q'])
        if m and m[2]: n+=1; v=(20*float(m[2]))**.5; wrong+=[z['n']] if abs(float(z['o'][z['r']].split()[0])-v)>.01 else []
        m=re.search(r'^The mean of ([\d, ]+) is',z['q'])
        if m: n+=1; v=[int(x) for x in m[1].split(',')]; wrong+=[z['n']] if abs(float(z['o'][z['r']])-sum(v)/len(v))>.006 else []
        m=re.search(r'cyclinder|resistors of (\d+) \$\\Omega\$ and (\d+) \$\\Omega\$ are joined in parallel',z['q'])
        if m: n+=1; a,c=int(m[1]),int(m[2]); wrong+=[z['n']] if abs(float(z['o'][z['r']].split()[0])-a*c/(a+c))>.01 else []
    ck(f'same: {n} answers worked out again agree',n>5 and not wrong,wrong); ck('same: no errors',not er,er); b.close()
    # two different browsers, far apart, at the same moment; and midnight in India
    b1,g1,e1=ctx(p,360,780,OUT); b2,g2,e2=ctx(p,1280,800,OUT); g2.context.new_cdp_session(g2).send('Emulation.setTimezoneOverride',{'timezoneId':'America/Los_Angeles'}); g2.goto(BASE); g2.evaluate('localStorage.setItem("icse_seen_v3_x",JSON.stringify({s:{"Phy~f5":3},c:9}))')
    for t in ('2027-01-10T09:00:00','2027-01-10T23:59:50','2027-01-11T00:00:05'):
        for g in (g1,g2): when(g,t); g.goto(U); ready(g)
        a,c=g1.inner_text('#pz'),g2.inner_text('#pz'); a,c=[re.sub(r'\s+',' ',re.sub(r'\d+:\d\d','',x)) for x in (a,c)]; ck(f'same: two browsers in two countries show the same puzzle at {t[5:]}',a==c and 'Puzzle' in a,(a[:120],c[:120])); 
        if t.endswith('59:50'): last=a
    ck('same: it changes at midnight in India',a!=last and 'Puzzle 15' in a and 'Puzzle 14' in last,(last[:20],a[:20])); ck('same: no errors in either',not e1+e2,e1+e2); b1.close(); b2.close()

def play(p,ck,w,h,sch):
    ph=w<700; n=f'play {w} {sch}: '; b,g,er=ctx(p,w,h,OUT); g.emulate_media(color_scheme=sch); when(g,'2027-01-06T18:00:00'); g.goto(U); ready(g); z=pz(g); W=[i for i in range(4) if i!=z['r']]
    def look1(where):
        k=g.evaluate('[...document.querySelectorAll("button,a.btn")].filter(e=>e.getClientRects().length&&getComputedStyle(e).backgroundColor==getComputedStyle(document.querySelector(".p")).backgroundColor&&e.classList.contains("p")).map(e=>e.textContent)'); ck(n+where+': one highlighted button',len(k)==1,k)
        s=g.evaluate('[...document.querySelectorAll("button,label.op")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent)'); ck(n+where+': everything to tap is at least 44 px high',not s,s); ck(n+where+': no sideways scrolling',not g.evaluate(WIDE))
    look1('at first'); g.click('#ck button'); ck(n+'it asks for an answer first','Pick an answer first' in g.inner_text('#say') and g.evaluate('JSON.parse(localStorage.icse_daily||"{}").p?.x?.length||0')==0)
    pick(g,W[0]); ck(n+'a wrong try says so and leaves two','is not right' in g.inner_text('#say') and '2 tries left' in g.inner_text('#ck') and g.locator(f'#o{W[0]} input').is_disabled() and not g.locator('#rs').is_visible()); ck(n+'the answer is not given away yet','Right answer' not in g.inner_text('#pz') and not any(x and x[:30] in g.inner_text('main') for x in z['w'])); look1('after a wrong try')
    g.reload(); ready(g); ck(n+'a refresh keeps the tries','2 tries left' in g.inner_text('#ck') and g.locator(f'#o{W[0]} input').is_disabled())
    pick(g,W[1]); ck(n+'then one try','1 try left' in g.inner_text('#ck')); pick(g,z['r']); g.wait_for_timeout(300); t=g.inner_text('#rs'); ck(n+'right on try 3','Correct, on try 3' in t and 'Right answer' in g.inner_text(f'#o{z["r"]}') and not g.locator('#ck').is_visible(),t[:80]); why={z['w'][i] for i in W[:2] if z['w'][i]}; ck(n+'the slips are explained where they are known',all(x[:40] in t for x in why) and ('What went wrong' in t)==bool(why),(why,t)); look1('at the end'); g.screenshot(path=f'{OUT}s8_daily_{w}_{sch}.png',full_page=True)
    m=g.evaluate('DAILY.msg()'); ck(n+'the share text has the number, squares, time and link',re.fullmatch(r'ICSE Pro daily puzzle 10 \(Physics\)\n⬛⬛🟩 in \d+:\d\d\nhttp\S+/daily\.html',m) is not None,m); ck(n+'and gives nothing away',not any(x in m for x in [z['q'][:15],z['c']]+[f'({c})' for c in 'abcd']+z['o']))
    g.evaluate('window.open=u=>{window.URLX=u}'); g.click('#wa'); ck(n+'the button opens WhatsApp with it',g.evaluate('URLX').startswith('https://wa.me/?text=ICSE%20Pro%20daily')); g.reload(); ready(g); ck(n+'a refresh shows the result again','Correct, on try 3' in g.inner_text('#rs') and g.evaluate('DAILY.msg()')==m); ck(n+'nothing about missed days or a streak',not re.search(r'streak|missed|lost|broke',g.inner_text('main'),re.I))
    # the next day: a new one is offered on an open page
    when(g,'2027-01-07T00:00:10'); g.evaluate('DAILY.tick()'); g.wait_for_timeout(150); look1('after midnight'); g.click('#nb'); g.wait_for_timeout(600); z=pz(g); ck(n+'and opens with one tap','Puzzle 11' in g.inner_text('#nm') and not g.locator('#rs').is_visible()); W=[i for i in range(4) if i!=z['r']]
    for i in W: pick(g,i)
    t=g.inner_text('#rs'); ck(n+'three wrong tries end it kindly, with the answer','Not this time' in t and f'The right answer is ({"abcd"[z["r"]]})' in t,t[:120]); ck(n+'the squares say so too','⬛⬛⬛ not this time' in g.evaluate('DAILY.msg()')); ck(n+'days played are counted','You have played 2 days' in t)
    g.click('#pr'); g.wait_for_function('typeof cur!="undefined"&&!!document.getElementById("boot")',timeout=20000); ck(n+'Practise this chapter goes to ICSE Pro',g.evaluate('!!$("boot")||cur=="q"')); ck(n+'no errors',not er,er); b.close()

def clock(p,ck):
    b,g,er=ctx(p,360,780,OUT); when(g,'2027-01-06T18:00:00'); g.goto(U); ready(g); tm=lambda:g.inner_text('#tm')
    go=lambda t:(when(g,t),g.evaluate('DAILY.tick()'))
    for i in range(1,11): go(f'2027-01-06T18:00:{i*5:02d}')
    ck('clock: it counts',tm()=='0:50',tm()); go('2027-01-06T19:30:00'); ck('clock: a sleeping computer does not count',tm() in ('0:50','0:51'),tm()); g.click('#ht'); ck('clock: it can be hidden',not g.locator('#tm').is_visible() and g.inner_text('#ht')=='Show timer'); g.reload(); ready(g); ck('clock: and stays hidden after a refresh',not g.locator('#tm').is_visible()); g.click('#ht'); ck('clock: the time is kept over a refresh',tm() in ('0:50','0:51'),tm())
    # keyboard only
    g.locator('#o0 input').focus(); g.keyboard.press('ArrowDown'); r=pz(g)['r']
    for _ in range(4):
        if g.evaluate('+document.querySelector("#os input:checked").value')==r: break
        g.keyboard.press('ArrowDown')
    g.keyboard.press('Enter'); g.wait_for_timeout(300); ck('clock: it works with the keyboard alone','Correct, on your first try' in g.inner_text('#rs') and g.evaluate('document.activeElement.id')=='rh')
    # odd saved values
    for v in ('null','[]','{"d":[1],"p":5}','{"d":{"10":"x"}}','{"p":{"n":10,"x":[9,"<b>",0,0],"a":"z"}}','not json'): g.evaluate('v=>localStorage.setItem("icse_daily",v)',v); g.reload(); ready(g)
    ck('clock: odd saved values do no harm',g.locator('.op').count()==4 and not er,er); b.close()
    b,g,er=ctx(p,360,780,OUT); g.route('**/qgen-*.js*',lambda r:r.abort()); g.goto(U); g.wait_for_selector('#ag'); ck('clock: with no internet it says so and offers to try again','couldn’t load' in g.inner_text('#er')); g.unroute('**/qgen-*.js*'); g.click('#ag'); ready(g); ck('clock: and then works',g.locator('.op').count()==4 and not g.locator('#er').is_visible()); b.close()

def app(p,ck,w,h):
    ph=w<700; n=f'app {w}: '; b,g,er=ctx(p,w,h,OUT); when(g,'2027-01-05T18:00:00'); start(g,{}); look(g,ck,ph,1,n+'Home'); ck(n+'one small link on Home',g.locator('#p-home a[href="daily.html"]').count()==1); keep='JSON.stringify(Object.keys(localStorage).filter(k=>/seen|qfp|icse10/.test(k)).sort().map(k=>[k,localStorage[k]]))'
    g.evaluate('async()=>{QS=SUBS.indexOf("Physics");QT="c";QSRC="i";$("qc").value="Force";render();qtUI();go("q");await instQ();go("home")}'); g.wait_for_timeout(500); a=g.evaluate(keep); g.evaluate('scrollTo(0,0)'); g.click('.dpl a'); ready(g); z=pz(g); pick(g,z['r']); ck(n+'the puzzle leaves the memory of normal papers alone',g.evaluate(keep)==a); g.click('#pr'); g.wait_for_selector('#p-q.on'); g.wait_for_timeout(900)
    ck(n+'Practise this chapter opens Practice filled in',g.evaluate('SUBS[QS]')==z['s'] and g.input_value('#qc')==z['c'] and g.evaluate('localStorage.icse_open===undefined')); look(g,ck,ph,1,n+'Practice'); g.reload(); g.wait_for_timeout(1200); ck(n+'only once',g.input_value('#qc')=='')
    for o in ('{"s":"Physics","c":"<img src=x onerror=HACK=1>","t":%s}','{"s":"Nonsense","c":"Force","t":%s}','[]','5','oops'): g.evaluate('o=>localStorage.setItem("icse_open",o.replace("%s",Date.now()))',o); g.reload(); g.wait_for_timeout(700)
    ck(n+'a strange note does no harm',g.evaluate('typeof HACK')=='undefined' and g.input_value('#qc')=='' and not er,er); g.evaluate('go("home")'); g.wait_for_timeout(200); search(g,ph,'daily puzzle'); g.wait_for_url('**/daily.html'); ready(g); ck(n+'Ask opens it',g.locator('#pz').is_visible())
    g.goto(BASE); g.wait_for_timeout(900); g.evaluate('window.confirm=()=>true;wipe()'); g.wait_for_timeout(1000); ck(n+'Delete my data clears it too',g.evaluate('localStorage.icse_daily===undefined')); ck(n+'no errors',not er,er); b.close()

def newkid(p,ck):
    """a friend who opens the shared link, plays, and only then signs up"""
    b,g,er=ctx(p,360,780,OUT); when(g,'2027-01-05T18:00:00'); g.goto(U); ready(g); z=pz(g); pick(g,z['r']); g.click('#pr'); g.wait_for_selector('#boot'); g.wait_for_timeout(500); g.click('#boot button:has-text("Sign up")'); g.fill('#am','kid@example.com'); g.fill('#ap','longpassword1'); g.click('#ag'); g.click('#aok'); g.wait_for_selector('#sd'); g.wait_for_timeout(400); g.click('#sdb'); g.wait_for_timeout(1500)
    ck('new: after signing up Practice opens with that chapter',g.evaluate('cur')=='q' and g.input_value('#qc')==z['c'],(g.evaluate('cur'),g.input_value('#qc'))); ck('new: no errors',not er,er); b.close()
    b,g,er=ctx(p,1100,800,OUT); g.goto(U); ready(g); h=g.content(); ck('new: it has share-preview tags and is in the sitemap',all(x in h for x in ('og:title','og:description','og:image','og:url','rel="canonical"')) and 'daily.html' in g.evaluate('fetch("sitemap.xml").then(r=>r.text())')); ck('new: it says it is not official','not from an official CISCE paper' in g.inner_text('footer')); b.close()

if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='save':
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p: b,g,er=ctx(p,1100,800,OUT); g.goto(U); ready(g); open(SAVED,'w',encoding='utf8',newline='\n').write('[\n'+',\n'.join(json.dumps(key(z),ensure_ascii=False) for z in g.evaluate(MANY,[1,120]))+'\n]\n'); b.close()
    else: main([(same,()),(play,(360,780,'dark')),(play,(1280,800,'light')),(clock,()),(app,(360,780)),(app,(1280,800)),(newkid,())])
