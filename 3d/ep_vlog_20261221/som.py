# Som do especial "Téo apresenta o Prédio Claude": piano do canal + efeitos + voz -> ../out/predio_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', '..', 'tools'))
from musica_fundo import trilha
SR = 48000
T = json.load(open(f'{D}/../src/eps/vlog1221_timing.json'))
L = T['starts']; TOT = T['total']
DUR = math.ceil((TOT + 2.6) * 30) / 30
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
def whoosh(d=0.3):
    n = int(d*SR); x = lp(hp(rng.standard_normal(n), 500), 5000); t = np.linspace(0, 1, n); return x * np.sin(np.pi*t)**2 * 0.45
def ding():
    n = int(1.4*SR); t = np.arange(n)/SR
    a = (np.sin(2*np.pi*1318*t) + 0.5*np.sin(2*np.pi*2636*t)) * env(n, 0.002, 0.5)
    b = np.sin(2*np.pi*1046*t) * env(n, 0.002, 0.6); out = a.copy(); put_ = int(0.28*SR); out[put_:] += b[:n-put_]
    return out * 0.22
def slide(d=0.9):
    n = int(d*SR); return lp(rng.standard_normal(n), 900) * np.sin(np.pi*np.linspace(0, 1, n)) * 0.35
def click():
    n = int(0.06*SR); return hp(rng.standard_normal(n), 2000) * env(n, 0.0005, 0.01) * 0.8
def clunk():
    n = int(0.5*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*90*t) * env(n, 0.001, 0.12) * 0.8 + hp(rng.standard_normal(n), 1500) * env(n, 0.0005, 0.02) * 0.6)
def clap():
    n = int(0.25*SR); return hp(rng.standard_normal(n), 800) * env(n, 0.0003, 0.025) * 1.4
def pop():
    n = int(0.12*SR); t = np.arange(n)/SR; return np.sin(2*np.pi*(600+3000*t)*t) * env(n, 0.001, 0.04) * 0.5
def bleep(f):
    n = int(0.09*SR); t = np.arange(n)/SR; return np.sign(np.sin(2*np.pi*f*t)) * env(n, 0.001, 0.05) * 0.06
def snore(d=1.6):
    n = int(d*SR); t = np.arange(n)/SR
    return lp(rng.standard_normal(n), 300) * np.sin(np.pi*t/d)**2 * (0.6 + 0.4*np.sin(2*np.pi*28*t)) * 0.5
sfx = np.zeros(N)
WH = [L[1], L[2], L[3], W(3,7), L[4], L[5], L[6], L[7], L[8], L[9], L[11], L[12], L[13], L[14], L[15], L[16], L[17], L[18], L[22], L[23], L[24], L[25], L[26], L[28], L[29], L[30], W(30,8)-0.1]
for w in WH: put(sfx, whoosh(0.28), w - 0.06, 0.45)
for k in range(5): put(sfx, click(), 0.05 + k * 0.5, 0.35)       # tique-taque do relógio no gancho
n = int((L[7] - L[5]) * SR); put(sfx, lp(rng.standard_normal(n), 120) * 0.25, L[5], 0.6)   # zumbido do elevador
put(sfx, ding(), L[7] - 0.3, 1.0)
put(sfx, pop(), W(12, 5), 0.8)
for x in (L[14] + 0.4, L[14] + 0.8, L[14] + 1.2): put(sfx, clunk(), x, 0.9)   # refletores
for k in range(14): put(sfx, bleep([660, 880, 990, 1320][k % 4]), L[17] + k * 0.11, 1.0)    # fliperama
put(sfx, snore(1.6), L[18] + 0.3, 0.5)
put(sfx, click(), L[23] + 1.3, 1.6); put(sfx, pop(), L[23] + 1.32, 0.9)   # clique do notebook
put(sfx, clap(), L[26] + 0.45, 0.8)                     # claquete
put(sfx, pop(), W(30, 8) - 0.1, 0.7)
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
mix = v + mus + sfx * 10 ** (-6/20)
def wr(name, x):
    y = np.clip(x, -1, 1); o = wave.open(f'{D}/../out/{name}', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close()
wr('v1221/music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
wr('v1221/mix.wav', mix)
print('ok', DUR)
