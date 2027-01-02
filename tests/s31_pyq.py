"""The Question Bank page (#pyq). The official files are not in this project, so most of this runs without them.
Set ICSE_PAPERS to a folder with files from cisce.org (zips and PDFs) to also cut real questions and make real PDFs."""
import json, os, pathlib
from kit import *
HERE=pathlib.Path(__file__).resolve().parent; ROOT=HERE.parent
PAPERS=os.environ.get('ICSE_PAPERS')
def until(g,js,a=None,n=400):
    for i in range(n):
        if g.evaluate(js,a): return True
        g.evaluate('()=>new Promise(r=>setTimeout(r,40))')
    return False
def give(g,f):
    """the way a student adds files: the button, then the computer's own window"""
    with g.expect_file_chooser() as c: g.click('#pqv [data-pq="choose"]')
    c.value.set_files(f)
def data(p,ck):
    I=json.loads((ROOT/'pyq/papers.json').read_text('utf8')); bad=[]; n=0
    for c in sorted({x['c'] for x in I['papers']}):
        S=json.loads((ROOT/f'pyq/{c}.json').read_text('utf8'))
        for pp in [x for x in I['papers'] if x['c']==c]:
            d=S['p'][pp['id']]; ids=[q[0] for q in d['q']]; n+=len(ids)
            if len(set(ids))!=len(ids): bad.append(pp['id']+' same question twice')
            if pp['a'] and pp['a']!=pp['id'] and pp['a'] not in I['keys']: bad.append(pp['id']+' key not listed')
            for q in d['q']:
                if not q[6] or any(a[2]<=a[1] or a[1]<0 for a in q[6]+q[7]) or any(a[2]>d['w'][1]+3 for a in q[6]): bad.append(f"{pp['id']} {q[0]} place")
                if any(i<0 or i>=len(S['ch']) for i in q[2]): bad.append(f"{pp['id']} {q[0]} chapter")
                if len(q[5])>90: bad.append(f"{pp['id']} {q[0]} hint too long")
    ck('every question has a place on a page, a real chapter and a short hint',not bad,bad[:5]); ck('the number of questions is right',n==sum(x['u'] for x in I['papers']) and n>3000,n)
    ck('only official addresses',all(x['f'].endswith(('.pdf','.zip')) and '://' not in x['f'] for x in I['papers']))
def use(p,ck,w,h,th):
    b,g,er=ctx(p,w,h,[],th); start(g); g.evaluate('go("pyq")'); ck('opens',until(g,'()=>!!document.querySelector("#pqod [data-q]")'))
    ck('title',g.inner_text('#pqv h2')=='ICSE Question Bank' or g.inner_text('#pqv h2').lower()=='icse question bank')
    wide='()=>document.documentElement.scrollWidth<=innerWidth+1'; small='()=>[...document.querySelectorAll("#pqv *")].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())&&e.getClientRects().length&&parseFloat(getComputedStyle(e).fontSize)<12).length'
    for v in ['','find','paper','board','spec','cfq','files','stats']:
        g.evaluate('v=>{location.hash="pyq"+(v?"/"+v:"")}',v); g.wait_for_timeout(250); until(g,'()=>!/Loading…/.test(document.querySelector("#pqv").innerText.replace(/Loading the question…/g,""))')
        ck('no sideways scroll: '+(v or 'first page'),g.evaluate(wide)); ck('no tiny text: '+(v or 'first page'),g.evaluate(small)==0)
        q=g.evaluate('()=>document.querySelectorAll("#pqv button.p").length'); ck('one main button at most: '+(v or 'first page'),q<=(2 if v=='paper' else 1),q); g.screenshot(path=OUT+f'pyq_{w}_{v or "home"}.png',full_page=False)
    g.evaluate('location.hash="pyq/find"'); until(g,'()=>!!document.querySelector("#pqS")'); g.select_option('#pqS','Physics'); until(g,'()=>!!document.querySelector("#pql")&&/Force/.test(document.querySelector("#pqv").innerText)')
    st='()=>{const s=PYQ.state();return [s.list.length,s.list.every(r=>r.s=="Physics"),s.F.ch.length]}'; a=g.evaluate(st); ck('a whole subject',a[0]>300 and a[1],a)
    g.click('#pqv [data-k="ch"][data-v="6"]'); g.wait_for_timeout(100); s=g.evaluate(st); g.click('#pqv [data-k="ch"][data-v="0"]'); g.wait_for_timeout(100); t=g.evaluate(st); ck('one chapter, then two together',0<s[0]<t[0]<a[0],[s,t])
    g.click('#pqv [data-k="k"][data-v="cfq"]'); g.click('#pqv [data-k="k"][data-v="spec"]'); ck('only board papers',g.evaluate('()=>PYQ.state().list.every(r=>r.p.k=="board")'))
    g.evaluate('document.querySelector("#pqmf").open=true'); g.click('#pqv [data-k="y"][data-v="2025"]'); g.select_option('#pqty','M'); ck('year and type work together',g.evaluate('()=>{const l=PYQ.state().list;return l.length>0&&l.every(r=>r.p.y==2025&&/[MJ]/.test(r.q[3])&&r.q[2].some(c=>c==0||c==6))}'))
    i=g.evaluate('()=>document.querySelector("#pql [data-q]").dataset.q'); g.click('#pql [data-pq="bm"]'); g.select_option('#pql [data-pq="mark"]','w'); ck('bookmark and mark are saved',g.evaluate('i=>S.pq.b[i]==1&&S.pq.r[i]=="w"',i))
    g.click('#pql [data-pq="col"]'); g.fill('#pqcn','Before prelims'); g.click('#pqcs2'); ck('a collection of my own',g.evaluate('i=>S.pq.c["Before prelims"][i]==1',i))
    g.evaluate('location.hash="pyq"'); until(g,'()=>!!document.querySelector("#pqv [data-v=b]")'); g.click('#pqv [data-v="b"]'); ck('bookmarks open',until(g,'()=>document.querySelectorAll("#pql [data-q]").length==1'))
    g.click('#pqv [data-pq="home"]'); g.fill('#pqsq','ammonia 2025'); g.press('#pqsq','Enter'); ck('search',until(g,'()=>{const l=PYQ.state().list;return /^Search: ammonia/i.test(document.querySelector("#pqv h2").textContent)&&l.length>0&&l.length<60&&l.every(r=>r.p.y==2025)}'))
    if not PAPERS:
        L=g.evaluate('()=>[...document.querySelectorAll("#pql .pqo")].map(a=>a.href)'); ck('every question opens at a page of a CISCE PDF, no zip',len(L)>1 and all(x.startswith('https://cisce.org/') and '.pdf#page=' in x for x in L),L[:3]); ck('nothing asks for a file',g.evaluate('()=>!/add (the|paper|file)|zip|download/i.test(document.querySelector("#pqv").innerText)')); g.evaluate('()=>{const a=document.querySelector("#pql .pqo");a.dispatchEvent(new MouseEvent("mouseover"))}')
        if g.evaluate('()=>navigator.pdfViewerEnabled&&matchMedia("(min-width:861px) and (pointer:fine)").matches'):
            g.context.route('https://cisce.org/**',lambda r:r.fulfill(status=200,content_type='text/html',body='<p>paper</p>')); g.click('#pql .pqo'); ck('it opens inside the page',until(g,'()=>document.querySelectorAll("#pql iframe").length==1')); g.click('#pql .pqo >> nth=1'); ck('only one open at a time',g.evaluate('()=>document.querySelectorAll("#pql iframe").length==1')); g.click('#pql .pqo >> nth=1'); ck('and it closes',g.evaluate('()=>!document.querySelector("#pql iframe")'))
    g.evaluate('location.hash="pyq/board"'); until(g,'()=>!!document.querySelector("[data-v=\\"2026I_521\\"]")'); g.click('[data-v="2026I_521"]'); until(g,'()=>!!document.querySelector("#pql [data-pq=own]")'); g.click('#pql [data-pq="own"]'); ck('our own answer opens and says it is ours',until(g,'()=>{const e=document.querySelector("#pql .pqan");return !e.hidden&&/Written by ICSE Pro, not by CISCE/.test(e.innerText)&&/Heat energy to electrical/.test(e.innerText)}')); ck('no sideways scroll: own answer',g.evaluate(wide))
    ck('every question of these papers has our answer',g.evaluate('''async()=>{const J=await(await fetch("pyq/papers.json")).json(),b=[];for(const p of J.papers.filter(p=>p.o)){const t=await(await fetch("pyq/own/"+p.id+".txt")).text(),k=t.replace(/\\r/g,"").split(/^## /m).slice(1).map(x=>x.split("\\n")[0]),q=(await(await fetch("pyq/"+p.c+".json")).json()).p[p.id].q.map(x=>x[0]);if(p.a||q.join()!=q.filter(x=>k.includes(x)).join()||k.length!=q.length)b.push(p.id)}return b}''')==[])
    g.evaluate('location.hash="pyq/files"'); until(g,'()=>!!document.querySelector("#pqfi")'); give(g,{'name':'mine.pdf','mimeType':'application/pdf','buffer':b'%PDF-1.4 not an official paper'}); ck('a file that is not official is refused',until(g,'()=>/Not one of the official files/.test(document.querySelector("#pqs").textContent)'))
    if PAPERS: real(g,ck,w)
    ck('no errors',not er,er[:4]); b.close()
def real(g,ck,w):
    fs=[str(x) for x in pathlib.Path(PAPERS).iterdir() if x.suffix in('.zip','.pdf')]; give(g,fs); ck('the official files are recognised',until(g,'()=>/^Added \\d+ files?\\. /.test(document.querySelector("#pqs").textContent)&&!/Not one/.test(document.querySelector("#pqs").textContent)',n=2000),g.inner_text('#pqs'))
    n=g.evaluate('()=>Object.keys(PYQ.state().have).length'); print('   files added:',n)
    for s,ch,nm in [('Physics',[5,6],'phy'),('Mathematics',[12],'mat'),('Hindi',[11],'hin'),('Chemistry',[8],'che'),('English Literature',[0],'lit')]:
        g.evaluate('location.hash="pyq/files"'); g.wait_for_timeout(50); g.evaluate('location.hash="pyq/find"'); g.wait_for_timeout(100); g.evaluate('()=>{PYQ.state().F.y.length=0;PYQ.state().F.t="";PYQ.state().F.k=["board","spec","cfq"]}'); g.select_option('#pqS','Geography'); g.wait_for_timeout(300); g.select_option('#pqS',s); until(g,'s=>{const l=PYQ.state().list;return l.length&&l[0].s==s}',s)
        for c in ch: g.click(f'#pqv [data-k="ch"][data-v="{c}"]')
        g.evaluate('()=>document.querySelector("#pql").scrollIntoView()'); ck(s+': questions are drawn on the page',until(g,'()=>{const c=document.querySelector("#pql .pqx canvas");return !!c&&c.width>200}')); g.wait_for_timeout(900)
        q=g.query_selector('#pql [data-pq="ans"]')
        if q: q.click(); ck(s+': the answer opens beside it',until(g,'()=>!!document.querySelector("#pql .pqan canvas")||!!document.querySelector("#pqd")')); g.evaluate('()=>{const d=document.querySelector("#pqd [data-pq=close]");if(d)d.click()}')
        g.wait_for_timeout(500); g.evaluate('()=>document.querySelector("#pql").scrollIntoView()'); g.wait_for_timeout(400); g.screenshot(path=OUT+f'pyq_{w}_real_{nm}.png')
        with g.expect_download(timeout=90000) as d: g.evaluate('()=>{const b=document.querySelector("#pqv [data-pq=pdf][data-v=\\"1b\\"]")||document.querySelector("#pqv [data-pq=pdf][data-v=\\"1q\\"]");b.dataset.v="0"+b.dataset.v[1];b.click()}')
        f=OUT+f'pyq_{w}_{nm}.pdf'; d.value.save_as(f); z=os.path.getsize(f); ck(s+': saved as PDF',z>20000,z); print('  ',s,z,d.value.suggested_filename,g.inner_text('#pqn'))
    with g.context.expect_page() as pg: g.click('#pqv [data-pq="pdf"][data-v="1q"]')
    ck('opens as PDF in a new tab',until(g,'()=>/ready/.test(document.querySelector("#pqn").textContent)')); pg.value.wait_for_timeout(800); ck('the new tab shows the PDF',pg.value.url.startswith('blob:'),pg.value.url)
    g.evaluate('location.hash="pyq/paper"'); until(g,'()=>!!document.querySelector("#pqT")'); g.fill('#pqT','25'); g.click('#pqv [data-pq="mk"]'); ck('a practice paper of 25 marks',g.evaluate('()=>{const t=PYQ.state().list.reduce((a,r)=>a+r.q[1],0);return t>20&&t<=25}'))
if __name__=='__main__': main([(data,()),(use,(390,844,'dark')),(use,(1280,860,'light'))]+([] if PAPERS else [(use,(320,640,'dark'))]))
