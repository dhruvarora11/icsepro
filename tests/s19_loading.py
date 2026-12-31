"""Files that load only when they are needed (useJS in md.js): no answer, a slow answer, a broken one, none at all.
This test has a server of its own that can stay silent. It sends the real safety header of vercel.json, because a file is run from its text."""
import http.server, threading, time, urllib.error, urllib.request
from kit import *
import kit
ROOT=os.environ.get('ICSE_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
try: CSP=next(h['value'] for h in json.load(open(os.path.join(ROOT,'vercel.json'),encoding='utf8'))['headers'][0]['headers'] if h['key']=='Content-Security-Policy')
except OSError: CSP=''
MORE='go("more");document.querySelectorAll("#mol .mr").forEach(e=>/^\\s*Mistakes/.test(e.textContent)&&e.click())'
# the page itself notes what it shows and when: a question from outside can wait for seconds while a request is open
SEEN='''()=>{const t=performance.now();window.mlLog=[];setInterval(()=>{const e=document.querySelector("#mlc"),x=e?e.innerText.slice(0,12):"";if(x&&(!mlLog.length||mlLog[mlLog.length-1][1]!=x))mlLog.push([(performance.now()-t)/1000,x])},20)}'''
SUBS={"subs":["Physics","Biology","Hindi"]}

def serve(plan):
    """plan: a part of a file's name -> what happens to each request in turn: hang, slow, stall (half of it, then nothing), 404, ok (also after the last one)"""
    asked=[]; quit=threading.Event()
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(s,*a): pass
        def do_GET(s):
            k=next((k for k in plan if k in s.path),None); w='ok'
            if k: n=sum(1 for a in asked if a[0]==k); w=plan[k][n] if n<len(plan[k]) else 'ok'; asked.append((k,w,s.headers.get('Cookie') or ''))
            if w=='hang': quit.wait(90); return
            for i in range(4): # the real test server can be too busy for a moment
                try: r=urllib.request.urlopen(kit.SITE+s.path.lstrip('/'),timeout=10); b=r.read(); c=200; t=r.headers['Content-Type']; break
                except urllib.error.HTTPError: b=b'no'; c=404; t='text/html'; break
                except Exception: b=b'busy'; c=503; t='text/html'; time.sleep(.3)
            if w=='404': b=b'<h1>no</h1>'; c=404
            s.send_response(c); s.send_header('Content-Type',t); s.send_header('Content-Length',str(len(b))); s.send_header('Cache-Control','no-store'); s.send_header('Content-Security-Policy',CSP); s.end_headers()
            try:
                if w=='slow':
                    for i in range(9): s.wfile.write(b[len(b)*i//9:len(b)*(i+1)//9]); s.wfile.flush(); time.sleep(1)
                elif w=='stall': s.wfile.write(b[:len(b)//2]); s.wfile.flush(); quit.wait(90)
                else: s.wfile.write(b)
            except OSError: pass
    class S(http.server.ThreadingHTTPServer): daemon_threads=True; handle_error=lambda *a:None
    v=S(('127.0.0.1',0),H); threading.Thread(target=v.serve_forever,daemon=True).start()
    return f'http://127.0.0.1:{v.server_port}/',asked,quit,v

def site(p,plan,w=390,h=800):
    u,asked,quit,v=serve(plan); b,g,er=ctx(p,w,h,OUT); g.goto(u+'privacy.html'); g.evaluate(LOCAL); g.evaluate('d=>localStorage.setItem("icse10:tester",JSON.stringify(d))',SUBS); g.goto(u+'index.html'); g.wait_for_timeout(900); bad=[e for e in er if 'Failed to load' not in e]; assert not bad,bad; er.clear()
    def end(): quit.set(); b.close(); v.shutdown()
    return g,er,asked,u,end
def took(g,sel,ms):
    t=time.time()
    try: g.wait_for_selector(sel,timeout=ms); return time.time()-t
    except Exception: return 999

def quick(p,ck):
    ck('there is a safety header to test with','script-src' in CSP and 'connect-src' in CSP)
    g,er,A,u,end=site(p,{'traps.js':[]}); g.evaluate(MORE); t=took(g,'#tcq5',4000); ck('usual: Mistakes opens at once',t<2.5,t); g.wait_for_timeout(5600); ck('usual: the file is asked for once',len(A)==1,A); ck('usual: no errors, the safety header lets it run',not er,er); end()
    g,er,A,u,end=site(p,{'traps.js':['404']}); g.evaluate(MORE); t=took(g,'#tcq5',5000); ck('refused once: it asks again before the 5 seconds are over and opens',t<4.8 and [a[1] for a in A]==['404','ok'],[t,A]); end()
    g,er,A,u,end=site(p,{'traps.js':['404','404']}); g.evaluate(MORE); t=took(g,'#mlc button:has-text("Try again")',5000); ck('refused twice: it says so at once',t<3 and len(A)==2 and 'could not load' in g.inner_text('#mlc'),[t,A]); g.screenshot(path=OUT+'again_390.png'); g.click('#mlc button:has-text("Try again")'); t=took(g,'#tcq5',4000); ck('refused twice: Try again opens it',t<3 and len(A)==3,[t,A]); end()
    g,er,A,u,end=site(p,{'traps.js':[]}); g.context.set_offline(True); g.evaluate(MORE); t=took(g,'#mlc button:has-text("Try again")',5000); ck('no internet: it says so at once',t<2,t); g.context.set_offline(False); g.click('#mlc button:has-text("Try again")'); ck('internet back: Try again opens it',took(g,'#tcq5',4000)<3); end()

def without(p,ck):
    g,er,A,u,end=site(p,{'/md.js':['404','404'],'traps.js':[]}); ck('md.js did not come: the app still starts',g.is_visible('#p-home') and not g.evaluate('!!window.MD'),A); g.evaluate(MORE); ck('md.js did not come: Mistakes still opens',took(g,'#tcq5',5000)<4,A); end()

def silent(p,ck):
    g,er,A,u,end=site(p,{'traps.js':['hang']}); g.evaluate('document.cookie="a=1";window.N=0;new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.tagName=="SCRIPT"&&/sourceURL=traps/.test(n.textContent))N++}))).observe(document.head,{childList:true})'); g.evaluate(SEEN); g.evaluate(MORE); took(g,'#tcq5',12000); g.wait_for_timeout(200); s=g.evaluate("mlLog")
    ck('no answer: it says that it is loading','Loading' in s[0][1] and s[0][0]<1,s); ck('no answer: it asks again by itself and opens after about 5 seconds',len(s)==2 and 4.5<s[1][0]<7 and len(A)==2,[s,A]); ck('no answer: the second request goes without cookies, so on a new connection','a=1' in A[0][2] and not A[1][2],A)
    g.wait_for_timeout(1500); ck('no answer: the file ran once',g.evaluate('N')==1,g.evaluate('N')); g.evaluate('go("home")'); g.evaluate(MORE); ck('no answer: opening the page again asks for nothing',took(g,'#tcq5',3000)<1.5 and len(A)==2,A); ck('no answer: no errors',not er,er); end()

def never(p,ck):
    g,er,A,u,end=site(p,{'traps.js':['hang','hang']}); g.evaluate(MORE); t=took(g,'#mlc button:has-text("Try again")',26000); ck('never an answer: after 20 seconds it says so and offers Try again',17<t<23 and len(A)==2,[t,A]); g.click('#mlc button:has-text("Try again")'); t=took(g,'#tcq5',4000); ck('never an answer: Try again opens it',t<3,[t,A]); end()

def slow(p,ck):
    g,er,A,u,end=site(p,{'traps.js':['slow']}); g.evaluate(MORE); t=took(g,'#tcq5',20000); ck('slow internet: a file that is coming in is left alone',7<t<14 and len(A)==1,[t,A]); ck('slow internet: no errors',not er,er); end()

def half(p,ck):
    g,er,A,u,end=site(p,{'traps.js':['stall']}); g.evaluate(MORE); t=took(g,'#tcq5',30000); ck('half a file and then nothing: it asks again after 20 seconds and opens',17<t<24 and len(A)==2,[t,A]); ck('half a file: no errors',not er,er); end()

def paper(p,ck):
    g,er,A,u,end=site(p,{'qgen-physics':['hang'],'katex.min.js':['hang']}); t=time.time(); ok=g.evaluate('QGEN.load("Physics")'); t=time.time()-t; ck('questions: they come after the second try',ok and 4<t<7.5,t)
    g.evaluate('()=>{const d=document.createElement("div");d.id="mt";d.innerHTML=fmt("$\\\\dfrac{1}{2}$");document.body.append(d)}'); ck('maths: the letters come after the second try',took(g,'#mt .katex',8000)<7); ck('questions and maths: two requests each',sorted(a[0] for a in A)==['katex.min.js']*2+['qgen-physics']*2,A); ck('questions and maths: no errors',not er,er)
    g.evaluate('''async()=>{QS=SUBS.indexOf("Physics");QT="c";QSRC="i";$("qc").value="Force";render();qtUI();go("q");await instQ()}'''); l=g.evaluate('$("qo").dataset.link||""')
    code=l.split('#')[-1].split(':')[-1]; end(); ck('shared paper: there is a link to test with',bool(l),l)
    u,A,quit,v=serve({'qgen-physics':['hang']}); b,g,er=ctx(p,390,800,OUT); g.goto(u+'paper.html#'+code,wait_until='commit'); t=took(g,'#pc:visible',12000); ck('shared paper: it comes after the second try',4<t<10 and len(A)==2,[t,A,l]); ck('shared paper: no errors',not er,er); quit.set(); b.close(); v.shutdown()
    g,er,A,u,end=site(p,{'qgen-':['404','404']}); ck('questions: refused twice says no, and the next time works',g.evaluate('QGEN.load("Physics")')==False and g.evaluate('QGEN.load("Physics")')==True,A); end()

def puzzle(p,ck):
    u,A,quit,v=serve({'qgen-':['hang'],'katex.min.js':['hang']}); b,g,er=ctx(p,390,800,OUT); g.goto(u+'daily.html',wait_until='commit'); t=took(g,'#pz:visible',12000); ck('daily puzzle: it comes after the second try',t<10,[t,A]); g.screenshot(path=OUT+'puzzle_390.png'); ck('daily puzzle: no errors',not er,er); quit.set(); b.close(); v.shutdown()
    u,A,quit,v=serve({'katex.min.js':[]}); b,g,er=ctx(p,390,800,OUT); w=[]; g.on('console',lambda m:w.append(m.text)); g.goto(u+'daily.html'); t=took(g,'#pz:visible',6000); g.wait_for_timeout(4500); ck('daily puzzle, usual: at once, and no file is fetched twice',t<3 and len(A)==1 and not [x for x in w if 'preload' in x],[t,A,w]); quit.set(); b.close(); v.shutdown()

if __name__=='__main__': main([(quick,()),(without,()),(silent,()),(never,()),(slow,()),(half,()),(paper,()),(puzzle,())])
