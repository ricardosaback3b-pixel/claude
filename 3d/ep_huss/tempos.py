import json, wave, numpy as np, os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas import FALAS
from faster_whisper import WhisperModel
import scipy.signal as ss
D = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(f'{D}/lines.json'))
m = WhisperModel('small', compute_type='int8')
def rd(p):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768; return a, w.getframerate()
words = []; stats = []
for i, (q, txt, _) in enumerate(FALAS):
    a, sr = rd(f'{D}/wav/l{i:02d}.wav'); dur = len(a)/sr
    if q in ('huss', 'todos'):
        step = (dur + 0.32) / txt
        for k in range(txt): words.append({'w': 'HUSS!', 's': round(L['starts'][i] + k*step, 2), 'line': i})
        continue
    if q == 'gato':
        words.append({'w': 'MIAU!', 's': round(L['starts'][i], 2), 'line': i}); continue
    toks = txt.replace('...', '… ').split()
    segs, _ = m.transcribe(ss.resample_poly(a, 16000, sr).astype(np.float32), language='pt', word_timestamps=True)
    ws = [x for s in segs for x in s.words]
    if len(ws) == len(toks):
        ts = [x.start for x in ws]; ok = True
    else:
        lens = np.array([len(t) + 2 for t in toks], float); c = np.concatenate([[0], np.cumsum(lens)[:-1]]) / lens.sum()
        ts = list(c * dur * 0.95); ok = False
    stats.append((i, ok, len(ws), len(toks), ' '.join(x.word for x in ws)))
    for tk, s in zip(toks, ts): words.append({'w': tk, 's': round(L['starts'][i] + max(0, s), 2), 'line': i})
# mouth amplitude per frame (30 fps)
a, sr = rd(f'{D}/voice.wav'); hop = sr // 30; n = int(len(a)/hop) + 1
amp = [float(np.sqrt(np.mean(a[k*hop:(k+1)*hop]**2))) if k*hop < len(a) else 0 for k in range(n)]
mx = np.percentile(amp, 98); amp = [round(min(1, v/mx)**0.8, 2) for v in amp]
json.dump({'starts': L['starts'], 'total': L['total'], 'quem': L['quem'], 'words': words}, open(f'{D}/../src/eps/huss_timing.json','w'), ensure_ascii=False)
json.dump(amp, open(f'{D}/../src/eps/huss_amp.json','w'))
print([s for s in stats if not s[1]], len(words))
for i,s in enumerate(L['starts']): print(i, s, str(FALAS[i][1])[:40])
