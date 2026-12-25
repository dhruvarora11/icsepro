import json, time, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
LOG=[]; CNT={}
SHORT={'3.6':'gemini-3.6-flash','3.8':'gemini-3.8-flash','3.5':'gemini-3.5-flash-lite','3.1':'gemini-3.1-flash-lite','3p':'gemini-3-flash-preview','2.5':'gemini-2.5-flash'}
def spec_for(key,model):
    spec=key.replace('AQ.','',1); d={}
    for part in spec.split(','):
        if '=' in part:
            k,v=part.split('=',1); d[SHORT.get(k,k)]=v
    return d.get(model, d.get('default','ok'))
class H(BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def cors(self):
        self.send_header('access-control-allow-origin','*'); self.send_header('access-control-allow-headers','*'); self.send_header('access-control-allow-methods','*')
    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()
    def do_GET(self):
        u=urlparse(self.path)
        if u.path=='/_log':
            b=json.dumps(LOG).encode()
        elif u.path=='/_reset':
            LOG.clear(); CNT.clear(); b=b'[]'
        else:
            b=b'{}'
        self.send_response(200); self.cors(); self.send_header('content-type','application/json'); self.send_header('content-length',str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        n=int(self.headers.get('content-length') or 0); body=self.rfile.read(n).decode('utf-8','ignore')
        key=self.headers.get('x-goog-api-key') or ''
        path=self.path; model=path.split('/models/')[1].split(':')[0]; stream='streamGenerateContent' in path
        lvl=None
        try:
            gc=json.loads(body).get('generationConfig',{}); lvl=(gc.get('thinkingConfig') or {}).get('thinkingLevel'); mo=gc.get('maxOutputTokens')
        except Exception: mo=None
        mimes=[]
        try:
            for c in json.loads(body).get('contents',[]):
                for pt in c.get('parts',[]):
                    d=pt.get('inline_data') or pt.get('inlineData')
                    if d: mimes.append([d.get('mime_type') or d.get('mimeType'),len(d.get('data',''))])
        except Exception: pass
        LOG.append(dict(key=key,model=model,stream=stream,t=time.time(),lvl=lvl,mo=mo,mimes=mimes))
        beh=spec_for(key,model)
        def sse(parts,delay=0.03):
            self.send_response(200); self.cors(); self.send_header('content-type','text/event-stream'); self.end_headers()
            for tx in parts:
                self.wfile.write(('data: '+json.dumps({'candidates':[{'content':{'parts':[{'text':tx}]}}]})+'\r\n\r\n').encode()); self.wfile.flush(); time.sleep(delay)
        def err(code,msg='x'):
            b=json.dumps({'error':{'code':code,'message':msg}}).encode()
            self.send_response(code); self.cors(); self.send_header('content-type','application/json'); self.send_header('content-length',str(len(b))); self.end_headers(); self.wfile.write(b)
        ok=lambda: sse(['Hello ','from ',model])
        try:
            if beh=='ok': ok()
            elif beh=='503': err(503,'The model is overloaded')
            elif beh=='429': err(429,'quota')
            elif beh=='404': err(404,'models/x is not found')
            elif beh=='badkey': err(400,'API key not valid. Please pass a valid API key.')
            elif beh=='hang': time.sleep(60)
            elif beh.startswith('slow'): time.sleep(float(beh[4:])); ok()
            elif beh.startswith('fail'):
                k=(key,model); CNT[k]=CNT.get(k,0)+1
                if CNT[k]<=int(beh[4:]): err(503,'The model is overloaded')
                else: ok()
            elif beh=='think400':
                if lvl=='minimal': err(400,'Thinking level minimal is not supported for this model')
                else: ok()
            elif beh=='stall':
                self.send_response(200); self.cors(); self.send_header('content-type','text/event-stream'); self.end_headers()
                for tx in ['PART1 ','PART2 ']:
                    self.wfile.write(('data: '+json.dumps({'candidates':[{'content':{'parts':[{'text':tx}]}}]})+'\r\n\r\n').encode()); self.wfile.flush()
                time.sleep(60)
            else: ok()
        except (BrokenPipeError,ConnectionResetError): pass
class S(ThreadingHTTPServer): daemon_threads=True
S(('127.0.0.1',8778),H).serve_forever()
