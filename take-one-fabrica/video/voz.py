import os,sys,urllib.request,numpy as np,soundfile as sf
HF='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/'
V=('pf_dora','af_heart','af_nicole','af_sky','af_bella')
for n,u in [('k.onnx',HF+'onnx/model.onnx')]+[(v+'.bin',HF+f'voices/{v}.bin') for v in V]:
    if not os.path.exists(n): urllib.request.urlretrieve(u,n)
np.savez('v.npz',**{v:np.fromfile(v+'.bin',dtype=np.float32).reshape(-1,1,256) for v in V})
from kokoro_onnx import Kokoro
k=Kokoro('k.onnx','v.npz')
mix=lambda d:sum(k.voices[a]*w for a,w in d.items())
FALAS=["Esse pássaro não existe.","E essa praia... também não.","Tudo o que você está vendo é um jogo. Feito aqui, no Brasil.","Repara na luz. O sol vai descendo... as janelas vão acendendo... e a cidade inteira muda de cor.","E você não está aqui a passeio. Você é um videomaker.","Começa só com um celular na mão. E cada prédio desses pode ser o seu próximo trabalho.","O nome é Têique Uan: Vida de Videomêiquer.","Ainda não dá pra jogar. Mas quem chegou agora... chegou no começo."]
OPC={'a':{'pf_dora':.6,'af_heart':.4},'b':{'pf_dora':.55,'af_nicole':.25,'af_sky':.2},'c':{'pf_dora':1}}
if __name__=='__main__':
    for o,d in OPC.items():
        out=[]
        for f in FALAS:
            a,sr=k.create(f,voice=mix(d),speed=.92,lang='pt-br'); out+=[a,np.zeros(int(sr*.4),np.float32)]
        x=np.concatenate(out); sf.write(o+'.wav',x,sr); print(o,round(len(x)/sr,1))
