# Peças feitas à mão, calculadas em volta do corpo: vestido de noiva, véu, batina, vestido rodado, sapatilha, capa.
import fabrica as F, modelos as M, numpy as np, sys
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
A2=2*np.pi
CB=np.unique([i for f in M.CORPO for i in f]); dom=F.W.argmax(1); BR={F.IDX[n+l] for n in('braco','ante','torce','mao','dedoA','dedoB','polA','polB') for l in 'LR'}; TR=np.array([i for i in CB if dom[i] not in BR]); CAB={F.IDX[n] for n in('cabeca','queixo','olhoL','olhoR')}; TRC=np.array([i for i in TR if dom[i] not in CAB])
def contorno(v,y,n,mar,esp=.35,idx=TRC):
    """raio do corpo em volta do eixo, por ângulo, na altura y (casca convexa: tecido esticado)"""
    p=v[idx]; p=p[np.abs(p[:,1]-y)<esp]
    if len(p)<8: return None
    c=np.array([0,(p[:,2].max()+p[:,2].min())/2]); q=p[:,[0,2]]-c; an=np.arange(n)/n*A2; d=np.stack([np.sin(an),np.cos(an)],1)
    sup=(q@d.T).max(0); D=d@d.T; return c,np.min(np.where(D>.05,sup[None]/np.maximum(D,.05),1e9),1)+mar
def tubo(P,fecha=True):
    h,n=P.shape[:2]; f=[];t=[];uv=[[j/n,i/(h-1)] for i in range(h) for j in range(n+1)]
    for i in range(h-1):
        for j in range(n): k=(j+1)%n; f.append([i*n+j,(i+1)*n+j,(i+1)*n+k,i*n+k]); t.append([i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1])
    return P.reshape(-1,3),f,t,np.array(uv)
def alt(v):
    J=F.juntas(v); g=lambda n:J[F.IDX[n]]; return dict(chao=v[CB][:,1].min(),coxa=g('coxaL')[1],cint=(g('col2')[1]+g('col1')[1])/2+.25,peito=g('col3')[1],ombro=g('bracoL')[1],pesc=g('pescoco')[1],top=v[CB][:,1].max(),joelho=g('canelaL')[1],J=J)
def saia(v,n=192,barra=0,roda=1.,cauda=0,topo='coracao',pregas=1.,semente=3):
    a=alt(v); an=np.arange(n)/n*A2; H=(a['top']-a['chao'])/16.6; rg=np.random.default_rng(semente); lin=[]
    # corpete: da linha do busto até a cintura; saia: da cintura à barra
    busto=a['peito']-.35*H if topo=='coracao' else a['pesc']+.1*H
    ys=np.concatenate([np.linspace(busto,a['cint'],16),a['cint']-(a['cint']-a['chao']-barra)*np.linspace(0,1,45)[1:]**1.0]); quad=contorno(v,a['coxa']+.35*H,n,.1*H)[1]
    fase=rg.uniform(0,A2,6); fr=np.array([9,14,17,23,31,5]); am=np.array([.5,.45,.35,.2,.12,.5])
    for i,y in enumerate(ys):
        c,r=contorno(v,max(y,a['coxa']-.6*H),n,.07*H,.3*H); z=np.full(n,y)
        if i<16 and topo=='coracao':
            f=1-i/15; frente=np.cos(an); z=y+f*(.55*H*np.exp(-((np.abs(np.angle(np.exp(1j*an)))-.62)/.38)**2)-.75*H*np.clip(-frente,0,1)**1.5)
        if i<16 and topo=='gola': pass
        if i>=16:
            s=(a['cint']-y)/(a['cint']-a['chao']); q=np.clip((a['cint']-y)/(a['cint']-a['coxa']-.35*H),0,1); b=np.maximum(r,quad*(q**.8)+r*(1-q**.8)*1.0) if q>0 else r
            ab=roda*H*(3.4*max(0,s-.12)**1.15); on=(am[:,None]*np.sin(fr[:,None]*an+fase[:,None]+s*1.2)).sum(0); r=b+ab+on*.42*H*pregas*roda*max(0,s-.06)**1.1; z=np.full(n,y)
            if cauda:
                tr=np.clip(-np.cos(an),0,1)**2.2; g=max(0,(s-.35)/.65)**2.6; r=r+cauda*H*tr*g; z=z*1.
                if s>.9: z=np.maximum(z,a['chao']+.06*H+.1*H*np.clip(on,-.5,1)*tr)
        lin.append(np.stack([c[0]+np.sin(an)*r,z,c[1]+np.cos(an)*r],1))
    P=np.stack(lin); return P,a,H
def pesos(x,v,a,H,cab=False):
    t=cKDTree(v[TR if cab else TRC]); d,k=t.query(x,6); w=1/(d+.05)**2; w/=w.sum(1,keepdims=True); W=(F.W[(TR if cab else TRC)[k]]*w[...,None]).sum(1)
    for l in 'LR': W[:,F.IDX['col3']]+=W[:,F.IDX['ombro'+l]]; W[:,F.IDX['ombro'+l]]=0
    s=np.clip((a['coxa']+.3*H-x[:,1])/(1.5*H),0,1)[:,None]; lado=np.clip(.5+x[:,:1]/(2.2*H),0,1); fr=np.clip(.55+x[:,2:]/(4*H),.15,1); S=np.zeros_like(W); q=.42*fr # abaixo do quadril o pano segue o quadril e um pouco as coxas
    S[:,[F.IDX['quadril']]]=1-q; S[:,[F.IDX['coxaL']]]=q*lado; S[:,[F.IDX['coxaR']]]=q*(1-lado); return W*(1-s)+S*s
def mangas(v,larga=.0,folga=.12,ate=1.):
    """braços vestidos: anéis em volta do osso, do ombro ao punho"""
    J=F.juntas(v);out=[]
    for l in 'LR':
        p=[J[F.IDX[n+l]] for n in('ombro','braco','ante','mao')]; p[0]=p[1]+(p[0]-p[1])*.22; L=[np.linalg.norm(p[k+1]-p[k]) for k in range(3)]; T=np.linspace(0,sum(L)*ate,26); C=[];D=[]
        for t in T:
            k=0;u=t
            while k<2 and u>L[k]: u-=L[k];k+=1
            C.append(p[k]+(p[k+1]-p[k])*min(1.02,u/L[k]));D.append((p[k+1]-p[k])/L[k])
        D=np.stack([gaussian_filter1d(np.array(D)[:,i],2) for i in range(3)],1); C=np.array(C); al=np.array([i for i in CB if (dom[i] in BR and F.OSSOS[dom[i]][0].endswith(l)) or F.OSSOS[dom[i]][0]=='ombro'+l]); n=36;an=np.arange(n)/n*A2;R=[]
        for i,(c,d) in enumerate(zip(C,D)):
            d=d/np.linalg.norm(d); e=np.cross(d,[0,0,1.]);e/=np.linalg.norm(e);g=np.cross(d,e); q=v[al]-c; m=np.abs(q@d)<.35; q=q[m]; dr=np.stack([np.sin(an),np.cos(an)],1); s2=np.stack([q@e,q@g],1); z=np.hypot(*s2.T)<1.6; s2=s2[z]
            r=(s2@dr.T).max(0)+folga if len(s2)>3 else np.full(n,.6); f=(i/25)**2*larga; r=r+f*(1+.25*np.sin(an*5)); R.append(c+np.outer(dr[:,0]*r,e)+np.outer(dr[:,1]*r,g))
        out.append((np.stack(R),l))
    return out
def pmanga(x,v): t=cKDTree(v[CB]);d,k=t.query(x,5);w=1/(d+.05)**2;w/=w.sum(1,keepdims=True);return (F.W[CB[k]]*w[...,None]).sum(1)
def une(ps):
    X=[];f=[];t=[];U=[];o=0;q=0
    for x,a,b,u in ps: f+=[[i+o for i in z] for z in a];t+=[[i+q for i in z] for z in b];X.append(x);U.append(u);o+=len(x);q+=len(u)
    return np.concatenate(X),f,t,np.concatenate(U)
def noiva(v): P,a,H=saia(v,cauda=10.5,roda=1.,pregas=1.15); return tubo(P),a,H
def veu(v):
    """véu: nasce no coque e cai pelas costas até a cauda"""
    a=alt(v);H=(a['top']-a['chao'])/16.6;J=a['J'];c=J[F.IDX['cabeca']];top=a['top'];n=60;m=70;P=np.zeros((m,n,3));zc=v[CB][(v[CB][:,1]>c[1])][:,2].min()
    for i in range(m):
        s=i/(m-1); y=top-.35*H-(top-.35*H-a['chao']-.12*H)*min(1,s/.78); fora=max(0,s-.78)/.22; q=min(1,s/.78)
        for j in range(n):
            u=j/(n-1)*2-1; L=(.75+2.5*q**.55+1.1*fora)*H; dob=np.sin(u*21+1.3*np.sin(3*q))*.16*H*q**.5+np.sin(u*37)*.05*H*q
            z=zc-.1*H-(.35*q**.4+2.3*q**1.7)*H+abs(u)**2.4*(1.0*H*(1-.4*q))-dob-fora*10*H*(1-.25*u*u); P[i,j]=[u*L,y+(.02*H if fora else 0)+.05*H*fora*np.sin(u*17+fora*4),z]
    x=P.reshape(-1,3);f=[];t=[]
    for i in range(m-1):
        for j in range(n-1): z=[i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1]; f.append(z);t.append(z)
    W=np.zeros((len(x),F.W.shape[1])); q=np.clip((c[1]-.2*H-x[:,1])/(1.8*H),0,1); r=np.clip((a['peito']-x[:,1])/(4*H),0,1); W[:,F.IDX['cabeca']]=1-q; W[:,F.IDX['col3']]=q*(1-r); W[:,F.IDX['quadril']]=q*r
    return (x,f,t,np.array([[j/(n-1),1-i/(m-1)] for i in range(m) for j in range(n)])),W
def pe(v):
    """sapatilha: o pé liso, sem dedos separados"""
    T=[(a,b) for a,b in F.GR['body'] if all(F.OSSOS[dom[i]][0][:-1] in('pe','ponta') for i in a)]; y0=v[CB][:,1].min(); us=np.unique([i for a,_ in T for i in a]); mp={i:k for k,i in enumerate(us)}; x=[];f=[];t=[];U=[]
    n=40;m=26;ps=[];Ws=[];J=F.juntas(v)
    for l in 'LR':
        p=v[[i for i in us if F.OSSOS[dom[i]][0].endswith(l)]]; z0,z1=p[:,2].min()-.05,p[:,2].max()+.08; an=np.arange(n)/n*A2; R=[]
        for i in range(m):
            s=i/(m-1); z=z0+(z1-z0)*(.5-.5*np.cos(np.pi*s)); q=p[np.abs(p[:,2]-np.clip(z,z0+.3,z1-.35))<.3]; cx=(q[:,0].max()+q[:,0].min())/2; w=(q[:,0].max()-q[:,0].min())/2+.05; h=min(q[:,1].max()-y0,.62 if s>.35 else .75)+.05; e=max(.05,1-abs(2*s-1)**5)**.5; X=np.sign(np.sin(an))*np.abs(np.sin(an))**.75*w*e; Y=np.where(np.cos(an)>0,np.cos(an)**.9 if 0 else np.abs(np.cos(an))**.8*h*(.65+.35*e),0)*1.; R.append(np.stack([cx+X,y0-.08+Y*1.,np.full(n,z)],1))
        k=tubo(np.stack(R)); ps.append(k); W=np.zeros((len(k[0]),F.W.shape[1])); b=np.clip((k[0][:,2]-J[F.IDX['ponta'+l]][2]+.2)/.4,0,1); W[:,F.IDX['pe'+l]]=1-b; W[:,F.IDX['ponta'+l]]=b; Ws.append(W)
    return une(ps),np.concatenate(Ws)
def capa(v):
    a=alt(v);H=(a['top']-a['chao'])/16.6;n=40;m=30;y1=a['ombro']+.75*H;zc=v[TRC][np.abs(v[TRC][:,1]-a['peito'])<.4][:,2].min();P=np.zeros((m,n,3))
    for i in range(m):
        s=i/(m-1)
        for j in range(n): u=j/(n-1)*2-1; P[i,j]=[u*(1.5+1.6*s)*H,y1-s*(y1-a['joelho'])-.55*H*abs(u)**2*(1-s)*.8,zc-.18*H-1.5*H*s**1.4+abs(u)**2.5*1.0*H*(1-s)-np.sin(u*13+s)*.2*H*s]
    x=P.reshape(-1,3);f=[[i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1] for i in range(m-1) for j in range(n-1)]; W=np.zeros((len(x),F.W.shape[1])); r=np.clip((a['peito']-x[:,1])/(4*H),0,1); W[:,F.IDX['col3']]=1-r;W[:,F.IDX['quadril']]=r
    return (x,f,f,np.array([[j/(n-1),1-i/(m-1)] for i in range(m) for j in range(n)])),W
CIMA=None
def batina(v):
    """em cima, a própria superfície do corpo afastada e alisada; embaixo, o pano reto"""
    global CIMA
    a=alt(v);H=(a['top']-a['chao'])/16.6
    if CIMA is None:
        J=a['J']; fora=lambda i:F.OSSOS[dom[i]][0]; q=[(f,t) for f,t in F.GR['body'] if all(fora(k)[:-1] in('ombro','braco','ante','torce') or fora(k) in('col1','col2','col3') or (fora(k)=='pescoco' and v[k][1]<a['pesc']+.35*H) for k in f)]
        us=np.unique([k for f,_ in q for k in f]); mp={k:n for n,k in enumerate(us)}; ed=np.array(sorted({(min(mp[x],mp[y]),max(mp[x],mp[y])) for f,_ in q for x,y in zip(f,f[1:]+f[:1])})); CIMA=(us,[[mp[k] for k in f] for f,_ in q],ed)
    us,f,ed=CIMA; x=v[us].copy(); T=np.array([[p[0],p[k],p[k+1]] for p in f for k in range(1,len(p)-1)]); g=np.bincount(ed.ravel(),minlength=len(x))[:,None]
    def liso(x,n):
        for _ in range(n): m=np.zeros_like(x);np.add.at(m,ed[:,0],x[ed[:,1]]);np.add.at(m,ed[:,1],x[ed[:,0]]);x=.4*x+.6*m/g
        return x
    borda=x.copy(); x=liso(x,7); no=np.cross(x[T[:,1]]-x[T[:,0]],x[T[:,2]]-x[T[:,0]]); n=np.zeros_like(x)
    for k in range(3): np.add.at(n,T[:,k],no)
    n=liso(n/np.linalg.norm(n,axis=1,keepdims=True),3); n/=np.linalg.norm(n,axis=1,keepdims=True); J=a['J']; fl=np.zeros(len(x))
    for l in 'LR': A,B=J[F.IDX['ante'+l]],J[F.IDX['mao'+l]]; u=((v[us]-A)@(B-A))/((B-A)@(B-A)); m=np.array([F.OSSOS[dom[k]][0][-1]==l and F.OSSOS[dom[k]][0][:-1] in('ante','torce') for k in us]); fl[m]=np.clip(u[m],0,1)**1.6*.75
    x=x+n*(.2+fl)[:,None]*H; P,_,_=saia(v,n=128,barra=.35,roda=.34,topo='gola',pregas=.75); P=P[8:]; k=tubo(P); uv=np.stack([x[:,0]*.1,x[:,1]*.1],1); up=(x,f,f,uv)
    return une([k,up]),np.concatenate([pesos(k[0],v,a,H,True),F.W[us]])
def grava(base,nome,fn,some=None):
    c=M.BASES[base]; v=F.corpo(**c); adulto=base in('mulher','homem'); D={k:F.corpo(**{**c,**x})-v for k,x in(M.ADULTO if adulto else M.CRIANCA).items()}
    (x,f,t,uv),W=fn(v); d={k:fn(v+q)[0][0]-x for k,q in D.items()}
    M.pack(base+'-'+nome,F.malha(x,f,t,uv,W),d,{},{'_arr':{'some':some(v).astype('u2')}} if some else {})
def abaixo(tipo):
    def g(v):
        a=alt(v);H=(a['top']-a['chao'])/16.6;y=v[:,1]; tr=np.isin(np.arange(len(v)),TRC)
        if tipo=='noiva': return np.where(tr&(y<a['peito']-1.0*H)&(y>a['chao']+1.2*H))[0]
        if tipo=='pe': return np.where(np.isin(dom,[F.IDX['peL'],F.IDX['peR'],F.IDX['pontaL'],F.IDX['pontaR']])&(y<a['chao']+.42*H))[0]
        return np.where((y<a['pesc']-.4*H)&(y>a['chao']+.9*H)&~np.isin(dom,[F.IDX[n+l] for n in('mao','dedoA','dedoB','polA','polB') for l in 'LR']))[0]
    return g
def comW(fn):
    def g(v): k,a,H=fn(v); return k,pesos(k[0],v,a,H)
    return g
if __name__=='__main__':
    grava('mulher','manto-noiva',comW(noiva),abaixo('noiva')); grava('mulher','veu',veu)
    for b in('mulher','menina'): grava(b,'sapatilha',pe,abaixo('pe'))
    grava('mulher','manto-longo',comW(lambda v:(lambda s:(tubo(s[0]),s[1],s[2]))(saia(v,n=144,barra=.12,roda=.62,pregas=1.,semente=8))),abaixo('noiva'))
    grava('menina','manto-princesa',comW(lambda v:(lambda s:(tubo(s[0]),s[1],s[2]))(saia(v,n=144,barra=2.2 ,roda=1.25,pregas=1.2,semente=5))),abaixo('noiva'))
    for b in('homem','mulher'): grava(b,'manto-batina',batina,abaixo('batina'))
    for b in('menino','menina'): grava(b,'capa',capa)
