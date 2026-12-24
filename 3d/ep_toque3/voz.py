import subprocess, json, wave, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas import FALAS, PIPER
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(D, 'wav'); os.makedirs(V, exist_ok=True)
A = os.path.join(D, '..', 'audio'); MODEL = os.path.join(D, '..', 'voz', 'pt_BR-faber-medium.onnx')
FX = {  # ajustes travados (estado3d.json > vozes)
 'teo': None,
 'bia': 'asetrate=22050*1.13,aresample=22050,atempo=0.885',
 'dona': 'asetrate=22050*1.09,aresample=22050,atempo=0.92',
 'jorge': 'asetrate=22050*0.86,aresample=22050,atempo=1.12',
 'gancho': None,
 'lili': 'asetrate=22050*1.2,aresample=22050,atempo=0.85',
 'zeze': 'asetrate=22050*1.1,aresample=22050,atempo=0.86,vibrato=f=5:d=0.1',
}
SR = 22050
TRIM = 'silenceremove=start_periods=1:start_threshold=-55dB,areverse,silenceremove=start_periods=1:start_threshold=-55dB,areverse'
ESP = {'hic': 0.55, 'hic3': 1.3}
SIN = {'oi': [1, 1, 1, 0, 0], 'io': [0, 0, 1, 1, 1], 'todos': [1, 1, 1, 0, 0]}
def sinal_len(k):
    return sum(0.16 if x else 0.06 for x in SIN[k]) + 0.06 * (len(SIN[k]) - 1)
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16)
def wr(p, x):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x, -32767, 32767).astype(np.int16).tobytes()); w.close()
def piper(txt, out, fx=None):
    raw = out.replace('.wav', '_r.wav')
    subprocess.run(['python3','-m','piper','-m',MODEL,'--length-scale','0.88','-f',raw], input=txt.encode(), check=True, capture_output=True)
    af = (fx + ',' if fx else '') + TRIM + ',loudnorm=I=-18'
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-ac','1','-ar',str(SR),'-af',af,out], check=True)
parts, starts, t = [np.zeros(int(SR*0.05), np.int16)], [], 0.05
for i, (q, txt, gap) in enumerate(FALAS):
    out = f'{V}/l{i:02d}.wav'
    if q in ESP:
        wr(out, np.zeros(0 if txt == 'inicio' else int(ESP[q] * SR)))   # o som entra no som.py (efeito), aqui só o espaço
    elif q == 'gancho' and (not os.path.exists(out) or '--force' in sys.argv):
        subprocess.run(['ffmpeg','-v','error','-y','-i',os.path.join(A,'toque-de-silencio-p3-gancho.mp3'),'-ac','1','-ar',str(SR),'-af',TRIM+',loudnorm=I=-18',out],check=True)
    elif not os.path.exists(out) or '--force' in sys.argv:
        piper(PIPER(txt), out, FX[q])
    a = rd(out); starts.append(round(t,3)); parts.append(a); t += len(a)/SR
    parts.append(np.zeros(int(SR*gap), np.int16)); t += gap
w = wave.open(f'{D}/voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.concatenate(parts).tobytes()); w.close()
json.dump({'starts':starts,'total':round(t,3),'quem':[f[0] for f in FALAS]}, open(f'{D}/lines.json','w'))
print('total', round(t,2), 's')
