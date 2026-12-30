"""Check my answer: several photos at once, and essays as a kind of their own."""
import json, os, re
from kit import *
HERE=os.path.dirname(os.path.abspath(__file__)); J=lambda n:os.path.join(HERE,n)
GOOD='Marks: 2/3\nFix: Write the unit.\nEarned: The formula.\nMissing: The unit.\nAlso: Nothing\nBetter: 10 N\nReason: Missing units\nChapter: Force'
ESSAY='''Marks: 14.5/20
Fix: Give the story a surprise ending.
Earned: The line "the clock coughed" is lovely, and the opening uses the given words.
Topic: Nothing
Ideas: Say what the visitor looked like, for example his wet coat.
Order: Start a new paragraph when the door opens.
Errors: - He dont knew → He did not know
- there house → their house
Better: I was scared. → My hands would not stop shaking.
Reason: Steps / presentation'''

def boot(p,w,h,sch,subs=("Physics","English Language","Biology"),key=1):
    b,g,er=ctx(p,w,h,OUT); g.emulate_media(color_scheme=sch); start(g,{"subs":list(subs)})
    if key: g.evaluate('localStorage.setItem(kk(),"AQ.test");kbUpdate()')
    sent=[]; A=[GOOD]
    def ai(route,req):
        if req.method=='OPTIONS': return route.fulfill(status=204,headers=CORS)
        if 'stream' in req.url: sent.append(json.loads(req.post_data))
        return route.fulfill(status=200,headers={**CORS,'content-type':'text/event-stream'},body='data: '+json.dumps({'candidates':[{'content':{'parts':[{'text':A[0]}]},'finishReason':'STOP'}]})+'\r\n\r\n')
    g.route('**/generativelanguage.googleapis.com/**',ai); g.evaluate('go("ck")'); g.wait_for_timeout(300)
    return b,g,er,sent,A
parts=lambda q:q['contents'][0]['parts']
pics=lambda q:[x['inline_data'] for x in parts(q) if 'inline_data' in x]
words=lambda q:' '.join(x.get('text','') for x in parts(q))
def send(g):
    g.evaluate('delete $("cko").dataset.raw'); g.click('#ckb'); g.wait_for_function('$("cko").dataset.raw&&!aiFast',timeout=20000); g.wait_for_timeout(700); return g.inner_text('#cko')
clean=lambda er:[e for e in er if 'ERR_' not in e and '404' not in e]

def photos(p,ck,w,h,sch):
    ph=w<700; n=f'photos {w}: '; b,g,er,sent,A=boot(p,w,h,sch)
    look(g,ck,ph,1,n+'empty'); ck(n+'the picker takes several files, photos or PDF',g.evaluate('$("ckf").multiple&&$("ckf").accept.includes("pdf")')); ck(n+'nothing is listed yet',g.inner_text('#ckt')=='' and not g.is_visible('#ckc'))
    with g.expect_file_chooser() as f: g.click('#ckz')
    f.value.set_files([J('small.png'),J('big.jpg')]); g.wait_for_timeout(300); ck(n+'two photos chosen together both show',g.locator('#ckt .th').count()==2 and '2 files, read in this order' in g.inner_text('#ckc'),g.inner_text('#ckc'))
    with g.expect_file_chooser() as f: g.focus('#ckz'); g.keyboard.press('Enter')
    f.value.set_files(J('big_rot.jpg')); g.wait_for_timeout(300); ck(n+'choosing again adds to them, from the keyboard too',g.locator('#ckt .th').count()==3 and g.inner_text('#ckz').strip()=='Add more photos'); g.wait_for_function('[...document.querySelectorAll("#ckt img")].every(i=>i.complete&&i.naturalWidth)',timeout=15000); ck(n+'every picture shows',g.locator('#ckt img').count()==3)
    look(g,ck,ph,1,n+'three photos'); g.screenshot(path=f'{OUT}s14_photos_{w}.png',full_page=True); ck(n+'each says which page it is',g.evaluate('[...document.querySelectorAll("#ckt .th button")].map(e=>e.getAttribute("aria-label"))')==['Remove page 1','Remove page 2','Remove page 3'])
    g.fill('#ckq','Find the force.'); t=send(g); q=sent[-1]; im=pics(q); ck(n+'all three are sent, in order, and shrunk',[x['mime_type'] for x in im]==['image/png','image/jpeg','image/jpeg'] and all(len(x['data'])<1_300_000 for x in im) and len(im[1]['data'])!=len(im[2]['data']),[(x['mime_type'],len(x['data'])) for x in im]); ck(n+'the AI is told how many, and their order','in the attached 3 files, in order from page 1 to page 3' in words(q) and 'out of order' in words(q)); ck(n+'and the marks show',re.match(r'2\s*out of 3',t),t[:60])
    g.click('#ckt .th >> nth=1 >> button'); g.wait_for_timeout(200); ck(n+'one can be taken out',g.evaluate('ckF.map(f=>f.name)')==['small.png','big_rot.jpg'] and g.evaluate('document.activeElement.id')=='ckz'); g.fill('#cka','F = ma'); send(g); ck(n+'typed words and photos go together','F = ma' in words(sent[-1]) and 'More of the student’s answer is in the attached 2 files' in words(sent[-1]) and len(pics(sent[-1]))==2)
    g.click('#ckc button'); g.wait_for_timeout(200); ck(n+'Remove all empties the list',g.evaluate('ckF.length')==0 and not g.is_visible('#ckc') and g.locator('#ckt .th').count()==0); g.fill('#cka',''); k=len(sent); g.click('#ckb'); g.wait_for_timeout(300); ck(n+'with nothing to check, nothing is sent',len(sent)==k)
    g.set_input_files('#ckf',J('small.png')); g.wait_for_timeout(200); ck(n+'one photo: no page number, and the old words',g.evaluate('!$("ckt").classList.contains("nn")') and g.get_attribute('#ckt button','aria-label')=='Remove this file'); send(g); ck(n+'one photo is sent as before','The student’s answer is in the attached photo.' in words(sent[-1]) and len(pics(sent[-1]))==1)
    g.set_input_files('#ckf',J('q.pdf')); g.wait_for_timeout(200); send(g); ck(n+'a photo and a PDF go together',[x['mime_type'] for x in pics(sent[-1])]==['image/png','application/pdf']); g.evaluate('ckRm()')
    # limits
    g.evaluate('ckAddF(Array.from({length:13},(_,i)=>new File([new Uint8Array([i])],i+".jpg",{type:"image/jpeg"})))'); g.wait_for_timeout(300); ck(n+'ten at most, and it says so',g.evaluate('ckF.length')==10 and 'up to 10' in g.inner_text('body') and g.locator('#ckt .pi').count()==10,g.evaluate('ckF.length')); look(g,ck,ph,1,n+'ten that cannot be shown'); g.evaluate('ckRm()'); g.wait_for_timeout(100)
    M='(n,m)=>new File([new Uint8Array(m*1e6)],n,{type:n.endsWith("pdf")?"application/pdf":""})'; r=g.evaluate(f'()=>{{const F={M};const o=[ckAddF([F("a.pdf",9)]),ckAddF([F("b.pdf",7)]),ckAddF([F("c.txt",1)]),ckAddF([F("d.heic",1)])],l=ckF.map(f=>f.name);ckRm();o.push(ckAddF([F("e.pdf",16)]));return[o,l,ckF.length]}}'); g.wait_for_timeout(200); t=g.inner_text('body'); ck(n+'15 MB together, only photos and PDFs, and iPhone photos too',r==[[1,0,0,1,0],['a.pdf','d.heic'],0] and '15 MB together' in t and 'Only photos and PDFs' in t and 'over 15 MB' in t,(r,t[-200:]))
    # pasting and dropping
    PASTE='''n=>{const d=new DataTransfer();for(let i=0;i<n;i++)d.items.add(new File([new Uint8Array([i,2])],"image.png",{type:"image/png"}));document.dispatchEvent(new ClipboardEvent("paste",{clipboardData:d,bubbles:true,cancelable:true}))}'''
    g.evaluate(PASTE,2); g.wait_for_timeout(150); g.evaluate(PASTE,1); g.wait_for_timeout(200); ck(n+'pasted photos are all added',g.evaluate('ckF.length')==3 and '2 files added' in g.inner_text('body')); g.evaluate('''()=>{const d=new DataTransfer();d.items.add(new File([new Uint8Array([9])],"x.png",{type:"image/png"}));$("ckz").dispatchEvent(new DragEvent("drop",{dataTransfer:d,bubbles:true,cancelable:true}))}'''); ck(n+'and so is a dropped one',g.evaluate('ckF.length')==4)
    g.click('#ckw button >> nth=2'); g.evaluate(PASTE,1); g.wait_for_timeout(200); ck(n+'on the format check a photo is refused, with the reason',g.evaluate('CKD.a.f.length+CKD.e.f.length')==4 and 'needs typed words' in g.inner_text('body')); g.evaluate('go("a")'); g.set_input_files('#af',[J('small.png'),J('q.pdf')]); g.wait_for_timeout(300); ck(n+'the question paper page still keeps its own files',g.evaluate('[files.length,CKD.a.f.length]')==[2,4]); ck(n+'no errors',not clean(er),er); b.close()

def essay(p,ck,w,h,sch):
    ph=w<700; n=f'essay {w}: '; b,g,er,sent,A=boot(p,w,h,sch); A[0]=ESSAY; g.fill('#ckq','Find the force.'); g.fill('#cka','F = ma'); g.set_input_files('#ckf',J('small.png'))
    ck(n+'three kinds to choose from',g.locator('#ckw button').all_inner_texts()==['An answer','Essay','Letter, notice or email']); g.click('#ckw button:has-text("Essay")'); g.wait_for_timeout(250)
    ck(n+'an essay starts empty, out of 20, with no subject to choose',g.input_value('#ckq')=='' and g.input_value('#cka')=='' and g.input_value('#ckm')=='20' and not g.is_visible('#cks') and g.evaluate('ckF.length')==0 and g.locator('#ckt .th').count()==0); ck(n+'the words fit an essay','essay topic' in g.get_attribute('#ckq','placeholder') and 'essay topic' in g.get_attribute('#ckq','aria-label') and g.inner_text('#ckb')=='Check my essay' and 'English essay' in g.inner_text('#ckl') and 'every page' in g.inner_text('#ckz')); ck(n+'only its button is chosen',g.evaluate('[...document.querySelectorAll("#ckw button")].map(e=>e.getAttribute("aria-pressed"))')==['false','true','false']); look(g,ck,ph,1,n+'empty'); g.screenshot(path=f'{OUT}s14_essay0_{w}.png',full_page=True)
    ck(n+'the length asked for is there',g.inner_text('#ckn')=='The exam asks for 300 to 350 words.'); g.fill('#ckq','Write a story that begins: It was midnight and the doorbell rang'); g.fill('#cka','It was midnight  and the\ndoorbell rang.'); ck(n+'typed words are counted',g.inner_text('#ckn').startswith('7 words. '),g.inner_text('#ckn'))
    g.set_input_files('#ckf',[J('small.png'),J('big.jpg'),J('q.pdf')]); g.wait_for_timeout(300); t=send(g); q=sent[-1]; W=words(q)
    ck(n+'the essay is sent with its topic, its words and every page','composition (Paper 1, Question 1) out of 20' in W and 'Topic: Write a story' in W and 'doorbell rang.' in W and 'attached 3 files, in order' in W and len(pics(q))==3); ck(n+'it asks for one mark, not a made-up split, and names nobody','never a split of marks' in W and not re.search(r'kid|tester|@',W)); ck(n+'there is room for the longer reply',q['generationConfig']['maxOutputTokens']==3500 and g.evaluate('aiOut')==0)
    ck(n+'the mark comes first, then the one thing to fix',re.match(r'14.5\s*out of 20\s*Fix this first\s*Give the story a surprise ending',t),t[:120]); ck(n+'then what works, what to change, the mistakes and a better sentence',re.search(r'What works well.*How to get more marks.*Your ideas: Say what.*The order: Start a new.*Spelling and grammar to correct.*He did not know.*their house.*One sentence, made better.*shaking',t,re.S) and 'The topic:' not in t and 'Reason' not in t,t); look(g,ck,ph,1,n+'the result'); g.screenshot(path=f'{OUT}s14_essay_{w}.png',full_page=True)
    ck(n+'the reason is chosen and the chapter is Essay Writing',g.input_value('#cksr')=='Steps / presentation' and not g.query_selector('#cksc')); g.click('#cksb'); x=g.evaluate('S.leaks'); ck(n+'it can be saved to Where I lose marks',len(x)==1 and x[0]['s']=='English Language' and x[0]['c']=='Essay Writing' and x[0]['m']==5.5,x); g.click('#cksf'); g.wait_for_selector('#tcv .card',timeout=20000); ck(n+'Fix this opens a card on essays','Essay Writing' in g.inner_text('#tcv')); g.evaluate('go("ck")'); g.wait_for_timeout(200); ck(n+'coming back, the essay is still there',g.input_value('#cka').startswith('It was midnight') and g.is_visible('#ckr'))
    g.click('#ckw button:has-text("An answer")'); g.wait_for_timeout(200); ck(n+'the answer kept its own words, marks and photo',g.input_value('#ckq')=='Find the force.' and g.input_value('#cka')=='F = ma' and g.input_value('#ckm')=='3' and g.evaluate('ckF.length')==1 and g.is_visible('#cks') and not g.is_visible('#ckn')); ck(n+'and does not show the essay’s marks',not g.is_visible('#ckr')); A[0]=GOOD; t=send(g); ck(n+'checking an answer works as before',re.match(r'2\s*out of 3',t) and 'What was missing' in t and sent[-1]['generationConfig']['maxOutputTokens']==2000 and 'ICSE Class 10 Physics examiner' in words(sent[-1]),t[:80]); look(g,ck,ph,1,n+'back on an answer')
    g.click('#ckw button:has-text("Letter")'); g.wait_for_timeout(200); ck(n+'the format check is as it was',g.is_visible('#fmt') and not g.is_visible('#ckb') and not g.is_visible('#ckr')); g.click('#ckw button:has-text("Essay")'); g.wait_for_timeout(200); ck(n+'the essay, its pages and its mark out of 20 are kept',g.input_value('#ckm')=='20' and g.evaluate('ckF.length')==3 and g.input_value('#cka').startswith('It was midnight'))
    # odd replies
    g.evaluate('ckRm()')
    for a in ('Marks: 25/20\nFix: x','I cannot read this photo.','Marks: 12/15\nFix: x'): A[0]=a; t=send(g); ck(n+'any other form is shown as it came: '+a[:14].replace('\n',' '),not g.query_selector('#cko .ost2') and a[:8] in t,t)
    A[0]='**Marks: 20/20**\n**Fix:** Nothing\n**Earned:** <img src=x onerror=HACK=1> Good\nTopic: nothing\nIdeas: Nothing.\nOrder: <b onclick=1>None\nErrors: Nothing\nReason: <script>HACK=1</script>'; t=send(g); g.wait_for_timeout(200); ck(n+'full marks, and AI text can never run','Full marks' in t and 'made better' not in t and 'to correct' not in t and g.evaluate('typeof HACK')=='undefined',t); ck(n+'it can be counted in My progress',g.is_visible('#ckpb')); g.click('#ckpb'); ck(n+'under Essay Writing','Essay Writing' in g.inner_text('#cksv'))
    # the words survive a reload, but only for the same student
    g.reload(); g.wait_for_timeout(1300); g.evaluate('go("ck")'); ck(n+'after a reload it opens on An answer',g.input_value('#cka')=='' and g.is_visible('#cks')); g.click('#ckw button:has-text("Essay")'); ck(n+'and the essay is still there',g.input_value('#cka').startswith('It was midnight') and g.input_value('#ckq').startswith('Write a story')); g.evaluate('''()=>{const o=JSON.parse(sessionStorage.getItem("icse_ess"));o.u="someone else";sessionStorage.setItem("icse_ess",JSON.stringify(o))}'''); g.reload(); g.wait_for_timeout(1300); g.evaluate('ckTab("e",1)'); ck(n+'another student never sees it',g.input_value('#cka')=='' and g.input_value('#ckq')=='')
    g.fill('#cka','secret'); g.evaluate('signOut()'); g.wait_for_timeout(1200); ck(n+'signing out clears it',g.evaluate('sessionStorage.getItem("icse_ess")') is None); ck(n+'no errors',not clean(er),er); b.close()

def other(p,ck,w,h):
    ph=w<700; n=f'other {w}: '; b,g,er,sent,A=boot(p,w,h,'dark',key=0); g.click('#ckw button:has-text("Essay")'); ck(n+'without a key the essay page says what is needed',g.is_visible('#p-ck .keygate') and 'needs a free AI key' in g.inner_text('#p-ck .keygate')); look(g,ck,ph,1,n+'no key')
    g.evaluate('go("home")'); g.wait_for_timeout(300); search(g,ph,'check my essay',0); T='#dock .akl' if ph else '#pl'; ck(n+'the search box knows essays','essay' in g.inner_text(T).lower(),g.inner_text(T)); g.keyboard.press('Enter'); g.wait_for_timeout(600); ck(n+'and opens the essay page',g.evaluate('cur+CKT')=='cke' and g.is_visible('#ckn'),g.evaluate('cur+CKT')); b.close()
    # a slow reply: one check at a time, and changing the page does not mix them
    b,g,er,sent,A=boot(p,w,h,'light',subs=("Physics","Biology")); hold=[]
    g.route('**/generativelanguage.googleapis.com/**stream**',lambda r,q:hold.append((r,q)) if q.method!='OPTIONS' else r.fulfill(status=204,headers=CORS)); g.evaluate('window.aiHD=60000'); g.click('#ckw button:has-text("Essay")'); g.fill('#ckq','A picture of a boat'); g.fill('#cka','The boat was old.'); g.click('#ckb'); g.wait_for_timeout(500); g.click('#ckw button:has-text("An answer")'); g.fill('#ckq','Q'); g.fill('#cka','A'); g.evaluate('ckGo()'); g.wait_for_timeout(400); ck(n+'a second check waits for the first',len(hold)==1 and 'Still checking' in g.inner_text('body') and not g.is_visible('#ckr'),len(hold))
    hold[0][0].fulfill(status=200,headers={**CORS,'content-type':'text/event-stream'},body='data: '+json.dumps({'candidates':[{'content':{'parts':[{'text':ESSAY}]},'finishReason':'STOP'}]})+'\r\n\r\n'); g.wait_for_function('$("cko").dataset.raw&&!aiFast'); g.wait_for_timeout(500); ck(n+'the essay result stays off the answer page',not g.is_visible('#ckr')); g.click('#ckw button:has-text("Essay")'); ck(n+'and waits on the essay page','14.5' in g.inner_text('#cko')); g.click('#cksb'); ck(n+'it saves even without English in the subjects',g.evaluate('S.leaks.length')==1); ck(n+'no errors',not clean(er),er); b.close()

main([(photos,(390,844,'dark')),(photos,(1280,800,'light')),(essay,(390,844,'light')),(essay,(1280,800,'dark')),(other,(390,844)),(other,(1280,800))])
