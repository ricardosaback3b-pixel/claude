import subprocess,time,os
from playwright.sync_api import sync_playwright
from cenas import C,FPS
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport=dict(width=900,height=1600)); g.set_default_timeout(600000)
    g.add_init_script("window.setInterval=()=>0"); g.on('pageerror',lambda e:print('ERRO',e,flush=True))
    g.goto('http://127.0.0.1:8123/#teste'); g.wait_for_function('window.teste'); g.add_script_tag(type='module',url='filme.js'); g.wait_for_function('window.filmePronto')
    for n,a,z in C:
        out=f'final/{n}.mp4'
        if os.path.exists(out): continue
        N=round(z*FPS)-round(a*FPS); t0=time.time()
        f=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',f'final/tmp_{n}.mp4'],stdin=subprocess.PIPE)
        for i in range(N):
            g.evaluate(f"filmar('{n}',{i/FPS},{z-a},{1/FPS},{20+a+i/FPS})"); f.stdin.write(g.screenshot(type='jpeg',quality=94))
            if i%24==0: print(n,i,N,round((time.time()-t0)/(i+1),2),flush=True)
        f.stdin.close(); assert f.wait()==0; os.rename(f'final/tmp_{n}.mp4',out)
    b.close(); print('FIM',flush=True)
