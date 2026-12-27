# python3 render.py fotos | video   (abre a cena no Chrome e fotografa quadro a quadro)
import sys,os,subprocess,threading,http.server,functools
from multiprocessing import Process
from playwright.sync_api import sync_playwright
KIT=os.path.abspath('../../../skills/low-poly/kit')
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s,p):
        p=p.split('?')[0]; return KIT+p[4:] if p.startswith('/kit/') else os.path.join(os.getcwd(),p.lstrip('/'))
    def log_message(s,*a): pass
def abrir(pw,port):
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=b.new_page(viewport={'width':1080,'height':1920}); pg.on('console',lambda m:print('JS',m.text[:300]) if m.type=='error' else 0); pg.on('pageerror',lambda e:print('ERRO',e))
    pg.goto(f'http://127.0.0.1:{port}/cena.html'); pg.wait_for_function('window.READY',timeout=60000); return pg
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=s.serve_forever,daemon=True).start(); return s.server_port
def parte(k,n):
    with sync_playwright() as pw:
        pg=abrir(pw,serve()); tot=round(pg.evaluate('FULL')*30)
        for f in range(tot*k//n,tot*(k+1)//n):
            pg.evaluate(f'renderAt({f/30})'); pg.screenshot(path=f'/tmp/fr/{f:05d}.jpg',type='jpeg',quality=95)
if __name__=='__main__':
    os.makedirs('/tmp/fr',exist_ok=True)
    if sys.argv[1]=='fotos':
        with sync_playwright() as pw:
            pg=abrir(pw,serve()); S=sorted(pg.evaluate('S').items(),key=lambda x:x[1]); F=pg.evaluate('FULL'); print(S,F); fs=[]
            for i,(n,a) in enumerate(S):
                b=S[i+1][1] if i+1<len(S) else F
                for q in (.2,.8):
                    t=a+(b-a)*q; pg.evaluate(f'renderAt({t})'); p=f'/tmp/fr/s{len(fs):02d}.jpg'; pg.screenshot(path=p,type='jpeg',quality=90); fs.append(p)
            for z in range(0,len(fs),12):
                subprocess.run(['ffmpeg','-v','error','-y','-start_number',str(z),'-i','/tmp/fr/s%02d.jpg','-vf','scale=390:-1,tile=6x2','-frames:v','1',f'/tmp/q/n{z//12}.jpg'],check=True)
    else:
        ps=[Process(target=parte,args=(k,2)) for k in range(2)]; [p.start() for p in ps]; [p.join() for p in ps]
