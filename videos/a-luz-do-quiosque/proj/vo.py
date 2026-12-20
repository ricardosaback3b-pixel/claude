import sys, json, wave, numpy as np
sys.path.insert(0,'/home/claude/claude')
from tts import synth, SR
L=json.load(open('linhas.json'))
out=[];t=0.0;tim=[]
gap=np.zeros(int(0.16*SR),np.float32)
for i,l in enumerate(L):
    a=synth({"voz":"kokoro:pm_santa","speed":1.06},l)
    tim.append({"i":i,"texto":l,"s":round(t,3),"e":round(t+len(a)/SR,3)})
    out+= [a,gap]; t+=len(a)/SR+len(gap)/SR
a=np.concatenate(out)
with wave.open('vo.wav','wb') as w:
    w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((a*32767).astype(np.int16).tobytes())
json.dump(tim,open('linhas_tempo.json','w'),ensure_ascii=False,indent=1)
print(t)
for x in tim: print(x['s'],x['e'],x['texto'])
