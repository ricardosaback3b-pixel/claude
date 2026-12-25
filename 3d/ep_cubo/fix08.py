# regrava só a fala 8 ("Eu abri", revisor 25/12) e encaixa no MESMO início, sem mexer nos outros tempos
import sys, os, json, wave, numpy as np, subprocess, soundfile as sf, scipy.signal as ss
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D); sys.argv = ['x']
from falas import FALAS, PIPER
from faster_whisper import WhisperModel
m = WhisperModel(os.environ.get('FW_MODEL', 'small'), compute_type='int8')
L = json.load(open(f'{D}/lines.json')); SR = 22050; i = 8
slot = L['starts'][i+1] - L['starts'][i] - 0.12
MODEL = f'{D}/../voz/pt_BR-faber-medium.onnx'
TRIM = 'silenceremove=start_periods=1:start_threshold=-55dB,areverse,silenceremove=start_periods=1:start_threshold=-55dB,areverse'
for k in range(8):
    subprocess.run(['python3','-m','piper','-m',MODEL,'--length-scale','0.88','-f','/tmp/l08r.wav'], input=PIPER(FALAS[i][1]).encode(), check=True, capture_output=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/l08r.wav','-ac','1','-ar',str(SR),'-af',TRIM+',loudnorm=I=-18','/tmp/l08n.wav'], check=True)
    a, _ = sf.read('/tmp/l08n.wav', dtype='float32')
    txt = ' '.join(s.text for s in m.transcribe(ss.resample_poly(a,16000,SR).astype(np.float32), language='pt')[0])
    print(k, round(len(a)/SR, 3), 'slot', round(slot, 3), txt)
    if 'eu abri' in txt.lower() and len(a)/SR <= slot: break
else: sys.exit('não coube')
os.replace('/tmp/l08n.wav', f'{D}/wav/l08.wav')
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).copy(); w.close()
s0 = int(round(L['starts'][i]*SR)); s1 = int(round(L['starts'][i+1]*SR))
v[s0:s1] = 0; b = (np.clip(a, -1, 1)*32767).astype(np.int16); v[s0:s0+len(b)] = b
w = wave.open(f'{D}/voice.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(v.tobytes()); w.close()
print('ok, voice', len(v)/SR)
