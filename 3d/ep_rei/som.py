# Som do Rei do Cristal Verde: piano do dono + efeitos + voz -> ../out/divida_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/rei_timing.json'))
L = T['starts']; TOT = T['total']; Q = T['quem']
DUR = math.ceil((TOT + 2.8) * 30) / 30
N = int(DUR * SR)
rng = np.random.default_rng(13)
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
def bp(x, f0, f1): b, a = butter(2, [f0/(SR/2), f1/(SR/2)], 'band'); return lfilter(b, a, x)
def wrf(p, x):
    o = wave.open(p, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
def rdf(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
def toc():
    n = int(0.16 * SR); t = np.arange(n) / SR
    return (lp(rng.standard_normal(n), 900) * 0.8 + np.sin(2 * np.pi * 140 * t) * 0.8) * env(n, 0.001, 0.035)
def whoosh(d=0.6):
    n = int(d*SR); x = lp(hp(rng.standard_normal(n), 400), 4000); t = np.linspace(0, 1, n); return x * np.sin(np.pi*t)**2 * 0.5
def boom(d=0.9, fr0=110):
    n = int(d*SR); t = np.arange(n)/SR; fr = fr0*np.exp(-t*2.5)
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * env(n, 0.003, 0.3) * 0.6 + lp(rng.standard_normal(n), 700)*env(n,0.002,0.12)*0.3
def shimmer(d=1.4):
    n = int(d*SR); t = np.arange(n)/SR; x = np.zeros(n)
    for k, fr in enumerate((1568, 2093, 2637, 3136, 4186)):
        x += np.sin(2*np.pi*fr*t) * env(n, 0.002, 0.4) * (t > k*0.07)
    return x * 0.16
def splash():
    n = int(0.5 * SR); return bp(rng.standard_normal(n), 600, 5000) * env(n, 0.01, 0.12) * 0.6
def freio(d=2.2):
    n = int(d * SR); t = np.arange(n) / SR
    f = 2600 - 900 * t / d
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + bp(rng.standard_normal(n), 1800, 5000) * 0.3
    return x * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.6).clip(0, 1)
def clack(n_s, rate, a0, fade_end=None):
    x = np.zeros(int(n_s * SR))
    k = 0; tt = 0.0
    while tt < n_s:
        n = int(0.06 * SR); c = lp(rng.standard_normal(n), 500) * env(n, 0.001, 0.02)
        put(x, c, tt); put(x, c * 0.8, tt + 0.11)
        tt += 1 / rate
    return x
def rolo(d=2.6):
    n = int(d*SR); t = np.arange(n)/SR
    x = bp(rng.standard_normal(n), 200, 1800) * (0.6 + 0.4*np.sin(2*np.pi*7*t)**2)
    return x * np.minimum(1, t/0.05) * np.minimum(1, (d-t)/0.3).clip(0,1) * 0.5
def carimbo():
    n = int(0.35*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*90*t)*0.9 + lp(rng.standard_normal(n), 1200)*0.7) * env(n, 0.001, 0.07)
def porta_aco(d=0.9):
    n = int(d*SR); t = np.arange(n)/SR
    x = bp(rng.standard_normal(n), 300, 3000) * (0.5 + 0.5*(np.sin(2*np.pi*22*t) > 0))
    return x * np.minimum(1, t/0.02) * np.exp(-t*1.5) * 0.5
def plim():
    n = int(0.4*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*1568*t) + 0.5*np.sin(2*np.pi*2093*t)) * env(n, 0.002, 0.15) * 0.4
sfx = np.zeros(N)
put(sfx, boom(1.0, 70), 0.0, 0.8)                                   # gancho
put(sfx, shimmer(1.2), L[2] + 0.1, 0.6)                             # rei há 3 semanas
put(sfx, whoosh(0.8), L[4], 0.6)                                    # ilha
put(sfx, shimmer(1.6), L[5] + 0.2, 0.6)                             # lua acende
put(sfx, boom(1.4, 50), L[6] + 0.05, 1.0); put(sfx, whoosh(0.9), L[6], 0.8)   # céu rachou
put(sfx, whoosh(0.7), W(9, 4) - 0.05, 0.7)                           # pergaminho
put(sfx, boom(0.9, 70), L[11] + 0.1, 0.8)                           # apagar o reino
put(sfx, shimmer(1.2), W(13, 4), 0.8); put(sfx, whoosh(1.0), W(13, 4), 0.6)  # tempo congelado
put(sfx, boom(0.6, 120), W(15, 7), 0.6)                             # 3000 graus
for k in range(6): put(sfx, whoosh(0.35), L[17] + 0.4 + k * 0.45, 0.45)   # raio indo e voltando
put(sfx, whoosh(0.5), L[19], 0.8)                                   # corredor
put(sfx, splash(), L[20] + 0.6, 1.2); put(sfx, boom(0.5, 110), L[20] + 0.75, 0.7)  # de cara no tapete
put(sfx, shimmer(1.4), L[26] + 1.5, 0.7)                            # sobe com o cristal
put(sfx, boom(1.6, 45), L[27], 1.3); put(sfx, shimmer(1.6), L[27] + 0.05, 0.8)  # explosão verde
put(sfx, plim(), W(27, 8) + 1.2, 0.9)                               # coroa cai
put(sfx, shimmer(1.4), L[33] + 0.2, 0.6)                            # semente
put(sfx, whoosh(1.0), L[35], 0.9); put(sfx, whoosh(1.0), L[36], 0.9)   # caindo
put(sfx, boom(0.7, 90), W(36, 4) + 0.6, 1.0)                        # telhado
put(sfx, splash(), L[37] + 0.35, 1.6)                               # cara no prato
for a in (L[2] + 0.2, W(13, 4), W(15, 7), W(18, 3), L[28], L[34]):   # etiquetas
    n = int(0.12*SR); tt = np.arange(n)/SR; put(sfx, np.sin(2*np.pi*(500+2600*tt)*tt) * env(n, 0.001, 0.04) * 0.5, a, 0.6)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
os.makedirs(f'{D}/../out', exist_ok=True)
wrf(f'{D}/../out/rei_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
mix = v + mus + sfx * 0.3
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wrf(f'{D}/../out/rei_mix.wav', mix)
print('ok', DUR)
