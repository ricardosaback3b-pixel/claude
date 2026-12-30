# tira o logotipo das camisetas e deixa o pano claro, para o jogo dar a cor (só acima de `corte`, a calça fica como está)
import cv2,numpy as np,json
A='npm/ara3d-data/assets/textures/outfit_';S='/home/claude/jogo/site/assets/gente/';info=json.load(open(S+'roupas.json'))
for n,cs in {'female_casualsuit01':[(.795,.18,.075)],'female_casualsuit02':[(.795,.18,.075)],'male_casualsuit02':[(.56,.17,.075)],'male_casualsuit04':[(.555,.17,.075)],'male_casualsuit06':[(.55,.16,.13),(.25,.14,.07)]}.items():
    im=cv2.imread(A+n+'.jpg');h,w=im.shape[:2];m=np.zeros((h,w),'u1')
    for x,y,r in cs: cv2.circle(m,(int(x*w),int(y*h)),int(r*w),255,-1)
    p=cv2.inpaint(cv2.resize(im,(w//4,h//4)),cv2.resize(m,(w//4,h//4),interpolation=0),6,cv2.INPAINT_TELEA);p=cv2.resize(p,(w,h));rg=np.random.default_rng(1).normal(0,2.5,(h,w,1));k=cv2.GaussianBlur(m,(0,0),6)[...,None]/255.;im=im*(1-k)+(p+rg)*k
    c=int(h*(.42 if n!='male_casualsuit06' else .44)); t=im[:c]; g=t.max(2,keepdims=True) if n!='male_casualsuit06' else t.mean(2,keepdims=True); med=np.median(g); g=np.clip((g/med-1)*1.15+1,.45,1.12)*222
    calca=(np.arange(c)[:,None,None]>int(h*.36))&(np.abs(t-t.mean(2,keepdims=True)).max(2,keepdims=True)<0) ; im[:c]=np.where(calca,t,g)
    cv2.imwrite(S+n+'-cor.webp',np.clip(im,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,86]); i=info[n]; i.pop('tinta',None); i['corte']=.42 if n!='male_casualsuit06' else .44
json.dump(info,open(S+'roupas.json','w'),indent=0)
