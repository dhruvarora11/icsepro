"""Runs the browser tests side by side, on Windows, Mac or Linux.

    python run.py               every test
    python run.py t2 s0_home    only these

Each test gets its own copy of the site server and of the fake AI servers, on free ports, so tests never disturb each other.
Set ICSE_ROOT to test another copy of the site. Everything a test prints is kept in log.txt next to its pictures, in ICSE_OUT (default: a temporary folder).
"""
import concurrent.futures as cf, functools, glob, http.server, json, os, re, shutil, socket, subprocess, sys, tempfile, threading, time
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('ICSE_ROOT') or os.path.dirname(HERE)
OUT = os.environ.get('ICSE_OUT') or os.path.join(tempfile.gettempdir(), 'icse-tests')


def chrome():
    spots = [os.environ.get('CHROME'), '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
             r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
             os.path.expandvars(r'%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe'), shutil.which('chromium') or '']
    for s in spots:
        if s and os.path.exists(s):
            return s
    sys.exit('Google Chrome was not found. Set CHROME to its full path.')


def cpus():
    """how many processors this run may use, which can be fewer than the computer has"""
    if hasattr(os, 'sched_getaffinity'): return len(os.sched_getaffinity(0)) or 1
    try:
        import ctypes; k = ctypes.windll.kernel32; a, b = ctypes.c_size_t(), ctypes.c_size_t(); k.GetCurrentProcess.restype = ctypes.c_void_p
        if k.GetProcessAffinityMask(ctypes.c_void_p(k.GetCurrentProcess()), ctypes.byref(a), ctypes.byref(b)): return bin(a.value).count('1') or 1
    except Exception: pass
    return os.cpu_count() or 4


def free():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); n = s.getsockname()[1]; s.close(); return n


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True; request_queue_size = 256  # many browsers knock at once
    def handle_error(self, *a): pass


def serve(port):
    srv = Server(('127.0.0.1', port), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()


def fit(src, ports, out):
    """The older tests name Linux paths and fixed ports. Swap them for the ones in use.
    Their browsers also must not find the real servers: a save sent while a page closes slips past page.route."""
    src = src.replace("args=['--no-sandbox'", "args=['--no-sandbox','--host-resolver-rules=MAP *.supabase.co ~NOTFOUND, MAP *.googleapis.com ~NOTFOUND'")
    for a, b in ports.items():
        src = src.replace(str(a), str(b))
    return src.replace('/usr/bin/google-chrome', chrome().replace('\\', '/')).replace('/tmp/', out.replace('\\', '/') + '/')


def one(name):
    path = os.path.join(HERE, name + '.py')
    raw = open(path, encoding='utf8').read()
    out = os.path.join(OUT, name); os.makedirs(out, exist_ok=True)
    ports = {8766: free()}
    serve(ports[8766])
    for fake, old in (('gem.py', 8777), ('gem2.py', 8778)):
        if str(old) in raw:
            ports[old] = free()
            code = fit(open(os.path.join(HERE, fake), encoding='utf8').read(), {old: ports[old]}, out)
            threading.Thread(target=lambda c=code: exec(compile(c, fake, 'exec'), {'__name__': 'fake'}), daemon=True).start()
    time.sleep(.4)
    os.environ.update(ICSE_BASE=f'http://127.0.0.1:{ports[8766]}/', ICSE_CHROME=chrome(), ICSE_SHOTS=out.replace('\\', '/') + '/')  # for kit.py
    sys.argv = [path]; sys.path.insert(0, HERE)
    exec(compile(fit(raw, ports, out), path, 'exec'), {'__name__': '__main__', '__file__': path})


def spawn(name):
    t = time.time()
    os.makedirs(os.path.join(OUT, name), exist_ok=True)
    try:
        r = subprocess.run([sys.executable, os.path.abspath(__file__), '--one', name], capture_output=True, timeout=1500,
                           env={**os.environ, 'PYTHONIOENCODING': 'utf8', 'PYTHONUTF8': '1'})
        txt, code = (r.stdout + r.stderr).decode('utf8', 'replace'), r.returncode
    except subprocess.TimeoutExpired as e:
        txt, code = ((e.stdout or b'') + b'\nTIMED OUT').decode('utf8', 'replace'), 1
    with open(os.path.join(OUT, name, 'log.txt'), 'w', encoding='utf8') as f:
        f.write(txt)
    return name, code, txt, time.time() - t


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8', errors='replace')
    a = sys.argv[1:]
    if a[:1] == ['--one']:
        one(a[1]); sys.stdout.flush(); os._exit(0)
    names = [os.path.splitext(os.path.basename(x))[0] for x in a] or sorted(
        os.path.basename(f)[:-3] for f in glob.glob(os.path.join(HERE, '*.py')) if re.match(r'(t\d*|s\d.*)\.py$', os.path.basename(f)))
    # start the slowest ones first, going by how long each took last time, so the whole run ends sooner
    try: took = json.load(open(os.path.join(OUT, 'times.json')))
    except Exception: took = {}
    names.sort(key=lambda x: -took.get(x, 999))
    import pics; pics.make(HERE)  # some tests hand in photos
    bad = 0; said = []; c = cpus(); n = int(os.environ.get('ICSE_JOBS') or max(1, min(6, c // 2)))
    os.environ.setdefault('ICSE_MANY', '4' if c > 3 else '2')  # browsers open at once in one test: a small computer gets fewer, so that none has to wait too long
    with cf.ThreadPoolExecutor(n) as ex:
        for job in cf.as_completed([ex.submit(spawn, n) for n in names]):
            name, code, txt, sec = job.result(); took[name] = round(sec)
            ok = len(re.findall(r'^PASS ', txt, re.M)); fails = re.findall(r'^FAIL .*', txt, re.M); crash = code != 0 or 'TIMED OUT' in txt
            bad += len(fails) + crash
            print(f'{name:14} {ok:3} passed  {len(fails):2} failed  {"CRASHED  " if crash else ""}{sec:.0f}s', flush=True)
            for f in fails: print('    ' + f[:400]); said.append(name + ': ' + f[:300])
            if crash: print('    ' + '\n    '.join(txt.strip().splitlines()[-6:])); said.append(name + ' crashed: ' + ' | '.join(txt.strip().splitlines()[-6:])[:600])
            if not ok and not fails and not crash: print('    (no checks; output) ' + txt.strip()[-600:].replace('\n', '\n    '))
    json.dump(took, open(os.path.join(OUT, 'times.json'), 'w'))
    if said and os.environ.get('GITHUB_ACTIONS'): print('::error title=Failed checks::' + '%0A'.join(said).replace('\r', ' ').replace('\n', '%0A'))  # shown on the page of the run
    print('ALL GOOD' if not bad else f'{bad} PROBLEM(S)'); sys.exit(1 if bad else 0)
