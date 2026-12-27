# regrava uma fala até o whisper ouvir a palavra pedida: python3 retry.py <idx> <palavra> [tentativas]
import sys, os, subprocess, wave, numpy as np, scipy.signal as ss, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas import FALAS
from faster_whisper import WhisperModel
D = os.path.dirname(os.path.abspath(__file__)); i, alvo = int(sys.argv[1]), sys.argv[2].lower(); n = int(sys.argv[3]) if len(sys.argv) > 3 else 5
m = WhisperModel(os.environ.get('FW_MODEL', '/root/fw-small'), compute_type='int8')
for k in range(n):
    p = f'{D}/wav/l{i:02d}.wav'; os.path.exists(p) and os.remove(p)
    subprocess.run(['python3', f'{D}/voz.py'], check=True, capture_output=True)
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
    s, _ = m.transcribe(ss.resample_poly(a, 16000, w.getframerate()).astype(np.float32), language='pt')
    txt = ' '.join(x.text for x in s); print(k, txt)
    if alvo in txt.lower(): break
