import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;D=39.0;N=int(SR*D);r=np.random.default_rng(4);t=np.arange(N)/SR
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x); lp=lambda x,a:sosfilt(butter(2,a,fs=SR,output='sos'),x)
def rev(x,s=2.2,m=.3):
    n=int(SR*s);o=[]
    for c in range(2): ir=r.normal(size=n)*np.exp(-np.arange(n)/SR*6.9/s); ir=lp(ir,5000); ir/=np.sqrt((ir**2).sum()); o.append(fftconvolve(x if x.ndim==1 else x[:,c],ir)[:len(x)])
    d=np.stack([x,x],1) if x.ndim==1 else x; return d*(1-m)+np.stack(o,1)*m
# mar: ondas que sobem, quebram e recuam
mar=np.zeros((N,2))
for c in range(2): mar[:,c]+=lp(r.normal(size=N),380)*.55
q=-2.0
while q<D:
    a=max(0,int(q*SR)); L=int(SR*6); k=np.arange(L)/SR; env=np.where(k<1.6,(k/1.6)**2.4,np.exp(-(k-1.6)/1.5)); n=r.normal(size=(L,2)); w=np.stack([bp(n[:,i],300,3800) for i in(0,1)],1)*env[:,None]; w+=np.stack([bp(n[:,i],2500,9000) for i in(0,1)],1)*(np.where(k<1.5,0,np.exp(-(k-1.5)/2))[:,None]*.35)
    pan=r.uniform(.35,.65); w*=np.array([1-pan,pan])*2*r.uniform(.6,1); s=int(q*SR); i0=max(0,-s); e=min(L,N-s); 
    if e>i0: mar[s+i0:s+e]+=w[i0:e]
    q+=r.uniform(3.2,4.8)
mar/=np.abs(mar).max()
# gaivota: notas descendentes com harmônicos e formantes
def grito(f0,d):
    n=int(SR*d);u=np.arange(n)/n; f=f0*(1+.22*np.sin(np.pi*np.minimum(1,u*2.2)))*(1-.24*u); ph=2*np.pi*np.cumsum(f*(1+.012*np.sin(2*np.pi*38*u*d)))/SR; x=sum(np.sin(h*ph)*np.exp(-((h*f0-2600)/1700)**2)*(1 if h>1 else .5) for h in range(1,8)); return x*np.minimum(1,u*14)*(1-u)**.8+bp(r.normal(size=n),1800,5000)*.05*(1-u)
av=np.zeros((N,2))
for q,f0,n,g,p in [(.25,880,3,1,.4),(4.3,960,2,.35,.8),(7.0,820,3,.6,.25),(26.3,900,3,.55,.6),(37.2,860,4,.7,.45)]:
    for i in range(n):
        x=grito(f0*r.uniform(.96,1.05),r.uniform(.22,.34))*g*(1-.13*i); s=int((q+i*.42)*SR); x=x[:max(0,N-s)]; av[s:s+len(x)]+=x[:,None]*np.array([1-p,p])
av=rev(av,1.6,.45); av/=np.abs(av).max()
# música: acordes suaves e sininhos, original
H=lambda m:440*2**((m-69)/12)
mus=np.zeros((N,2)); P=9.75
for i,ac in enumerate([[50,57,62,66,69],[47,54,62,66,71],[43,55,59,62,66],[45,57,61,64,71]]):
    s=int(i*P*SR); L=min(N-s,int((P+2.5)*SR)); k=np.arange(L)/SR; env=np.minimum(1,k/2.2)*np.minimum(1,np.maximum(0,(P+2.5-k)/2.5))
    for m in ac:
        for c,dt in((0,.997),(1,1.003)): f=H(m)*dt; mus[s:s+L,c]+=env*(np.sin(2*np.pi*f*k)+.32*np.sin(4*np.pi*f*k)+.10*np.sin(6*np.pi*f*k))*.14*(1+.15*np.sin(2*np.pi*.21*k+m))
    esc=[ac[2]+12,ac[3]+12,ac[4]+12,ac[3]+12,ac[4]+12,ac[2]+24,ac[4]+12,ac[3]+12]
    for j,m in enumerate(esc):
        a=int((i*P+j*P/8)*SR); 
        if a>=N or (i==0 and j<2): continue
        k=np.arange(min(N-a,int(SR*2.4)))/SR; b=(np.sin(2*np.pi*H(m)*k)+.35*np.sin(2*np.pi*H(m)*3.01*k)*np.exp(-k*6))*np.exp(-k*2.3)*np.minimum(1,k/.006)*.20; p=.3+.4*(j%2); mus[a:a+len(k)]+=b[:,None]*np.array([1-p,p])
mus=rev(mus,2.8,.35); mus/=np.abs(mus).max()
fx=np.zeros(N); 
def bip(q,f,d=.09,g=.3): a=int(q*SR);k=np.arange(int(SR*d))/SR; fx[a:a+len(k)]+=np.sin(2*np.pi*f*k)*g*np.minimum(1,k/.004)*np.minimum(1,(d-k)/.02)
bip(18.05,1250);bip(18.2,1650,.12)
a=int(26.2*SR);k=np.arange(int(SR*2.5))/SR; fx[a:a+len(k)]+=(np.sin(2*np.pi*(46+30*np.exp(-k*7))*k)*np.exp(-k*2.0))*.55
voz,_=sf.read('voz/voz.wav'); voz=np.pad(voz,(0,max(0,N-len(voz))))[:N]; voz/=np.abs(voz).max()
env=np.maximum(lp(np.abs(voz),3),0); duck=1-.45*np.clip(env/.08,0,1)
noite=np.interp(t,[0,10,13,15.7,15.9],[1,1,.55,.45,1]); fim=np.minimum(1,(D-t)/1.2)*np.minimum(1,t/.05)
mix=voz[:,None]*.80+(mar*.20*noite[:,None]+av*.20+mus*.20)*duck[:,None]+fx[:,None]*.5
sf.write('mix.wav',mix*fim[:,None],SR)
