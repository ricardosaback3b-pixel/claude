import json,subprocess,wave,os,numpy as np
M=os.path.expanduser('~/.cache/mh_vozes/pt_BR-faber-medium.onnx'); SR=22050
L=json.load(open('linhas.json')); GAP={1:.12,2:.2,3:.25,5:.35,6:.3,7:.25,8:.8,10:.3,11:.6}
T='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18'
out=[];t=0;tim=[]
for i,l in enumerate(L):
    subprocess.run(['python3','-m','piper','-m',M,'--length-scale','0.88','-f','/tmp/r.wav'],input=l.encode(),check=True,capture_output=True)
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/tmp/r.wav','-af',T,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout,np.int16)
    g=np.zeros(int(GAP.get(i,.16)*SR),np.int16); tim.append({'i':i,'texto':l,'s':round(t,3),'e':round(t+len(a)/SR,3)})
    out+=[a,g]; t+=(len(a)+len(g))/SR
a=np.concatenate(out)
with wave.open('vo.wav','wb') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(a.tobytes())
json.dump(tim,open('linhas_tempo.json','w'),ensure_ascii=False,indent=1)
f=a.astype(float);n=SR//30;e=[float(np.sqrt((f[k*n:(k+1)*n]**2).mean())) for k in range(len(f)//n)];p=np.percentile(e,90)
json.dump([int(x>.35*p and (k//3)%2==0) for k,x in enumerate(e)],open('boca.json','w'))
if 0: print(x['s'],x['e'],x['texto'])
from faster_whisper import WhisperModel
W=[]
A16=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','vo.wav','-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
for s in WhisperModel('small',device='cpu',compute_type='int8').transcribe(A16,language='pt',word_timestamps=True)[0]:
    print(s.text); W+=[{'w':w.word.strip(),'s':round(w.start,2),'e':round(w.end,2)} for w in s.words]
json.dump(W,open('words.json','w'),ensure_ascii=False)
