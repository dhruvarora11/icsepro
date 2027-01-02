"""Makes the PDF of every chapter of the notes, from the same page that the site shows.

    python tests/notes_pdf.py                     make the PDFs that are missing or old
    python tests/notes_pdf.py physics/force       make this one again (or a whole subject: physics)
    python tests/notes_pdf.py --all               make all of them again (after a change to the paper style in notes.js)
    python tests/notes_pdf.py --check             only look: is there a PDF for every chapter, made from the notes as they are now?

The files go to notes/pdf/, and notes/pdf/made.json remembers which text each one was made from.
Needs Google Chrome, and Windows or a computer with a font for Hindi."""
import concurrent.futures as cf, functools, hashlib, http.server, json, os, pathlib, re, sys, threading
R=pathlib.Path(__file__).resolve().parent.parent; D=R/'notes'/'pdf'; M=D/'made.json'

def chapters():
    """every chapter as (subject, chapter, 'physics/force', the PDF's name, the stamp of its text and of its mistakes in traps.js)"""
    t=(R/'notes'/'index.js').read_text(encoding='utf-8'); IX=json.loads(t[t.index('window.NTX=')+11:].rstrip().rstrip(';')); tr=(R/'traps.js').read_text(encoding='utf-8').splitlines()
    for s,x in IX.items():
        for c in x['ch']: yield s,c[0],f"{x['dir']}/{c[1]}",f"{x['dir']}-{c[1]}-icse-pro.pdf",c[2]+hashlib.sha1('\n'.join(l for l in tr if json.dumps(c[0],ensure_ascii=False) in l).encode()).hexdigest()[:5]
def check():
    """what is missing or old"""
    made=json.loads(M.read_text(encoding='utf-8')) if M.exists() else {}; L=list(chapters()); bad=[k for s,c,k,f,h in L if made.get(k)!=h or not (D/f).exists()]
    return bad,sorted({p.name for p in D.glob('*.pdf')}-{x[3] for x in L})

# On paper a drawing stands beside the words it belongs to, and the answers come at the end, so that the student can test himself or herself.
PAPER=r'''hi=>{const A=document.querySelector("#p-notes .nta1"),mm=96/25.4,$=(q,e)=>[...(e||A).querySelectorAll(q)],el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e},H=e=>e.getBoundingClientRect().height,R=e=>e.getBoundingClientRect().right;
 // the words in a drawing stay large enough to read
 const Z=.72;$(".fig svg").forEach(s=>{const v=s.viewBox.baseVal;if(v&&v.height*Z>47*mm&&!s.closest(".ntwide"))s.style.maxHeight=Math.min(v.height*Z,110*mm)+"px"});
 // the dot or the number of a list in violet
 $(".nli").forEach(l=>{const t=l.firstChild,m=t&&t.nodeType==3&&/^(•|\d{1,2}\.) /.exec(t.data);if(!m)return;if(l.closest(".ntl,.ntt,.nts0")){l.innerHTML=l.innerHTML.replace(/(^|\s)(\d{1,2})\. (?=[A-Z])/g,(_,a,n)=>a+"<b class='n'>"+n+"</b> ");return}const i=el("i","mk");if(m[1]=="•")i.classList.add("mkd");i.textContent=m[1];t.data=t.data.slice(m[0].length);l.prepend(i)});
 // a name like propan-2-ol or an ending like -al is never cut at the end of a line
 {const W=document.createTreeWalker(A,4),L=[],q=/(^|[\s(“])([-–][A-Za-z]{2,7}\b|(?:[\dA-Za-z,]+-)?\d(?:,\d)*-[a-z]{2,20})/;while(W.nextNode())if(q.test(W.currentNode.data)&&!W.currentNode.parentElement.closest("svg,.katex,pre,code"))L.push(W.currentNode);L.forEach(t=>{let n=t,m;while(m=q.exec(n.data)){const s=el("span","ntnw"),r=n.splitText(m.index+m[1].length);n=r.splitText(m[2].length);r.replaceWith(s);s.append(r)}})}
 // reactions: what goes over the arrow and what goes under it, and one kind of arrow
 $(".nte .nar").forEach(n=>{const s=n.querySelector("small"),h=s&&s.innerHTML,k=h?h.lastIndexOf(", "):-1,z=/^([a-z]{5,}) ([a-z]{5,})$/.exec(h||"");if(k<0&&!z)return;const u=s.cloneNode();s.innerHTML=z?z[1]:h.slice(0,k);u.innerHTML=z?z[2]:h.slice(k+2);n.append(u)});
 $(".nte li>span:first-child").forEach(e=>{const W=document.createTreeWalker(e,4),L=[];while(W.nextNode())if(W.currentNode.data.includes("→")&&!W.currentNode.parentElement.closest(".nar"))L.push(W.currentNode);L.forEach(t=>{const p=t.data.split("→"),f=document.createDocumentFragment();p.forEach((x,i)=>{if(i){const n=el("span","nar");n.innerHTML="<i>→</i>";f.append(n)}f.append(x)});t.replaceWith(f)})});
 // the answers at the end, as one short run of words; an answer with a table, a program or a drawing stands by itself
 const Q=$(".ntq>li");if(Q.length){const s=el("div","ntas"),N=Q.map(l=>l.querySelector(".ntan")),X=N.map(a=>{if(a.querySelector("table,.fig,pre,.ntmo,.katex-display,.md-d,.mh"))return null;return $(".ln",a).map(l=>l.innerHTML.trim()).filter(Boolean).reduce((o,x)=>o+(!o?"":/[.?!:;,।]$/.test(o.replace(/<[^>]+>/g,""))||/^(=|\()/.test(x)?" ":"; ")+x,"")}),len=N.reduce((a,n)=>a+n.textContent.length,0)/N.length,long=len>110;
  const b=el("b");b.textContent=hi?"उत्तर।":"Answers.";let p=el("p");p.append(b," ");s.append(p);X.forEach((x,i)=>{const n=el("b","n");n.textContent=i+1;if(x===null){const d=el("div","ntac"),v=el("div");v.append(...N[i].childNodes);d.append(n,v);s.append(d);p=null}else{if(!p||long&&i){p=el("p");s.append(p)}const t=el("span");t.innerHTML=x;p.append(n,"\u00a0",t," ")}});N.forEach(n=>n.remove());Q[0].parentNode.after(s)}
 // the drawing of a solved example stands on its right
 $(".ntx .fig").forEach(f=>{const x=f.closest(".ntx"),r=f.querySelector("svg");if(r&&$(".fig",x).length==1&&!x.querySelector("table,pre")&&r.viewBox.baseVal.width<=320)x.prepend(f)});
 // two short solved examples stand side by side
 $(".ntx").forEach(x=>{const y=x.nextElementSibling;if(!x.parentNode.matches(".nts")||!y||!y.matches(".ntx"))return;const g=el("div","ntpr"),h=H(x)+H(y);x.before(g);g.append(x,y);const wide=$(".katex,table,svg,pre",g).some(e=>R(e)>R(e.closest(".ntx"))+1)||g.querySelector("svg,pre");if(wide||H(g)>.92*h)g.replaceWith(x,y)});
 // a drawing beside the words it belongs to
 $(".nts>.fig,.nts>.ntp:has(>.md>.fig:only-child),.nts>.md:has(>.fig:only-child)").forEach(f=>{const s=f.querySelector("svg");if(!s)return;const r=s.getBoundingClientRect();if(!r.height||r.width/r.height>2.7||f.closest(".ntwide"))return;const c=f.nextElementSibling,w=el("div","ntfg");
  const fw=Math.min(Math.max(63*mm,s.viewBox.baseVal.width*Z),88*mm);if(fw>63*mm)w.style.width=fw+"px";let T=Math.min(fw*r.height/r.width,110*mm)+60,at=f,h=0,p=f.previousElementSibling;while(p&&h<T&&!p.matches(".ntsh,.ntfg,.fig,.ntcap,.ntmo,.ntw,.ntx,.ntpr,.ntk,.nte")&&!p.querySelector("table,.fig,.katex-display")){h+=H(p)*1.5;at=p;p=p.previousElementSibling}
  const nx=c&&c.matches(".ntcap")?c.nextElementSibling:c;if(at==f&&(!nx||nx.matches(".ntse0,.nte,.ntmo")))return;
  at.before(w);w.append(f);if(c&&c.matches(".ntcap"))w.append(c)});
 $(".nts").forEach(S=>{const K=[...S.children],F=K.filter(e=>e.matches(".ntfg")),h=L=>L.reduce((a,e)=>a+H(e)+8,0);if(F.length<2||h(F)<1.25*h(K.filter(e=>!e.matches(".ntfg,.ntsh"))))return;const w=el("div","ntrw");F[0].before(w);w.append(...F)});
 // a drawing and the words beside it stay on one page
 $(".nts>.ntfg").forEach(w=>{const L=[w],q=w.previousElementSibling,hw=H(w);let h=0,n=w.nextElementSibling;while(n&&h<hw&&!n.matches(".ntfg,.ntpr")){L.push(n);h+=H(n)+6;n=n.nextElementSibling}const t=Math.max(h,hw),head=q&&q.matches(".ntsh");if(t>85*mm)return;const k=el("div","ntkp");(head?q:w).before(k);if(head)k.append(q);k.append(...L)});
 // a heading never stands alone at the foot of a page
 $(".ntsh").forEach(h=>{const n=h.nextElementSibling;if(!n||h.parentNode.matches(".ntkp")||n.matches(".ntfg,.ntq,.nte:has(>li:nth-child(5))")||H(n)>95*mm)return;const w=el("div","ntkp");h.before(w);const c=n.nextElementSibling;w.append(h,n);if(c&&(c.matches(".ntcap")&&n.querySelector(".fig")||n.matches(".ntp")&&H(n)<30&&H(c)<60*mm&&!c.matches(".ntfg")))w.append(c)});
}'''

def make(L,base):
    sys.path.insert(0,str(R/'tests')); import kit; out={}
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b,g,er=kit.ctx(p,680,1000,'','light'); g.set_viewport_size({'width':680,'height':1000}); kit.start(g,{'hist':[{'n':'o','t':'Q','o':'p'}],'subs':['Physics','Mathematics'],'cats':['Study']}); g.wait_for_function('()=>document.readyState=="complete"&&!document.getElementById("boot")')
        g.emulate_media(media='print')
        for s,c,k,f,h in L:
            g.evaluate('([s,c])=>{ntGo();ntGo(s,c)}',[s,c]); g.wait_for_function('c=>{const t=document.querySelector("#p-notes .ntph b"),m=document.getElementById("ntmi");return t&&t.textContent==c&&(!m||!m.querySelector(".mu"))&&!document.querySelector("#p-notes .mj:not([data-r])")}',arg=c); g.wait_for_timeout(150)
            g.evaluate(PAPER,s=='Hindi'); g.evaluate('t=>{document.title=t}',f'{c} - {s} notes - ICSE Pro')
            pdf=lambda z=1:g.pdf(prefer_css_page_size=True,print_background=True,scale=z); n=lambda d:len(re.findall(rb'/Type /Page\b',d)); d=pdf()
            if n(d)>1:  # no last page with only a few lines on it: a little smaller is enough
                e=pdf(.94)
                if n(e)<n(d): d=min((pdf(.97),e),key=n)
            d=re.sub(rb"(Date \(D:)\d{14}",rb"\g<1>20270101000000",d)  # no time inside: the same notes give the same file
            (D/f).write_bytes(d); out[k]=(h,len(d),n(d))
        b.close()
    if er: print(k,'errors on the page:',er[:3])
    return out

def main():
    a=[x for x in sys.argv[1:] if not x.startswith('-')]; bad,extra=check()
    if '--check' in sys.argv:
        print(f'{len(bad)} missing or old, {len(extra)} that belong to no chapter',bad[:5],extra[:5]); return 1 if bad or extra else 0
    L=[x for x in chapters() if (x[2] in a or x[2].split('/')[0] in a if a else '--all' in sys.argv or x[2] in bad)]
    if L:
        D.mkdir(exist_ok=True); os.environ.setdefault('ICSE_CHROME',next((p for p in (r'C:\Program Files\Google\Chrome\Application\chrome.exe','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') if os.path.exists(p)),''))
        class Q(http.server.SimpleHTTPRequestHandler):
            def log_message(s,*a): pass
        http.server.ThreadingHTTPServer.request_queue_size=128; srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(R))); threading.Thread(target=srv.serve_forever,daemon=True).start(); os.environ['ICSE_BASE']=f'http://127.0.0.1:{srv.server_port}/'
        n=min(3,len(L)); made=json.loads(M.read_text(encoding='utf-8')) if M.exists() else {}; z=[]
        with cf.ThreadPoolExecutor(n) as ex:
            for r in ex.map(lambda i:make(L[i::n],os.environ['ICSE_BASE']),range(n)):
                for k,(h,b,pg) in r.items(): made[k]=h; z.append((b,pg,k))
        keep={x[2] for x in chapters()}; M.write_bytes((json.dumps({k:made[k] for k in sorted(made) if k in keep},indent=0)+'\n').encode())
        print(len(z),'PDFs,',sum(x[0] for x in z)//1024,'KB in all. Biggest:',max(z)[0]//1024,'KB',max(z)[2],'. Pages:',sum(x[1] for x in z),', most:',max(z,key=lambda x:x[1])[1:])
    for f in extra: print('belongs to no chapter, delete it by hand:',f)
    return 0
if __name__=='__main__': sys.exit(main())
