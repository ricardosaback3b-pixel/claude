# Som do "cada HUSS! te dá um poder aleatório": piano do dono (tools/musica_fundo.py) + efeitos + voz -> ../out/huss_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools')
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
for line in (1, 9, 17, 19, 21):
    for h in HT(line): put(sfx, whoosh(0.35), h - 0.05, 0.7); put(sfx, boom(0.6), h, 0.55)
for h in [0.15, 0.45, 0.75, 1.05]: put(sfx, whoosh(0.3), h, 0.5); put(sfx, boom(0.5, 140), h + 0.03, 0.3)   # gancho
for h in HT(40): put(sfx, whoosh(0.4), h, 0.7); put(sfx, boom(0.7), h, 0.6)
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
# HUSS! do meme (áudio que o dono mandou em 7/12): troca o grito da voz grátis pelo som original, nos mesmos tempos
QUEM = T['quem']
mw = wave.open(f'{D}/../audio/huss-meme.wav'); meme = np.frombuffer(mw.readframes(mw.getnframes()), np.int16).astype(np.float64) / 32768
if mw.getframerate() != SR: meme = resample_poly(meme, SR, mw.getframerate())
ref = []
for i, q in enumerate(QUEM):
    if q in ('huss', 'todos'):
        a, b = int(L[i] * SR), int((L[i + 1] if i + 1 < len(L) else TOT) * SR)
        ref.append(np.sqrt(np.mean(v[a:b] ** 2)) / max(1e-9, np.sqrt(np.mean((v[a:b] != 0) * 1.0))))
        v[a:b] = 0
g = np.median(ref) / np.sqrt(np.mean(meme ** 2)) * 1.1
for i, q in enumerate(QUEM):
    if q == 'huss':
        for h in HT(i): put(v, meme * g, h)
    if q == 'todos':
        for h in HT(i):
            for k, r in enumerate((0.9, 1.0, 1.12)):
                put(v, resample_poly(meme, 100, int(100 * r)) * g * 0.55, h + k * 0.025)
# música: piano do canal, ~26 dB abaixo da voz (voz das falas em -18 LUFS -> piano em -44 antes do loudnorm final)
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True)[:N]
def wr(name, x):
    y = np.clip(x, -1, 1); o = wave.open(f'{D}/../out/{name}', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close()
wr('huss_music.wav', mus * 10 ** (4/20))   # só para o QC (música sozinha medida depois do ganho final)
mix = v + mus + sfx * 0.22
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wr('huss_mix.wav', mix)
print('ok', DUR)
