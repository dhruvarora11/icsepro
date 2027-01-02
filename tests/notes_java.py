"""Compiles and runs every Java program in notes/computer-applications with a real JDK, and compares what it prints
with the ```out block under it.

    python tests/notes_java.py            all chapters
    python tests/notes_java.py arrays     only chapters with this in the name

It needs a JDK: the one in BlueJ, JAVA_HOME or the PATH. Without one it says so and passes.
A ```java block without a class is put inside main() first. Keyboard input goes in a line `%% in: 5 7` under the block."""
import os, pathlib, re, shutil, subprocess, sys, tempfile
ROOT=pathlib.Path(__file__).resolve().parent.parent
RUN='''import java.io.*; import java.net.*; import java.nio.charset.*; import java.nio.file.*; import java.util.*; import javax.tools.*;
class Run { public static void main(String[] a) throws Exception {
  JavaCompiler c=ToolProvider.getSystemJavaCompiler(); PrintStream so=System.out; InputStream si=System.in;
  File[] ds=new File(a[0]).listFiles(File::isDirectory); Arrays.sort(ds);
  for(File d:ds){ StringWriter w=new StringWriter(); String src=new String(Files.readAllBytes(new File(d,"name.txt").toPath()),"UTF-8").trim(); String[] n=src.split(" ");
    StandardJavaFileManager fm=c.getStandardFileManager(null,null,StandardCharsets.UTF_8);
    boolean ok=c.getTask(w,fm,null,Arrays.asList("-d",d.getPath(),"-Xlint:-options"),null,fm.getJavaFileObjects(new File(d,n[0]+".java"))).call();
    String r=ok?"":"DOES NOT COMPILE\\n"+w;
    if(ok&&n.length>1){ ByteArrayOutputStream b=new ByteArrayOutputStream(); PrintStream p=new PrintStream(b,true,"UTF-8");
      try(URLClassLoader l=new URLClassLoader(new URL[]{d.toURI().toURL()},null)){ System.setOut(p); System.setIn(new FileInputStream(new File(d,"in.txt")));
        Class<?> k=Class.forName(n[1],true,l); java.lang.reflect.Method m=k.getDeclaredMethod("main",String[].class); m.setAccessible(true);
        final Throwable[] e={null}; Thread t=new Thread(()->{try{m.invoke(null,(Object)new String[0]);}catch(Throwable x){e[0]=x.getCause()==null?x:x.getCause();}}); t.setDaemon(true); t.start(); t.join(4000);
        if(t.isAlive())p.println("DOES NOT STOP"); if(e[0]!=null)p.println("STOPS WITH "+e[0]); }
      finally{System.setOut(so);System.setIn(si);} r=b.toString("UTF-8"); }
    Files.write(new File(d,"got.txt").toPath(),r.getBytes("UTF-8")); } } }'''
def jdk():
    for p in [os.environ.get('JAVA_HOME',''),r'C:\Program Files\BlueJ\jdk','/usr/lib/jvm/default-java']:
        q=pathlib.Path(p)/'bin'/('java.exe' if os.name=='nt' else 'java')
        if p and q.exists() and (q.parent/q.name.replace('java','javac')).exists(): return str(q)
    return shutil.which('java') if shutil.which('javac') else None
def blocks(only=''):
    for p in sorted((ROOT/'notes'/'computer-applications').glob('*.md')):
        if only in p.stem:
            for i,m in enumerate(re.finditer(r'```java\n(.*?)\n```\n?((?:%% in:[^\n]*\n?)?)((?:```out\n.*?\n```)?)',p.read_text(encoding='utf-8'),re.S),1): yield p.stem,i,m[1],m[2][6:].strip(),re.sub(r'^```out\n|\n```$','',m[3]) if m[3] else None
def main(only=''):
    j=jdk()
    if not j: print('no JDK here: the Java programs were not run'); return 0
    bad=[]; n=0; B=list(blocks(only))
    with tempfile.TemporaryDirectory() as t:
        t=pathlib.Path(t); (t/'Run.java').write_text(RUN,encoding='utf-8'); w=t/'w'; w.mkdir()
        for k,(f,i,src,inp,out) in enumerate(B):
            d=w/f'{k:03}'; d.mkdir(); wrap=not re.search(r'\bclass\s+\w+\s*\{',src)
            if wrap: src='import java.util.*;\nclass Zz { public static void main(String args[]) {\n'+src+'\n} }'
            pub=re.search(r'public\s+class\s+(\w+)',src); name=pub[1] if pub else re.search(r'\bclass\s+(\w+)\s*\{',src)[1]
            mc=''
            for c in re.finditer(r'\bclass\s+(\w+)\s*\{',src):
                if re.search(r'static\s+void\s+main\s*\(',src[c.end():]) : mc=c[1]
            (d/(name+'.java')).write_text(src,encoding='utf-8'); (d/'name.txt').write_text(name+(' '+mc if mc else ''),encoding='utf-8'); (d/'in.txt').write_text(inp.replace('\\n','\n')+'\n',encoding='utf-8')
        r=subprocess.run([j,str(t/'Run.java'),str(w)],capture_output=True,text=True,encoding='utf-8')
        if r.returncode: print(r.stderr[:2000]); return 1
        tidy=lambda s:'\n'.join(l.rstrip() for l in s.replace('\r','').strip('\n').split('\n'))
        for k,(f,i,src,inp,out) in enumerate(B):
            g=tidy((w/f'{k:03}'/'got.txt').read_text(encoding='utf-8')); n+=1
            if 'DOES NOT' in g or 'STOPS WITH' in g and not (out and 'Exception' in out): bad.append(f'{f} block {i}: {g[:500]}')
            elif out is not None and tidy(out)!=g: bad.append(f'{f} block {i}: prints\n{g}\n   but the page says\n{out}')
            elif out is None and g: bad.append(f'{f} block {i}: no output block; it prints\n{g}')
    print(f'{n} Java programs, {len(bad)} problems'); [print('  '+b) for b in bad]; return 1 if bad else 0
if __name__=='__main__': sys.exit(main(sys.argv[1] if len(sys.argv)>1 else ''))
