# Som da Cidade dividida P3: piano do dono + efeitos + voz -> ../out/divida3_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/divida3_timing.json'))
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
def blip(): n = int(0.12*SR); tt = np.arange(n)/SR; return np.sin(2*np.pi*(500+2600*tt)*tt) * env(n, 0.001, 0.04) * 0.5
def motor(d=1.6):
    n = int(d*SR); t = np.arange(n)/SR
    x = np.sin(2*np.pi*55*t)*0.5 + np.sin(2*np.pi*110*t+np.sin(2*np.pi*3*t))*0.3 + bp(rng.standard_normal(n), 80, 600)*0.4
    return x * np.minimum(1, t/0.05) * np.minimum(1, (d-t)/0.4).clip(0, 1) * 0.6
def papel(d=0.5):
    n = int(d*SR); return bp(rng.standard_normal(n), 1500, 7000) * env(n, 0.01, 0.12) * 0.5
put(sfx, motor(2.4), 0.0, 0.9); put(sfx, boom(0.9, 70), 0.0, 0.5)            # gancho: motor do holofote girando
put(sfx, whoosh(0.7), 1.25, 0.6)                                             # recua ao longo do muro
put(sfx, whoosh(0.7), L[1], 0.8); put(sfx, whoosh(0.5), W(1, 5), 0.5); put(sfx, whoosh(0.5), W(1, 8), 0.5)
for k in range(3): put(sfx, boom(0.5, 90), W(1, 8) + 0.2 + k * 0.35, 0.35)   # blocos
put(sfx, whoosh(1.0), L[2], 0.6)                                             # do alto
for k in range(5): put(sfx, toc(), L[3] + 0.2 + k * 0.3, 0.6)                # subindo a escada
put(sfx, motor(1.2), L[4] + 0.1, 0.6)
put(sfx, whoosh(0.8), L[5], 0.7)                                             # vira pro Lado Livre
put(sfx, carimbo(), L[7] + 0.1, 0.9)                                         # LIQUIDAÇÃO
put(sfx, toc(), L[9] + 0.6, 1.0)                                             # voto
put(sfx, toc(), W(11, 1) + 0.1, 1.0); put(sfx, plim(), W(11, 2), 0.5)        # votaram de novo
for k in range(4): put(sfx, toc(), L[12] + 0.3 + k * 0.4, 0.5)               # operários
put(sfx, carimbo(), L[14] + 0.1, 0.6)
put(sfx, whoosh(1.2), L[15] + 0.2, 0.7); put(sfx, papel(), L[16] - 0.1, 1.0) # papel voando / cai
put(sfx, papel(0.7), L[16] + 0.3, 0.8)                                       # abre o papel
put(sfx, shimmer(1.6), L[21] - 0.02, 0.9); put(sfx, boom(1.3, 50), L[21], 0.9)  # VIRADA
put(sfx, whoosh(0.9), L[22], 0.6)
put(sfx, carimbo(), L[23] + 0.25, 1.0); put(sfx, carimbo(), W(23, 3) + 0.2, 1.0)
put(sfx, boom(0.8, 55), L[25], 0.5)
put(sfx, boom(1.0, 45), TOT - 0.95, 0.7)                                     # corte seco pro muro
huds = [0.05, L[1], L[2], L[4], L[6], L[7], L[8], L[9], W(11, 1), L[12], L[13], L[14], L[21]]
for a_ in huds: put(sfx, blip(), a_, 0.6)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
os.makedirs(f'{D}/../out', exist_ok=True)
wrf(f'{D}/../out/divida3_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
mix = v + mus + sfx * 0.3
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wrf(f'{D}/../out/divida3_mix.wav', mix)
print('ok', DUR)
