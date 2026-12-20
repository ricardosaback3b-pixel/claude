import sys, numpy as np, subprocess, wave
sys.path.insert(0,'/home/claude/claude/tools')
from musica_fundo import trilha
SR=48000; DUR=34.8
vo=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','vo.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(np.float64)
cut=int(15.85*SR); vo=np.concatenate([vo[:cut],np.zeros(int(0.6*SR)),vo[cut:]])
N=int(DUR*SR); v=np.zeros(N); v[:len(vo)]=vo[:N]
mus=trilha(DUR,sr=SR,mono=True,abertura_s=2.5,abertura_db=14)[:N]
m=np.zeros(N); m[:len(mus)]=mus
rng=np.random.default_rng(1); n=rng.standard_normal(N)
from scipy.signal import lfilter, butter
b,a=butter(2,600/(SR/2)); w=lfilter(b,a,n); tt=np.arange(N)/SR
w*= (0.55+0.45*np.sin(2*np.pi*tt/5.7)**2); w=w/np.max(np.abs(w))*0.035
for tc in (12.12,23.55):
    i=int(tc*SR); L=int(0.03*SR); k=np.exp(-np.arange(L)/200)*rng.standard_normal(L)*0.25; v[i:i+L]+=k
# whoosh/ding on card
i=int(16.1*SR); L=int(0.6*SR); d=np.sin(2*np.pi*1320*np.arange(L)/SR)*np.exp(-np.arange(L)/(0.18*SR))*0.18; v[i:i+L]+=d
out=v+m+w
out=out/np.max(np.abs(out))*0.9
with wave.open('mix.wav','wb') as f:
    f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((out*32767).astype(np.int16).tobytes())
