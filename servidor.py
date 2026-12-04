from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import socket, os, sys
os.chdir(Path(__file__).resolve().parent)
port=8765
try:
    with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s:
        s.connect(('192.0.2.1',80)); ip=s.getsockname()[0]
except OSError:
    ip=socket.gethostbyname(socket.gethostname())
class Handler(SimpleHTTPRequestHandler):
    def list_directory(self,path):
        self.send_error(403,'Directory listing disabled'); return None
try:
    server=ThreadingHTTPServer(('0.0.0.0',port),Handler)
except OSError as e:
    print('Nao foi possivel abrir a porta',port,':',e);sys.exit(1)
print('\nXODO STUDIO 3D V10 MOBILE\n')
print('Computador: http://localhost:%s/index.html'%port)
print('Celular na mesma rede Wi-Fi: http://%s:%s/index.html'%(ip,port))
print('Use apenas uma rede privada de confianca. Deixe esta janela aberta. Ctrl+C encerra.\n',flush=True)
try: server.serve_forever()
except KeyboardInterrupt: pass
finally: server.server_close()
