# Som do "cada HUSS! te dá um poder aleatório": piano do dono (tools/musica_fundo.py) + efeitos + voz -> ../out/huss_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/huss_timing.json'))
L = T['starts']; TOT = T['total']
DUR = math.ceil((TOT + 2.8) * 30) / 30
N = int(DUR * SR)
rng = np.random.default_rng(11)
def W(line, k):
    ws = [w for w in T['words'] if w['line'] == line]; return ws[min(k, len(ws)-1)]['s']
def HT(line): return [w['s'] for w in T['words'] if w['line'] == line]
def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i < 0 or i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i+len(x)] += x * g
def lp(x, f): b, a = butter(2, f/(SR/2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f/(SR/2), 'high'); return lfilter(b, a, x)
def whoosh(d=0.6):
    n = int(d*SR); x = lp(hp(rng.standard_normal(n), 400), 4000); t = np.linspace(0, 1, n); return x * np.sin(np.pi*t)**2 * 0.5
def boom(d=0.9, fr0=120):
    n = int(d*SR); t = np.arange(n)/SR; fr = fr0*np.exp(-t*2.5)
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * env(n, 0.003, 0.3) * 0.6 + lp(rng.standard_normal(n), 700)*env(n,0.002,0.12)*0.3
def shimmer(d=1.2):
    n = int(d*SR); t = np.arange(n)/SR; x = np.zeros(n)
    for k, fr in enumerate((1568, 2093, 2637, 3136, 4186)):
        x += np.sin(2*np.pi*fr*t) * env(n, 0.002, 0.35) * (t > k*0.06)
    return x * 0.16
def crack():
    n = int(0.35*SR); return hp(rng.standard_normal(n), 900) * env(n, 0.0005, 0.03) * 1.2 + boom(0.35, 90)[:n] * 0.6
def pop():
    n = int(0.12*SR); t = np.arange(n)/SR; return np.sin(2*np.pi*(600+3000*t)*t) * env(n, 0.001, 0.04) * 0.5
def thud():
    return boom(0.8, 70) * 1.2
def sparkle_burst(d=1.6):
    x = np.zeros(int(d*SR))
    for k in range(14):
        n = int(0.15*SR); t = np.arange(n)/SR; fr = 2000 + 300*k
        put(x, np.sin(2*np.pi*fr*t)*env(n, 0.001, 0.05)*0.12, k*0.09)
    return x
sfx = np.zeros(N)
# todo HUSS!: whoosh curto + boom grave (bordão sonoro, sempre igual)
for line in (1,):
    put(sfx, whoosh(0.35), L[line] - 0.05, 0.7); put(sfx, boom(0.6), L[line], 0.55)
for line in (9, 17, 19, 21):
    for h in (0.04, 1.0): put(sfx, whoosh(0.35), L[line] + h - 0.05, 0.5); put(sfx, boom(0.5), L[line] + h, 0.4)
for h in [0.15, 0.45, 0.75, 1.05]: put(sfx, whoosh(0.3), h, 0.5); put(sfx, boom(0.5, 140), h + 0.03, 0.3)   # gancho
for h in (0.04, 1.0): put(sfx, whoosh(0.4), L[40] + h, 0.7); put(sfx, boom(0.7), L[40] + h, 0.6)
put(sfx, whoosh(0.9), W(4, 4), 0.5)            # Célia voando
put(sfx, whoosh(0.9), L[28], 0.5)
for k in range(10): put(sfx, pop(), L[6] + 0.95 + k*0.05, 0.5)   # confete
for k in range(10): put(sfx, pop(), L[30] + 0.1 + k*0.05, 0.5)
put(sfx, crack(), L[25] + 0.3, 1.0)            # mesa quebra
# bolo rolando: ronco grave crescente até o HUSS dourado
r0, r1 = L[26], L[35] + 0.4
n = int((r1 - r0) * SR); tt = np.arange(n) / SR
rum = lp(rng.standard_normal(n), 160) * (0.4 + 0.6 * tt / tt[-1]) * (0.7 + 0.3*np.sin(2*np.pi*2.2*tt)) * 1.6
rum[-int(0.4*SR):] *= np.linspace(1, 0, int(0.4*SR))
put(sfx, rum, r0, 0.8)
put(sfx, whoosh(0.5), L[33] - 0.05, 0.9); put(sfx, boom(1.4, 90), L[33], 1.0)   # HUSS 3000
put(sfx, sparkle_burst(), L[34], 0.8)
put(sfx, boom(1.6, 80), L[35] + 0.05, 1.1); put(sfx, shimmer(1.6), L[35] + 0.1, 1.0)   # HUSS DOURADO
put(sfx, thud(), L[36], 0.8)
put(sfx, shimmer(0.8), W(23, 6), 0.6)          # HUSS guardados
put(sfx, shimmer(0.6), W(15, 10) + 0.5, 0.4)   # olhos da gata
put(sfx, shimmer(0.5), L[43] + 0.1, 0.5)
for d in (0.2, 1.0, 1.8): put(sfx, whoosh(0.35), W(44, 9) + d, 0.5); put(sfx, boom(0.5), W(44, 9) + d, 0.35)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
# HUSS! do meme (áudios que o dono mandou em 7/12): a FRASE original (dois trios HUSS-HUSS-HUSS) nos HUSS repetidos
# e o HUSS forte nos HUSS únicos. Os tempos de cada HUSS (legenda, onda de choque) são reescritos em huss_timing.json.
QUEM = T['quem']
def rdw(n):
    mw = wave.open(f'{D}/../audio/{n}'); a = np.frombuffer(mw.readframes(mw.getnframes()), np.int16).astype(np.float64) / 32768
    return a if mw.getframerate() == SR else resample_poly(a, SR, mw.getframerate())
FRASE, FORTE = rdw('huss-meme-frase.wav'), rdw('huss-meme-forte.wav')
HITS = [0.04, 0.26, 0.44, 1.00, 1.22, 1.40]   # batidas dentro da frase
ref = []
for i, q in enumerate(QUEM):
    if q in ('huss', 'todos'):
        a, b = int(L[i] * SR), int(L[i + 1] * SR)
        seg = v[a:b]; ref.append(np.sqrt(np.mean(seg[np.abs(seg) > 0.01] ** 2)) if np.any(np.abs(seg) > 0.01) else 0.1)
        v[a:b] = 0
g = np.median(ref) / np.sqrt(np.mean(FORTE[np.abs(FORTE) > 0.01] ** 2))
words = [w for w in T['words'] if QUEM[w['line']] not in ('huss', 'todos')]
for i, q in enumerate(QUEM):
    if q in ('huss', 'todos'):
        from falas import FALAS
        reps = FALAS[i][1]
        if reps == 1:
            put(v, FORTE * g, L[i]); hs = [L[i]]
        else:
            if q == 'huss': put(v, FRASE * g, L[i])
            else:
                for k, r in enumerate((0.9, 1.0, 1.12)): put(v, resample_poly(FRASE, 100, int(100 * r)) * g * 0.55, L[i] + k * 0.02)
            hs = [L[i] + h for h in HITS]
        words += [{'w': 'HUSS!', 's': round(h, 2), 'line': i} for h in hs]
# gancho: o narrador (ElevenLabs) leu "RUSS" esquisito; no lugar da palavra entra o HUSS forte do meme (1,045-1,37 s no mp3)
a0, a1 = int((L[0] + 1.03) * SR), int((L[0] + 1.38) * SR)
gr = np.sqrt(np.mean(v[a0:a1] ** 2)); v[a0:a1] *= np.concatenate([np.linspace(1, 0, int(0.01*SR)), np.zeros(a1 - a0 - int(0.02*SR)), np.linspace(0, 1, int(0.01*SR))])
put(v, FORTE * (gr / np.sqrt(np.mean(FORTE[np.abs(FORTE) > 0.01] ** 2))) * 1.1, L[0] + 1.07)
words.sort(key=lambda w: (w['s'], w['line']))
T['words'] = words
json.dump(T, open(f'{D}/../src/eps/huss_timing.json', 'w'), ensure_ascii=False)
# boca: amplitude por quadro da voz nova
hop = SR // 30; nf = int(len(v) / hop) + 1
ampv = [float(np.sqrt(np.mean(v[k*hop:(k+1)*hop] ** 2))) if k*hop < len(v) else 0 for k in range(nf)]
mx = np.percentile(ampv, 98); json.dump([round(min(1, a / mx) ** 0.8, 2) for a in ampv], open(f'{D}/../src/eps/huss_amp.json', 'w'))
# música: piano do canal, ~26 dB abaixo da voz (voz das falas em -18 LUFS -> piano em -44 antes do loudnorm final)
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=20)[:N]   # abertura alta (dono 7/12)
def wr(name, x):
    y = np.clip(x, -1, 1); o = wave.open(f'{D}/../out/{name}', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close()
wr('huss_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))   # só para o QC (música sozinha medida depois do ganho final)
mix = v + mus + sfx * 0.22
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wr('huss_mix.wav', mix)
print('ok', DUR)
