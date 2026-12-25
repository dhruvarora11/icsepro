import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__)); ROOT=_os.path.dirname(HERE)

import http.server,socketserver,os
os.chdir(ROOT)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
socketserver.TCPServer(("",8766),H).serve_forever()
