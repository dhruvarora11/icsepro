"""Checks every chapter file in notes/ and makes notes/index.js, the list that the Notes page reads.

    python tests/notes.py            check everything and write the list
    python tests/notes.py physics    check one subject only, and write nothing
    python tests/notes.py --check    check everything and say if the list is old (used by s30_notes.py)

What it checks: every chapter in SYL has a file with the parts it needs, every chemical equation balances,
every sum in a %% line is right, and no leftover marks. How a file is written is in docs/NOTES.md."""
import csv, hashlib, json, math, pathlib, re, sys
ROOT=pathlib.Path(__file__).resolve().parent.parent; N=ROOT/'notes'; BAD=[]
def bad(f,t): BAD.append(f'{f}: {t}')

def syl():
    t=(ROOT/'index.html').read_text(encoding='utf-8'); a=t.index('const SYL={'); b=t.index('};',a); o={}
    for m in re.finditer(r'(?:"([^"]+)"|(\w+)):\s*"([^"]+)"',t[a+11:b]): o[m[1] or m[2]]=m[3].split('|')
    return o
slug=lambda s:re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')

# ---------- equations ----------
SUP=str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻','0123456789+-'); SB=str.maketrans('₀₁₂₃₄₅₆₇₈₉','0123456789')
def atoms(f):
    """atoms of one formula like Ca(OH)2 or CuSO4.5H2O, with {'+': charge}"""
    tot={}
    q=re.search(r'([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$',f); ch=0
    if q: ch=int((q[1] or '1').translate(SUP))*(1 if q[2]=='⁺' else -1); f=f[:q.start()]
    f=f.translate(SB)
    if f=='e': return {'+':ch}
    for part in re.split(r'[.·]',f):
        m=re.match(r'(\d+)(?=[A-Z(\[])',part); k=int(m[1]) if m else 1; part=part[m.end():] if m else part; st=[{}]; i=0
        while i<len(part):
            m=re.compile(r'([A-Z][a-z]?)(\d*)').match(part,i)
            if m: st[-1][m[1]]=st[-1].get(m[1],0)+int(m[2] or 1); i=m.end(); continue
            if part[i] in '([': st.append({}); i+=1; continue
            m=re.compile(r'[)\]](\d*)').match(part,i)
            if m and len(st)>1:
                g=st.pop(); n=int(m[1] or 1); i=m.end()
                for e,v in g.items(): st[-1][e]=st[-1].get(e,0)+v*n
                continue
            raise ValueError(f'cannot read “{f}”')
        for e,v in st[0].items(): tot[e]=tot.get(e,0)+v*k
    if ch: tot['+']=ch
    return tot
def side(t):
    o={}
    for p in re.split(r'\s\+\s',t.strip()):
        p=re.sub(r'\((?:s|l|g|aq|conc\.?|dil\.?|excess|[a-z .]{3,})\)','',p).replace('↑','').replace('↓','').replace('[O]','O').replace('[H]','H').strip()
        m=re.match(r'(\d*)\s*(.+)$',p); k=int(m[1] or 1)
        if '·' in m[2] or '.' in m[2]: pass
        for e,v in atoms(m[2].strip()).items(): o[e]=o.get(e,0)+v*k
    return {e:v for e,v in o.items() if v}
def equation(f,l):
    e=l.split(' | ')[0]; e=re.sub(r'--\((?:[^()]|\([^()]*\))*\)-->',' -> ',e); e=re.sub(r'<=\((?:[^()]|\([^()]*\))*\)=>',' -> ',e); e=e.replace('<=>',' -> ')
    p=re.split(r'\s->\s',re.sub(r'\s+',' ',e))
    if len(p)!=2: return bad(f,'not an equation: '+l)
    try: a,b=side(p[0]),side(p[1])
    except Exception as x: return bad(f,f'{x} in {l}')
    if a!=b: bad(f,f'does not balance: {l}  {a} / {b}')

# ---------- structures: the formula of a molecule in a mol block, with the hydrogens filled in from the valency ----------
VAL=dict(C=4,O=2,N=3,H=1,Cl=1,Br=1,I=1,F=1); BO={'-':1,'=':2,'#':3,'':0}
def structure(f,l):
    p=[x.strip() for x in l.split(' | ')]; A=re.findall(r'([A-Z][a-z]?)((?:\([ud]:[^)]*\))*)([-=#]?)',p[0].replace(' ','')); tot={}; prev=''
    if len(p)<3: return bad(f,'a structure needs its name and formula: '+l)
    def add(d,k=1):
        for e,v in d.items(): tot[e]=tot.get(e,0)+v*k
    for a,br,b in A:
        n=VAL[a]-BO[b]-BO[prev]; add({a:1}); prev=b
        for x,g in re.findall(r'\([ud]:([-=#]?)([^)]*)\)',br): n-=BO[x or '-']; add(atoms(g))
        if n<0: bad(f,f'too many bonds on {a}: {l}')
        add({'H':n})
    if {e:v for e,v in tot.items() if v}!=atoms(p[2]): bad(f,f'the structure is {tot}, not {p[2]}: {l}')

# ---------- sums: %% a == b, with the functions of maths ----------
ENV={k:getattr(math,k) for k in 'sqrt pi log10 ceil floor comb hypot'.split()}|{'sin':lambda d:math.sin(math.radians(d)),'cos':lambda d:math.cos(math.radians(d)),'tan':lambda d:math.tan(math.radians(d)),'atan':lambda v:math.degrees(math.atan(v)),'sum':sum,'abs':abs,'round':round,'range':range,'len':len,'sorted':sorted,'max':max,'min':min,'__builtins__':{}}
def sums(f,l):
    for s in l.split(';'):
        s=s.strip()
        if not s: continue
        m=re.match(r'(.+?)\s*(==|~=)\s*(.+)$',s)
        if not m: bad(f,'not a check: '+s); continue
        try: a,b=eval(m[1],ENV),eval(m[3],ENV)
        except Exception as x: bad(f,f'{x} in {s}'); continue
        ok=(a==b or (isinstance(a,(int,float)) and isinstance(b,(int,float)) and abs(a-b)<=1e-6*max(1,abs(b)))) if m[2]=='==' else abs(a-b)<=max(.006*abs(b),.0051)
        if not ok: bad(f,f'{s} gives {a}')

def text_of(t):
    """the words a student reads, without checks, drawings and code"""
    t=re.sub(r'```.*?```','',t,flags=re.S); return '\n'.join(l for l in t.split('\n') if not re.match(r'\s*(%%|\{"type")',l))
KNOWN=('q','d')
def check(f,t,s,c):
    L=t.split('\n'); T=text_of(t); words=len(re.findall(r'\S+',T)); heads=[l[3:] for l in L if l.startswith('## ')]; defs=[l.split(' :: ')[0] for l in T.split('\n') if re.match(r'.{1,90}? :: ',l) and not re.match(r'(Q\d+:|[AES]:|[=~>!-])',l)]; qs=[int(m) for m in re.findall(r'^Q(\d+): ',t,re.M)]
    if not L[0]=='# '+c: bad(f,f'the first line should be “# {c}”')
    if not re.search(r'^> ',t,re.M): bad(f,'no start-here box (> …)')
    if len(heads)<3: bad(f,f'only {len(heads)} parts')
    if len(set(heads))!=len(heads): bad(f,'two parts have the same heading')
    if len(defs)<5: bad(f,f'only {len(defs)} key words (word :: meaning)')
    if len(set(defs))!=len(defs): bad(f,'the same key word twice: '+', '.join(sorted({d for d in defs if defs.count(d)>1})))
    if len(qs)<5: bad(f,f'only {len(qs)} questions')
    if len(re.findall(r'^A: ',t,re.M))<len(qs): bad(f,'a question without an answer')
    if words<480: bad(f,f'only {words} words')
    if not re.search(r'^(!! |= )',t,re.M): bad(f,'nothing to learn by heart (!! …)')
    for k,l in enumerate(L,1):
        if '—' in l or re.search(r'\s–\s|\w– ',l): bad(f,f'line {k}: a long dash')
        if re.search(r'\b(TODO|TBD|lorem|XXX)\b',l): bad(f,f'line {k}: not finished')
        if l.startswith('~ '): equation(f,l[2:])
        if l.startswith('%%') and not l.startswith('%% in:'): sums(f,l[2:])
        if re.match(r'(#[^# ]|##[^# ]|Q\d+ |Q: |E |A:\S|!!\S|=\S(?!>)|%% *$)',l) and not l.startswith('=>'): bad(f,f'line {k}: mark not written properly: {l[:40]}')
        if l.startswith('=> ') and ' | ' not in l: bad(f,f'line {k}: a flow needs steps with | between them')
        if l.startswith('>') and not re.match(r'>{1,2} ',l): bad(f,f'line {k}: {l[:30]}')
    inb=code=False
    for k,l in enumerate(L,1):  # a tip, a key word or a formula straight after an example or an answer would be swallowed by it
        if l.startswith('```'): code=not code
        elif code: continue
        elif not l.strip() or l.startswith('#'): inb=False
        elif re.match(r'(Q\d+|[AES]): ',l): inb=l[:3] if l[:3] in ('E: ','S: ') else True
        elif inb=='S: ' and not re.match(r'%%|\||\{',l): bad(f,f'line {k}: an empty line is missing after the example: {l[:40]}'); inb=False
        elif inb and re.match(r'(>> |!! |\^ |= |~ |=> |> |\S.{0,88}? :: )',l): bad(f,f'line {k}: an empty line is missing before this line: {l[:40]}'); inb=False
    n=0
    for k,l in enumerate(T.split('\n')):  # tables: a gap between two of them, and every row as wide as the first
        if not l.startswith('|'): n=0; continue
        n+=1; sep=bool(re.fullmatch(r'\|(\s*:?-+:?\s*\|)+\s*',l)); w=l.rstrip().count('|')
        if n==1: wide=w
        if sep!=(n==2): bad(f,'two tables without an empty line between them, or a table without its line of dashes: '+l[:50])
        if w!=wide: bad(f,'a row of a table has more or fewer cells than the first: '+l[:60])
    for m in re.finditer(r'```mol\n(.*?)```',t,re.S):
        for l in m[1].strip().split('\n'): structure(f,l)
    if t.count('```')%2: bad(f,'a block that is not closed')
    if '\\_' in t: bad(f,'a blank to fill in is five _ without a backslash')
    plain=re.sub(r'`[^`\n]*`','',T)
    for l in plain.split('\n'):
        if l.count('**')%2: bad(f,'a ** that is not closed: '+l[:60])
        if len(re.findall(r'(?<!\\)\$',l))%2: bad(f,'a $ that is not closed: '+l[:60])
        r=re.search(r'(?<![\w\\])[A-Za-z]{1,2}_[A-Za-z](?!\w)',re.sub(r'\$[^$]*\$|^\{"type".*','',l))
        if r: bad(f,f'write {r[0]} as maths, between $ signs: '+l[:60])
    for m in re.finditer(r'```(\w*)',t):
        if m[1] and m[1] not in ('java','out','draw','svg','graph','text','mol','lewis'): bad(f,'unknown block '+m[1])
    for m in re.finditer(r'^(\{"type".*)$',t,re.M):
        try: g=json.loads(m[1])
        except Exception as x: bad(f,f'figure: {x}'); continue
        if g['type']=='std' and not re.match(r'\n\^ A .*, B ',t[m.end():]): bad(f,'a diagram with letters needs the names under it: ^ A …, B …')
        if g['type']=='circuit':
            I=[y for x in g.get('items',[]) for y in (x['par'] if isinstance(x,dict) else [x])]
            if not I or any(y.split(':')[0] not in ('res','lamp','amm','volt','sw','fuse','rheo') for y in I) or set(g)-{'type','cell','r','items'}: bad(f,'a circuit needs "items" that figs.js can draw: '+m[1][:60])
    clean=lambda x:re.sub(r'\*\*|`','',x)
    return dict(words=words,heads=[clean(h) for h in heads],defs=[clean(d) for d in defs],q=len(qs),marks=sum(qs),f=len(re.findall(r'^= ',t,re.M)))

def main():
    a=[x for x in sys.argv[1:] if not x.startswith('-')]; only=a[0] if a else ''; S=syl(); files=json.loads((N/'files.json').read_text(encoding='utf-8')); freq=json.loads((N/'papers.json').read_text(encoding='utf-8')) if (N/'papers.json').exists() else {}
    IX={}; n=w=0; gone=[]
    for s,ch in S.items():
        d=slug(s); M=files.get(s,{}); rows=[]
        if only and only!=d: continue
        for c in ch:
            f=M.get(c) or slug(c); p=N/d/(f+'.md')
            if not f: bad(d,'no file name for '+c); continue
            if f in ('formulas','words'): bad(d,'this name is taken: '+f)
            if not p.exists(): gone.append(f'{d}/{f}.md'); continue
            t=p.read_text(encoding='utf-8').replace('\r\n','\n'); r=check(f'{d}/{f}.md',t,s,c); n+=1; w+=r['words']
            rows.append([c,f,hashlib.sha1(t.encode()).hexdigest()[:7],max(2,round(r['words']/170)),r['heads'],r['defs'],r['q'],r['f']]+([freq[s][c]] if c in freq.get(s,{}) else []))
        have={p.stem for p in (N/d).glob('*.md')} if (N/d).exists() else set(); extra=have-{r[1] for r in rows}
        if extra: bad(d,'files that belong to no chapter: '+', '.join(sorted(extra)))
        IX[s]={'dir':d,'ch':rows}
    if gone: bad('missing chapters',f'{len(gone)}: '+', '.join(gone[:6])+(' …' if len(gone)>6 else ''))
    print(f'{n} chapters, {w} words, {len(BAD)} problems'); [print(' ',b) for b in BAD]
    if only: return
    out='/* Made by tests/notes.py from the files in notes/. Do not edit it by hand. */\nwindow.NTX='+json.dumps(IX,ensure_ascii=False,separators=(',',':')).replace('"Physics":','\n"Physics":')+';\n'
    out=re.sub(r'\},("[^"]+":\{"dir")',r'},\n\1',out); p=N/'index.js'
    if '--check' in sys.argv:
        if not p.exists() or p.read_text(encoding='utf-8').replace('\r\n','\n')!=out: print('the list is old: run python tests/notes.py'); BAD.append('list')
    else: p.write_bytes(out.encode()); print('wrote notes/index.js,',len(out.encode())//1024,'KB')
if __name__=='__main__': main(); sys.exit(1 if BAD else 0)
