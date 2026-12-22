# Versão EDIT (dono 22/12/2026): cortada p/ ~70 s, música tensa original (sem samples) e tela pulsando na batida.
import numpy as np, json, wave, os, sys, math, subprocess
from scipy.signal import butter, lfilter, resample_poly, fftconvolve
D=os.path.dirname(os.path.abspath(__file__)); SR=48000; V=1.07; BPM=124; B=60/BPM
src=open(f'{D}/som.py').read().replace("sys.path.insert(0, '/home/claude/claude/tools')","pass").replace('from musica_fundo import trilha','')
exec(src[:src.index('sfx = np.zeros(N)')].replace('os.path.dirname(os.path.abspath(__file__))','D'))
CORTA={2,3,5,16,17,18,31,33,40,41}
E=L+[TOT]
segs=[];f=0.0
for i in range(len(L)):
    if i in CORTA: continue
    a=0.0 if i==0 else E[i]; b=E[i+1]
    if segs and abs(segs[-1][1]-a)<1e-6: segs[-1][1]=b
    else: segs.append([a,b])
segs[-1][1]=TOT-0.21; segs.append([TOT-0.2,TOT+1.0])
out=[]
for a,b in segs: out.append({'a':round(a,4),'b':round(b,4),'f':round(f,4)}); f+=(b-a)/V
FIM=math.ceil(f*30)/30; N=int(FIM*SR)
def M(t):
    for s in out:
        if s['a']-1e-6<=t<s['b']: return s['f']+(t-s['a'])/V
    return None
# ---- voz
w=wave.open(f'{D}/voice.wav'); v0=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
v0=np.pad(resample_poly(v0,320,147),(0,SR*4)); voz=np.zeros(N+SR)
for k,s in enumerate(out[:-1]):
    x=v0[int(s['a']*SR):int(s['b']*SR)]; wrf('/tmp/s.wav',x)
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/s.wav','-af',f'atempo={V}','-ar',str(SR),'/tmp/s2.wav'],check=True)
    put(voz,rdf('/tmp/s2.wav'),s['f'])
voz=voz[:N]
# ---- efeitos
sfx=np.zeros(N)
def fx(x,t,g=1.0):
    m=M(t)
    if m is not None: put(sfx,x,m,g)
body=src[src.index('sfx = np.zeros(N)')+len('sfx = np.zeros(N)'):src.index('# voz')].replace('put(sfx, ','fx(')
exec(body)
# ---- música
mus=np.zeros(N+SR*3); rev=np.zeros(N+SR*3)
def nota(m): return 440*2**((m-69)/12)
def kick():
    n=int(.32*SR);t=np.arange(n)/SR;fr=48+150*np.exp(-t*38)
    return np.tanh(2.6*np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t/.13))*.95
def clap():
    n=int(.25*SR);x=bp(rng.standard_normal(n),900,6000);e=np.zeros(n)
    for d in(0,.011,.023): i=int(d*SR); e[i:]+=np.exp(-np.arange(n-i)/SR/(.05 if d==.023 else .006))
    return x*e*.55
def hat(o=False):
    n=int((.16 if o else .045)*SR);return hp(rng.standard_normal(n),7500)*np.exp(-np.arange(n)/SR/(.06 if o else .012))*.3
def bell(m,d=.26):
    n=int(d*SR);t=np.arange(n)/SR;fr=nota(m)
    x=np.sign(np.sin(2*np.pi*fr*t))+.7*np.sign(np.sin(2*np.pi*fr*1.504*t)); x=bp(x,fr*.8,min(9000,fr*5))
    return np.tanh(1.6*x)*np.exp(-t/.085)*np.minimum(1,t/.001)*.34
def b808(m,d,to=None):
    n=int(d*SR);t=np.arange(n)/SR;fr=nota(m)*np.ones(n)
    if to is not None: fr*=np.exp(np.log(2)*(to-m)/12*np.clip((t-d*.55)/(d*.3),0,1))
    x=np.sin(2*np.pi*np.cumsum(fr)/SR); return np.tanh(3.2*x)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.03)*.55
def saw(fr,t): return 2*((fr*t)%1)-1
def corda(m,d=.13):
    n=int(d*SR);t=np.arange(n)/SR;fr=nota(m);x=sum(saw(fr*k,t+.01*j) for j,k in enumerate((.995,1,1.006)))
    return lp(x,2600)*np.minimum(1,t/.006)*np.exp(-t/.07)*.16
def pad(ms,d):
    n=int(d*SR);t=np.arange(n)/SR;x=sum(saw(nota(m)*k,t+.07*j) for m in ms for j,k in enumerate((.994,1,1.007)))
    return lp(lp(x,900),1400)*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4)*.06
def riser(d):
    n=int(d*SR);t=np.arange(n)/SR;k=t/d;x=hp(rng.standard_normal(n),1500)*k**2*.3
    return x+np.sin(2*np.pi*np.cumsum(180+900*k**2)/SR)*k**2*.12
def impacto():
    n=int(1.8*SR);t=np.arange(n)/SR
    return np.tanh(3*np.sin(2*np.pi*np.cumsum(34+70*np.exp(-t*9))/SR)*np.exp(-t/.5))*.9+lp(rng.standard_normal(n),3500)*np.exp(-t/.22)*.4
K,CL,H,HO=kick(),clap(),hat(),hat(True)
RIFF=[[(0,74),(3,74),(6,77),(8,75),(10,74),(12,69),(14,72)],[(0,74),(3,74),(6,79),(8,77),(10,75),(13,74)],
      [(0,70),(3,70),(6,74),(8,72),(10,70),(12,69),(14,70)],[(0,75),(3,75),(6,79),(8,77),(10,75),(12,73),(14,73)]]
BAIXO=[38,38,34,39]; ACORDE=[(50,57,62,65),(50,57,62,65),(46,53,58,62),(51,58,63,67)]
beats=[]; hits=[]
def bloco(ini,fim,modo):
    """modo: tenso | luta | pausa | triste"""
    q=B/4; k=0
    while ini+k*q<fim-.02:
        at=ini+k*q; c=(k//16)%4; s=k%16
        if modo in('luta','tenso'):
            forte=modo=='luta'
            if s in((0,3,6,10) if forte else (0,6,10)): put(mus,K,at,1 if forte else .8)
            if s in(4,12): put(mus,CL,at,1 if forte else .6); put(rev,CL,at,.25)
            if s%4==0: beats.append([round(at,3),(1.0 if s in(0,8) else .55)*(1 if forte else .6)])
            if forte or s%2==0: put(mus,HO if s==14 else H,at,.8 if s%4==2 else .5)
            if forte and k%64>=60: put(mus,CL,at,.5)
            for a,m in RIFF[c]:
                if a==s: put(mus,bell(m),at,.95 if forte else .7); put(rev,bell(m),at,.3)
            if s==0: put(mus,b808(BAIXO[c],min(6*q,fim-at)),at,.9 if forte else .6)
            if s==6: put(mus,b808(BAIXO[c],min(4*q,fim-at)),at,.8 if forte else .5)
            if s==10: put(mus,b808(BAIXO[c],min(6*q,fim-at),BAIXO[c]+(12 if c==3 else 0)),at,.9 if forte else .6)
            put(mus,corda(ACORDE[c][(0,2,1,2,3,2,1,2)[s%8]]),at,.9 if forte else 1.1)
        else:
            if s==0:
                d=min(16*q,fim-at)
                if d>.5: put(mus,pad(ACORDE[c],d),at,1.3); put(rev,pad(ACORDE[c],d),at,.4)
            if modo=='pausa':
                if s in(0,2): put(mus,lp(K,160),at,.9 if s==0 else .6)
                if s%4==0: put(mus,H,at,.6)
            else:
                if s in(0,10): put(mus,K,at,.6)
                if s==8: put(mus,CL,at,.45); put(rev,CL,at,.5); 
                if s==0: beats.append([round(at,3),.45]); put(mus,b808(BAIXO[c],min(8*q,fim-at)),at,.45)
                for a,m in RIFF[c]:
                    if a==s and s%2==0: put(mus,bell(m-12,.4),at,.45); put(rev,bell(m-12,.4),at,.35)
        k+=1
def hit(at,r=1.0,g=1.0):
    r=min(r,at); 
    if r>.2: put(mus,riser(r),at-r,g)
    put(mus,impacto(),at,g); put(rev,impacto(),at,.2); hits.append(round(at,3))
g=lambda i:M(L[i])
bloco(0,g(6),'tenso'); bloco(g(6),g(12),'tenso'); bloco(g(12),g(22),'luta'); bloco(g(23),g(27),'pausa')
bloco(g(27),g(28),'luta'); bloco(g(28),g(34),'triste'); bloco(g(34),g(37)-.12,'luta'); bloco(g(42),FIM-.9,'luta')
hit(0.0); hit(g(6),1.1); hit(g(12),1.2); hit(g(15),.4,.6); hit(g(27),1.8,1.2); hit(g(37)+.33,1.4); hit(g(42),.6)
hit(FIM-1.12,.3,.8)
n=int(1.6*SR); ir=rng.standard_normal(n)*np.exp(-np.arange(n)/SR/.42); ir=hp(ir,250); ir/=np.sqrt((ir**2).sum())
mus=(mus+fftconvolve(rev,ir)[:len(mus)]*.8)[:N]
mus=np.tanh(mus*.75); mus*=.32/np.sqrt((mus**2).mean()+1e-9)*.5
# abaixa a música quando ele fala; abre no começo e nos respiros
e=np.abs(voz); a=np.exp(-1/(SR*.09)); e=lfilter([1-a],[1,-a],e); fala=np.clip(e/.02,0,1); a=np.exp(-1/(SR*.05)); fala=lfilter([1-a],[1,-a],fala)
db=-2.0-8.0*fala; t=np.arange(N)/SR; db+=3*np.clip(1-t/1.6,0,1); db+=2.5*((t>g(27))&(t<g(27)+.6))
mus*=10**(db/20); mus*=np.clip((FIM-t)/.35,0,1)
mix=voz*1.15+mus+sfx*.28
wrf(f'{D}/../out/rei_edit_mus.wav',mus); wrf(f'{D}/../out/rei_edit.wav',mix/max(1,np.abs(mix).max()/.97))
json.dump({'v':V,'fim':FIM,'segs':out,'beats':sorted(beats),'hits':hits},open(f'{D}/../src/eps/rei_edit.json','w'))
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
print('final',FIM,'frames',round(FIM*30),'voz dB',round(r(voz),1),'mus dB',round(r(mus),1),'sfx',round(r(sfx*.28),1),'pico',np.abs(mix).max().round(2)); print({i:round(M(L[i]),1) for i in range(43) if i not in CORTA})
