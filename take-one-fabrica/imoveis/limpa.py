import numpy as np,oidn
from PIL import Image
S=8.
def limpa(n,out):
    x=np.load(n+'.npy');vazio=x[...,3]<.5;c=np.ascontiguousarray(x[...,:3].astype('f4'));o=np.zeros_like(c);h,w=c.shape[:2]
    d=oidn.NewDevice();oidn.CommitDevice(d);f=oidn.NewFilter(d,'RTLightmap');oidn.SetSharedFilterImage(f,'color',c,oidn.FORMAT_FLOAT3,w,h);oidn.SetSharedFilterImage(f,'output',o,oidn.FORMAT_FLOAT3,w,h);oidn.CommitFilter(f);oidn.ExecuteFilter(f);print(n,oidn.GetDeviceError(d),'max',c.max(),o.max(),'med',np.median(o[~vazio]),'vazio',vazio.mean())
    import json;from PIL import ImageDraw;from scipy import ndimage as nd
    K=4;m=Image.new('L',(w,h),0);dr=ImageDraw.Draw(m)
    for t in json.load(open('uv'+n[-1]+'.json')):
        dr.polygon([(a*w-.5,(1-b)*h-.5) for a,b in t],fill=255)
    m=np.array(m)>0;dist=nd.distance_transform_edt(m);lab,k=nd.label(m);mx=nd.maximum(dist,lab,np.arange(k+1));dentro=m&(dist>=np.minimum(12,.6*mx[lab])) # a borda de cada peça foi pisada pela vizinha
    ix=nd.distance_transform_edt(~dentro,return_distances=False,return_indices=True);o=o[ix[0],ix[1]]
    y=np.clip(o/S,0,1);y=np.where(y<=.0031308,y*12.92,1.055*y**(1/2.4)-.055);y=y*255+np.random.default_rng(1).random(y.shape)-.5
    Image.fromarray(np.clip(y+.0,0,255).round().astype('uint8')).save('/home/claude/jogo/site/assets/'+out+'.webp',lossless=False,quality=100,method=6)
limpa('lmA','mare-luz-a');limpa('lmB','mare-luz-b')
