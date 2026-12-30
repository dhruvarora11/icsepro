"""One student from sign-up to seeing an improvement, using only what is on the screen. The pretend account server keeps the work, and a second device opens it."""
import re
from kit import *
import kit
from cloudkit import Cloud, SIGNED
from s3_onscreen import ST,tap,one

def sit(g,good):
    """answer the paper on the screen; good(n) says whether question n is answered well"""
    g.wait_for_selector('.osc'); c=0
    while True:
        s=g.evaluate(ST)
        if s['at']<0: g.wait_for_selector('.osd'); return g.evaluate(ST)
        if s['step'].get('pick'): tap(g,'#osn'); continue
        c+=1; z=s['step']
        if good(c) or z['ai']>=0: one(g,z,good(c))
        else: tap(g,'#osn'); tap(g,'.osg button[data-m="0"]'); g.select_option('#osr','6')
        tap(g,'#osn')

def whole(p,ck,w,h,theme):
    ph=w<700; n=f"{'phone' if ph else 'computer'} {theme}: "; C=Cloud(None); b,g,er=ctx(p,w,h,OUT,theme); C.attach(g); E=g.evaluate; T=g.inner_text; tab=lambda t:(g.click(('#dock' if ph else '#nav')+f' button:has-text("{t}")'),g.wait_for_timeout(450))
    # 1: sign up, choose subjects, plan, finish a task, look at the progress
    g.goto(kit.BASE); g.click('#bc button:has-text("Sign up")'); g.fill('#am','kid@example.com'); g.fill('#ap','longpassword1'); g.click('#ag'); g.click('#aok'); g.wait_for_selector('#sd'); g.wait_for_timeout(300); g.click('#sdb'); g.wait_for_timeout(700); ck(n+'after sign-up a new student is on Home',E('cur')=='home' and 'Do this next' in T('#p-home'))
    g.click('#hol button:has-text("Plan my day")'); g.wait_for_selector('#pask'); g.click('#pask button:has-text("1 hour")'); g.wait_for_timeout(500); k=E('S.tasks.length'); ck(n+'a plan for one hour is made in two taps',k>0 and E('S.tasks.reduce((a,t)=>a+t.m,0)')<=75,E('S.tasks.map(t=>[t.s,t.c,t.k,t.m])'))
    tab('Home'); ck(n+'Home shows the plan',g.locator('#hol .td').count()==min(k,g.locator('#hol .td').count())>0 and f'0 of {k}' not in T('#hol'),T('#hol')); g.locator('#hol .td .ck').first.click(); g.wait_for_timeout(600); ck(n+'a finished task is counted on Home at once',f'1 of {k} done' in T('#hoc'),T('#hoc'))
    # 2: make a paper, answer it badly, see the marks, look at the chapter
    tab('Practice'); g.locator('#msub button, #qsub button, #p-q .seg button').filter(has_text='Physics').first.click() if g.locator('#p-q .seg button:has-text("Physics")').count() else E('qSub(SUBS.indexOf("Physics"))'); g.wait_for_timeout(400)
    if not g.locator('#sg .chip:has-text("Force"):visible').count(): g.click('#sg button.g')
    g.locator('#sg .chip',has_text=re.compile(r'^Force$')).click(); g.click('#p-q button.p:visible'); g.wait_for_selector('#qas',timeout=15000); g.wait_for_timeout(500); g.click('#qas'); a=sit(g,lambda c:c%5==0); t=T('.osd'); ck(n+'the paper is marked and counts',f"{a['of']}" in t and 'This paper counts in My progress' in t,t[:300])
    g.click('#ospr'); g.wait_for_selector('#prgv .lkx'); ck(n+'My progress says which chapter to work on',re.search(r'Work on these first\s*Force',T('#prgv')) is not None,T('#prgv')[:200]); lv=E('LN.sum("Physics","Force")')
    # 3: practise it again from there, look at the mistakes, do better, and see it
    g.locator('#prgv .lkx',has_text='Force').first.locator('button').click(); g.wait_for_timeout(800)
    if g.locator('#tcv button.p:visible').count(): g.click('#tcv button.p:visible'); g.wait_for_timeout(500)
    for i in range(6):
        if g.locator('.osc').count(): break
        x=g.locator('#qas:visible, #tcx:visible, #tck:visible'); x.count() and x.first.click(); g.wait_for_timeout(700)
    z=sit(g,lambda c:True); t=T('.osd'); ck(n+'the second paper compares with the first',re.search(r'last time|before|earlier|better|up from',t,re.I) is not None,t[:400]); g.wait_for_timeout(200)
    ck(n+'the chapter is no longer the one to work on',E('LN.lv("Physics","Force")')>=2,(E('LN.sum("Physics","Force")'),lv)); g.click('#ospr'); g.wait_for_selector('#prgv .card'); g.wait_for_timeout(300); look(g,ck,ph,1,n+'My progress at the end'); ck(n+'and the page shows both papers',E('LN.papers().length')==2 and 'Do 1 more paper' in T('#prgv'),T('#prgv')[:500]); g.screenshot(path=f'{OUT}s13_end_{w}.png')
    # the internet goes away in the middle, comes back, and nothing is lost
    C.down=True; tab('Home'); m=E('S.tasks.filter(t=>t.d).length'); u=g.locator('#hol .td:not(.done) .ck'); u.count() and u.first.click(); g.wait_for_timeout(5200); ck(n+'work goes on without internet',E('S.tasks.filter(t=>t.d).length')==m+(1 if k>1 and m<k else 0),(m,k,E('S.tasks.map(t=>t.d)')))
    C.down=False; E('dispatchEvent(new Event("online"))'); g.wait_for_timeout(1500); E('push()'); g.wait_for_timeout(1200); want=E('[S.ev.length,S.tasks.filter(t=>t.d).length,S.leaks.length]'); ck(n+'and is saved online when it is back',C.row and [len(C.row['json']['ev']),sum(1 for t in C.row['json']['tasks'] if t.get('d')),len(C.row['json']['leaks'])]==want,want)
    g.goto(kit.BASE); g.wait_for_timeout(1600); ck(n+'after closing and opening the site everything is there',E('[S.ev.length,S.tasks.filter(t=>t.d).length,S.leaks.length]')==want and g.locator('#boot').count()==0)
    e2=[e for e in er if 'ERR_FAILED' not in e]; ck(n+'no errors on the way',not e2,e2[:3]); b.close()
    b,g,er=ctx(p,1100,800,OUT); C.attach(g); g.goto(kit.BASE); g.evaluate(SIGNED); g.goto(kit.BASE); g.wait_for_timeout(1700); ck(n+'a second device shows the same work',g.evaluate('[S.ev.length,S.tasks.filter(t=>t.d).length,S.leaks.length]')==want and g.evaluate('LN.lv("Physics","Force")')>=2,g.evaluate('[S.ev.length,S.tasks.length]')); b.close()

if __name__=='__main__':
    main([(whole,(390,844,'dark')),(whole,(1280,860,'light'))])
