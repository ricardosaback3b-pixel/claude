# Cabelo em mechas: cada uma nasce no couro cabeludo, segue o penteado, cai com o peso e desvia da cabeça e dos ombros.
import fabrica as F, modelos as M, numpy as np, cv2, sys, json
from scipy.spatial import cKDTree
SAI=M.SAI; no=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
CB=np.unique([i for f in M.CORPO for i in f]); TRI=np.array([[f[0],f[k],f[k+1]] for f in M.CORPO for k in range(1,len(f)-1)])
def cabeca(v):
    J=F.juntas(v); olho=J[F.IDX['olhoL']][1]; h=CB[F.W[CB].argmax(1)==F.IDX['cabeca']]; topo=v[h][:,1].max(); U=(topo-olho)/1.13; c=np.array([0,olho+.35*U,J[F.IDX['cabeca']][2]+.12*U]); return J,olho,topo,U,c
def linha(th): return np.interp(th,[0,.45,.8,1.02,1.22,1.42,1.62,1.95,2.3,np.pi],[.66,.67,.60,.40,.02,.10,.22,-.12,-.42,-.55]) # altura da linha do cabelo por ângulo, em unidades de testa
def couro(v,recuo=0.):
    J,olho,topo,U,c=cabeca(v); p=v-c; th=np.arctan2(np.abs(p[:,0]),p[:,2]); y=(v[:,1]-olho)/U; s=ss(-.055,.055,y-linha(th)-recuo*ss(1.0,.3,th)*(.35+.65*ss(.0,.55,th)))
    orelha=(np.abs(v[:,0])>.765*U)&(v[:,1]>olho-.42*U)&(v[:,1]<olho+.33*U)&(p[:,2]>-.42*U)&(p[:,2]<.32*U); s[orelha]*=.0; s[F.W.argmax(1)!=F.IDX['cabeca']]*=ss(-.75,-.55,y[F.W.argmax(1)!=F.IDX['cabeca']]); s[(v[:,1]>topo+.1)|(np.abs(v[:,0])>1.1*U)]=0; return s
def barba(v):
    J,olho,topo,U,c=cabeca(v); y=(v[:,1]-olho)/U; x=np.abs(v[:,0])/U; z=(v[:,2]-c[2])/U; fr=ss(.0,.35,z); quei=ss(-.42,-.60,y)*fr; costeleta=ss(.60,.70,x)*ss(.12,-.05,y)*ss(-.95,-.8,y)*fr; big=ss(.33,.24,x)*ss(-.44,-.50,y)*ss(-.63,-.585,y)*ss(.7,.9,z); boca=ss(.27,.22,x)*ss(-.62,-.64,y)*ss(-.80,-.77,y)*ss(.75,.9,z)
    b=np.maximum(np.maximum(quei*ss(.02,.20,x+ss(-.80,-.86,y)*.5),costeleta),big); b*=1-boca; b*=ss(-1.32,-1.12,y); b[~np.isin(np.arange(len(v)),CB)]=0; return b
def raizes(v,n,s,rg):
    a=v[TRI]; ar=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1)*s[TRI].mean(1)**1.5; k=rg.choice(len(TRI),n*6,p=ar/ar.sum()); b=rg.dirichlet([1,1,1],n*6); P=(a[k]*b[...,None]).sum(1); w=(s[TRI[k]]*b).sum(1); ok=w>.5; P,k=P[ok],k[ok]
    fica=[];t=0;r=np.sqrt(ar.sum()/n)*.74 # espalha por distância mínima
    G={};
    for i,p in enumerate(P):
        q=tuple((p//r).astype(int)); viz=[j for dx in(-1,0,1) for dy in(-1,0,1) for dz in(-1,0,1) for j in G.get((q[0]+dx,q[1]+dy,q[2]+dz),())]
        if all(((P[j]-p)**2).sum()>r*r for j in viz): fica.append(i);G.setdefault(q,[]).append(i)
        if len(fica)>=n:break
    return P[fica]
def normais(v):
    n=np.zeros_like(v);x=np.cross(v[TRI[:,1]]-v[TRI[:,0]],v[TRI[:,2]]-v[TRI[:,0]])
    for k in range(3):np.add.at(n,TRI[:,k],x)
    return no(n)
class Cena:
    def __init__(s,v): s.v=v; s.J,s.olho,s.topo,s.U,s.c=cabeca(v); s.n=normais(v); s.t=cKDTree(v[CB]); s.s=couro(v)
    def fora(s,x,folga): # empurra para fora do corpo
        d,k=s.t.query(x); q=CB[k]; e=((x-s.v[q])*s.n[q]).sum(1); f=folga-e; m=(f>0)&(d<.9*s.U); x=x.copy(); x[m]+=s.n[q][m]*f[m,None]; return x,s.n[q]
    def cresce(s,R,comp,seg,rumo,grav,folga,cacho=0,volta=3.,ruido=.0,rg=None,ondula=0.,freq=2.,livre=False):
        """R raízes; comp comprimento por mecha; rumo(x,t,i)->direção; devolve pontos (n,seg+1,3), normais e tangentes"""
        n=len(R); X=[R.copy()]; _,k=s.t.query(R); N0=s.n[CB[k]]; d=no(N0*.9+rumo(R,0.,np.arange(n))); Ns=[N0]; ds=comp/seg; fase=rg.uniform(0,6.28,n); x=R+N0*.02*s.U
        for i in range(seg):
            t=(i+1)/seg; alvo=rumo(x,t,np.arange(n)); d=no(d*.55+alvo*.55+np.array([0,-1,0])*(grav if np.ndim(grav)==0 else grav[:,None])*t+rg.normal(0,ruido,(n,3))); x=x+d*ds[:,None]
            if not livre: x,nn=s.fora(x,folga*(.35+.65*t) if np.ndim(folga)==0 else folga*(.35+.65*t))
            else: nn=no(x-s.c)
            X.append(x.copy()); Ns.append(no(nn*.6+no(x-s.c)*.6))
        X=np.stack(X,1); Ns=np.stack(Ns,1); T=no(np.gradient(X,axis=1)); L=no(np.cross(T,Ns)); t=np.linspace(0,1,seg+1)[None,:,None]
        if cacho: a=fase[:,None,None]+t*volta*6.283; am=cacho*s.U*ss(0,.25,t); X=X+am*(np.cos(a)*L+np.sin(a)*Ns)
        if ondula: X=X+ondula*s.U*ss(0,.4,t)*np.sin(fase[:,None,None]*.35+t*freq*6.283)*L
        return X,Ns,no(np.gradient(X,axis=1))
FAIXA={'liso':[0,1,2],'onda':[3,4],'cacho':[5,6],'tranca':[7]}
def fitas(X,N,T,larg,tipo,rg,torce=.0,ponta=.55):
    """linha central -> fita com uv no atlas"""
    n,m=X.shape[:2]; L=no(np.cross(T,N)); a=rg.normal(0,torce,(n,1,1))+0; L=no(L*np.cos(a)+N*np.sin(a)); w=(larg if np.ndim(larg) else np.full(n,larg))[:,None]*np.linspace(1,ponta,m)[None]; P=np.stack([X-L*w[...,None]*.5,X+L*w[...,None]*.5],2).reshape(-1,3); f=np.array(FAIXA[tipo])[rg.integers(0,len(FAIXA[tipo]),n)]; u0=(f+.03)/8;u1=(f+.97)/8; esp=rg.random(n)<.5; u0,u1=np.where(esp,u1,u0),np.where(esp,u0,u1)
    uv=np.zeros((n,m,2,2)); uv[:,:,0,0]=u0[:,None];uv[:,:,1,0]=u1[:,None]; uv[...,1]=np.linspace(.004,.996,m)[None,:,None]; I=[]; b=np.arange(n)[:,None]*m*2+np.arange(m-1)[None]*2; b=b.ravel(); tri=np.concatenate([np.stack([b,b+2,b+1],1),np.stack([b+1,b+2,b+3],1)]); dono=np.tile(np.repeat(np.arange(n),m-1),2)
    abre=np.stack([N-L*.45,N+L*.45],2).reshape(-1,3); return dict(P=P,uv=uv.reshape(-1,2),N=no(abre),T=np.repeat(T.reshape(-1,3),2,0),tri=tri,dono=dono,raiz=np.repeat(np.arange(n),m*2))
def semrosto(C,r): # nenhuma mecha passa na frente do rosto
    U=C.U;P=r['P'];x=np.abs(P[:,0])/U;y=(P[:,1]-C.olho)/U;z=(P[:,2]-C.c[2])/U;m=(x<.60-.12*ss(-.2,-.9,y))&(z>.45)&(y<.50)&(y>-1.25);ini=np.full(r['raiz'].max()+1,1<<30);np.minimum.at(ini,r['raiz'][m],np.flatnonzero(m));k=(r['tri']<ini[r['dono']][:,None]-1).all(1);n0=np.searchsorted(r['raiz'],np.arange(len(ini)));curta=(ini-n0<6);k&=~curta[r['dono']];r['tri']=r['tri'][k];r['dono']=r['dono'][k];us,iv=np.unique(r['tri'],return_inverse=True);r['tri']=iv.reshape(-1,3)
    for q in('P','uv','N','T','raiz'):r[q]=r[q][us]
    return r
def junta(L):
    r={k:[] for k in('P','uv','N','T','tri','dono','raiz','R')};o=d=0
    for f,R in L:
        for k in('P','uv','N','T'):r[k].append(f[k])
        r['tri'].append(f['tri']+o);r['dono'].append(f['dono']+d);r['raiz'].append(f['raiz']+d);r['R'].append(R);o+=len(f['P']);d+=len(R)
    return {k:np.concatenate(x) for k,x in r.items()}
# ---- penteados. Cada um recebe a cena e devolve fitas
def lados(C,risca=.0,tras=.35,cima=.0):
    U=C.U;c=C.c
    def f(x,t,i):
        q=(x-c)/U; s=np.where(q[:,0]>risca,1.,-1.); alto=ss(.55,.95,q[:,1]); frente=ss(.25,.75,q[:,2]); d=np.stack([s*(1.0*alto+.25*frente),-(.35+.8*(1-alto))+cima*alto,-(tras+.7*frente*(1-alto*.3))*np.ones(len(x))],1); return no(d)
    return f
def longo(C,rg,comp=4.3,ondula=0.,cacho=0,volta=3,tipo='liso',n=1000,seg=13,risca=.12,larg=.20,volume=.10,grav=.75):
    U=C.U;L=[]
    for cam,(k,fo) in enumerate(((.42,.03),(.36,.03+volume*.5),(.22,.03+volume))):
        R=raizes(C.v,int(n*k),C.s,rg)
        if cam<2: E=raizes(C.v,int(n*.9),C.s,rg); q=(E-C.c)/U; E=E[(E[:,1]-C.olho>.62*U)&(q[:,2]>-.35)][:int(n*(.30 if cacho or ondula else .20))]; R=np.concatenate([R,E]) # topo e risca bem fechados
        y=(R[:,1]-C.olho)/U; co=comp*U*(rg.uniform(.86,1.05,len(R)))*np.clip(.72+.28*ss(-.4,.7,y),0,1); X,N,T=C.cresce(R,co,seg,lados(C,risca),grav,fo*U,cacho,volta,.05 if not cacho else .09,rg,ondula,2.2); L.append((fitas(X,N,T,larg*U*rg.uniform(.75,1.25,len(R)),tipo,rg,.25),R))
    return junta(L)
def bob(C,rg): return longo(C,rg,2.05,0,0,3,'liso',950,9,.18,.21,.09,.55)
def ondulado(C,rg): return longo(C,rg,3.5,.10,0,3,'onda',950,14,.15,.22,.16,.6)
def cacheado(C,rg): return longo(C,rg,2.7,0,.085,4.2,'cacho',900,15,.1,.21,.26,.4)
def crespo(C,rg,comp=.95,n=1500):
    U=C.U;R=raizes(C.v,n,C.s,rg);c=C.c
    def f(x,t,i): return no(no(x-c)+np.array([0,.10,-.06])+RU[i]*.34)
    RU=no(rg.normal(0,1,(len(R),3))); y=(R[:,1]-C.olho)/U; co=comp*U*rg.uniform(.55,1.0,len(R))**.6*(.55+.45*ss(-.35,.6,y)); X,N,T=C.cresce(R,co,6,f,.05,.0,.05,2.2,.12,rg,livre=True); N=no(X-c-np.array([0,.1,0])); return junta([(fitas(X,N,T,.30*U*rg.uniform(.8,1.2,len(R)),'cacho',rg,1.2,1.15),R)])
def trancas(C,rg):
    U=C.U;R=raizes(C.v,120,C.s,rg); X,N,T=C.cresce(R,4.4*U*rg.uniform(.92,1.03,len(R)),16,lados(C,.1),.85,.085*U,0,3,.03,rg); a=fitas(X,N,T,.135*U,'tranca',rg,.0,.85); b=fitas(X,no(np.cross(T,N)),T,.135*U,'tranca',rg,.0,.85); return junta([(a,R),(b,R)])
def preso(C,rg,rabo=True):
    U=C.U;no_=C.c+np.array([0,.36 if rabo else .86,-.98 if rabo else -.62])*U; R=raizes(C.v,800,C.s,rg)
    def f(x,t,i): return no(no_-x)
    dist=np.linalg.norm(no_-R,axis=1); X,N,T=C.cresce(R,dist*1.12,9,f,0.,.035*U,0,3,.03,rg); X[:,-1]=no_+(X[:,-1]-no_)*.25; X[:,-2]=no_+(X[:,-2]-no_)*.5; L=[(fitas(X,N,T,.20*U*rg.uniform(.8,1.2,len(R)),'liso',rg,.15,.5),R)]
    m=95; P0=no_+no(rg.normal(0,1,(m,3))*[1,1,.5])*.10*U
    if rabo:
        def g(x,t,i): return no(np.array([0,.35-2.2*t,-1.25+1.15*t])+A[i]*.42)
        A=no(rg.normal(0,1,(m,3))); X,N,T=C.cresce(P0,3.3*U*rg.uniform(.8,1.05,m),13,g,.35,.05*U,0,3,.03,rg,.05,1.6); L.append((fitas(X,no(X-X.mean(0,keepdims=True)+1e-6),T,.21*U*rg.uniform(.8,1.2,m),'liso',rg,.6,.7),P0))
    else: # coque: mechas enroladas num nó
        k=np.linspace(0,1,15)[None,:,None]; a0=rg.uniform(0,6.28,(m,1,1)); b0=rg.uniform(-1.1,1.1,(m,1,1)); r=.40*U*rg.uniform(.88,1.06,(m,1,1)); a=a0+k*3.6; q=np.concatenate([np.cos(a)*np.cos(b0+k*.7),np.sin(a)*np.cos(b0+k*.7),np.sin(b0+k*.7)*.8],2); X=no_+np.array([0,.14*U,-.14*U])+q*r; T=no(np.gradient(X,axis=1)); L.append((fitas(X,no(q),T,.17*U,'liso',rg,.15,.8),np.tile(no_,(m,1))))
    return junta(L)
def curto(C,rg,topo=.55,lado=.16,rumo='frente',tipo='liso',cacho=0,n=1300,sobe=.22,recuo=0.,solto=.15):
    U=C.U;s=couro(C.v,recuo);R=raizes(C.v,n,s,rg);y=(R[:,1]-C.olho)/U;q=(R-C.c)/U; al=ss(.42,.80,y); co=(lado+(topo-lado)*al)*U*rg.uniform(.8,1.12,len(R)); B=no(rg.normal(0,1,(len(R),3)))
    D={'frente':[.18,0,.75],'lado':[.85,.05,.25],'tras':[.12,.12,-.95]}[rumo]
    def f(x,t,i): a=al[i][:,None]; baixo=np.array([0,-1.,-.25]); return no(np.array(D)*a+baixo*(1-a)+np.array([0,sobe,0])*a*(1-t)+B[i]*(solto if not cacho else .6))
    X,N,T=C.cresce(R,co,5,f,.12,.03*U+.10*U*0,cacho,1.6,.05,rg); X=X+N*(np.linspace(0,1,6)**.7)[None,:,None]*(al*sobe*.55*topo*U)[:,None,None]; return junta([(fitas(X,N,T,(.115+.075*al)*U*rg.uniform(.8,1.2,len(R)),tipo,rg,.35,.75),R)])
ESTILOS={'longo':longo,'ondulado':ondulado,'cacheado':cacheado,'crespo':crespo,'bob':bob,'trancas':trancas,'rabo':lambda C,r:preso(C,r,True),'coque':lambda C,r:preso(C,r,False),
 'curto':lambda C,r:curto(C,r),'degrade':lambda C,r:curto(C,r,.42,.055,'frente',n=1200,sobe=.35),'topete':lambda C,r:curto(C,r,.58,.09,'tras',n=1350,sobe=.20,solto=.05),'lado':lambda C,r:curto(C,r,.78,.14,'lado',n=1250,sobe=.30,solto=.10),'cachinho':lambda C,r:curto(C,r,.62,.12,'frente','cacho',.055,1150,.55),'crespinho':lambda C,r:crespo(C,r,.36,1250),'calvo':lambda C,r:curto(C,r,.22,.16,'tras',n=800,sobe=.05,recuo=.62)}
QUEM={'mulher':['longo','ondulado','cacheado','crespo','bob','trancas','rabo','coque'],'homem':['curto','degrade','topete','lado','cachinho','crespinho','calvo','trancas'],'menina':['longo','ondulado','cacheado','crespo','bob','rabo','trancas'],'menino':['curto','lado','cachinho','crespinho','degrade']}
def atlas():
    S=2048;W=S//8;A=np.zeros((S,S),'f4');G=np.zeros((S,S),'f4');rg=np.random.default_rng(2);yy=np.arange(0,S,8)
    def fio(x,cor,l,fim): 
        n=int(len(yy)*fim); p=np.stack([x[:n],yy[:n]],1); a=np.zeros((S,W),'u1'); return p
    for f in range(8):
        a=np.zeros((S,W),'u1');g=np.zeros((S,W),'u1')
        if f<7:
            q={0:150,1:110,2:70,3:120,4:85,5:95,6:65}[f]
            for k in range(q):
                t=yy/S;x0=rg.uniform(.07,.93);x1=.5+(x0-.5)*rg.uniform(.55,1.05);x=x0+(x1-x0)*t+.02*np.sin(t*rg.uniform(2,6)*3.1+rg.uniform(0,6))
                if f in(3,4):x=x+.055*np.sin(t*6.283*4.5+rg.normal(0,.35))
                if f in(5,6):x=x*.62+.19+.17*np.sin(t*6.283*rg.uniform(7,8.2)+rg.normal(0,.6))
                n=int(len(yy)*rg.uniform(.70,.995));p=(np.stack([np.clip(x[:n],.02,.98)*W,yy[:n]],1)*16).astype('i4').reshape(-1,1,2);e=int(rg.choice([2,3,3,4]));cv2.polylines(a,[p],False,255,e,cv2.LINE_AA,4);cv2.polylines(g,[p],False,int(np.clip(rg.normal(165,38),70,255)),e,cv2.LINE_AA,4)
            r=np.clip(1-np.arange(S)/S/.10,0,1)[:,None]*np.clip(1-np.abs(np.arange(W)/W*2-1)**4,0,1)[None]*255;a=np.maximum(a,(r*(f<3)).astype('u1'));g=np.where(g==0,120,g)
        else: # trança: gomos cruzados
            X,Y=np.meshgrid((np.arange(W)+.5)/W*2-1,np.arange(S)/S*26);
            m=np.zeros((S,W));b=np.zeros((S,W))
            for s in(1,-1):
                u=(Y+(.25 if s>0 else .75))%1-.5+X*s*.42;c=(np.abs(X-s*.22)<.62)&(np.abs(u)<.33);h=np.clip(1-(u/.33)**2,0,1)**.5*np.clip(1-((X-s*.22)/.64)**2,0,1)**.5;fi=.82+.18*np.sin((X*s*.9+Y*1.0+u*3)*46);k=h>m;b=np.where(k,h*fi,b);m=np.maximum(m,h*c)
            a=(np.clip(m*3,0,1)*255).astype('u1');g=(60+165*b).astype('u1')
        A[:,f*W:(f+1)*W]=a;G[:,f*W:(f+1)*W]=g
    im=np.dstack([G,G,G,A]).astype('u1');im=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA);cv2.imwrite(SAI+'fios.webp',im,[cv2.IMWRITE_WEBP_QUALITY,92])
def grava(b,nome,semente=11):
    c=M.BASES[b];v=F.corpo(**c);C=Cena(v);r=ESTILOS[nome](C,np.random.default_rng(semente));r=semrosto(C,r) if nome in('longo','ondulado','cacheado','bob','trancas','rabo','coque') else r; D={k:F.corpo(**{**c,**x})-v for k,x in(M.ADULTO if b in('mulher','homem') else M.CRIANCA).items()}
    for k,x in M.ROSTO.items(): D[k]=M.soma(x)
    _,q=cKDTree(v[CB]).query(r['R'],4);q=CB[q]; der={k:(d[q].mean(1))[r['raiz']] for k,d in D.items()}
    P=r['P'];y=P[:,1];pe=C.J[F.IDX['pescoco']][1];W=np.zeros((len(P),len(F.OSSOS)));b1=ss(pe+.45*C.U,pe-.9*C.U,y);W[:,F.IDX['cabeca']]=1-b1;W[:,F.IDX['col3']]=b1*.62;W[:,F.IDX['pescoco']]=b1*.38
    m=dict(pos=P,uv=r['uv'],peso=W,tri=r['tri'],orig=np.arange(len(P)),morf={}); i8=lambda a:(np.clip(a,-1,1)*127).round().astype('i1').ravel()
    par=(r['dono']%2==0); M.pack(b+'-cabelo-'+nome,m,der,{},{'fios':True,'_arr':{'norC':i8(r['N']),'tanC':i8(r['T']),'tri2':r['tri'][par].astype('u2').ravel()}})
if __name__=='__main__':
    atlas()
    for b,l in QUEM.items():
        for n in l:
            if len(sys.argv)<2 or n in sys.argv[1:] or b in sys.argv[1:]: grava(b,n)
