import sys, numpy as np, subprocess, wave
sys.path.insert(0,'/home/claude/claude/tools')
from musica_fundo import trilha
from scipy.signal import lfilter, butter
SR=48000; DUR=34.6
vo=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','vo.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(np.float64)
cut=int(22.727*SR); vo=np.concatenate([vo[:cut],np.zeros(int(0.5*SR)),vo[cut:]])
N=int(DUR*SR); v=np.zeros(N); v[:min(len(vo),N)]=vo[:N]
mus=trilha(DUR,sr=SR,mono=True,abertura_s=2.5,abertura_db=14)[:N]
m=np.zeros(N); m[:len(mus)]=mus
rng=np.random.default_rng(7); tt=np.arange(N)/SR
fx=np.zeros(N)
# muffled boom at the bang (low-passed noise + low thump), ~14 dB below voice peak
i=int(5.45*SR); L=int(0.9*SR); n=rng.standard_normal(L)
b,a=butter(2,180/(SR/2)); boom=lfilter(b,a,n)*np.exp(-np.arange(L)/(0.16*SR))
boom+= np.sin(2*np.pi*55*np.arange(L)/SR)*np.exp(-np.arange(L)/(0.12*SR))*0.6
boom=boom/np.max(np.abs(boom))
vp=np.percentile(np.abs(vo),99.5)
fx[i:i+L]+=boom*vp*10**(-14/20)*2.2
# soft whoosh when the dog runs
i=int(5.75*SR); L=int(0.5*SR); b,a=butter(2,[400/(SR/2),2500/(SR/2)],'band'); w=lfilter(b,a,rng.standard_normal(L))*np.sin(np.linspace(0,np.pi,L)); fx[i:i+L]+=w/np.max(np.abs(w))*vp*0.12
# ding on "1 ANO DEPOIS" and soft one on "1 ANO ANTES"
for tc,amp in ((22.73,0.2),(2.99,0.1)):
    i=int(tc*SR); L=int(0.7*SR); d=(np.sin(2*np.pi*1320*np.arange(L)/SR)+0.4*np.sin(2*np.pi*2640*np.arange(L)/SR))*np.exp(-np.arange(L)/(0.2*SR)); fx[i:i+L]+=d*vp*amp
# pops on labels (very soft), none after 28.9 ("ficou quietinho")
for tc in (7.0,7.34,7.68,20.61,21.31,22.01,15.0):
    i=int(tc*SR); L=int(0.05*SR); p=np.sin(2*np.pi*900*np.arange(L)/SR)*np.exp(-np.arange(L)/(0.012*SR)); fx[i:i+L]+=p*vp*0.08
out=v+m+fx
out=out/np.max(np.abs(out))*0.9
with wave.open('mix.wav','wb') as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((out*32767).astype(np.int16).tobytes())
print('ok', len(out)/SR)
