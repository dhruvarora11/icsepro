"""Pages open without jumping, the first screen does not wait for the code, everything works from a keyboard, and no text is too faint."""
from kit import *
import s11_learn
# how far things moved by themselves while the page opened (Google calls up to 0.1 good)
CLS='''window.__c=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)__c+=e.value})).observe({type:"layout-shift",buffered:true})'''
# every visible text against what is behind it: 4.5 to 1, or 3 to 1 when it is large (WCAG AA). Texts on a gradient are skipped.
FAINT='''()=>{const P=c=>{const m=c.match(/[\\d.]+/g).map(Number);return c.startsWith("color(srgb")?[m[0]*255,m[1]*255,m[2]*255,m[3]??1]:[m[0],m[1],m[2],m[3]??1]},ov=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1),L=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]},out=[];
const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const t=n.textContent.trim(),e=n.parentElement;if(t.length<2||!e.getClientRects().length||e.closest("svg,script,style,noscript,#fx,[hidden],:disabled,[aria-disabled=true]"))continue;const s=getComputedStyle(e);if(s.visibility=="hidden")continue;let st=[],x=e,op=1;while(x){const c=getComputedStyle(x);op*=+c.opacity;if(/gradient/.test(c.backgroundImage)){st=null;break}const b=P(c.backgroundColor);st.push(b);if(b[3]>=1)break;x=x.parentElement}if(!st||op<.3)continue;
let bg=P(getComputedStyle(document.documentElement).backgroundColor);if(bg[3]<1)bg=P(getComputedStyle(document.body).backgroundColor);for(const b of st.reverse())bg=ov(b,bg);let fg=P(s.color);fg[3]*=op;fg=ov(fg,bg);const a=L(fg),b=L(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),big=parseFloat(s.fontSize)>=24||parseFloat(s.fontSize)>=18.66&&+s.fontWeight>=700;if(r<(big?3:4.5))out.push(t.slice(0,30)+" "+r.toFixed(2))}return out}'''
TASKS='''()=>{S.tasks=[0,1].map(i=>({id:"x"+i,s:"Physics",c:S.ch.Physics[i],k:"Notes",m:30,d:!!i,date:today(),pri:1}));save();render()}'''

def slow(g): g.context.new_cdp_session(g).send('Emulation.setCPUThrottlingRate',{'rate':4})

def opening(p,ck,w,h):
    n=f'open {w}: '
    b,g,er=ctx(p,w,h,OUT); g.add_init_script(CLS); slow(g); g.goto(BASE); g.wait_for_timeout(2500); v=g.evaluate('__c'); ck(n+'the first screen does not jump',v<.05,v)
    # a student who is signed in
    start(g,{"subs":["Physics","Mathematics"]}); g.goto(BASE,wait_until='commit'); seen=0
    for i in range(12): seen+=g.evaluate('(()=>{const e=document.getElementById("boot");return e&&e.getClientRects().length?1:0})()'); g.wait_for_timeout(60)
    g.wait_for_timeout(2000); v=g.evaluate('__c'); ck(n+'a student who is signed in never sees the first screen, not even for a moment',seen==0 and g.locator('#boot').count()==0,seen); ck(n+'Home does not jump',v<.05,v); ck(n+'the bottom line is there once the page is drawn',g.evaluate('getComputedStyle(document.querySelector("footer")).visibility')=='visible')
    g.goto(SITE+'daily.html'); g.wait_for_timeout(3000); v=g.evaluate('__c'); ck(n+'the daily puzzle does not jump',v<.05 and g.is_visible('#pz'),v); ck(n+'and shows no raw maths signs','$' not in g.inner_text('#fm'),g.inner_text('#fm')[:200]); ck(n+'no errors',not er,er); b.close()
    # the first screen is drawn, and its buttons work, while the code is still on its way
    b,g,er=ctx(p,w,h,OUT); held=[]; g.route('**/cloud.js*',lambda r:held.append(r)); g.goto(BASE,wait_until='commit'); g.wait_for_selector('#bc button'); g.evaluate('new Promise(r=>setTimeout(r,300))'); ck(n+'the first screen is there before the code',g.is_visible('.bpt') and g.is_visible('#bex') and g.evaluate('typeof S')=='undefined')
    g.click('#bc button:has-text("Sign up")'); held[0].continue_(); g.wait_for_selector('#am',timeout=9000); ck(n+'a tap made too early still opens the form','Create account' in g.inner_text('#bc')); ck(n+'early tap: no errors',not er,er); b.close()
    # the maths letters never come: the puzzle is still shown
    b,g,er=ctx(p,w,h,OUT); g.route('**/katex.min.js',lambda r:r.abort()); g.goto(SITE+'daily.html'); g.wait_for_selector('#pz',timeout=6000); ck(n+'the puzzle comes even without the maths letters',g.locator('.op').count()==4); b.close()

def keys(p,ck):
    b,g,er=ctx(p,1280,800,OUT); g.goto(BASE); start(g,{"subs":["Physics","Mathematics"]}); g.evaluate(TASKS); g.evaluate('go("plan")'); g.wait_for_timeout(500); at=lambda:g.evaluate('(()=>{const a=document.activeElement;return a.closest(".pg")?a.closest(".pg").id:a.className||a.tagName})()')
    g.keyboard.press('Tab'); g.wait_for_timeout(250); ck('keys: the first Tab offers to skip the menu',at()=='skip' and g.evaluate('document.querySelector(".skip").getBoundingClientRect().top>=0'),at()); g.keyboard.press('Enter'); g.keyboard.press('Tab'); ck('keys: and the next one is on the page itself',at()=='p-plan' and g.evaluate('cur')=='plan',at())
    g.evaluate('document.querySelectorAll("#p-plan details").forEach(d=>d.open=true)'); g.wait_for_timeout(300)
    for s,t in (('.pst .sn b','the week table'),('.pps','the subject boxes')):
        g.locator(s).first.focus(); ck(f'keys: {t} show where you are',g.evaluate('getComputedStyle(document.activeElement).outlineStyle')=='solid'); g.keyboard.press('Enter'); g.wait_for_timeout(500); ck(f'keys: Enter opens {t}',g.locator('#sj .pbox').count()==1); g.evaluate('$("sj")&&$("sj").remove()'); g.wait_for_timeout(400)
    g.locator('.mck').first.focus(); g.keyboard.press(' '); g.wait_for_timeout(500); ck('keys: Space ticks a task in the week, and stays there',g.evaluate('S.tasks.find(x=>x.id=="x0").d') and g.evaluate('document.activeElement.className')=='mck'); g.keyboard.press(' '); g.wait_for_timeout(500)
    g.locator('.task .t>b').first.focus(); g.keyboard.press('Enter'); g.wait_for_timeout(500); ck('keys: Enter on a task starts it',g.evaluate('cur')=='timer' and g.evaluate('S.curId')=='x0',g.evaluate('[cur,S.curId]'))
    mouse=set()
    for q in PAGES:
        g.evaluate(f'go("{q}");document.querySelectorAll(".pg.on details").forEach(d=>d.open=true)'); g.wait_for_timeout(250); mouse|=set(g.evaluate('[...document.querySelectorAll("[onclick]")].filter(e=>e.getClientRects().length&&!/^(BUTTON|A|INPUT|SELECT|SUMMARY|LABEL)$/.test(e.tagName)&&e.tabIndex<0&&!e.querySelector("[tabindex=\'0\'],button,a[href]")).map(e=>e.outerHTML.slice(0,80))'))
    ck('keys: nothing on any page needs a mouse',not mouse,list(mouse)[:4]); ck('keys: no errors',not er,er); b.close()

def faint(p,ck,th):
    b,g,er=ctx(p,390,844,OUT,th); g.emulate_media(reduced_motion='reduce'); g.goto(BASE); g.wait_for_timeout(500); bad=[('first screen',x) for x in g.evaluate(FAINT)]; start(g,{"subs":["Physics","Chemistry","Mathematics"]}); g.evaluate(TASKS); g.evaluate(s11_learn.BUSY)
    for q in PAGES: g.evaluate(f'go("{q}");document.querySelectorAll(".pg.on details").forEach(d=>d.open=true)'); g.wait_for_timeout(350); bad+=[(q,x) for x in g.evaluate(FAINT)]
    ck(f'faint {th}: every text can be read against what is behind it',not bad,bad[:8]); b.close()

if __name__=='__main__':
    main([(opening,(390,844)),(opening,(1366,800)),(keys,()),(faint,('dark',)),(faint,('light',))])
