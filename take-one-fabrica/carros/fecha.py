import numpy as np,json,sys,gzip,os,subprocess
from PIL import Image,ImageDraw,ImageFont
S='/home/claude/jogo/site/assets/carros/'
def amostras(n): # cantos livres do atlas: cores lisas e a placa
    c=Image.open(S+n+'-cor.webp').convert('RGBA');m=Image.open(S+n+'-mat.webp').convert('RGB');o=Image.open(S+n+'-nor.webp').convert('RGB');dc,dm,dn=[ImageDraw.Draw(i) for i in(c,m,o)]
    for k,(cor,mat) in enumerate([((0,0,0),(255,87,0)),((40,40,42),(0,155,0)),((226,228,230),(0,35,255)),((150,160,170),(0,6,255)),((190,30,30),(0,30,0))]): # tinta, plástico, cromo, espelho, vermelho
        b=[1100+k*150,1500,1240+k*150,1640];dc.rectangle(b,fill=cor);dm.rectangle(b,fill=mat);dn.rectangle(b,fill=(128,128,255))
    b=[1100,1700,1900,1960];dc.rectangle(b,fill=(238,239,240));dc.rectangle([1100,1700,1900,1762],fill=(24,60,140));dm.rectangle(b,fill=(0,90,0));dn.rectangle(b,fill=(128,128,255));dc.rectangle([1106,1706,1894,1954],outline=(20,20,22),width=5)
    ft='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';dc.text((1500,1732),'BRASIL',font=ImageFont.truetype(ft,40),fill='white',anchor='mm');dc.text((1500,1858),{'hatch':'TKE1A26','seda':'VDM2B27','suv':'CEN3C28'}[n],font=ImageFont.truetype(ft,150),fill=(18,18,20),anchor='mm')
    c.save(S+n+'-cor.webp',quality=93,method=6,exact=True,alpha_quality=100);m.save(S+n+'-mat.webp',lossless=True);o.save(S+n+'-nor.webp',lossless=True)
SW=[((1170+k*150)/2048,1570/2048) for k in range(5)]
def normais(v,f):
    n=np.zeros_like(v);q=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for k in range(3):np.add.at(n,f[:,k],q)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def solido(fn,nu,nv):
    u,w=np.meshgrid(np.linspace(0,2*np.pi,nu),np.linspace(0,np.pi,nv),indexing='ij');v=fn(u,w).reshape(-1,3);f=[]
    for i in range(nu-1):
        for j in range(nv-1):a=i*nv+j;f+=[[a,a+1,a+nv+1],[a,a+nv+1,a+nv]]
    return v,np.array(f)
def caixa(c,t,r=.0):
    v=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float)*np.array(t)/2+np.array(c);F=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];V=[];f=[];N=[]
    for q in F:
        a=len(V);p=v[q];n=np.cross(p[1]-p[0],p[2]-p[0]);n/=np.linalg.norm(n);V+=list(p);N+=[n]*4;f+=[[a,a+1,a+2],[a,a+2,a+3]]
    return np.array(V),np.array(N),np.array(f)
for n in sys.argv[1:] or('hatch','seda','suv'):
    d=np.load(n+'.npz');J=json.load(open(n+'.json'));
    for k in'vn':d[k].astype('f4').tofile(f'{n}.{k}')
    d['f'].astype('u4').tofile(n+'.f');print(subprocess.run(['node','simpl.mjs',n],capture_output=True,text=True).stdout.strip());amostras(n);L=J['L'];hw_=J['hw'];e=J['e']*2048;R=J['ret'];b=J['belt']
    out={}
    for k in'ab':
        f=np.fromfile(f'{n}.{k}','u4').reshape(-1,3);V,N=d['v'].astype(float),d['n'].astype(float);m=N[f].mean(1);m/=np.linalg.norm(m,axis=1,keepdims=True);ce=V[f].mean(1)
        ch=np.where(np.abs(m[:,1])>.60,0,np.where((m[:,0]<-.62),2,np.where(m[:,0]>.62,3,np.where(m[:,2]>-.25,1,4))));CC=__import__('carros').CARROS[n];w0,w1=CC['ws'];x_,y_,z_=ce.T;H_=J['H'];tt=H_-.105;zr=b+.075 # o vidro inteiro fica numa carta só, senão a borda sai serrilhada
        tw=np.clip((x_-w0)/(w1-w0),0,1);cu=.17*(y_/hw_)**2.2;ch=np.where((x_>w0-.06+cu)&(x_<w1+.05+cu)&(y_<hw_-.15-.20*tw)&(z_>b-.08)&(m[:,2]>.05),1,ch)
        if CC['porta_mala']=='hatch':ch=np.where((x_>CC['rw'][0]-.12)&(z_>zr-.05)&(z_<tt+.035)&(y_<hw_-.245-.16*np.clip((z_-zr)/(tt-zr),0,1))&(m[:,0]>.1),3,ch)
        else:ch=np.where((x_>CC['rw'][0]-.05)&(x_<CC['rw'][1]+.05)&(y_<hw_-.24)&(z_>b+.02)&(m[:,2]>.05),1,ch)
        P=[];No=[];U=[];T=[];o=0
        for q in range(5):
            g=f[ch==q]
            if not len(g):continue
            us,inv=np.unique(g,return_inverse=True);v=V[us];X,Y,Z=v.T
            if q==0:x0,y0,w,h=R['lado'];uv=np.stack([x0+(X+.05)*e/2048,y0+(J['H']+.03-Z)*e/2048],1)
            elif q==1:x0,y0,w,h=R['topo'];uv=np.stack([x0+(X+.05)*e/2048,y0+Y*e/2048],1)
            elif q<4:x0,y0,w,h=R['frente' if q==2 else 'tras'];uv=np.stack([x0+Y*e/2048,y0+(J['ZT']-Z)*e/2048],1)
            else:uv=np.tile(SW[1],(len(v),1))
            uv=np.clip(uv,.0005,.9995);t=inv.reshape(-1,3)
            for s in(1,-1):P.append(v*[1,s,1]);No.append(N[us]*[1,s,1]);U.append(uv);T.append((t if s>0 else t[:,::-1])+o);o+=len(v)
        def bota(v,nn,f,uv):
            global_=0
            P.append(v);No.append(nn);U.append(np.tile(uv,(len(v),1)) if np.ndim(uv)==1 else uv);T.append(f+o_[0]);o_[0]+=len(v)
        o_=[o];xm={'hatch':1.50,'seda':1.70,'suv':1.56}[n];hw=J['hw']
        for s in(1,-1):
            def esp(u,w,sx=.075,sy=.115,sz=.075):
                p=lambda a,q:np.sign(a)*np.abs(a)**q;x=p(np.sin(w)*np.cos(u),.72);y=p(np.cos(w),.8);z=p(np.sin(w)*np.sin(u),.72);return np.stack([np.where(x>0,x*.35,x)*sx+xm+.05,(y*sy+hw+.055)*s,z*sz*(1+.12*y)+b+.115],-1)
            nu,nv=(28,16) if k=='a' else(9,6);v,f_=solido(esp,nu,nv);f_=f_ if s>0 else f_[:,::-1];nn=normais(v,f_)
            if (nn*(v-v.mean(0))).sum()<0:nn=-nn;f_=f_[:,::-1]
            bota(v,nn,f_,SW[0]);v,nn,f_=caixa((xm+.088,(hw+.058)*s,b+.117),(.012,.17,.105));bota(v,nn,f_,SW[3]);v,nn,f_=caixa((xm+.03,(hw-.055)*s,b+.055),(.07,.12,.035));bota(v,nn,f_,SW[1])
            zt=lambda q:V[(np.abs(V[:,0]-q)<.12)&(np.abs(V[:,1]-.50)<.05)][:,2].max()
            if n=='suv':v,nn,f_=caixa((2.9,.50*s,zt(2.9)+.045),(1.75,.03,.024));bota(v,nn,f_,SW[2]);[bota(*caixa((q,.50*s,zt(q)+.02),(.09,.028,.07)),SW[1]) for q in(2.08,3.72)]
        # placas: um pouco à frente da superfície, com o texto certo
        uvp=lambda:np.array([[1100,1960],[1900,1960],[1900,1700],[1100,1700]])/2048;zf=.475*b/.97;zr=.40*b/.97
        near=lambda z,fr:(lambda q:q[:,0].min() if fr else q[:,0].max())(V[(np.abs(V[:,2]-z)<.07)&(V[:,1]<.21)])
        x=near(zf,True)-.012;v=np.array([[x,.2,zf-.065],[x,-.2,zf-.065],[x,-.2,zf+.065],[x,.2,zf+.065]]);bota(v,np.tile([-1.,0,0],(4,1)),np.array([[0,1,2],[0,2,3]]),uvp())
        x=near(zr,False)+.004-.0;v=np.array([[x,-.2,zr-.065],[x,.2,zr-.065],[x,.2,zr+.065],[x,-.2,zr+.065]]);bota(v,np.tile([1.,0,0],(4,1)),np.array([[0,1,2],[0,2,3]]),uvp())
        P,No,U=[np.concatenate(a) for a in(P,No,U)];T=np.concatenate(T)
        g=lambda a:np.stack([a[:,1],a[:,2],a[:,0]],1) # jogo: x lado, y cima, z comprimento (frente = -z)
        pos=g(P)-[0,0,L/2];nor=g(No);w=np.einsum('ij,ij->i',np.cross(pos[T[:,1]]-pos[T[:,0]],pos[T[:,2]]-pos[T[:,0]]),nor[T].mean(1));T[w<0]=T[w<0][:,::-1];out[k]=(pos.astype('f4'),nor.astype('f4'),U.astype('f4'),T.astype('u2').ravel());print(n,k,len(P),'v',len(T),'t')
    # por dentro: bancos, painel, volante e motorista, vistos através do vidro
    b=J['belt'];H=J['H'];hw=J['hw'];xs=1.92 if n!='seda' else 2.12;Q=[];Cc=[];Ff=[];oo=[0]
    def pe(c,t,cor,inc=0,q=.55,nu=22,nv=14):
        def fn(u,w):
            p=lambda a:np.sign(a)*np.abs(a)**q;x=p(np.sin(w)*np.cos(u))*t[0]/2;z=p(np.sin(w)*np.sin(u))*t[2]/2;y=p(np.cos(w))*t[1]/2;return np.stack([c[0]+x*np.cos(inc)+z*np.sin(inc),c[1]+y,c[2]-x*np.sin(inc)+z*np.cos(inc)],-1)
        v,g_=solido(fn,nu,nv);Q.append(v);Cc.append(np.tile(cor,(len(v),1)));Ff.append(g_+oo[0]);oo[0]+=len(v)
    SENTA={'hatch':.055,'seda':.065,'suv':.0}[n];couro=(.035,.034,.036);claro=(.09,.085,.08)
    for s in(1,-1):
        pe((xs,.36*s,b-.42-SENTA),(.52,.48,.16),couro);pe((xs+.32,.36*s,b-.12-SENTA),(.15,.46,.66),couro,.28);pe((xs+.44,.36*s,b+.24-SENTA),(.09,.24,.17),couro,.2)
    pe((xs+.98,0,b-.40),(.5,1.22,.16),couro);pe((xs+1.28,0,b-.10),(.15,1.20,.60),couro,.35)
    for y in(.36,-.36):pe((xs+1.38,y,b+.20),(.08,.22,.13),couro,.2)
    pe((xs-.72,0,b-.13),(.52,1.34,.26),(.022,.022,.024),0,.4);pe((xs-.60,-.36,b+.015),(.16,.34,.09),(.015,.015,.016));pe((xs-.50,0,b-.03),(.03,.24,.13),(.01,.02,.03),.2,.3);pe((2.45,0,.30),(2.7,1.4,.10),(.02,.02,.021),0,.3)
    t_=np.linspace(0,2*np.pi,30);w_=np.linspace(0,2*np.pi,9);A_,B_=np.meshgrid(t_,w_,indexing='ij');r_=.18+.014*np.cos(B_);v=np.stack([xs-.33+.014*np.sin(B_)+np.sin(A_)*r_*.42,-.36+np.cos(A_)*r_,b-.075+np.sin(A_)*r_*.9],-1).reshape(-1,3);g_=[[i*9+j,i*9+j+1,(i+1)*9+j+1] for i in range(29) for j in range(8)]+[[i*9+j,(i+1)*9+j+1,(i+1)*9+j] for i in range(29) for j in range(8)];Q.append(v);Cc.append(np.tile((.02,.02,.02),(len(v),1)));Ff.append(np.array(g_)+oo[0]);oo[0]+=len(v)
    m_=json.load(open('motorista-'+n+'.json'));v=np.array(m_['pos']).reshape(-1,3)*.93;c_=np.array(m_['cor']).reshape(-1,3);t_=np.array(m_['tri']).reshape(-1,3) # pessoa da fábrica, já sentada
    t_=t_[~((v[t_][:,:,2].mean(1)>.50)&(v[t_][:,:,1].mean(1)<-.02))];us,iv=np.unique(t_,return_inverse=True);v=v[us];Q.append(np.stack([xs+.10-v[:,2],-.36-v[:,0],b-.345-SENTA+v[:,1]],1));Cc.append(c_[us]);Ff.append(iv.reshape(-1,3)+oo[0]);oo[0]+=len(us)
    q=np.concatenate(Q);fi=np.concatenate(Ff);gq=np.stack([q[:,1],q[:,2],q[:,0]],1)-[0,0,L/2];assert gq[:,1].max()<J['H']-.02,('fura o teto',n,gq[:,1].max(),J['H']);ni=normais(gq,fi);dentro=(gq.astype('f4'),ni.astype('f4'),np.concatenate(Cc).astype('f4'),fi.astype('u4').ravel())
    h={'arrays':[],'rodas':[J['F']-L/2,J['T']-L/2],'R':J['R'],'bitola':J['hw']-.115,'L':L,'hw':J['hw']};bb=bytearray()
    for k in'ab':
        for nm,a in zip(('pos','nor','uv','tri'),out[k]):
            while len(bb)%4:bb.append(0)
            h['arrays'].append([k+nm,'u2' if nm=='tri' else 'f4',len(bb),a.size]);bb.extend(a.tobytes())
    for nm,a in zip(('ipos','inor','icor','itri'),dentro):
        while len(bb)%4:bb.append(0)
        h['arrays'].append([nm,'u4' if nm=='itri' else 'f4',len(bb),a.size]);bb.extend(a.tobytes())
    j=json.dumps(h).encode();j+=b' '*(-(len(j)+4)%4);open(S+n+'.bin','wb').write(gzip.compress(np.uint32(len(j)).tobytes()+j+bytes(bb),9))
