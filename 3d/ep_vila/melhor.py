# regrava falas até o whisper ouvir igual ao roteiro; guarda a melhor tomada: python3 melhor.py <tentativas> idx idx ...
import sys, os, subprocess, wave, difflib, re, unicodedata, shutil, numpy as np, scipy.signal as ss
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas import FALAS, PIPER
from voz import piper, FX
from faster_whisper import WhisperModel
D = os.path.dirname(os.path.abspath(__file__)); m = WhisperModel('/root/fw-small', compute_type='int8')
SIN = {'para': 'pra', 'esta': 'ta', 'estava': 'tava', '10': 'dez', '3': 'tres', 'avo': 'vo', 'assoviando': 'assobiando', 'assoviava': 'assobiava', 'charope': 'xarope', 'toce': 'tosse', 'abilho': 'abilio', 'susa': 'sussa', 'vál': 'vo', 'val': 'vo', 'torciu': 'tossiu', 'tome': 'toma', 'calmar': 'acalmar'}
def norm(t): return [SIN.get(w, w) for w in re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFD', t.lower()).encode('ascii','ignore').decode()).split()]
n = int(sys.argv[1])
for i in map(int, sys.argv[2:]):
    q, txt, _ = FALAS[i]; best = (-1, ''); out = f'{D}/wav/l{i:02d}.wav'; tmp = f'/tmp/claude-0/vila_mb{i}.wav'
    for k in range(n):
        piper(PIPER(txt), tmp, FX[q])
        w = wave.open(tmp); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768
        s, _ = m.transcribe(ss.resample_poly(a, 16000, w.getframerate()).astype(np.float32), language='pt')
        h = ' '.join(x.text for x in s); sc = difflib.SequenceMatcher(None, norm(h), norm(txt)).ratio()
        if sc > best[0]: best = (sc, h); shutil.copy(tmp, out)
        if sc == 1: break
    print(i, round(best[0], 2), txt, '->', best[1], flush=True)
