import subprocess, json, wave, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas import FALAS, PIPER
from scipy.signal import butter, lfilter
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(D, 'wav'); os.makedirs(V, exist_ok=True)
A = os.path.join(D, '..', 'audio'); MODEL = os.path.join(D, '..', 'voz', 'pt_BR-faber-medium.onnx')
FX = {  # ajustes travados (estado3d.json > vozes)
 'teo': None,
 'mae': 'asetrate=22050*1.07,aresample=22050,atempo=0.935',
 'bia': 'asetrate=22050*1.13,aresample=22050,atempo=0.885',
 'caio': 'asetrate=22050*1.2,aresample=22050,atempo=0.85',
 'gato': 'asetrate=22050*1.6,aresample=22050,atempo=0.7',
}
SR = 22050
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16)
def wr(p, x):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x, -32767, 32767).astype(np.int16).tobytes()); w.close()
def piper(txt, out, fx=None):
    raw = out.replace('.wav', '_r.wav')
    subprocess.run(['python3','-m','piper','-m',MODEL,'--length-scale','0.88','-f',raw], input=txt.encode(), check=True, capture_output=True)
    af = (fx + ',' if fx else '') + TRIM + ',loudnorm=I=-18'
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-ac','1','-ar',str(SR),'-af',af,out], check=True)
def bp(x, lo, hi): b, a = butter(2, [lo/(SR/2), hi/(SR/2)], 'band'); return lfilter(b, a, x)
# --- HUSS! do Téo: o MESMO arquivo em todo o vídeo (bordão) ---
G = os.path.join(A, 'huss-grito.wav')
if not os.path.exists(G):
    piper('Rúss!', G + '.v.wav', 'atempo=1.15')
    v = rd(G + '.v.wav').astype(float); rng = np.random.default_rng(5)
    n = len(v) + int(0.12 * SR); x = np.zeros(n); x[int(0.03*SR):int(0.03*SR)+len(v)] += v * 1.15
    h = bp(rng.standard_normal(int(0.09*SR)), 900, 3200) * np.linspace(1, 0.2, int(0.09*SR)) * 4500   # sopro do H
    x[:len(h)] += h
    s = bp(rng.standard_normal(int(0.22*SR)), 4000, 9000) * np.linspace(0.9, 0, int(0.22*SR)) ** 1.5 * 5000  # chiado do SS
    x[-len(s):] += s
    x = np.tanh(x / 20000) * 26000
    wr(G, x); os.remove(G + '.v.wav')
HUSS = rd(G)
def todos():  # cidade inteira: o mesmo grito em 4 vozes um pouco diferentes, levemente desencontradas
    out = os.path.join(V, 'todos1.wav')
    if not os.path.exists(out):
        mix = np.zeros(len(HUSS) + int(0.1 * SR))
        for k, r in enumerate((0.92, 1.0, 1.1, 1.2)):
            t = os.path.join(V, f'tv{k}.wav')
            subprocess.run(['ffmpeg','-v','error','-y','-i',G,'-af',f'asetrate={SR}*{r},aresample={SR},atempo={1/r:.4f}',t], check=True)
            a = rd(t).astype(float); o = int(k * 0.025 * SR); mix[o:o+len(a)] += a * 0.45
        wr(out, mix)
    return rd(out)
parts, starts, t = [np.zeros(int(SR*0.05), np.int16)], [], 0.05
for i, (q, txt, gap) in enumerate(FALAS):
    out = f'{V}/l{i:02d}.wav'
    if q == 'gancho':
        subprocess.run(['ffmpeg','-v','error','-y','-i',os.path.join(A,'huss-poder-aleatorio-gancho.mp3'),'-ac','1','-ar',str(SR),'-af',TRIM+',loudnorm=I=-18',out],check=True)
    elif q in ('huss', 'todos'):
        base = HUSS if q == 'huss' else todos(); seq = []
        for k in range(txt):
            seq.append(base); 
            if k < txt - 1: seq.append(np.zeros(int(0.32*SR), np.int16))
        wr(out, np.concatenate(seq).astype(float))
    elif q == 'gato':
        piper('Miau!', out, FX['gato'])
    else:
        piper(PIPER(txt), out, FX[q])
    a = rd(out); starts.append(round(t,3)); parts.append(a); t += len(a)/SR
    parts.append(np.zeros(int(SR*gap), np.int16)); t += gap
w = wave.open(f'{D}/voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.concatenate(parts).tobytes()); w.close()
json.dump({'starts':starts,'total':round(t,3),'quem':[f[0] for f in FALAS]}, open(f'{D}/lines.json','w'))
print('total', round(t,2), 's')
