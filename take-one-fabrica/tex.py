from PIL import Image,ImageFilter,ImageDraw
import os,json,re
A='npm/ara3d-data/assets/textures/'; S='/home/claude/jogo/site/assets/gente/'
c=json.load(open('npm/ara3d-data/assets/catalog.json')); us={re.sub(r'^\w+?-(roupa|cabelo|sapato)-|\.bin$','',f) for f in os.listdir(S) if f.endswith('.bin')}; info={}
for k in('outfits','hair','shoes'):
    for x in c[k]:
        if x['id'] not in us: continue
        m=x['material']; i={'alfa':m['alpha']=='mask','dois':m['doubleSided']}
        for a,b in(('diffuse','cor'),('dye','tinta'),('normal','normal')):
            if m.get(a) and not(a=='diffuse' and k=='hair'):
                n=f"{x['id']}-{b}.webp"; i[b]=n
                if os.path.exists(S+n): continue
                im=Image.open(A+m[a]).convert('RGBA' if m['alpha']=='mask' and a!='normal' else 'RGB')
                if a=='normal': im.thumbnail((1024,1024))
                im.save(S+n,quality=84,method=6)
        info[x['id']]=i
json.dump(info,open(S+'roupas.json','w'),indent=0); print(len(info),sorted(us-set(info))[:20])
