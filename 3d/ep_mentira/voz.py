import subprocess, json, wave, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from falas import FALAS
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(D, 'wav'); os.makedirs(V, exist_ok=True)
MODEL = os.path.join(D, '..', 'voz', 'pt_BR-faber-medium.onnx')
FX = {  # ajustes travados (registrar em estado3d.json > vozes)
 'teo': None,
 'mae': 'asetrate=22050*1.07,aresample=22050,atempo=0.935',
 'bia': 'asetrate=22050*1.13,aresample=22050,atempo=0.885',
 'nestor': 'asetrate=22050*0.9,aresample=22050,atempo=1.08',
 'tico': 'asetrate=22050*1.03,aresample=22050,atempo=0.97,flanger=delay=1:depth=3:speed=6,aecho=0.8:0.5:14:0.35',
}
SR = 22050
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16)
parts, starts, t = [np.zeros(int(SR*0.05), np.int16)], [], 0.05
for i, (q, txt, gap) in enumerate(FALAS):
    out = f'{V}/l{i:02d}.wav'
    if q == 'gancho':
        subprocess.run(['ffmpeg','-v','error','-y','-i',os.path.join(D,'..','audio','cada-mentira-apaga-uma-luz-gancho.mp3'),'-ac','1','-ar',str(SR),
                        '-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18',out],check=True)
    else:
        raw = f'{V}/r{i:02d}.wav'
        subprocess.run(['python3','-m','piper','-m',MODEL,'--length-scale','0.88','-f',raw], input=txt.encode(), check=True, capture_output=True)
        af = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
        if FX[q]: af = FX[q] + ',' + af
        subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-ac','1','-ar',str(SR),'-af',af+',loudnorm=I=-18',out], check=True)
    a = rd(out); starts.append(round(t,3)); parts.append(a); t += len(a)/SR
    parts.append(np.zeros(int(SR*gap), np.int16)); t += gap
w = wave.open(f'{D}/voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.concatenate(parts).tobytes()); w.close()
json.dump({'starts':starts,'total':round(t,3),'quem':[f[0] for f in FALAS]}, open(f'{D}/lines.json','w'))
print('total', round(t,2), 's')
