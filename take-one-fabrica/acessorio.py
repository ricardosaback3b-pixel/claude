# Chinelo, óculos escuros e boné, medidos no corpo de cada modelo base.
import fabrica as F, modelos as M, vestido as D, numpy as np
from scipy.spatial import ConvexHull, cKDTree
import cabelo as K
def tubo(p,r,n=8): # tubo achatado seguindo pontos; r=(largura, altura)
    p=np.array(p,float);t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);u=np.cross(t,[0,1,0.]);u/=np.maximum(np.linalg.norm(u,axis=1,keepdims=True),1e-6);w=np.cross(u,t);a=np.arange(n)/n*2*np.pi;P=p[:,None]+u[:,None]*(np.sin(a)*r[0])[None,:,None]+w[:,None]*(np.cos(a)*r[1])[None,:,None];x,f,t,uv=D.tubo(P);return x,f,t,uv
def chinelo(v):
    y0=v[D.CB][:,1].min();ks=[];Ws=[]
    for l in 'LR':
        p=v[[i for i in D.CB if F.OSSOS[D.dom[i]][0] in('pe'+l,'ponta'+l) and v[i][1]<y0+.45]];h=p[:,[0,2]][ConvexHull(p[:,[0,2]]).vertices];c=h.mean(0);an=np.arange(56)/56*2*np.pi;d=np.stack([np.sin(an),np.cos(an)],1);sup=((h-c)@d.T).max(0);Dm=d@d.T;r=np.min(np.where(Dm>.1,sup[None]/np.maximum(Dm,.1),9e9),1)+.05
        R=[]
        for yy,k in((-.20,.0),(-.20,.93),(-.17,1.),(-.03,1.),(.0,.96),(.0,0.)):q=c+d*(r*k)[:,None];R.append(np.stack([q[:,0],np.full(56,y0+yy),q[:,1]],1))
        k=D.tubo(np.stack(R));ks.append(k);Ws.append(len(k[0]))
        z0,z1=p[:,2].min(),p[:,2].max();s=1 if l=='L' else -1;topo=lambda x,z:(lambda q:y0+.03 if not len(q) else q[:,1].max()+.035)(p[(np.abs(p[:,0]-x)<.13)&(np.abs(p[:,2]-z)<.13)]);x0=c[0]-s*.14;zf=z0+(z1-z0)*.80
        for sx in(-1,1):
            q=[(x0,y0+.02,zf)];xb=c[0]+sx*.40
            for t in np.linspace(.08,1,9):x_=x0+(xb-x0)*t;z_=zf-(z1-z0)*.40*t;q.append((x_,max(topo(x_,z_)*(1-max(0,t-.72)/.28)+(y0-.02)*max(0,t-.72)/.28,y0),z_))
            k=tubo(q,(.085,.03));ks.append(k);Ws.append(len(k[0]))
    x,f,t,uv=D.une(ks);J=F.juntas(v);W=np.zeros((len(x),len(F.OSSOS)))
    for l in 'LR':s=1 if l=='L' else -1;m=np.sign(x[:,0])==s;b=np.clip((x[:,2]-J[F.IDX['ponta'+l]][2]+.25)/.5,0,1);W[m,F.IDX['pe'+l]]=1-b[m];W[m,F.IDX['ponta'+l]]=b[m]
    n=sum(Ws);sol=np.zeros(len(x));o=0
    for i,k in enumerate(Ws):sol[o:o+k]=i%3==0;o+=k
    uv=np.stack([sol,x[:,1]],1);return (x,f,t,uv[np.zeros(0,int)] if False else UVx(f,t,sol,len(D.une(ks)[3]))),W
def UVx(f,t,sol,n):
    u=np.zeros((n,2))
    for a,b in zip(f,t):
        for i,j in zip(a,b):u[j]=[.25+.5*sol[i],.5]
    return u
def soc(x):W=np.zeros((len(x),len(F.OSSOS)));W[:,F.IDX['cabeca']]=1;return W
def oculos(v):
    J,olho,topo,U,c=K.cabeca(v);h=D.CB;ks=[];tp=[];fr=v[h][(np.abs(v[h][:,0])<.5*U)&(np.abs(v[h][:,1]-olho)<.25*U)][:,2].max();E=J[F.IDX['olhoL']];zf=lambda x:E[2]+.36*U-.30*U*(abs(x)/(.75*U))**2.2
    for s in(1,-1):
        cx=s*abs(E[0])*1.06;an=np.arange(40)/40*2*np.pi;co,si=np.cos(an),np.sin(an);rx=.285*U*np.sign(co)*np.abs(co)**.72;ry=.215*U*np.sign(si)*np.abs(si)**.78;X=cx+rx;Y=olho-.03*U+ry
        an_=np.stack([X,Y,[zf(q) for q in X]],1);cen=np.array([cx,olho-.03*U,zf(cx)+.02*U]);R=np.stack([cen+(an_-cen)*k+np.array([0,0,.022*U*(1-k*k)]) for k in(0,.35,.7,1.)]);ks.append(D.tubo(R));tp.append(0)
        ks.append(tubo(np.vstack([an_,an_[:2]]),(.022*U,.022*U),6));tp.append(1);xo=.80*U
        ks.append(tubo([(s*.60*U,olho+.06*U,zf(.60*U)),(s*.74*U,olho+.07*U,zf(.74*U)-.05*U),(s*xo,olho+.07*U,E[2]-.35*U),(s*xo,olho+.05*U,c[2]-.05*U),(s*.79*U,olho-.10*U,c[2]-.20*U)],(.016*U,.030*U),6));tp.append(1)
    ks.append(tubo([(-.09*U,olho+.03*U,zf(0)-.02*U),(0,olho+.06*U,zf(0)+.01*U),(.09*U,olho+.03*U,zf(0)-.02*U)],(.02*U,.02*U),6));tp.append(1);x,f,t,uv=D.une(ks);o=0;s_=np.zeros(len(x))
    for k,p in zip(ks,tp):s_[o:o+len(k[0])]=p;o+=len(k[0])
    return (x,f,t,UVx(f,t,s_,len(uv))),soc(x)
def bone(v):
    J,olho,topo,U,c=K.cabeca(v);n=56;an=np.arange(n)/n*2*np.pi;p=v[D.CB];p=p[(p[:,1]>olho+.2*U)];cc=np.array([0,c[2]]);y0=olho+.50*U;R=[]
    for i in range(13):
        t=i/12;y=y0+(topo+.10*U-y0)*np.sin(t*np.pi/2);q=p[(p[:,1]>y-.10*U)];r=np.full(n,.02*U)
        if len(q)>6 and t<1:
            d=np.stack([np.sin(an),np.cos(an)],1);s=((q[:,[0,2]]-cc)@d.T).max(0);r=s+.075*U
        yy=y-.10*U*np.clip(-np.cos(an),0,1)*(1-t);R.append(np.stack([np.sin(an)*r,yy,cc[1]+np.cos(an)*r],1))
    a=D.tubo(np.stack(R));bz=R[0][0,2];A=[]
    for k in range(8): # aba curva
        t=k/7;w=np.linspace(-1,1,21);x=w*.60*U*(1-.18*t*t);z=bz-.10*U-.34*U*np.abs(w)**2.1+t*.72*U*(1-.35*np.abs(w)**2.6);y=y0-.02*U-.05*U*t-.17*U*w*w*(.4+.6*t);A.append(np.stack([x,y,z],1))
    A=np.stack(A);cima=A.reshape(-1,3);baixo=cima-[0,.03*U,0];f=[[i*21+j,i*21+j+1,(i+1)*21+j+1,(i+1)*21+j] for i in range(7) for j in range(20)];nn=len(cima);f2=[[q[3]+nn,q[2]+nn,q[1]+nn,q[0]+nn] for q in f];bd=[7*21+j for j in range(21)];f3=[[bd[j],bd[j+1],bd[j+1]+nn,bd[j]+nn] for j in range(20)];ab=(np.concatenate([cima,baixo]),f+f2+f3,f+f2+f3,np.zeros((2*nn,2)));bt=tubo([(np.sin(q)*.05*U,topo+.12*U,cc[1]+np.cos(q)*.05*U) for q in np.linspace(0,6.28,9)],(.03*U,.03*U),6);x,f,t,uv=D.une([a,ab,bt]);return (x,f,t,UVx(f,t,np.zeros(len(x)),len(uv))),soc(x)
if __name__=='__main__':
    for b in M.BASES: D.grava(b,'chinelo',chinelo);D.grava(b,'bone',bone)
    for b in('homem','mulher'): D.grava(b,'oculos',oculos)
