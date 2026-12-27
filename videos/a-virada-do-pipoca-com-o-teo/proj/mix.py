import sys,json,subprocess,wave,numpy as np
sys.path.insert(0,'../../../tools')
from musica_fundo import trilha
from scipy.signal import lfilter,butter
SR=48000; L=json.load(open('linhas_tempo.json')); DUR=round(L[-1]['e']+1.6,2); N=int(DUR*SR)
vo=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','vo.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float)
v=np.zeros(N); v[:min(N,len(vo))]=vo[:N]; m=np.zeros(N); mus=trilha(DUR,sr=SR,mono=True,abertura_s=2.5,abertura_db=14)[:N]; m[:len(mus)]=mus
rng=np.random.default_rng(7); fx=np.zeros(N); vp=np.percentile(np.abs(vo),99.5)
def poe(t,x,amp): i=int(t*SR); x=x[:N-i]; fx[i:i+len(x)]+=x/np.max(np.abs(x))*vp*amp
s=lambda k:L[k]['s']; tb=s(1)+(s(2)-s(1))*.80
n=np.arange(int(.9*SR)); b,a=butter(2,180/(SR/2)); poe(tb,lfilter(b,a,rng.standard_normal(len(n)))*np.exp(-n/(.16*SR))+np.sin(2*np.pi*55*n/SR)*np.exp(-n/(.12*SR))*.02,.45)
n=np.arange(int(.5*SR)); b,a=butter(2,[400/(SR/2),2500/(SR/2)],'band'); poe(tb+.25,lfilter(b,a,rng.standard_normal(len(n)))*np.sin(np.linspace(0,np.pi,len(n))),.12)
def tom(t,f,d,amp): n=np.arange(int(d*3.5*SR)); poe(t,(np.sin(2*np.pi*f*n/SR)+.4*np.sin(4*np.pi*f*n/SR))*np.exp(-n/(d*SR)),amp)
tom(s(1)-.02,1320,.2,.1); tom(L[8]['e']+.12,1320,.2,.2); tom(s(7)+.9,1760,.15,.12)
p1=s(8)-.1; pd=(L[8]['e']+.12-p1)/3
for k in range(3): # toque na porta
    for q in (0,.12): n=np.arange(int(.08*SR)); poe(p1+k*pd+q,np.sin(2*np.pi*190*n/SR)*np.exp(-n/(.015*SR)),.22)
for k in range(3): tom(s(3)-.05+k*(s(4)-s(3))/3,900,.012,.08)
o=v+m+fx; o=o/np.max(np.abs(o))*.9
with wave.open('mix.wav','wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((o*32767).astype(np.int16).tobytes())
print(DUR)
