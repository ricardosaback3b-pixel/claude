# Fábrica de pessoas: corpo do MakeHuman (CC0) -> modelo com esqueleto, roupa, cabelo e expressões, no pacote que o jogo lê
import numpy as np, json, gzip, struct, re, os, functools
AQ=os.path.dirname(os.path.abspath(__file__)); MH=AQ+'/mh/makehuman/data/'; AR=AQ+'/npm/ara3d-data/assets/'
def leobj():
    v,vt,F,g=[],[],{},None
    for l in open(MH+'3dobjs/base.obj'):
        if l[:2]=='v ':v.append([float(x) for x in l.split()[1:4]])
        elif l[:3]=='vt ':vt.append([float(x) for x in l.split()[1:3]])
        elif l[:2]=='g ':g=l[2:].strip()
        elif l[:2]=='f ':
            p=[a.split('/') for a in l.split()[1:]]; F.setdefault(g,[]).append(([int(a[0])-1 for a in p],[int(a[1])-1 for a in p]))
    return np.array(v),np.array(vt),F
BASE,UV,GR=leobj()
@functools.lru_cache(None)
def alvo(n):
    d=np.zeros_like(BASE); p=MH+'targets/'+n+'.target'
    if not os.path.exists(p): return None
    for l in open(p):
        if l[0]!='#' and l.strip(): a=l.split(); d[int(a[0])]=[float(x) for x in a[1:4]]
    return d
def corpo(sexo='f',idade=25,peso=.5,musculo=.5,altura=.5,etnia=(1,0,0),seio=.5,extra={}):
    """peso, musculo, altura, seio: 0..1; etnia: europeia, africana, asiática"""
    ag=np.interp(idade,[1,25,90],[0,.5,1]); K=[0,.1875,.5,1]; ages={a:max(0,w) for a,w in zip(['baby','child','young','old'],[np.interp(ag,K,[i==j for i in range(4)]) for j in range(4)])}
    tri=lambda x:{'min':max(0,1-2*x),'average':1-abs(2*x-1),'max':max(0,2*x-1)}
    s={'f':'female','m':'male'}[sexo]; v=BASE.copy()
    def mais(n,w):
        if w>1e-4 and (d:=alvo(n)) is not None: np.add(v,w*d,out=v)
    for a,wa in ages.items():
        if wa<=0: continue
        for e,we in zip(['caucasian','african','asian'],etnia): mais(f'macrodetails/{e}-{s}-{a}',wa*we)
        for m,wm in tri(musculo).items():
            for p,wp in tri(peso).items():
                w=wa*wm*wp
                mais(f'macrodetails/universal-{s}-{a}-{m}muscle-{p}weight',w)
                for h,wh in tri(altura).items(): mais(f'macrodetails/height/{s}-{a}-{m}muscle-{p}weight-{h}height',w*wh)
                if sexo=='f':
                    for c,wc in tri(seio).items(): mais(f'breast/{s}-{a}-{m}muscle-{p}weight-{c}cup-averagefirmness',w*wc)
    for n,w in extra.items(): mais(n,w)
    return v
def pacote(n):
    b=gzip.open(AR+'proxies/'+n+'.pack').read(); k=struct.unpack('<I',b[4:8])[0]; j=json.loads(b[8:8+k]); o=8+k; r={'meta':j['meta']}
    o=(o+3)&~3
    for a in j['arrays']: r[a['name']]=np.frombuffer(b,{'Uint32Array':'<u4','Float32Array':'<f4','Uint8Array':'u1'}[a['type']],a['length'],o+a['offset'])
    return r
def veste(v,P):
    r=P['refs'].reshape(-1,3); w=P['weights'].reshape(-1,3); s=np.array([abs(v[e[0]][i]-v[e[1]][i])/e[2] if e else 1 for i,e in enumerate(P['meta'].get('scale') or [None]*3)])
    x=(v[r]*w[...,None]).sum(1)+P['offsets'].reshape(-1,3)*s; f=[];t=[];i=0; fv=P['faceVerts'];fu=P['faceUVs']
    n=len(fv)//len(P['faceSizes'])
    for k,z in enumerate(P['faceSizes'].tolist()): f.append(list(fv[k*n:k*n+z]));t.append(list(fu[k*n:k*n+z]))
    return x,f,t,P['uvs'].reshape(-1,2),lambda W:(W[r]*w[...,None]).sum(1)
# --- esqueleto simplificado: 163 ossos -> 33, com o repouso alinhado aos eixos do mundo (girar é só girar)
SK=json.load(open(MH+'rigs/default.mhskel')); PW=json.load(open(MH+'rigs/default_weights.mhw'))['weights']
OSSOS=[('quadril',None,'spine05'),('col1','quadril','spine04'),('col2','col1','spine02'),('col3','col2','spine01'),('pescoco','col3','neck01'),('cabeca','pescoco','head'),('queixo','cabeca','jaw')]
for l in 'LR': OSSOS+=[(f'olho{l}','cabeca',f'eye.{l}'),(f'ombro{l}','col3',f'clavicle.{l}'),(f'braco{l}',f'ombro{l}',f'upperarm01.{l}'),(f'ante{l}',f'braco{l}',f'lowerarm01.{l}'),(f'torce{l}',f'ante{l}',f'lowerarm02.{l}'),(f'mao{l}',f'torce{l}',f'wrist.{l}'),
    (f'dedoA{l}',f'mao{l}',f'finger3-1.{l}'),(f'dedoB{l}',f'dedoA{l}',f'finger3-2.{l}'),(f'polA{l}',f'mao{l}',f'finger1-1.{l}'),(f'polB{l}',f'polA{l}',f'finger1-2.{l}'),(f'coxa{l}','quadril',f'upperleg01.{l}'),(f'canela{l}',f'coxa{l}',f'lowerleg01.{l}'),(f'pe{l}',f'canela{l}',f'foot.{l}'),(f'ponta{l}',f'pe{l}',f'toe2-1.{l}')]
IDX={o[0]:i for i,o in enumerate(OSSOS)}
def grupo(b):
    l=b[-1] if b[-2:] in('.L','.R') else ''
    m=re.match(r'finger(\d)-(\d)',b)
    if m: return (('polA' if m[2]=='1' else 'polB') if m[1]=='1' else ('dedoA' if m[2]=='1' else 'dedoB'))+l
    for p,g in (('metacarpal','mao'),('toe','ponta'),('foot','pe'),('lowerleg','canela'),('upperleg','coxa'),('clavicle','ombro'),('shoulder','ombro'),('upperarm','braco'),('lowerarm01','ante'),('lowerarm02','torce'),('wrist','mao'),('eye.','olho')):
        if b.startswith(p): return g+l
    if b.startswith(('root','pelvis','spine05')): return 'quadril'
    for p,g in (('spine04','col1'),('spine03','col1'),('spine02','col2'),('breast','col2'),('spine01','col3'),('neck','pescoco'),('jaw','queixo'),('tongue','queixo'),('special04','queixo')):
        if b.startswith(p): return g
    q=SK['bones'][b]['parent']; return 'queixo' if q and grupo(q)=='queixo' else 'cabeca'
W=np.zeros((len(BASE),len(OSSOS)))
for b,l in PW.items():
    if b not in SK['bones']: continue
    k=IDX[grupo(b)]
    for i,w in l: W[i,k]+=w
s=W.sum(1,keepdims=True); W=np.where(s>0,W/np.where(s>0,s,1),0)
semp=np.where(s[:,0]==0)[0]; W[semp,IDX['quadril']]=1
def juntas(v): return np.array([v[SK['joints'][SK['bones'][o[2]]['head']]].mean(0) for o in OSSOS])
# --- malha -> triângulos com normais suaves, um vértice por (posição, uv)
def malha(v,f,t,uv,w,morf={}):
    A=np.array([[q[0],q[i],q[i+1]] for q in f for i in range(1,len(q)-1)]); B=np.array([[q[0],q[i],q[i+1]] for q in t for i in range(1,len(q)-1)])
    def normais(x):
        n=np.cross(x[A[:,1]]-x[A[:,0]],x[A[:,2]]-x[A[:,0]]); m=np.zeros_like(x)
        for k in range(3): np.add.at(m,A[:,k],n)
        return m/np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-12)
    n=normais(v); par,inv=np.unique(np.stack([A.ravel(),B.ravel()],1),axis=0,return_inverse=True); a,b=par.T
    return dict(pos=v[a],nor=n[a],uv=np.stack([uv[b,0],1-uv[b,1]],1),peso=w[a],tri=inv.reshape(-1,3),morf={k:d[a] for k,d in morf.items()},orig=a)
def junta(ms):
    o=0;r={k:[] for k in('pos','nor','uv','peso','tri')}
    for m in ms:
        for k in('pos','nor','uv','peso'):r[k].append(m[k])
        r['tri'].append(m['tri']+o);o+=len(m['pos'])
    return {**{k:np.concatenate(x) for k,x in r.items()},'morf':{}}
