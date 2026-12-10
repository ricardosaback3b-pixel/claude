# Som do "o sol é dividido por andar": piano do dono (tools/musica_fundo.py) + SOM-ASSINATURA (bipe do código OI) + efeitos + voz -> ../out/poco_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/poco_timing.json'))
L = T['starts']; TOT = T['total']; Q = T['quem']
DUR = math.ceil((TOT + 2.8) * 30) / 30
N = int(DUR * SR)
rng = np.random.default_rng(7)
def W(line, k):
    ws = [w for w in T['words'] if w['line'] == line]; return ws[min(k, len(ws)-1)]['s']
def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i < 0 or i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i+len(x)] += x * g
def lp(x, f): b, a = butter(2, f/(SR/2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f/(SR/2), 'high'); return lfilter(b, a, x)
PAT = {'oi': [1, 1, 1, 0, 0], 'io': [0, 0, 1, 1, 1], 'todos': [1, 1, 1, 0, 0]}
def beep(d, f=1046.5):
    n = int(d * SR); t = np.arange(n) / SR
    e = np.minimum(1, t / 0.006) * np.minimum(1, (d - t) / 0.02).clip(0, 1)
    return (np.sin(2*np.pi*f*t) * 0.7 + np.sin(2*np.pi*2*f*t) * 0.18 + np.sin(2*np.pi*3*f*t) * 0.06) * e
def sinal(kind, f=1046.5):
    x = np.zeros(int(1.6 * SR)); at = 0.0
    for p in PAT[kind]:
        d = 0.16 if p else 0.06; put(x, beep(d, f), at); at += d + 0.06
    y = x.copy()   # eco curto (o poço)
    for k, g in ((0.11, 0.35), (0.23, 0.18), (0.37, 0.08)): put(y, x, k, g)
    return y * 0.5
SIN = os.path.join(D, '..', 'audio', 'poco-sinal-oi.wav')   # som-assinatura original (sempre o mesmo arquivo)
def wrf(p, x):
    o = wave.open(p, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
def rdf(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
if not os.path.exists(SIN): wrf(SIN, sinal('oi'))
OI = rdf(SIN)
def whoosh(d=0.6):
    n = int(d*SR); x = lp(hp(rng.standard_normal(n), 400), 4000); t = np.linspace(0, 1, n); return x * np.sin(np.pi*t)**2 * 0.5
def boom(d=0.9, fr0=110):
    n = int(d*SR); t = np.arange(n)/SR; fr = fr0*np.exp(-t*2.5)
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * env(n, 0.003, 0.3) * 0.6 + lp(rng.standard_normal(n), 700)*env(n,0.002,0.12)*0.3
def click():
    n = int(0.08*SR); return hp(rng.standard_normal(n), 1500) * env(n, 0.0005, 0.012) * 0.9
def shimmer(d=1.4):
    n = int(d*SR); t = np.arange(n)/SR; x = np.zeros(n)
    for k, fr in enumerate((1568, 2093, 2637, 3136, 4186)):
        x += np.sin(2*np.pi*fr*t) * env(n, 0.002, 0.4) * (t > k*0.07)
    return x * 0.16
def steps(d, rate=3.0):
    x = np.zeros(int(d*SR))
    for k in range(int(d*rate)):
        n = int(0.09*SR); put(x, lp(rng.standard_normal(n), 900) * env(n, 0.001, 0.025) * 0.8 + np.sin(2*np.pi*240*np.arange(n)/SR)*env(n,0.001,0.03)*0.25, k/rate)
    return x
sfx = np.zeros(N)
# som-assinatura: 0,0 s (debaixo do gancho, mais baixo) + cada linha 'sinal'
put(sfx, OI, 0.0, 0.55)
for i, q in enumerate(Q):
    if q != 'sinal': continue
    kind = [w for w in (34,) if w == i] and 'io' or ('todos' if i == 43 else 'oi')
    if kind == 'io': put(sfx, sinal('io'), L[i], 1.0)
    elif kind == 'todos':
        for k, f in enumerate((0.75, 1.0, 1.26, 1.5)): put(sfx, resample_poly(OI, 100, int(100 * f)), L[i] + k * 0.012, 0.5)
    else: put(sfx, OI, L[i], 1.0)
put(sfx, click(), L[11] - 0.02, 1.0); put(sfx, boom(0.8, 70), L[11], 0.6)      # apagou
put(sfx, click(), W(19, 5), 1.2); put(sfx, boom(0.4, 160), W(19, 5), 0.5)       # lanterna quebrou (POF)
for k, a in enumerate((W(22, 0), W(22, 3), W(22, 4))): put(sfx, whoosh(0.5), a - 0.05, 0.6)   # subindo
put(sfx, steps(3.5, 3.4), W(21, 7), 0.7)
put(sfx, whoosh(0.8), L[2] + 1.35, 0.5)                                           # mapa
put(sfx, shimmer(1.6), L[32] - 0.02, 1.0); put(sfx, boom(1.2, 90), L[32], 0.7)   # VIRADA (flash)
put(sfx, shimmer(1.8), L[39], 1.0); put(sfx, boom(1.4, 80), L[39] + 0.05, 0.6)   # sol chega no fundo
put(sfx, shimmer(1.0), L[40], 0.5)
for a in (W(4, 0), W(5, 0), W(6, 0), W(7, 2), W(22, 0), W(22, 3), W(22, 4), L[23], W(24, 5), L[39]):   # POF do HUD
    n = int(0.12*SR); tt = np.arange(n)/SR; put(sfx, np.sin(2*np.pi*(500+2600*tt)*tt) * env(n, 0.001, 0.04) * 0.5, a, 0.6)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
# música: piano do canal; abertura em volume MÉDIO (dono 8/12) e depois ~26 dB abaixo da voz
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
wrf(f'{D}/../out/poco_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
mix = v + mus + sfx * 0.3
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wrf(f'{D}/../out/poco_mix.wav', mix)
print('ok', DUR)
