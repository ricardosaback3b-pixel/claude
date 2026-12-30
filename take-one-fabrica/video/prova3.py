import subprocess
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport=dict(width=450,height=800)); g.set_default_timeout(150000)
    g.add_init_script("window.setInterval=()=>0"); g.on('pageerror',lambda e:print('ERRO',e))
    g.goto('http://127.0.0.1:8123/#teste'); g.wait_for_function('window.teste'); g.add_script_tag(type='module',url='filme.js'); g.wait_for_function('window.filmePronto')
    fs=[]; 
    def f(): n=f'q{len(fs)}.jpg'; g.screenshot(path=n,type='jpeg',quality=92); fs.append(n)
    for n,s,d,t in [('perto',.4,2,20),('atras',3,4.5,25),('rasante',1.5,2,27),('passeio',2,6.35,38),('visor',2.5,3.9,44),('fim',1.5,9.6,48)]: g.evaluate(f"filmar('{n}',{s},{d},.04,{t})"); f()
    for k in range(59):
        g.evaluate(f"filmar('luz',{k/8},7.25,.125,{28+k/8})")
        if k in(30,58): f()
    b.close()
subprocess.run(['ffmpeg','-y','-v','error']+sum([['-i',x] for x in fs],[])+['-filter_complex',f'hstack={len(fs)}','prova.jpg'])
