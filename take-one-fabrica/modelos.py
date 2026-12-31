# Monta os 4 modelos base e o guarda-roupa. Cada peça leva as formas (gordo, velho...) para o jogo deformar corpo e roupa juntos.
import fabrica as F, numpy as np, json, gzip, os, sys
from scipy.spatial import cKDTree
SAI='/home/claude/jogo/site/assets/gente/'; os.makedirs(SAI,exist_ok=True); E='expression/units/caucasian/'
BASES={'mulher':dict(sexo='f',idade=27,altura=.62,peso=.42,musculo=.36,etnia=(.5,.25,.25),seio=.5,extra={'breast/breast-point-decr':1.}),'homem':dict(sexo='m',idade=30,altura=.55,peso=.5,musculo=.58,etnia=(.5,.25,.25)),
 'menina':dict(sexo='f',idade=8,altura=.72,etnia=(.5,.25,.25),seio=0),'menino':dict(sexo='m',idade=8,altura=.72,etnia=(.5,.25,.25))}
ADULTO={'gordo':dict(peso=.95),'magro':dict(peso=.12),'forte':dict(musculo=.95),'velho':dict(idade=78),'europeu':dict(etnia=(1,0,0)),'africano':dict(etnia=(0,1,0)),'asiatico':dict(etnia=(0,0,1))}
CRIANCA={'gordo':dict(peso=.95),'magro':dict(peso=.12),'pequeno':dict(idade=3.5),'crescido':dict(idade=13),'europeu':dict(etnia=(1,0,0)),'africano':dict(etnia=(0,1,0)),'asiatico':dict(etnia=(0,0,1))}
ROSTO={'nariz':{'nose/nose-scale-horiz-incr':.8,'nose/nose-scale-depth-incr':.4},'queixo':{'chin/chin-width-incr':.8,'head/head-square':.5},'redondo':{'head/head-round':.8,'cheek/l-cheek-volume-incr':.6,'cheek/r-cheek-volume-incr':.6},'olhos':{'eyes/l-eye-scale-incr':.5,'eyes/r-eye-scale-incr':.5},'boca':{'mouth/mouth-scale-horiz-incr':.6,'mouth/mouth-upperlip-volume-incr':.6,'mouth/mouth-lowerlip-volume-incr':.6}}
def soma(d):
    r=np.zeros_like(F.BASE)
    for n,w in d.items():
        a=F.alvo(n)
        if a is None: print('sem alvo',n); continue
        r+=w*a
    return r
EXPR={'sorriso':{E+'mouth-corner-puller':.75,E+'mouth-upward-retraction':.12,E+'mouth-elevation':.1,E+'eye-left-slit':.35,E+'eye-right-slit':.35},'piscar':{E+'eye-left-closure':1,E+'eye-right-closure':1},'boca':{E+'mouth-open':.8},'bico':{E+'mouth-pursing':.8,E+'mouth-protusion':.5},'emocao':{E+'eyebrows-left-inner-up':1,E+'eyebrows-right-inner-up':1,E+'mouth-depression':.2}}
EXPR={k:soma(d) for k,d in EXPR.items()}
def pack(nome,m,formas,expr={},extra={}):
    """m: malha com pos/uv/peso/tri/orig; formas/expr: {nome: delta por vértice original da peça}"""
    h={'n':len(m['pos']),'formas':[],'expr':[],'arrays':[],**extra}; b=bytearray()
    def por(n,a):
        while len(b)%4:b.append(0)
        h['arrays'].append([n,{'float32':'f4','uint16':'u2','int16':'i2','uint8':'u1','uint32':'u4','int8':'i1'}[a.dtype.name],len(b),a.size]); b.extend(a.tobytes())
    por('pos',(m['pos']*.1).astype('f4')); por('uv',m['uv'].astype('f4'))
    k=np.argsort(-m['peso'],1)[:,:4]; w=np.take_along_axis(m['peso'],k,1); w=np.round(w/w.sum(1,keepdims=True)*255).astype(int); w[:,0]+=255-w.sum(1)
    por('osso',k.astype('u1')); por('peso',w.astype('u1')); por('tri',m['tri'].astype('u2' if len(m['pos'])<65536 else 'u4').ravel()); por('orig',np.unique(m['orig'],return_inverse=True)[1].astype('u2'))
    for g,l in(('formas',formas),('expr',expr)):
        for n,d in l.items():
            d=d[m['orig']]*.1; e=float(np.abs(d).max()) or 1.; 
            if g=='expr' and e<1e-5: continue
            q=np.abs(d).max(1)>2e-5; ix=np.where(q)[0]; h[g].append([n,e/32767]); por(g+':'+n,(d/e*32767).round().astype('i2').ravel())
    for n,a in extra.get('_arr',{}).items(): por(n,a)
    h.pop('_arr',None); j=json.dumps(h,ensure_ascii=False).encode(); j+=b' '*(-(len(j)+4)%4)
    open(SAI+nome+'.bin','wb').write(gzip.compress(np.uint32(len(j)).tobytes()+j+bytes(b),9)); print(nome,h['n'],'v',len(m['tri']),'t',os.path.getsize(SAI+nome+'.bin')//1024,'KB')
def mascara(v,o): # por ponto: couro cabeludo, barba, bochecha/nariz, sobrancelha
    import cabelo as K
    J,olho,topo,U,c=K.cabeca(v);x=np.abs(v[:,0])/U;y=(v[:,1]-olho)/U;z=(v[:,2]-c[2])/U;g=lambda a,b,sa,sb:np.exp(-((x-a)/sa)**2-((y-b)/sb)**2)*K.ss(.2,.5,z)
    m=np.stack([K.couro(v),K.barba(v),np.maximum(g(.42,-.32,.17,.13),g(0,-.36,.11,.10)*.8),g(.30,.0,.2,.13)],1);m[F.W.argmax(1)!=F.IDX['cabeca'],2:]=0;return (np.clip(m,0,1)*255).round().astype('u1')[o].ravel()
CORPO=[a for a,_ in F.GR['body']]; CUV=[b for _,b in F.GR['body']]
if __name__=='__main__':
    SOBR={'mulher':[1,2,10,11],'homem':[4,8,12],'menina':[1,10],'menino':[4,12]}
    ROUPA={'mulher':['toigo_halter_dress_midi','toigo_dress_with_tiered_skirt','toigo_strapless_ruffle_top_dress','female_casualsuit01','female_casualsuit02','female_elegantsuit01','toigo_female_suit'],
     'homem':['male_casualsuit01','male_casualsuit02','male_casualsuit04','male_casualsuit06','male_elegantsuit01','toigo_suit_with_jacket_and_bowtie','toigo_male_double-breasted_suit'],
     'menina':['toigo_dress_with_tiered_skirt','female_casualsuit01','female_casualsuit02'],'menino':['male_casualsuit01','male_casualsuit02','male_casualsuit06']}
    CAB={'mulher':['long01','ponytail01','bob01','bob02','afro01','braid01','rehmanpolanski_hair_bun_brown','culturalibre_hair_01','elvs_reverse_french_braid_bun','toigo_curled_under_bob','short03'],'homem':['short01','short02','short03','short04','afro01'],'menina':['long01','ponytail01','bob02','afro01','braid01','elvs_double_mh_braid'],'menino':['short01','short02','short03','short04','afro01']}
    SAP={'mulher':['shoes01','shoes02','shoes03','shoes04','shoes05','shoes06'],'homem':['shoes01','shoes02','shoes03','shoes04','shoes05','shoes06'],'menina':['shoes02','shoes04','shoes05'],'menino':['shoes02','shoes04','shoes05']}
    so=[a for a in sys.argv[1:] if a not in('corpo','sobr')]
    for b,cfg in BASES.items():
        if so and b not in so: continue
        v=F.corpo(**cfg); D={k:F.corpo(**{**cfg,**x})-v for k,x in(ADULTO if b in('mulher','homem') else CRIANCA).items()}
        for k,x in ROSTO.items(): D[k]=soma(x)
        J=F.juntas(v); jf={k:np.round((F.juntas(v+d)-J)*.1,5).tolist() for k,d in D.items()}
        # o chão é a sola do sapato; guarda a altura do pé nu para cada forma
        cb=np.unique([i for f in CORPO for i in f]); pe=lambda x:float(x[cb][:,1].min()*.1)
        m=F.malha(v,CORPO,CUV,F.UV,F.W); pack(b+'-corpo',m,D,EXPR,{'ossos':[[o[0],F.IDX[o[1]] if o[1] else -1] for o in F.OSSOS],'juntas':np.round(J*.1,5).tolist(),'juntasForma':jf,'pe':pe(v),'peForma':{k:pe(v+d)-pe(v) for k,d in D.items()},'topo':float(v[cb][:,1].max()*.1),'topoForma':{k:float((v+d)[cb][:,1].max()*.1-v[cb][:,1].max()*.1) for k,d in D.items()},'_arr':{'vert':m['orig'].astype('u2'),'masc':mascara(v,m['orig'])}})
        if 'corpo' in sys.argv: continue
        def peca(arq,nome,expr=False):
            P=F.pacote(arq); x,f,t,uv,pw=F.veste(v,P); d={k:F.veste(v+q,P)[0]-x for k,q in D.items()}; ex={k:F.veste(v+q,P)[0]-x for k,q in EXPR.items()} if expr else {}
            pack(b+'-'+nome,F.malha(x,f,t,uv,pw(F.W)),d,ex,{'_arr':{'some':P['deleteVerts'].astype('u2')}} if len(P['deleteVerts']) else {})
        peca('eyes_high-poly','olhos'); peca('eyelashes_eyelashes01','cilios',True); peca('eyebrows_eyebrow%03d'%{'mulher':10,'homem':6,'menina':10,'menino':1}[b],'sobrancelha',True); peca('teeth_teeth_base','dentes',True)
        for q in SOBR[b]: peca('eyebrows_eyebrow%03d'%q,'sobr-%d'%q,True)
        if 'sobr' in sys.argv: continue
        for r in ROUPA[b]: peca('outfit_'+r,'roupa-'+r)
        for r in CAB[b]: peca('hair_'+r,'cabelo-'+r)
        for r in SAP[b]: peca('shoes_'+r,'sapato-'+r)
