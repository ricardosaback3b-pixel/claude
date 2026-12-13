# Som do "a nota decide o seu vagão": piano do dono (tools/musica_fundo.py) + APITO do trem (som-assinatura original) + efeitos + voz -> ../out/trem_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/trem_timing.json'))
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
# APITO original: acorde de 3 tubos (lá-dó#-mi) com sopro, "piuí" em 2 toques
def apito():
    out = np.zeros(int(1.5 * SR))
    for st, d in ((0.0, 0.32), (0.42, 0.85)):
        n = int(d * SR); t = np.arange(n) / SR
        e = np.minimum(1, t / 0.04) * np.minimum(1, (d - t) / 0.12).clip(0, 1)
        bend = 1 + 0.03 * np.minimum(1, t / 0.08)
        x = sum(np.sin(2 * np.pi * f * bend * t) * g for f, g in ((440, 0.5), (554.4, 0.42), (659.3, 0.36), (880, 0.12)))
        x += bp(rng.standard_normal(n), 900, 4000) * 0.25
        put(out, x * e, st)
    return out * 0.5
AP = os.path.join(D, '..', 'audio', 'trem-apito.wav')
if not os.path.exists(AP): wrf(AP, apito())
APITO = rdf(AP)
def bip_erro():
    n = int(0.42 * SR); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 180 * t)) * 0.35 + np.sin(2 * np.pi * 360 * t) * 0.2
    return lp(x, 2500) * ((t % 0.21) < 0.17) * 0.8
def bip_ok():
    n = int(0.3 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1320 * t) * (t < 0.12) + np.sin(2 * np.pi * 1760 * t) * (t >= 0.14)) * np.minimum(1, (0.3 - t) / 0.05) * 0.4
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
sfx = np.zeros(N)
# apito (som-assinatura): 0,0 s debaixo do gancho, e quando o trem para
put(sfx, APITO, 0.0, 0.45)
for i, q in enumerate(Q):
    if q == 'apito' and i > 0: put(sfx, APITO, L[i], 1.0)
    if q == 'bip': put(sfx, bip_erro(), L[i], 1.0)
    if q == 'toc':
        put(sfx, toc(), L[i], 1.2); put(sfx, toc(), L[i] + 0.25, 1.2)
# trilho (tum-tum) baixinho nos planos de fora e debaixo da história até o freio
stop = W(39, 6)
cl = clack(stop, 1.6, 0)
fade = np.ones(len(cl)); m = int(2.0 * SR); fade[-m:] = np.linspace(1, 0, m)
put(sfx, cl * fade, 0.0, 0.35)
put(sfx, freio(2.4), W(39, 2), 0.9)
put(sfx, boom(0.9, 70), stop, 0.5)
put(sfx, whoosh(0.8), L[3] - 0.05, 0.5)                                     # mapa
put(sfx, splash(), W(4, 9), 0.5)                                             # boia de pato
put(sfx, whoosh(0.6), W(3, 8), 0.6); put(sfx, whoosh(0.6), W(7, 8), 0.6)     # trem passando
put(sfx, shimmer(1.0), L[24], 0.8)                                           # vagão 1
put(sfx, shimmer(1.6), L[34] - 0.02, 1.0); put(sfx, boom(1.2, 90), L[34], 0.7)   # VIRADA (flash)
put(sfx, bip_ok(), W(36, 3), 1.0)                                            # portas verdes
put(sfx, whoosh(0.7), L[20], 0.7); put(sfx, boom(0.7, 120), L[20], 0.4)      # re-gancho
put(sfx, shimmer(1.2), W(42, 12), 0.6)                                       # aura +1000
huds = [W(2, 7), L[4], L[5], W(7, 8), L[8], L[9], L[10], W(21, 6), W(21, 8), W(21, 10), W(21, 12), L[23], L[24], L[38], W(38, 5), W(39, 5), W(42, 12)]
for a in huds:
    n = int(0.12*SR); tt = np.arange(n)/SR; put(sfx, np.sin(2*np.pi*(500+2600*tt)*tt) * env(n, 0.001, 0.04) * 0.5, a, 0.6)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
os.makedirs(f'{D}/../out', exist_ok=True)
wrf(f'{D}/../out/trem_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
mix = v + mus + sfx * 0.3
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wrf(f'{D}/../out/trem_mix.wav', mix)
print('ok', DUR)
