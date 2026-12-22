# Som do especial de Natal: voz + efeitos + trilha ORIGINAL (batida de edit) sobre o motivo de "Shchedryk" (Leontovych, 1916, domínio público)
import numpy as np, json, wave, os, math
from scipy.signal import fftconvolve
D='/home/claude/claude/3d/ep_natal'; R=open('/home/claude/claude/3d/ep_rei/edit.py').read()
base=open('/home/claude/claude/3d/ep_rei/som.py').read().replace("sys.path.insert(0, '/home/claude/claude/tools')","pass").replace('from musica_fundo import trilha','')
exec(base[:base.index('sfx = np.zeros(N)')].replace('os.path.dirname(os.path.abspath(__file__))','D').replace('rei_timing','natal_timing'))
BPM=126; B=60/BPM; FIM=round((TOT+.15)*30)/30; N=int(FIM*SR)
def P(l,w):
    import re
    for x in T['words']:
        if x['line']==l and re.sub(r'[^\w-]','',x['w'].lower())==w: return x['s']
    raise KeyError((l,w))
v=rdf(f'{D}/voice.wav'); voz=np.pad(resample_poly(v,320,147),(0,SR*3))[:N]
mus=np.zeros(N+SR*3); rev=np.zeros(N+SR*3); sfx=np.zeros(N)
exec(R[R.index('def nota(m)'):R.index('RIFF=[[')])
def guizo(): 
    n=int(.09*SR); return bp(rng.standard_normal(n),6000,14000)*np.exp(-np.arange(n)/SR/.025)*.5
def sino(m,d=1.2):
    n=int(d*SR);t=np.arange(n)/SR;f=nota(m);return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t/q) for k,a,q in((1,1,.5),(2.76,.5,.25),(5.4,.25,.12),(.5,.4,.8)))*.22*np.minimum(1,t/.002)
GZ=guizo(); beats=[];hits=[]
BX=[43,41,39,38]; AC=[(55,58,62,67),(53,57,60,65),(51,55,58,63),(50,54,57,62)]
MOT=[(0,82),(2,81),(3,82),(4,79)]
def bloco(ini,fim,modo):
    q=B/3; k=0   # 12 passos por compasso (tercinas)
    while ini+k*q<fim-.02:
        at=ini+k*q;s=k%12;c=(k//12)%4;luta=modo=='luta'
        for a,m in MOT:
            if s%6==a:
                if modo in('luta','tenso'): put(mus,bell(m-12 if not luta else m),at,.8 if luta else .75); put(rev,bell(m),at,.22)
                if modo in('suave','pausa'): put(mus,sino(m-(0 if modo=='suave' else 12)),at,.45); put(rev,sino(m),at,.3)
                if luta and (k//48)%2: put(mus,bell(m+4 if m!=81 else m+3),at,.4)
        if modo in('luta','tenso'):
            if s in((0,2,6,8,11) if luta else(0,8)): put(mus,K,at,1 if luta else .8)
            if s in(3,9): put(mus,CL,at,1 if luta else .55); put(rev,CL,at,.22)
            if s%3==0: beats.append([round(at,3),(1. if s in(0,6) else .5)*(1 if luta else .55)]); put(mus,GZ,at,.9)
            if s%3!=1 or luta: put(mus,H,at,.5)
            if s==0: put(mus,b808(BX[c]-12+12,min(7*q,fim-at)),at,.95 if luta else .6)
            if s==8: put(mus,b808(BX[c],min(4*q,fim-at),BX[c]+(12 if c==3 else 0)),at,.85 if luta else .5)
            put(mus,corda(AC[c][(0,2,1,3,2,1)[s%6]]),at,.9)
        else:
            if s==0:
                d=min(12*q,fim-at)
                if d>.4: put(mus,pad(AC[c],d),at,1.2); put(rev,pad(AC[c],d),at,.4)
                put(mus,lp(K,170),at,.7 if modo=='pausa' else .45)
            if modo=='pausa' and s==2: put(mus,lp(K,170),at,.5)
            if modo=='suave' and s%3==0: put(mus,GZ,at,.5)
        k+=1
def hit(at,r=1.,g=1.,cor=True):
    r=min(r,at)
    if r>.2: put(mus,riser(r),at-r,g)
    put(mus,impacto(),at,g); put(rev,impacto(),at,.2)
    if cor: hits.append(round(at,3))
MN=P(15,'meia-noite'); G=P(5,'gigante')
bloco(0,L[2],'luta'); bloco(L[2],L[4],'suave'); bloco(L[4],L[5]+.4,'tenso'); bloco(L[5]+.42,P(6,'espirrou')-.1,'luta'); bloco(L[7],L[12],'tenso')
bloco(L[13],L[15],'pausa'); bloco(MN,P(17,'ela'),'luta'); bloco(L[18],L[21],'pausa'); bloco(L[21],L[22],'luta'); bloco(L[22],L[23],'suave'); bloco(L[23],L[25],'suave'); bloco(L[25]+.5,FIM-.15,'luta')
hit(0.); hit(L[5]+.42,1.4,1.1); hit(G,.4,.5); hit(P(6,'espirrou')+.02,.5,.7); hit(L[13],1.,.8); hit(MN,2.2,1.3); hit(L[16]+.5,.3,.5); hit(P(22,'cada')+.15,1.,.7,False); hit(L[25]+.5,.7,.8)
for k in range(3): put(mus,sino(55,2.4),L[15]+.05+k*.42,1.5); put(rev,sino(55,2.4),L[15]+.05+k*.42,.6)
F=lambda x,t,g=1.: put(sfx,x,t,g)
F(whoosh(.5),P(0,'só'),.7);F(shimmer(1.2),L[1]+.1,.7);F(whoosh(.6),L[2]-.1,.6)
for k in range(2): F(plim(),P(2,'passar')+.3+k*.55,.4); F(plim(),P(23,'passar')+.3+k*.55,.4)
F(boom(.9,60),P(4,'apagou')+.1,1.); F(boom(1.5,45),L[5]+.42,1.6)
F(whoosh(1.1),P(6,'espirrou')+.05,2.2); F(splash(),P(6,'espirrou')+.1,1.6)
for k in range(8): F(boom(.35,150),L[7]+(17+k*1.9)/15,.6)
F(whoosh(.9),P(8,'levantou'),1.); F(plim(),P(10,'chinelo'),.9); F(boom(.4,180),L[12]+.5,.5); F(shimmer(1.6),L[13],.5)
F(shimmer(1.6),MN,1.2); F(whoosh(.7),P(16,'girou'),1.4)
for k in range(3): F(whoosh(.5),P(16,'três')-.1+k*.4,1.3)
F(whoosh(.6),L[17],.8); F(shimmer(.9),L[21],.6)
for k in range(14): F(plim(),P(22,'cada')+.2+k*.1,.35)
F(whoosh(1.),L[24]+.2,.7); F(shimmer(1.6),L[25]+.5,1.3); F(plim(),L[25]+.5,1.2)
n=int(1.6*SR); ir=hp(rng.standard_normal(n)*np.exp(-np.arange(n)/SR/.42),250); ir/=np.sqrt((ir**2).sum())
mus=(mus+fftconvolve(rev,ir)[:len(mus)]*.8)[:N]; mus=np.tanh(mus*.75); mus*=.16/np.sqrt((mus**2).mean())
e=np.abs(voz);a=np.exp(-1/(SR*.09));e=lfilter([1-a],[1,-a],e);f=np.clip(e/.02,0,1);a=np.exp(-1/(SR*.05));f=lfilter([1-a],[1,-a],f)
t=np.arange(N)/SR; db=-2-8.*f+3*np.clip(1-t/1.6,0,1)+3*((t>MN)&(t<MN+.8)); mus*=10**(db/20)*np.clip((FIM-t)/.25,0,1)
mix=voz*1.15+mus+sfx*.3
wrf(f'{D}/../out/natal_edit.wav',mix/max(1,np.abs(mix).max()/.97))
json.dump({'fim':FIM,'beats':sorted(beats),'hits':hits},open(f'{D}/../src/eps/natal_edit.json','w'))
r=lambda x:round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1); print('fim',FIM,'voz',r(voz),'mus',r(mus),'sfx',r(sfx*.3),'pico',round(np.abs(mix).max(),2))
