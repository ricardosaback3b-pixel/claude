import numpy as np,soundfile as sf,subprocess,copy
from supertonic import TTS
t=TTS()
def mistura(d):
    s=[(t.get_voice_style(v),w) for v,w in d.items()]; o=copy.copy(s[0][0])
    for k,a in vars(s[0][0]).items():
        if isinstance(a,np.ndarray) and a.dtype.kind=='f': setattr(o,k,sum(getattr(x,k)*w for x,w in s).astype(a.dtype))
    return o
AF='aresample=48000,{p}highpass=f=80,equalizer=f=250:t=q:w=1:g=1.5,equalizer=f=3500:t=q:w=1.2:g=-1.5,equalizer=f=10000:t=q:w=1:g=1.5,deesser=i=0.4,acompressor=threshold=0.12:ratio=2:attack=12:release=160:makeup=1.5,aecho=0.9:0.3:31|53:0.07|0.04'
def fala(txt,est,vel=.93,passos=24):
    w,_=t.synthesize(txt,est,total_steps=passos,speed=vel,lang='pt'); return np.squeeze(w),t.sample_rate
def acaba(x,sr,out,p=''):
    sf.write('/tmp/x.wav',x,sr); subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/x.wav','-af',AF.format(p=p),'-ac','1',out],check=True)
VOZES={'1-suave':{'F5':1},'2-jovem-e-suave':{'F5':.5,'F2':.5},'3-doce':{'F2':.5,'F1':.5},'4-masculina-suave':{'M5':.4,'M1':.6}}
if __name__=='__main__':
    T="Esse pássaro não existe. Essa praia também não. Tudo o que você está vendo é um jogo. O nome é Teique Uan, Vida de Videomêiker."
    for n,d in VOZES.items():
        x,sr=fala(T,mistura(d)); acaba(x,sr,f'teste/voz-{n}.wav'); subprocess.run(['ffmpeg','-y','-v','error','-i',f'teste/voz-{n}.wav','-af','loudnorm=I=-16','-b:a','160k',f'teste/voz-{n}.mp3'])
