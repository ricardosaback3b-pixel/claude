# Guarda-roupa por peça: separa camisa, manga, calça e bermuda dos conjuntos do MakeHuman (CC0), com corte limpo e folga. Saias e vestidos vêm do molde próprio.
import fabrica as F, modelos as M, vestido as D, numpy as np, sys
from scipy.spatial import cKDTree
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); NOM=[F.OSSOS[i][0] for i in F.W.argmax(1)]
def ilhas(t): # grupos de faces ligadas no desenho (uv)
    p={}
    def a(i):
        while p.setdefault(i,i)!=i:p[i]=p[p[i]];i=p[i]
        return i
    for q in t:
        for k in q[1:]:p[a(k)]=a(q[0])
    return np.array([a(q[0]) for q in t])
CONJ={'h':('male_casualsuit04',.42),'m':('female_casualsuit01',.42),'ms':('female_casualsuit02',.42)}
def faz(b,nome,conj,parte,ajuste=None,manga=True):
    c=M.BASES[b];v=F.corpo(**c);D_={k:F.corpo(**{**c,**x})-v for k,x in(M.ADULTO if b in('mulher','homem') else M.CRIANCA).items()};arq,cy=CONJ[conj];P=F.pacote('outfit_'+arq);x,f,t,uv,pw=F.veste(v,P);W=pw(F.W);d={k:F.veste(v+q,P)[0]-x for k,q in D_.items()}
    il=ilhas(t);dom=W.argmax(1);usa=[]
    for g in np.unique(il):
        k=np.where(il==g)[0];ids=np.unique([i for q in k for i in f[q]]);J=F.juntas(v);y=x[ids][:,1].mean();braco=np.isin([F.OSSOS[i][0][:-1] for i in dom[ids]],['braco','ante']).mean()>.45;emb=(y<J[F.IDX['quadril']][1]-.35)
        cima=not emb
        if (parte=='cima')==cima and (manga or not braco): usa+=list(k)
    f=[list(f[q]) for q in usa];t=[list(t[q]) for q in usa];J=F.juntas(v);U=(v[D.CB][:,1].max()-v[D.CB][:,1].min())/16.6
    if ajuste: x,f,t,uv,W,d=ajuste(x,f,t,uv,W,d,J,U,v)
    some,funda=cobre(v,x,f,parte,manga,J,U)
    m=F.malha(x,f,t,uv,W);M.pack(b+'-'+nome,m,d,{},{'_arr':{'some':some.astype('u2'),**({'funda':funda.astype('u2')} if len(funda) else {})}})
CORPOV=[a for a in M.CORPO]
def cobre(v,x,f,parte,manga,J,U): # esconde só a pele que está mesmo por baixo do pano, longe da borda
    us=np.unique([i for q in f for i in q]);from collections import Counter
    e=Counter((min(a,b),max(a,b)) for q in f for a,b in zip(q,q[1:]+q[:1]));
    p2={tuple(np.round(x[i],3)):i for i in us}; e2=Counter(tuple(sorted((tuple(np.round(x[a],3)),tuple(np.round(x[b],3))))) for q in f for a,b in zip(q,q[1:]+q[:1])); bo=np.array([k[0] for k,n in e2.items() if n==1]) if any(n==1 for n in e2.values()) else np.zeros((1,3))+99
    d,_=cKDTree(x[us]).query(v[D.CB]);db,_=cKDTree(bo).query(v[D.CB]);ax=np.min([np.linalg.norm(v[D.CB]-(J[F.IDX['braco'+l]]-[0,.7*U,0]),axis=1) for l in 'LR'],0);ok=(d<.42*U)&(db>.42*U)&(d<db*.9);return D.CB[ok&(ax>1.05*U)],D.CB[(ok&(ax<=1.05*U))|((d<.42*U)&(db>.24*U)&~ok)] # a axila fica inteira: ali o pano abre quando o braço mexe
def plano(y0f): # corta as pernas numa altura, reto
    def g(x,f,t,uv,W,d,J,U,v):
        y0=y0f(J,U);k=[i for i,q in enumerate(f) if max(x[a][1] for a in q)>y0];f=[f[i] for i in k];t=[t[i] for i in k];x=x.copy();us=np.unique([i for q in f for i in q]);b=us[x[us][:,1]<y0];x[b,1]=y0;return x,f,t,uv,W,d
    return g
def folga(q,perna=False,hem=None): # abre o pano para fora do osso, mais perto da barra
    def g(x,f,t,uv,W,d,J,U,v):
        x=x.copy();dom=W.argmax(1)
        if perna:
            jo=J[F.IDX['canelaL']][1];cx=J[F.IDX['coxaL']]
            for s in(1,-1):
                m=(np.sign(x[:,0])==s)&(x[:,1]<cx[1]);c=np.stack([np.full(m.sum(),s*abs(cx[0])*.92),x[m][:,1],np.full(m.sum(),cx[2])],1);h=ss(cx[1]+.3*U,jo,x[m][:,1])[:,None];r=x[m]-c;x[m]=c+r*(1+q*h*np.array([.75,0,1.]))
        else:
            tr=np.isin([F.OSSOS[i][0] for i in dom],['quadril','col1','col2','coxaL','coxaR']);h=ss(J[F.IDX['col3']][1]-.2*U,J[F.IDX['quadril']][1],x[:,1]);c=np.stack([np.zeros(len(x)),x[:,1],np.full(len(x),J[F.IDX['col1']][2]+.1*U)],1);r=x-c;an=np.arctan2(r[:,0],r[:,2]);x=np.where(tr[:,None],c+r*(1+q*h*(1+.35*np.sin(an*5+1)+.25*np.sin(an*9+x[:,1]*.4)))[:,None],x)
            for l in 'LR':
                A,B=J[F.IDX['braco'+l]],J[F.IDX['ante'+l]];e=(B-A)/np.linalg.norm(B-A);m=np.array([F.OSSOS[i][0] in('braco'+l,'ante'+l) for i in dom]);u=((x-A)@e);c=A+np.outer(u,e);h=ss(.2,1.3,u/U)[:,None];x=np.where(m[:,None],c+(x-c)*(1+q*1.1*h),x)
        return x,f,t,uv,W,d
    return g
def seq(*g):
    def h(x,f,t,uv,W,d,J,U,v):
        for k in g:x,f,t,uv,W,d=k(x,f,t,uv,W,d,J,U,v)
        return x,f,t,uv,W,d
    return h
jo=lambda J:J[F.IDX['canelaL']][1]; cx=lambda J:J[F.IDX['coxaL']][1]
def saia(comp,roda,pregas=.9,cima=True,sem=4,n=128):
    def g(v):
        a=D.alt(v);U=(a['top']-a['chao'])/16.6;y0=a['cint']+.10*U;P,_,_=D.saia(v,n=n,barra=max(.12*U,(y0-comp*U)-a['chao']),roda=roda,pregas=pregas,semente=sem,topo='gola');P=P[15:];k=D.tubo(P);return k,D.pesos(k[0],v,a,U)
    return g
def some_saia(v): a=D.alt(v);U=(a['top']-a['chao'])/16.6;y=v[:,1];return np.where(np.isin(np.arange(len(v)),D.TRC)&(y<a['cint']-.1*U)&(y>a['coxa']-1.1*U))[0]
if __name__=='__main__':
    for b in('homem','menino'):
        faz(b,'camiseta','h','cima',folga(.10));faz(b,'camisetao','h','cima',folga(.17));faz(b,'regata','h','cima',folga(.12),manga=False);faz(b,'calca','h','baixo');faz(b,'bermuda','h','baixo',seq(plano(lambda J,U:jo(J)+.12*U),folga(.20,True)));faz(b,'sunga','h','baixo',seq(plano(lambda J,U:cx(J)-.95*U),folga(.10,True)))
    for b in('mulher','menina'):
        faz(b,'camiseta','m','cima',folga(.03));faz(b,'camisetao','m','cima',folga(.13));faz(b,'regata','m','cima',folga(.02),manga=False);faz(b,'calca','m','baixo');faz(b,'short','ms','baixo');faz(b,'bermuda','m','baixo',seq(plano(lambda J,U:jo(J)+.3*U),folga(.12,True)))
        D.grava(b,'saia',saia(3.2,.75),some_saia)
    D.grava('mulher','saia-midi',saia(5.4,.62),some_saia);D.grava('mulher','saia-longa',saia(8.2,.60,1.),some_saia)
