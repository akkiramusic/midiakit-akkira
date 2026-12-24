"""Servidor local com Range (vídeo) e fila maior. Rode na raiz do site -> http://localhost:4194"""
import os,re
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
class H(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        m=re.match(r'bytes=(\d+)-(\d*)',self.headers.get('Range','')); p=self.translate_path(self.path)
        if not m or not os.path.isfile(p): return super().do_GET()
        n=os.path.getsize(p); a=int(m[1]); b=min(int(m[2] or n-1),n-1)
        if a>=n: self.send_error(416); return
        self.send_response(206); self.send_header('Content-Type',self.guess_type(p)); self.send_header('Accept-Ranges','bytes'); self.send_header('Content-Range',f'bytes {a}-{b}/{n}'); self.send_header('Content-Length',str(b-a+1)); self.end_headers()
        with open(p,'rb') as f:
            f.seek(a)
            try: self.wfile.write(f.read(b-a+1))
            except OSError: pass
class S(ThreadingHTTPServer): request_queue_size=128; daemon_threads=True
print('Abra http://localhost:4194 (Ctrl+C fecha)'); os.chdir(Path(__file__).resolve().parents[4]); S(('127.0.0.1',4194),H).serve_forever()
