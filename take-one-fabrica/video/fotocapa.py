import subprocess
from playwright.sync_api import sync_playwright
# giro da ave, inclinação, fase, posição da câmera relativa, para onde olha
O=[(2.5,.22,.30,(.25,-.12,1.55)),(1.9,.30,.05,(-.1,.10,1.6)),(-2.3,-.28,.28,(0,.0,1.6)),(1.25,.38,.32,(0,.18,1.6))]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport=dict(width=1080,height=1920)); g.set_default_timeout(150000)
    g.add_init_script("window.setInterval=()=>0"); g.on('pageerror',lambda e:print('ERRO',e))
    s=open('site/filme.js').read().replace("let atual;","window.capa=(gi,ro,fa,c)=>{aves.forEach(a=>a.visible=false);const p=V(-18,27,70);ave(0,p,gi,ro,.05,fa,.75);lente(56,.4);cam.position.set(p.x+c[0],p.y+c[1],p.z+c[2]);cam.lookAt(p.x+c[0]*.2+.02,p.y+.10,p.z);U.passo(.01,31);comp.render()};\nlet atual;"); open('site/filmecapa.js','w').write(s)
    g.goto('http://127.0.0.1:8123/#teste'); g.wait_for_function('window.teste'); g.add_script_tag(type='module',url='filmecapa.js'); g.wait_for_function('window.filmePronto')
    g.evaluate("filmar('fim',1,13,.03,30)")
    for i,(a,r,f,c) in enumerate(O): g.evaluate(f"capa({a},{r},{f},{list(c)})"); g.screenshot(path=f'k{i}.png')
    b.close()
subprocess.run('ffmpeg -y -v error -i k0.png -i k1.png -i k2.png -i k3.png -filter_complex [0][1][2][3]hstack=4,scale=1800:-1 k.jpg'.split())
