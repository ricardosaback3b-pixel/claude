# tempos por palavra (faster-whisper) + boca -> ../src/eps/vila_timing.json e vila_amp.json; imprime cada transcrição
import json, wave, numpy as np, os, sys, re, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from falas import FALAS
from faster_whisper import WhisperModel
import scipy.signal as ss
D = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(f'{D}/lines.json'))
m = WhisperModel(os.environ.get('FW_MODEL', '/root/fw-small'), compute_type='int8')
def rd(p):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768; return a, w.getframerate()
def norm(s): return re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).split()
words = []; bad = []
for i, (q, txt, _) in enumerate(FALAS):
    a, sr = rd(f'{D}/wav/l{i:02d}.wav'); dur = len(a)/sr
    if False:
        words.append({'w': 'ATCHIM!', 's': round(L['starts'][i], 2), 'line': i}); continue
    toks = txt.replace('...', '… ').split()
    segs, _ = m.transcribe(ss.resample_poly(a, 16000, sr).astype(np.float32), language='pt', word_timestamps=True)
    ws = [x for s in segs for x in s.words]
    heard = ' '.join(x.word.strip() for x in ws)
    same = norm(heard) == norm(txt) or (txt.startswith('Plém.') and norm(heard) == norm(txt)[1:])
    print(f'{i:02d} {"OK " if same else "XX "} {txt}  ->  {heard}')
    if not same: bad.append(i)
    if len(ws) == len(toks):
        ts = [x.start for x in ws]
    elif txt.startswith('Plém.') and len(ws) == len(toks) - 1:   # "Plém." é o sino no começo do arquivo
        ts = [0.0] + [x.start for x in ws]
    else:
        lens = np.array([len(t) + 2 for t in toks], float); c = np.concatenate([[0], np.cumsum(lens)[:-1]]) / lens.sum()
        ts = list(c * dur * 0.95)
    for tk, s in zip(toks, ts): words.append({'w': tk, 's': round(L['starts'][i] + max(0, s), 2), 'line': i})
a, sr = rd(f'{D}/voice.wav'); hop = sr // 30; n = int(len(a)/hop) + 1
amp = [float(np.sqrt(np.mean(a[k*hop:(k+1)*hop]**2))) if k*hop < len(a) else 0 for k in range(n)]
mx = np.percentile(amp, 98); amp = [round(min(1, v/mx)**0.8, 2) for v in amp]
json.dump({'starts': L['starts'], 'total': L['total'], 'quem': L['quem'], 'words': words}, open(f'{D}/../src/eps/vila_timing.json','w'), ensure_ascii=False)
json.dump(amp, open(f'{D}/../src/eps/vila_amp.json','w'))
print('diferentes:', bad, 'palavras:', len(words))
