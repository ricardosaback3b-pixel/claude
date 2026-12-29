# testa frases suspeitas: python3 teste.py voz "texto" ["texto2"...]  (3 tomadas cada, ouvido pelo whisper)
import sys, os, wave, numpy as np, scipy.signal as ss
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voz import piper, FX
from faster_whisper import WhisperModel
m = WhisperModel('/root/fw-small', compute_type='int8'); q = sys.argv[1]
for t in sys.argv[2:]:
    for k in range(3):
        out = '/tmp/claude-0/vila_t.wav'; piper(t, out, FX[q])
        w = wave.open(out); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
        s,_ = m.transcribe(ss.resample_poly(a,16000,w.getframerate()).astype(np.float32), language='pt')
        print(repr(t), '->', ' '.join(x.text for x in s), flush=True)
