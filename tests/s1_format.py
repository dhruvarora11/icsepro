"""Stage 1, feature 1: the format checker for letters, notices and emails, inside Check my answer."""
import json, re
from kit import *
FORMAL="""18 Lake View Road,
Salt Lake,
Kolkata - 700064.

14th February 2027

The Municipal Commissioner,
Kolkata Municipal Corporation,
5 S. N. Banerjee Road,
Kolkata - 700013.

Dear Sir,

I am writing to draw your attention to the lack of a bus stop in our locality. In May I walked two kilometres each day to reach school, and in March past pupils of our school wrote to your office about it.

I suggest that a small shelter be built near the market. May I also request a shuttle service until then?

I look forward to your reply.

Yours faithfully,
Riya Sen
[RIYA SEN]"""
INFORMAL="""32 Hill Road,
Bandra,
Mumbai - 400050.

14 February 2027

Dear Grandmother,

I hope you are well. Thank you for teaching me how to make rangoli. I was in the March past on Republic Day.

I will use it at school and I hope to teach my friends too.

Yours lovingly,
Rohan"""
NOTICE="""Canvas of Dreams
Annual Inter-School Painting Event
on 26th February 2027
from 10.00 a.m. to 3.00 p.m.
at Carnation Hall, St. Helen's School
Pupils of Classes IX and X who wish to take part should give their names to the Vice Principal on or before 17th February 2027."""
EMAIL="""anita.desai08@gmail.com
Invitation to judge the Annual Painting Event

Dear Madam,

On behalf of the Art Club of St. Helen's School, I invite you to be a judge at our Annual Painting Event.

The event will be held on 26th February 2027, from 10.00 a.m. to 3.00 p.m. at Carnation Hall, St. Helen's School.

I look forward to your reply.

Yours faithfully,
Shreya Chatterjee"""
QN='Your school is hosting an inter-school painting competition. Write a notice informing the students about the event.'
GOOD={'formal':FORMAL,'informal':INFORMAL,'notice':NOTICE,'email':EMAIL}
sub=lambda a,b,t,rx=False:(re.sub(a,b,t,count=1) if rx else t.replace(a,b,1))
# (type, what is changed, words the result must have, fix or check)
def faults():
    o=[]
    for k,d,end in (('formal','14th February 2027','faithfully'),('informal','14 February 2027','lovingly')):
        t=GOOD[k]; A=lambda n,x,rx,l='fix':o.append((k,n,x,rx,l))
        A('short month',sub('February','Feb',t),r'month must be written in full'); A('misspelt February',sub('February','Febuary',t),r'month is misspelt'); A('no year',sub(' 2027\n','\n',t),r'needs the full year'); A('date in numbers',sub(d,'14/02/2027',t),r'written in numbers'); A('no date',sub(d,'',t),r'^No date'); A('small letter in month',sub('February','february',t),r'capital letter')
        A("Your's",sub('Yours',"Your's",t),r'apostrophe'); A('no greeting',re.sub(r'Dear \w+,','',t),r'^No greeting'); A('no ending',t[:t.index('Yours')],r'^No ending'); A('no name',t[:t.index(end)]+end+',',r'^No name'); A('signed ABC',t[:t.index(end)]+end+',\nABC',r'^ABC'); A('no address',t[t.index(d):],r'^No address'); A('misspelt ending',sub(end,end[:-3]+end[-2:],t),r'second word is misspelt'); A('impossible date',sub(d,'31st February 2027',t),r'does not exist'); A('all in one line',t.replace('\n',' '),r'own line')
    A=lambda k,n,x,rx,l='fix':o.append((k,n,x,rx,l))
    A('formal','Respected Sir',sub('Dear Sir','Respected Sir',FORMAL),r'^Respected Sir'); A('formal','Dear Sir with Yours sincerely',sub('faithfully','sincerely',FORMAL),r'goes with'); A('formal','humble servant',sub('Yours faithfully','Your humble servant',FORMAL),r'^Your humble servant'); A('formal','only a first name',sub('Riya Sen\n[RIYA SEN]','Riya',FORMAL),r'first name')
    A('formal','no receiver address',re.sub(r'The Municipal[\s\S]*?700013\.\n','',FORMAL),r'^No receiver'); A('formal','short receiver address',re.sub(r'Kolkata Municipal[\s\S]*?700013\.','Kolkata.',FORMAL),r'incomplete'); A('formal','contraction',sub('I am writing',"I'm writing",FORMAL),r'I am'); A('formal','contraction with a curly mark',sub('I am writing',"I don’t like writing",FORMAL),r'do not'); A('formal','chat spelling',sub('I am writing','I am writing 2 u plz',FORMAL),r'please'); A('formal','informal word',sub('each day','with kids',FORMAL),r'children','check')
    A('informal','name after Grandmother',sub('Grandmother','Grandmother Geeta',INFORMAL),r'Grandmother Geeta'); A('informal','Your child',sub('Yours lovingly','Your child',INFORMAL),r'^Your child'); A('informal','formal ending',sub('lovingly','faithfully',INFORMAL),r'formal letter'); A('informal','contraction is only a suggestion',sub('I hope',"I'm fine. I hope",INFORMAL),r'I am','check'); A('informal','chat spelling is only a suggestion',sub('I hope','I hope u and',INFORMAL),r'^u \|','check')
    A('notice','title uses a word from the question',sub('Canvas of Dreams','Painting Fun',NOTICE),r'from the question'); A('notice','copied sentence',sub('Pupils of','Your school is hosting an inter-school painting competition. Pupils of',NOTICE),r'copied straight'); A('notice','no date',sub('on 26th February 2027\n','',NOTICE),r'^No date'); A('notice','no time',re.sub(r'from 10.*\n','',NOTICE),r'^No time'); A('notice','no place',re.sub(r'at Carn.*\n','',NOTICE),r'^No place'); A('notice','no title',sub('Canvas of Dreams\nAnnual Inter-School Painting Event\n','',NOTICE).replace('on 26th','The painting event will be held on 26th',1).replace('2027\nfrom','2027.\nfrom',1),r'^No title'); A('notice','event name as the title',sub('Canvas of Dreams\nAnnual Inter-School Painting Event','Annual Painting Competition',NOTICE),r'name of the event','check'); A('notice','no way to join',re.sub(r'Pupils.*','',NOTICE),r'how to join','check'); A('notice','last date after the event',sub('17th','27th',NOTICE),r'not before'); A('notice','A.M.',sub('a.m.','A.M.',NOTICE),r'small letters'); A('notice','one paragraph',NOTICE.replace('\n',' '),r'one long'); A('notice','short month',sub('February','Feb',NOTICE),r'written in full')
    A('email','no address',sub('anita.desai08@gmail.com\n','',EMAIL),r'^No email address'); A('email','half an address',sub('@gmail.com','@gmail',EMAIL),r'not a complete'); A('email','no subject',sub('Invitation to judge the Annual Painting Event\n','',EMAIL),r'^No subject'); A('email','Respected Madam',sub('Dear Madam','Respected Madam',EMAIL),r'^Respected Madam'); A('email','wrong pair',sub('faithfully','sincerely',EMAIL),r'goes with'); A('email','no ending',EMAIL[:EMAIL.index('Yours')],r'^No ending'); A('email','no time',sub('from 10.00 a.m. to 3.00 p.m. ','',EMAIL),r'the time','check'); A('email','no polite end',sub('I look forward to your reply.\n\n','',EMAIL),r'politely','check')
    return o

def rules(p,ck):
    b,g,er=ctx(p,1000,700,OUT); start(g); g.evaluate('useJS("format.js?v=1")'); g.wait_for_function('window.FMT')
    chk=lambda k,t,q='':g.evaluate('([k,t,q])=>FMT.check(k,t,q)',[k,t,q])
    indent=lambda t:'\r\n'.join((' '*30 if i<6 else '    ')+l for i,l in enumerate(t.split('\n')))
    for k,t in GOOD.items():
        for how,x in (('block layout',t),('indented layout',indent(t))):
            r=chk(k,x,QN if k=='notice' else ''); f=[y for y in r if y['l']=='fix']; ck(f'a correct {k} in {how}: nothing to fix',not f,f)
        ck(f'a correct {k}: nothing to check either',not r,r)
    for k,n,t,rx,l in faults():
        r=chk(k,t,QN if k=='notice' else ''); hit=[x for x in r if x['l']==l and re.search(rx,x['w']+' | '+x['y']+' | '+x['h'],re.I)]
        ck(f'{k}: {n} is caught ({l})',hit and all(x['w'] and x['y'] and x['h'] for x in r),[(x['l'],x['w'],x['y']) for x in r])
        if hit and hit[0]['x']: ck(f'{k}: {n}: shows the exact words',re.sub(r' \(\d+ times\)$|…$','',hit[0]['w']) in ' '.join(t.split()),hit[0]['w'])
    r=chk('informal',INFORMAL.replace('I hope',"I'm glad you're well and I hope u",1)); ck('informal letter: contractions and chat words are never "Fix this"',r and not [x for x in r if x['l']=='fix'],r)
    plain=['May I come in?','In May I went home.','We watched the March past.','March past was at 9 a.m.','The Class 10 March past won.','I scored 5 marks.','I ran 10 metres.','They will march 5 kilometres.','A 12 decent boys','I may 2 or 3 times','24 octaves','Section 5 Mayor of the town']
    got=g.evaluate('a=>a.map(s=>[s,FMT.dates(s).map(x=>x.raw)]).filter(x=>x[1].length)',plain); ck('ordinary text is not mistaken for a date',not got,got)
    want={'14th February 2027':1,'February 14, 2027':1,'14 Feb 2027':1,"14th Feb '27":1,'14/2/27':1,'14.02.2027':1,'the 3rd of March 2027':1,'1st may 2027':1,'21 Septmber 2026':1}
    got={s:g.evaluate('s=>FMT.dates(s).length',s) for s in want}; ck('dates in every usual form are found',got==want,got)
    ms=g.evaluate('''()=>{let w=0;for(const t of ["x".repeat(12000),"a b ".repeat(3000),"1 ".repeat(6000),"Dear Sir,\\n".repeat(1200),"<b>'’".repeat(2400)])for(const [k] of FMT.types){const a=performance.now();FMT.check(k,t,t);w=Math.max(w,performance.now()-a)}return w}'''); ck('strange or very long text is handled quickly',ms<700,ms)
    ck('rules: no errors',not er,er[:3]); b.close()

def screen(p,ck0,w,h,theme):
    ph=w<700; nm=f'{"phone" if ph else "computer"} {theme or "dark"}'; ck=lambda n,ok,i='':ck0(f'{nm}: {n}',ok,i)
    b,g,er=ctx(p,w,h,OUT,theme); start(g,OLD); g.evaluate('go("ck")'); g.wait_for_timeout(450)
    ck('Check my answer opens on the answer check',g.is_visible('#cka') and not g.is_visible('#fmt'))
    calls=[]; g.on('request',lambda r:calls.append(r.url) if '127.0.0.1' not in r.url and not r.url.startswith(('data:','blob:')) else None)
    g.click('#ckw button:has-text("Letter, notice or email")'); g.wait_for_timeout(300)
    ck('one tap shows the format check, with no AI key asked for',g.is_visible('#fmt') and not g.is_visible('#cka') and not g.is_visible('#p-ck .keygate') and 'No AI key needed' in g.inner_text('#p-ck .ph'))
    look(g,ck,ph,1,'empty'); ck('four kinds to pick from',g.locator('#fmk button').all_inner_texts()==['Formal letter','Informal letter','Notice','Email']); ck('the question box shows only for a notice',not g.is_visible('#fmqw'))
    g.click('#p-ck button:has-text("Check the format")'); g.wait_for_timeout(300); ck('empty box: says what to do and shows no result',g.evaluate('document.activeElement.id')=='fmt' and not g.is_visible('#fmc'))
    bad=FORMAL.replace('February','Feb').replace('Dear Sir','Respected Sir').replace('two kilometres','<img src=x onerror="window.HACK=1">')
    g.fill('#fmt',bad+'\n<script>window.HACK=1</script>'); g.click('#p-ck button:has-text("Check the format")'); g.wait_for_selector('#fmo li'); g.wait_for_timeout(600); t=g.inner_text('#fmo')
    ck('result: exact words, why and how, under "Fix this"','Fix this (' in t and '“14th Feb 2027”' in t and 'must be written in full' in t and 'February: 14th February 2027' in t and '“Respected Sir,”' in t,t[:500])
    ck('result: says it checks format and gives no mark','checks the format only' in t and 'does not give a mark' in t and not re.search(r'\d+\s*/\s*\d+',t)); ck('result: typed code is shown as text, never run',g.evaluate('window.HACK===undefined'))
    ck('result: is on screen',g.evaluate('(()=>{const r=document.getElementById("fmo").getBoundingClientRect();return r.top<innerHeight*.75&&r.bottom>0})()')); look(g,ck,ph,1,'result'); g.screenshot(path=OUT+f's1_{nm.replace(" ","_")}.png',full_page=True)
    g.fill('#fmt',FORMAL); g.keyboard.press('Tab')
    for _ in range(4):
        if g.evaluate('document.activeElement.textContent')=='Check the format': break
        g.keyboard.press('Tab')
    g.keyboard.press('Enter'); g.wait_for_timeout(500); t=g.inner_text('#fmo'); ck('a correct letter, with the keyboard only: the format looks right','The format looks right' in t and 'Fix this' not in t,t)
    g.click('#fmk button:has-text("Notice")'); g.wait_for_timeout(200); ck('changing the kind clears the old result and shows the question box',not g.is_visible('#fmc') and g.is_visible('#fmqw'))
    g.fill('#fmt',NOTICE.replace('Canvas of Dreams','Painting Fun')); g.click('#fmqw summary'); g.fill('#fmq',QN); look(g,ck,ph,1,'notice'); g.click('#p-ck button:has-text("Check the format")'); g.wait_for_timeout(500); ck('notice: a title word from the question is caught','painting” from the question' in g.inner_text('#fmo'),g.inner_text('#fmo'))
    g.click('#p-ck summary:has-text("Show me the layout")'); g.wait_for_timeout(200); ck('the layout is one tap away','from 10.00 a.m. to 3.00 p.m.' in g.inner_text('#fml'))
    ck('nothing typed goes into the saved account data',g.evaluate('!JSON.stringify(S).includes("Painting Fun")&&!Object.keys(localStorage).some(k=>localStorage[k].includes("Painting Fun"))')); ck('nothing is sent anywhere',not [u for u in calls if 'supabase' not in u and '_vercel' not in u],calls)
    g.reload(); g.wait_for_timeout(1200); g.evaluate('ckTab("f",1)'); g.wait_for_timeout(300); ck('the writing survives a refresh','Painting Fun' in g.input_value('#fmt') and g.is_visible('#fmqw'))
    bad={}
    for q in ('letter','notice','check my letter','email format'):
        g.evaluate('ckTab("a");go("plan")'); g.wait_for_timeout(150); search(g,ph,q)
        if not (g.evaluate('cur')=='ck' and g.is_visible('#fmt')): bad[q]=g.evaluate('cur')
        g.keyboard.press('Escape')
    ck('search finds it',not bad,bad)
    importold(g); ck('an old backup still opens with everything in it',g.evaluate(SEE)); g.evaluate('ckTab("f",1)'); g.wait_for_timeout(200); ck('and the check still works',g.is_visible('#fmt'))
    ck('no errors',not er,er[:3]); b.close()

main([(rules,()),(screen,(360,780,None)),(screen,(1280,800,None)),(screen,(360,780,'light')),(screen,(1280,800,'light'))])
