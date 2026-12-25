import json, time, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
LOG=[]
class H(BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def cors(self):
        self.send_header('access-control-allow-origin','*'); self.send_header('access-control-allow-headers','*'); self.send_header('access-control-allow-methods','*')
    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()
    def do_POST(self):
        n=int(self.headers.get('content-length') or 0); body=self.rfile.read(n)
        scn=(self.headers.get('x-goog-api-key') or '').replace('AQ.','')
        path=self.path; model=path.split('/models/')[1].split(':')[0]; stream='streamGenerateContent' in path
        first = model=='gemini-3.8-flash'
        LOG.append((scn,model,stream,time.time()))
        def sse(parts):
            self.send_response(200); self.cors(); self.send_header('content-type','text/event-stream'); self.end_headers()
            for tx in parts:
                self.wfile.write(('data: '+json.dumps({'candidates':[{'content':{'parts':[{'text':tx}]}}]})+'\r\n\r\n').encode()); self.wfile.flush(); time.sleep(0.05)
        def js(tx):
            b=json.dumps({'candidates':[{'content':{'parts':[{'text':tx}]}}]}).encode()
            self.send_response(200); self.cors(); self.send_header('content-type','application/json'); self.send_header('content-length',str(len(b))); self.end_headers(); self.wfile.write(b)
        def hang():
            time.sleep(60)
        try:
            if scn=='ok': (sse(['Hello ','from ',model]) if stream else js('Hello from '+model))
            elif scn=='hang1':
                if first: hang()
                else: (sse(['Hello ','from ',model]) if stream else js('Hello from '+model))
            elif scn=='hangall': hang()
            elif scn=='hang36':
                if model=='gemini-3.6-flash': hang()
                else: (sse(['Hello ','from ',model]) if stream else js('Hello from '+model))
            elif scn=='stall':
                if first:
                    self.send_response(200); self.cors(); self.send_header('content-type','text/event-stream'); self.end_headers()
                    for tx in ['PART1 ','PART2 ']:
                        self.wfile.write(('data: '+json.dumps({'candidates':[{'content':{'parts':[{'text':tx}]}}]})+'\r\n\r\n').encode()); self.wfile.flush()
                    time.sleep(60)
                else: sse(['x'])
            elif scn=='five03':
                if first:
                    self.send_response(503); self.cors(); self.send_header('content-type','application/json'); self.end_headers(); self.wfile.write(b'{}')
                else: (sse(['Hello ','from ',model]) if stream else js('Hello from '+model))
            elif scn=='hangjson':   # non-stream: headers sent, body never finishes
                if first and not stream:
                    self.send_response(200); self.cors(); self.send_header('content-type','application/json'); self.send_header('content-length','500'); self.end_headers(); self.wfile.write(b'{"cand'); self.wfile.flush(); time.sleep(60)
                else: (sse(['ok ',model]) if stream else js('JSON from '+model))
            else: js('?')
        except (BrokenPipeError,ConnectionResetError): pass
class S(ThreadingHTTPServer): daemon_threads=True
S(('127.0.0.1',8777),H).serve_forever()
