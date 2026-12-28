import subprocess, json, wave, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas import FALAS, PIPER
D = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(D, 'wav'); os.makedirs(V, exist_ok=True)
A = os.path.join(D, '..', 'audio'); MODEL = os.path.join(D, '..', 'voz', 'pt_BR-faber-medium.onnx')
FX = {  # ajustes travados (estado3d.json > vozes)
 'teo': None,
 'lili': 'asetrate=22050*1.2,aresample=22050,atempo=0.85',
 'caio': 'asetrate=22050*1.2,aresample=22050,atempo=0.85',
 'zeze': 'asetrate=22050*1.1,aresample=22050,atempo=0.86,vibrato=f=5:d=0.1',
}
SR = 22050
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16)
def wr(p, x):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(x, -32767, 32767).astype(np.int16).tobytes()); w.close()
def piper(txt, out, fx=None):
    raw = out.replace('.wav', '_r.wav')
    subprocess.run(['python3','-m','piper','-m',MODEL,'--length-scale','0.88','-f',raw], input=txt.encode(), check=True, capture_output=True)
    af = (fx + ',' if fx else '') + TRIM + ',loudnorm=I=-18'
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-ac','1','-ar',str(SR),'-af',af,out], check=True)
    os.remove(raw)
# --- ATCHIM! do Téo: o MESMO arquivo em todo o vídeo (bordão), gerado uma vez ---
G = os.path.join(A, 'espirro-atchim.wav')
if not os.path.exists(G):
    piper('Atchim!', G + '.v.wav', 'atempo=1.05')
    x = rd(G + '.v.wav').astype(float) * 1.4
    x = np.tanh(x / 22000) * 24000          # mais "estourado", como um espirro gritado
    wr(G, x); os.remove(G + '.v.wav')
GC = os.path.join(A, 'espirro-atchim-caio.wav')   # o mesmo arquivo com o ajuste de voz do Caio
if not os.path.exists(GC):
    subprocess.run(['ffmpeg','-v','error','-y','-i',G,'-af',FX['caio'],GC], check=True)
def main():
    parts, starts, t = [np.zeros(int(SR*0.02), np.int16)], [], 0.02
    for i, (q, txt, gap) in enumerate(FALAS):
        out = f'{V}/l{i:02d}.wav'
        if q in ('atchim', 'atchim_caio'):
            wr(out, rd(G if q == 'atchim' else GC).astype(float))
        elif q == 'gancho':
            subprocess.run(['ffmpeg','-v','error','-y','-i',os.path.join(A,'espirro-que-troca-gancho.mp3'),'-ac','1','-ar',str(SR),'-af',TRIM+',loudnorm=I=-18',out],check=True)
        elif not os.path.exists(out):
            piper(PIPER(txt), out, FX[q])
        a = rd(out); starts.append(round(t,3)); parts.append(a); t += len(a)/SR
        parts.append(np.zeros(int(SR*gap), np.int16)); t += gap
    w = wave.open(f'{D}/voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.concatenate(parts).tobytes()); w.close()
    json.dump({'starts':starts,'total':round(t,3),'quem':[f[0] for f in FALAS]}, open(f'{D}/lines.json','w'))
    print('total', round(t,2), 's')

if __name__ == "__main__": main()
