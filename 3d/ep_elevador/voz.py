import subprocess, json, wave, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas import FALAS, PIPER
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(D, 'wav'); os.makedirs(V, exist_ok=True)
MODEL = os.path.join(D, '..', 'voz', 'pt_BR-faber-medium.onnx')
SR = 22050
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16)
def piper(txt, out):
    raw = out.replace('.wav', '_r.wav')
    subprocess.run(['python3','-m','piper','-m',MODEL,'--length-scale','0.88','-f',raw], input=txt.encode(), check=True, capture_output=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-ac','1','-ar',str(SR),'-af',TRIM + ',loudnorm=I=-18',out], check=True)
only = set(int(x) for x in sys.argv[1:])
parts, starts, t = [np.zeros(int(SR*0.05), np.int16)], [], 0.05
for i, (q, txt, gap) in enumerate(FALAS):
    out = f'{V}/l{i:02d}.wav'
    if not os.path.exists(out) or i in only:
        piper(PIPER(txt), out)
    a = rd(out); starts.append(round(t,3)); parts.append(a); t += len(a)/SR
    parts.append(np.zeros(int(SR*gap), np.int16)); t += gap
w = wave.open(f'{D}/voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.concatenate(parts).tobytes()); w.close()
json.dump({'starts':starts,'total':round(t,3),'quem':[f[0] for f in FALAS]}, open(f'{D}/lines.json','w'))
print('total', round(t,2), 's')
