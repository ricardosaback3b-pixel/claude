# Som do especial "Téo apresenta o Prédio Claude": piano do canal + efeitos + voz -> ../out/predio_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', '..', 'tools'))
from musica_fundo import trilha
SR = 48000
T = json.load(open(f'{D}/../src/eps/predio_timing.json'))
L = T['starts']; TOT = T['total']
DUR = math.ceil((TOT + 3.0) * 30) / 30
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
# viradas de câmera (whip)
WH = [L[1], W(1,1)+0.05, L[2]-0.25, W(2,3), L[3], L[7], L[8], L[10], L[12]+0.1, W(12,8), L[15], L[16], L[17], L[18], L[19], L[20], L[21]-0.1, L[22]-0.1, L[23]-0.05, L[24], L[25], L[26], L[27], L[28], L[29], L[30], L[32], L[33]]
for w in WH: put(sfx, whoosh(0.28), w - 0.06, 0.45)
put(sfx, click(), L[1] - 0.15, 0.7)                       # liga a câmera do celular
put(sfx, slide(1.0), L[4] + 0.15, 0.6)                    # porta de vidro
put(sfx, ding(), L[10] + 0.9, 0.9)                        # elevador chega na recepção
n = int((L[13] - 0.6 - L[11]) * SR); put(sfx, lp(rng.standard_normal(n), 120) * 0.25, L[11], 0.6)   # zumbido do elevador
put(sfx, ding(), L[13] - 0.6, 1.0); put(sfx, slide(1.0), L[13] - 0.3, 0.5)
put(sfx, pop(), L[14] + 0.05, 0.8); put(sfx, pop(), W(14, 0), 0.8)
for k in range(30): put(sfx, click(), L[15] + 1.6 + k * 0.11 + rng.random() * 0.04, 0.18)  # teclado
for k in range(26): put(sfx, click(), L[20] + 0.6 + k * 0.12 + rng.random() * 0.04, 0.18)
for k in range(14): put(sfx, bleep([660, 880, 990, 1320][k % 4]), L[28] + k * 0.11, 1.0)    # fliperama
put(sfx, snore(1.6), W(29, 1) + 0.1, 0.5)
for x in (L[31], W(31, 1), W(31, 2)): put(sfx, clunk(), x, 0.9)   # refletores
put(sfx, clap(), W(31, 2) + 0.35, 0.8)                    # claquete
put(sfx, pop(), L[34], 0.7)
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
mix = v + mus + sfx * 10 ** (-6/20)
def wr(name, x):
    y = np.clip(x, -1, 1); o = wave.open(f'{D}/../out/{name}', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close()
wr('predio_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
wr('predio_mix.wav', mix)
print('ok', DUR)
