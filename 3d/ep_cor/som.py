# Som do "Nessa cidade, ninguém enxerga as cores": piano do dono + efeitos + voz -> ../out/cor_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/cor_timing.json'))
L = T['starts']; TOT = T['total']; Q = T['quem']
DUR = math.ceil((TOT + 2.0) * 30) / 30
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


def tick():
    n = int(0.05*SR); t = np.arange(n)/SR
    return hp(rng.standard_normal(n), 3000) * np.exp(-t/0.004) * 0.7
def catraca(d=1.4, rate=14):
    x = np.zeros(int(d*SR)); tt = 0.0
    while tt < d - 0.05:
        n = int(0.03*SR); t = np.arange(n)/SR
        c = (bp(rng.standard_normal(n), 1500, 6000) * 0.8 + np.sin(2*np.pi*2400*t) * 0.3) * np.exp(-t/0.006)
        put(x, c, tt); tt += 1/rate
    return x
def rumble(d):
    n = int(d*SR); t = np.arange(n)/SR
    x = lp(rng.standard_normal(n), 120) * 3 + np.sin(2*np.pi*42*t)*0.3*(1+0.3*np.sin(2*np.pi*3*t))
    return x * np.minimum(1, t/0.3) * np.minimum(1, (d-t)/0.5).clip(0,1) * 0.5
def clang():                     # TONG na parede de aço
    n = int(1.2*SR); t = np.arange(n)/SR
    x = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/dc) for f, a, dc in ((196, 1, .5), (523, .6, .35), (1187, .4, .2), (2150, .25, .12)))
    return (x * 0.35 + lp(rng.standard_normal(n), 2000) * np.exp(-t/0.01) * 0.5)
def despertador(d=1.2):
    n = int(d*SR); t = np.arange(n)/SR
    x = np.sin(2*np.pi*2900*t) * (np.sin(2*np.pi*22*t) > 0) * 0.3 + np.sin(2*np.pi*4100*t) * (np.sin(2*np.pi*22*t) > 0) * 0.12
    return x * np.minimum(1, t/0.02) * np.minimum(1, (d-t)/0.1).clip(0, 1)
def clunk():
    n = int(0.3*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*90*t) + lp(rng.standard_normal(n), 800)*0.6) * np.exp(-t/0.05) * 0.8
def creak(d=0.8):
    n = int(d*SR); t = np.arange(n)/SR
    f = 180 + 120*np.sin(2*np.pi*0.9*t)
    x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.15
    return bp(x, 400, 2500) * np.minimum(1, t/0.1) * np.minimum(1, (d-t)/0.3).clip(0,1)
def chirp():
    n = int(0.12*SR); t = np.arange(n)/SR
    return np.sin(2*np.pi*np.cumsum(3200 + 1800*np.sin(np.pi*t/0.12))/SR) * np.sin(np.pi*t/0.12) * 0.25
def pof():
    x = np.zeros(int(1.2*SR)); put(x, boom(1.0, 80), 0, 1.0); put(x, splash(), 0, 0.8); put(x, shimmer(1.1), 0.02, 0.9); return x

def fsss(d=0.7):                 # tinta chiando e secando cinza
    n = int(d*SR); t = np.arange(n)/SR
    return hp(bp(rng.standard_normal(n), 2500, 9000), 2000) * np.minimum(1, t/0.03) * np.exp(-t/0.25) * 0.8
def vidro():                     # tim do pote de vidro
    n = int(0.8*SR); t = np.arange(n)/SR
    return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/dc) for f, a, dc in ((2350, 1, .25), (3720, .5, .15), (5900, .25, .08))) * 0.35
def papel(d=0.5):
    n = int(d*SR); t = np.arange(n)/SR
    return bp(rng.standard_normal(n), 1500, 7000) * (0.4 + 0.6*np.abs(np.sin(2*np.pi*9*t))) * np.sin(np.pi*t/d) * 0.4
def tampa_clack():               # "clack" da rosca de latão
    x = np.zeros(int(0.5*SR)); put(x, creak(0.25), 0, 0.5); put(x, clunk(), 0.22, 0.9); put(x, vidro(), 0.24, 0.5); return x

sfx = np.zeros(N); ck = np.zeros(N)
# 0,0 s: som marcante — tim do pote + redemoinho de luz + whoosh do recuo da câmera
put(sfx, vidro(), 0.0, 1.0); put(sfx, shimmer(1.4), 0.0, 0.9); put(sfx, boom(0.6, 90), 0.0, 0.5); put(sfx, whoosh(0.8), 1.3, 0.5)
put(sfx, plim(), W(1, 17), 0.35)                                                     # "laranja" (corte p/ a vista do Téo)
put(sfx, shimmer(1.0), W(2, 6) - 0.05, 0.4)                                          # "colorido" (lente de cor)
put(sfx, fsss(0.7), W(3, 12) - 0.1, 0.9)                                             # FSSS: tinta azul seca cinza
put(sfx, plim(), W(4, 3), 0.3)                                                       # "roxa"
put(sfx, whoosh(0.6), L[6] - 0.15, 0.35)                                             # última noite
put(sfx, creak(0.5), L[7] + 0.05, 0.5)                                               # gira a tampa
put(sfx, plim(), W(7, 7), 0.9); put(sfx, shimmer(1.2), W(7, 7), 0.6)                 # DING: cabelo acende
for k in range(3): put(sfx, tick(), W(8, 1) + k*0.45, 0.5)                           # 3… 2… 1…
put(sfx, whoosh(0.9), W(8, 5) - 0.2, 0.4)                                            # cor escorre, cinza de novo
for k in range(5): put(sfx, clunk(), L[10] + 0.1 + k*0.22, 0.25)                     # janelas acendendo
put(sfx, papel(0.5), W(11, 7) - 0.1, 0.7)                                            # bilhete cai e desdobra
put(sfx, pof(), L[12] - 0.08, 0.8); put(sfx, plim(), L[12] - 0.05, 0.9)              # VIRADA: flash + ding
put(sfx, shimmer(1.2), W(12, 2), 0.5)                                                # letras verdes escrevendo
put(sfx, tampa_clack(), W(16, 2) - 0.15, 1.0)                                        # CLACK da tampa ("girou")
put(sfx, rumble(2.0), W(17, 2) - 0.1, 0.6); put(sfx, shimmer(1.6), W(17, 2), 0.8)    # coluna de cor sobe
put(sfx, plim(), W(17, 9), 0.6)                                                      # cai no cabelo da Flora
for k in (2, 4, 8): put(sfx, plim(), W(19, k), 0.45)                                 # céu, casas, meia roxa
put(sfx, boom(0.4, 120), L[20] + 0.02, 0.3)                                          # "Meia roxa?!"
put(sfx, whoosh(1.0), L[21] + 0.2, 0.4)                                              # caminhão na estrada
put(sfx, shimmer(1.6), W(22, 8), 0.6)                                                # "abrir junto" final
json.dump(T, open(f'{D}/../src/eps/cor_timing.json', 'w'), ensure_ascii=False)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
os.makedirs(f'{D}/../out', exist_ok=True)
wrf(f'{D}/../out/cor_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
mix = v + mus + sfx * 0.3
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wrf(f'{D}/../out/cor_mix.wav', mix)
import subprocess
# loudnorm em 2 passadas: -14 LUFS, pico real até -1,5 dB
import re as _re
r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/../out/cor_mix.wav','-af','loudnorm=I=-14:TP=-1.7:LRA=11:print_format=json','-f','null','-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}')+1])
def _final(g):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{D}/../out/cor_mix.wav','-af',f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.76:attack=2:release=60:level=false,aresample=48000','-ar','48000','-ac','1',f'{D}/../out/cor_final.wav'], check=True)
    r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/../out/cor_final.wav','-af','loudnorm=print_format=json','-f','null','-'], capture_output=True, text=True).stderr
    return float(json.loads(r[r.rindex('{'):r.rindex('}')+1])['input_i'])
g = -14 - float(m['input_i'])
for _ in range(3):
    li = _final(g)
    if abs(li + 14) < 0.15: break
    g += -14 - li
print('final LUFS', li, 'ganho', round(g, 2))
print('ok', DUR)
