# Carros originais, sem marca: a forma nasce de três silhuetas (lado, planta, frente) fundidas e arredondadas; as peças são pintadas por posição real.
import numpy as np, json, sys, os
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt as edt
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from matplotlib.path import Path
from PIL import Image, ImageDraw
P=.0125
def spl(p,n=24):
    p=np.array(p,float);q=np.vstack([p[-1],p,p[0],p[1]]);o=[]
    for i in range(1,len(p)+1):
        a,b,c,d=q[i-1],q[i],q[i+1],q[i+2];t=np.linspace(0,1,n,endpoint=False)[:,None];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.concatenate(o)
smax=lambda a,b,k:np.maximum(a,b)+np.maximum(k-np.abs(a-b),0)**2/(4*k); smin=lambda a,b,k:-smax(-a,-b,k); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
CARROS={
 'hatch':dict(L=4.05,hw=.865,H=1.475,F=.80,T=3.33,R=.312,belt=.97,
  baixo=[(.30,.17),(.10,.22),(.02,.36),(0,.54),(.045,.67),(.17,.775),(.55,.885),(1.0,.96),(1.6,.985),(2.6,1.005),(3.5,1.035),(3.88,1.03),(4.0,.92),(4.045,.72),(4.05,.5),(3.98,.30),(3.80,.19),(3.0,.165),(1.2,.165)],
  cab=[(1.0,.86),(1.02,.96),(1.36,1.17),(1.72,1.355),(2.02,1.44),(2.45,1.472),(3.0,1.458),(3.5,1.405),(3.74,1.335),(3.87,1.17),(3.96,.99),(3.9,.86),(2.5,.84)],
  ws=(1.07,1.80),rw=(3.70,3.95),jan=[(1.42,1.0),(1.90,1.335),(2.12,1.385),(2.5,1.405),(3.0,1.39),(3.36,1.335),(3.56,1.215),(3.52,1.085),(3.0,1.045),(2.2,1.02)],portas=(1.42,2.42,3.28),bpil=2.42,farol=(.47,.60,.735),lant=(.52,.80,.97),porta_mala='hatch'),
 'seda':dict(L=4.52,hw=.88,H=1.46,F=.86,T=3.51,R=.325,belt=.96,
  baixo=[(.30,.165),(.10,.21),(.02,.34),(0,.52),(.05,.66),(.2,.765),(.65,.875),(1.15,.945),(1.8,.97),(2.8,.99),(3.6,1.02),(4.1,1.05),(4.38,1.045),(4.48,.93),(4.515,.72),(4.52,.5),(4.44,.30),(4.25,.19),(3.2,.16),(1.4,.16)],
  cab=[(1.12,.85),(1.14,.945),(1.5,1.15),(1.92,1.35),(2.25,1.432),(2.68,1.458),(3.1,1.44),(3.45,1.37),(3.75,1.235),(4.05,1.075),(4.1,.96),(4.0,.86),(2.6,.84)],
  ws=(1.20,2.02),rw=(3.38,4.0),jan=[(1.62,.985),(2.12,1.325),(2.36,1.373),(2.75,1.39),(3.1,1.37),(3.4,1.30),(3.66,1.18),(3.78,1.085),(3.5,1.05),(2.5,1.01)],portas=(1.62,2.62,3.5),bpil=2.62,farol=(.47,.59,.725),lant=(.50,.80,.985),porta_mala='seda'),
 'suv':dict(L=4.36,hw=.90,H=1.63,F=.84,T=3.47,R=.348,belt=1.08,
  baixo=[(.34,.235),(.13,.27),(.03,.42),(0,.62),(.03,.80),(.13,.92),(.5,1.01),(1.05,1.065),(1.7,1.09),(2.7,1.11),(3.7,1.14),(4.14,1.135),(4.29,1.02),(4.35,.80),(4.36,.58),(4.29,.38),(4.1,.26),(3.2,.225),(1.3,.225)],
  cab=[(1.05,.96),(1.07,1.07),(1.38,1.28),(1.74,1.49),(2.06,1.585),(2.55,1.627),(3.15,1.618),(3.72,1.575),(3.98,1.505),(4.13,1.32),(4.24,1.1),(4.15,.97),(2.6,.95)],
  ws=(1.13,1.84),rw=(3.92,4.22),jan=[(1.48,1.115),(1.94,1.465),(2.18,1.525),(2.6,1.55),(3.15,1.545),(3.62,1.50),(3.86,1.38),(3.82,1.21),(3.3,1.17),(2.3,1.135)],portas=(1.48,2.48,3.42),bpil=2.48,farol=(.45,.74,.865),lant=(.50,.88,1.06),porta_mala='hatch'),
}
def sdf2(pts,xs,zs):
    p=spl(pts); d=np.diff(np.vstack([p,p[:1]]),axis=0); q=np.concatenate([p+d*t for t in(0,.5)]); X,Z=np.meshgrid(xs,zs,indexing='ij'); g=np.stack([X.ravel(),Z.ravel()],1); k=cKDTree(q).query(g)[0]; return gaussian_filter(np.where(Path(p).contains_points(g),-k,k).reshape(X.shape),1.5)
def corpo(c):
    L,hw,H=c['L'],c['hw'],c['H']; x=np.arange(-.12,L+.12,P); y=np.arange(-.05,hw+.08,P); z=np.arange(.08,H+.08,P); X,Y,Z=np.meshgrid(x,y,z,indexing='ij')
    a=np.abs(Y)/hw; dx=.20*a**2.6*(1-ss(.2,1.3,X))-.16*a**2.8*ss(L-1.1,L-.15,X) # frente e traseira curvas, vistas de cima
    xs=np.arange(-.6,L+.6,.01); zs=np.arange(-.1,H+.4,.01); am=lambda S,u,w:map_coordinates(S,[(u+.6)/.01,(w+.1)/.01],order=1,mode='nearest')
    lb=sdf2(c['baixo'],xs,zs); cb=sdf2(c['cab'],xs,zs); b=c['belt']
    W=hw-.012-.075*np.clip((.62*b/.97-Z)/.45,0,1)**2-.055*np.clip((Z-.70*b/.97)/.32,0,1.3)**1.6; W+=.010*ss(-.02,.02,Z-(.735*b/.97+.018*(X-L/2)))*(1-ss(.0,.14,Z-(.735*b/.97+.018*(X-L/2))))*ss(.7,1.2,X)*(1-ss(L-.8,L-.3,X)); W-=.016*np.exp(-((Z-.45)/.09)**2)*ss(c['F']+.4,c['F']+.7,X)*(1-ss(c['T']-.7,c['T']-.4,X)) # vinco e concavidade da porta
    for cx in(c['F'],c['T']): r=np.hypot(X-cx,Z-c['R']); W+=.016*(1-ss(c['R']+.075,c['R']+.17,r))
    low=smax(am(lb,X-dx,Z+.02*a**3+.012*np.exp(-((np.abs(Y)-.5*hw)/.07)**2)*0),np.abs(Y)-W,.10)
    m=(c['ws'][1]+c['rw'][0])/2; Wc=hw-.085-.33*np.clip((Z-b)/(H-b),-.2,1.1)*(1+.12*np.clip((Z-b)/(H-b),0,1))-.075*((X-m)/1.4)**2; dc=.17*a**2.2*(1-ss(m-.6,m,X))-.10*a**2.2*ss(m+.4,m+1.2,X)
    cab=smax(am(cb,X-dc,Z+.035*a**2.5),np.abs(Y)-Wc,.085); s=smin(low,cab,.045)
    # entradas de ar da frente
    yz=lambda y0,z0,w,h,r:np.hypot(np.maximum(np.abs(np.abs(Y)-y0)-w+r,0),np.maximum(np.abs(Z-z0)-h+r,0))+np.minimum(np.maximum(np.abs(np.abs(Y)-y0)-w+r,np.abs(Z-z0)-h+r),0)-r
    k=b/.97; e=c['R']*0
    for g,pf in((yz(0,.335*k,.46,.075*k,.04),.05),(yz(0,.625*k,.33,.045*k,.03),.028),(yz(.70*hw/.865,.36*k,.075,.055*k,.03),.03)): s=np.where(X<.7,smax(s,-smax(g,-(s+pf),.012),.012),s)
    g=yz(0,.40*k,.36,.10*k,.03); s=np.where(X>L-.6,smax(s,-smax(g,-(s+.02),.012),.012),s) # vão da placa
    for cx in(c['F'],c['T']): s=smax(s,-smax(np.hypot(X-cx,Z-c['R'])-c['R']-.042,(hw-.32)-np.abs(Y),.02),.014)
    return x,y,z,s
def alt(c): # atlas: (nome, origem px, escala)
    return 2048/ (c['L']+.1)
def monta(nome,c):
    L,hw,H=c['L'],c['hw'],c['H']; x,y,z,s=corpo(c); v,f,_,_=marching_cubes(s,0); o=np.array([x[0],y[0],z[0]])
    sm=gaussian_filter(s,1.7); gr=[np.gradient(sm,axis=i) for i in range(3)]; n=np.stack([map_coordinates(g,v.T,order=1) for g in gr],1); n/=np.linalg.norm(n,axis=1,keepdims=True); v=v*P+o
    k=v[f].mean(1)[:,1]>-.005; f=f[k]; v[:,1]=np.maximum(v[:,1],0); m=v[:,1]<.004; n[m,1]=0; n/=np.linalg.norm(n,axis=1,keepdims=True); f=f[:,::-1] if np.einsum('ij,ij->',np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),n[f[:,0]])<0 else f
    np.savez(f'{nome}.npz',v=v.astype('f4'),n=n.astype('f4'),f=f.astype('u4')); print(nome,len(f)); return x,y,z,s
def prof(s,eixo,frente): # profundidade da superfície olhando por um eixo
    q=s<0; q=q if frente else np.flip(q,eixo); i=q.argmax(eixo).astype(float); tem=q.any(eixo); a=np.take_along_axis(s if frente else np.flip(s,eixo),np.maximum(i.astype(int)-1,0)[...,None].swapaxes(-1,eixo) if eixo==2 else np.expand_dims(np.maximum(i.astype(int)-1,0),eixo),eixo).squeeze(eixo); b=np.take_along_axis(s if frente else np.flip(s,eixo),np.expand_dims(i.astype(int),eixo),eixo).squeeze(eixo); i=i-1+a/np.maximum(a-b,1e-6); return np.where(tem,i if frente else s.shape[eixo]-1-i,np.nan)
def tinge(nome,c,g):
    x,y,z,s=g; L,hw,H,R,b=c['L'],c['hw'],c['H'],c['R'],c['belt']; e=2048/(L+.1); K=b/.97; hs=int(np.ceil((H+.06)*e)); ht=int(np.ceil((hw+.06)*e)); hf=int(np.ceil((H-.25)*e)); wf=ht
    A=2048; cor=np.zeros((A,A,4)); orm=np.zeros((A,A,3)); emi=np.zeros((A,A,3)); alt_=np.zeros((A,A)); vid=np.zeros((A,A)); cor[...]=[.02,.02,.02,0]; orm[...]=[0,.8,0]
    ret={'lado':(0,0,2048,hs),'topo':(0,hs+8,2048,ht),'frente':(0,hs+ht+16,wf,A-hs-ht-16),'tras':(wf+8,hs+ht+16,wf,A-hs-ht-16)}; zt=(A-hs-ht-16)/e
    def carta(nm):
        X0,Y0,w,h=ret[nm]; i,j=np.meshgrid(np.arange(w)+.5,np.arange(h)+.5); 
        if nm=='lado': X=i/e-.05; Z=H+.03-j/e; q=prof(s,1,False); Y=map_coordinates(np.nan_to_num(q,nan=0)*P+y[0],[(X-x[0])/P,(Z-z[0])/P],order=1,mode='nearest')
        elif nm=='topo': X=i/e-.05; Y=j/e; q=prof(s,2,False); Z=map_coordinates(np.nan_to_num(q,nan=0)*P+z[0],[(X-x[0])/P,(Y-y[0])/P],order=1,mode='nearest')
        else: Y=i/e; Z=H*0+ZT-j/e; q=prof(s,0,nm=='frente'); X=map_coordinates(np.nan_to_num(q,nan=(0 if nm=='frente' else (L-x[0])/P))*P+x[0],[(Y-y[0])/P,(Z-z[0])/P],order=1,mode='nearest')
        return X,Y,Z,(slice(Y0,Y0+h),slice(X0,X0+w))
    ZT=.12+zt; ZT=max(ZT,0)
    poli=lambda pts,X,Z:Path(spl(pts)).contains_points(np.stack([X.ravel(),Z.ravel()],1)).reshape(X.shape)
    def dist(m): return (edt(~m)-edt(m))/e # metros, negativo dentro
    def linha(X,Z,pts,larg=.0035): # distância até uma linha aberta
        p=np.array(pts,float); d=np.full(X.shape,9.)
        for a,q in zip(p,p[1:]): t=np.clip(((X-a[0])*(q[0]-a[0])+(Z-a[1])*(q[1]-a[1]))/max(1e-9,((q-a)**2).sum()),0,1); d=np.minimum(d,np.hypot(X-a[0]-t*(q[0]-a[0]),Z-a[1]-t*(q[1]-a[1])))
        return d-larg
    curva=lambda p:spl_ab(p)
    def spl_ab(p,n=14):
        p=np.array(p,float);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
        for i in range(1,len(p)): a,B,C,D=q[i-1:i+3];t=np.linspace(0,1,n)[:,None];o.append(.5*((2*B)+(C-a)*t+(2*a-5*B+4*C-D)*t*t+(3*B-a-3*C+D)*t**3))
        return np.concatenate(o)
    for nm in ret:
        X,Y,Z,sl=carta(nm); C=np.ones(X.shape+(4,)); O=np.zeros(X.shape+(3,)); O[...]=[1,.34,0]; E=np.zeros(X.shape+(3,)); h=np.zeros(X.shape); V_=np.zeros(X.shape); rg=np.random.default_rng(1)
        def pinta(m,col,rug=.5,met=0,verniz=0,emi=None):
            V_[...]=V_*(1-np.clip(m,0,1))+(np.clip(m,0,1) if col[1] in(.02,.022) and rug<.05 else 0); a=np.clip(m,0,1)[...,None]; C[...]=C*(1-a)+np.array([*col,0])*a; O[...]=O*(1-a)+np.array([verniz,rug,met])*a
            E[...]=E*(1-a)+(np.array(emi)*a if emi is not None else 0)
        cob=lambda d,l=.0012:np.clip(.5-d/l/2,0,1) # borda lisa
        vao=lambda d:(pinta(cob(d),(.012,.012,.013),.7),h.__isub__(.6*np.clip(1-np.maximum(d,0)/.006,0,1)))
        # plástico de baixo
        inf=(.275 if nome!='suv' else .40)*K**0; pinta(cob(Z-inf+.02*0),(.035,.035,.037),.62)
        if nome=='suv':
            for cx in(c['F'],c['T']): pinta(cob(np.hypot(X-cx,Z-R)-R-.095)*(nm=='lado'),(.035,.035,.037),.62)
        if nm=='lado':
            j=dist(poli(c['jan'],X,Z)); jan=(X>1)&1; pinta(cob(j-.017),(.015,.015,.016),.35,0,.6); pinta(cob(j),(.018,.022,.024),.04,.0,1); pinta(cob(np.abs(j-.013)-.0045)*(Z<b+.13)*(nome!='hatch'),(.75,.76,.78),.18,1); bp=np.abs(X-c['bpil']-(Z-b)*.05)-.035; pinta(cob(np.maximum(bp,j)),(.014,.014,.015),.22,0,.8); q3=np.abs(X-c['portas'][2]+.05-(Z-b)*.12)-.012; pinta(cob(np.maximum(q3,j)),(.014,.014,.015),.4)
            p0,p1,p2=c['portas']; zb=inf+.035; topo=lambda u:b+.02
            for l in ([(p0+.05,b+.02),(p0-.06,b-.12),(p0-.10,.55*K),(p0-.03,zb+.02),(p0+.03,zb)],[(p1,b+.04),(p1-.01,.7*K),(p1+.02,zb+.03),(p1+.02,zb)],[(p2+.16,b+.09),(p2+.16,b-.06),(p2+.02,.74*K),(p2-.14,.55*K),(p2-.26,zb+.05),(p2-.30,zb)]): vao(linha(X,Z,spl_ab(l),.0025))
            vao(linha(X,Z,[(p0+.03,zb),(p2-.30,zb)],.0025))
            for px in(p1-.17,p2-.10): # maçanetas
                zz=.80*K+(px-L/2)*.02; d=np.maximum(np.abs(X-px)-.085,np.abs(Z-zz)-.018); r=np.hypot(np.maximum(np.abs(X-px)-.075,0),np.maximum(np.abs(Z-zz)-.012,0))-.018; h+=-.5*np.clip(1-np.abs(r)/.01,0,1)*(r>0); pinta(cob(np.abs(r)-.002)*.6,(.03,.03,.03),.6); h+=1.1*np.clip(-r/.014,0,1)
            r=np.hypot(X-(c['T']+.30),(Z-.80*K)); r=np.maximum(np.abs(X-c['T']-.29)-.055,np.abs(Z-.83*K)-.055); vao(np.abs(np.hypot(np.maximum(np.abs(X-c['T']-.29)-.045,0),np.maximum(np.abs(Z-.83*K)-.045,0))-.02)-.0018)*1 if False else None
            d=np.abs(np.hypot(np.maximum(np.abs(X-c['T']-.27)-.045,0),np.maximum(np.abs(Z-.835*K)-.04,0))-.02)-.0018; vao(d)
            vao(linha(X,Z,spl_ab([(.42,.60*K),(.60,.56*K),(c['F']-R+.0,.50*K)]),.0022)); vao(linha(X,Z,spl_ab([(L-.40,.62*K),(L-.30,.58*K),(c['T']+R+.02,.48*K)]),.0022)); d=np.maximum(np.abs(X-c['F']-R-.12)-.035,np.abs(Z-.70*K)-.010); pinta(cob(d),(.9,.35,.05),.2,0,1) # vãos dos para-choques e pisca lateral
        if nm=='topo':
            w0,w1=c['ws']; r0,r1=c['rw']; t=(X-w0)/(w1-w0); lat=hw-.185-.20*np.clip(t,0,1); cur=.17*(Y/hw)**2.2; d=np.maximum(np.maximum(w0+.02+cur-X,X-w1+.03-cur),Y-lat); j=d; pinta(cob(j-.022),(.012,.012,.013),.3,0,.6); pinta(cob(j),(.016,.02,.022),.035,0,1)
            pinta(cob(np.maximum(np.maximum(w0-.085+cur-X,X-w0-.03-cur),Y-hw+.16)),(.02,.02,.021),.7)
            for a,bq in(((w0+.02,.60),(w0+.16,.12)),((w0+.0,.05),(w0+.13,-.4))): d=linha(X-cur,Y,[a,bq],.007); pinta(cob(d),(.01,.01,.01),.5); h+=1.2*np.clip(1-np.maximum(d,0)/.006,0,1)*(d<.006)
            lr=hw-.275-.05*np.clip((r0+.2-X)/.4,0,1); cr=-.10*(Y/hw)**2.2; d=np.maximum(np.maximum(r0+.01+cr-X,X-r1-cr+.01),Y-lr-(.10 if c['porta_mala']=='seda' else 0)*np.clip((X-r0)/(r1-r0),0,1)); pinta(cob(d-.02),(.012,.012,.013),.3,0,.6); pinta(cob(d),(.016,.02,.022),.04,0,1)
            if c['porta_mala']=='seda':
                for k in range(9): pinta(cob(np.maximum(np.abs(X-(r0+.09+k*.055)-cr)-.0012,d+.03))*.7,(.10,.05,.03),.3)
            # capô
            hz=lambda u:.62*hw+.13*np.clip((u-.3)/.8,0,1); vao(np.maximum(np.abs(Y-hz(X))-.0025,np.maximum(.20-X,X-w0+.05))); h+=.5*np.clip(1-np.abs(Y-.34-.10*(X-.3))/.05,0,1)*(X<w0-.1)*(X>.25)
            for yy in(.42*hw/.865,): vao(np.maximum(np.abs(Y-(Wt:=.40))-.0016,np.maximum(w1-X+.06,X-r0+.05)))
            if c['porta_mala']=='seda': vao(np.maximum(np.abs(Y-hw+.17)-.0025,r1+.05-X)); vao(np.maximum(np.abs(X-r1-.045-cr)-.0025,Y-hw+.17))
        if nm in('frente','tras'):
            fr=nm=='frente'; k=K
            rr=lambda y0,z0,w,hh,r:np.hypot(np.maximum(np.abs(Y-y0)-w+r,0),np.maximum(np.abs(Z-z0)-hh+r,0))+np.minimum(np.maximum(np.abs(Y-y0)-w+r,np.abs(Z-z0)-hh+r),0)-r
            if fr:
                for d in(rr(0,.335*k,.455,.07*k,.035),rr(0,.625*k,.325,.041*k,.028),rr(.70*hw/.865,.36*k,.07,.05*k,.028)):
                    col=((Y*40+(np.floor(Z*62)%2)*.5)%1-.5); fav=np.hypot(col/40,((Z*62)%1-.5)/62); pinta(cob(d),(.012,.012,.013),.55); pinta(cob(np.maximum(d,.0055-fav))*.9,(.05,.05,.053),.35); h+=np.where(d<0,.8*np.clip((fav-.004)/.004,0,1)-.8,0)
                pinta(cob(np.abs(rr(0,.625*k,.33,.046*k,.03))-.004),(.78,.79,.8),.16,1); pinta(cob(np.maximum(np.abs(Z-.625*k)-.0045,Y-.32)),(.78,.79,.8),.16,1); d=np.hypot(Y/1.35,Z-.625*k)-.034; pinta(cob(d),(.03,.03,.032),.2,.0,1); pinta(cob(np.abs(d)-.004),(.85,.86,.87),.12,1)
                d=np.hypot(Y-.70*hw/.865,Z-.36*k)-.032; pinta(cob(d),(.8,.82,.84),.12,.6,1,(.25,.25,.22)); vao(np.maximum(np.abs(Z-.765*k-.03*0+.05*(Y/hw)**2)-.0025,Y-.60*hw))
            else:
                v0,v1=c['rw']
                if c['porta_mala']=='hatch':
                    zr=b+.075; tt=H-.105; lt=hw-.35-.16*np.clip((Z-zr)/(tt-zr),0,1); d=np.maximum(np.maximum(zr-Z,Z-tt),Y-lt-.06); pinta(cob(d-.022),(.012,.012,.013),.3,0,.6); pinta(cob(d),(.016,.02,.022),.04,0,1)
                    for q in range(9): pinta(cob(np.maximum(np.abs(Z-(zr+.05+q*.032))-.0012,d+.03))*.7,(.10,.05,.03),.3)
                    d=linha(Y,Z,[(-.05,zr-.01),(.36,zr+.045)],.007); pinta(cob(d),(.01,.01,.01),.5); vao(np.maximum(np.abs(Y-(lt+.17))-.0025,np.maximum(.56*k-Z,Z-tt-.02)))
                vao(np.maximum(np.abs(Z-.545*k)-.0025,Y-hw*.80)); d=rr(0,.40*k,.355,.095*k,.03); pinta(cob(d),(.03,.03,.032),.6); d=np.maximum(np.abs(Y)-.22,np.abs(Z-.70*k)-.012); pinta(cob(d),(.78,.79,.8),.16,1); d=np.maximum(np.abs(Y-.62)-.05,np.abs(Z-.33*k)-.012); pinta(cob(d),(.5,.02,.02),.2,0,1); d=np.maximum(np.abs(Y-.50)-.05,np.abs(Z-.245*k)-.02); pinta(cob(d)*(nome!='hatch'),(.7,.7,.72),.2,1)
        # farol e lanterna: abraçam o canto, por isso usam a posição real
        if nm!='topo' or 1:
            q0,z0,z1=c['farol']; q=Y+.95*np.maximum(X-.10,0); t=np.clip((q-q0)/(1.08-q0),0,1); lo=z0*K**0+.055*t**1.2; hi=z1+.062*t**.8; d=np.maximum(np.maximum(lo-Z,Z-hi),np.maximum(q0+.10*np.clip((Z-z0)/(z1-z0),0,1)*0+.03*np.clip((hi-Z)/.1,0,1)-q,q-1.10+.5*np.maximum(hi-Z,0))); on=(X<.75)
            pinta(cob(d-.005)*on,(.01,.01,.011),.4); pinta(cob(d)*on,(.20,.21,.22),.10,.55,1)
            for a,rl in((.20,.036),(.45,.036)): # projetores
                qq=q0+a*(1.02-q0)+.02; zc=(z0+z1)/2+.055*a+.002; r=np.hypot(q-qq,Z-zc)-rl; pinta(cob(np.maximum(r-.009,d+.004))*on,(.05,.05,.055),.2,.9); pinta(cob(np.maximum(r,d+.004))*on,(.86,.90,.94),.03,.2,1,(1,.95,.82)); pinta(cob(np.maximum(np.abs(r+.012)-.002,d+.004))*on,(.25,.28,.3),.1,.5,1,(.5,.5,.45))
            pinta(cob(np.maximum(np.abs(Z-lo-.013)-.005,d+.006))*on,(.95,.97,1),.1,0,1,(1.,.97,.9)); pinta(cob(np.maximum(np.maximum(d+.006,.86-q),np.abs(Z-(lo+hi)/2-.01)-.02))*on,(.75,.38,.08),.12,0,1)
            q0,z0,z1=c['lant']; q=Y+.95*np.maximum(L-.09-X,0); t=np.clip((q-q0)/(1.05-q0),0,1); lo=z0-.02*t+.0; hi=z1-.0*t; d=np.maximum(np.maximum(lo-Z,Z-hi),np.maximum(q0+.06*(hi-Z)/.17-q,q-1.08-.35*(Z-z0))); on=(X>L-.7)
            pinta(cob(d-.005)*on,(.01,.01,.011),.4); pinta(cob(d)*on,(.30,.008,.010),.08,0,1,(.22,.004,.004)); an=np.abs(d+.022)-.007; pinta(cob(np.maximum(an,d))*on,(.62,.02,.02),.1,0,1,(1.,.03,.02)); zc=(z0+z1)/2-.01; pinta(cob(np.maximum(np.abs(Z-zc)-.017,np.maximum(d+.036,.80-q)))*on,(.75,.76,.78),.1,.3,1); pinta(cob(np.maximum(np.abs(Z-zc-.034)-.011,np.maximum(d+.036,.80-q)))*on,(.70,.28,.05),.1,0,1)
        # caixa de roda e fundo: preto fosco
        for cx in(c['F'],c['T']): r=np.hypot(X-cx,Z-R)-R-.040; pinta(cob(np.maximum(r,Z-R-R-.2)),(.008,.008,.008),.95)
        pinta(cob(Z-.20*K**.0+(.0 if nome!='suv' else -.06)),(.015,.015,.015),.9)
        suj=ss(.55,.18,Z)*.10; C[...,:3]*=(1-suj)[...,None]; vid[sl]=V_; cor[sl]=C; orm[sl]=O; emi[sl]=E; alt_[sl]=h
    gx=np.gradient(alt_,axis=1)*1.6; gy=np.gradient(alt_,axis=0)*1.6; nn=np.stack([-gx,gy,np.ones_like(gx)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    S='/home/claude/jogo/site/assets/carros/'; os.makedirs(S,exist_ok=True); sr=lambda a:np.where(a<.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055); u=lambda a:(np.clip(a,0,1)*255).round().astype('u1')
    cor[...,:3]*=1-cor[...,3:]; rgb=np.concatenate([sr(cor[...,:3]),.02+.98*cor[...,3:]],-1); Image.fromarray(u(np.concatenate([rgb[...,:3],1-.8*vid[...,None]],-1))).save(S+nome+'-cor.webp',quality=93,method=6,exact=True,alpha_quality=100); M=np.stack([cor[...,3],orm[...,1],orm[...,2]],-1); Image.fromarray(u(M)).save(S+nome+'-mat.webp',lossless=True); Image.fromarray(u(nn*.5+.5)).save(S+nome+'-nor.webp',lossless=True); Image.fromarray(u(sr(emi))).resize((1024,1024),Image.LANCZOS).save(S+nome+'-luz.webp',quality=90,method=6)
    json.dump(dict(e=e/2048,ret={k:[a/2048 for a in v] for k,v in ret.items()},ZT=ZT,**{k:c[k] for k in('L','hw','H','F','T','R','belt')}),open(nome+'.json','w'))
if __name__=='__main__':
    for n in(sys.argv[1:] or CARROS): tinge(n,CARROS[n],monta(n,CARROS[n]))
