# Som do "Nessa cidade, as salas trocam de lugar": piano do dono + efeitos + voz -> ../out/cubo_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/cubo_timing.json'))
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

# MUSIQUINHA DO CUCO: som-assinatura ORIGINAL desta história (feito aqui, nada baixado).
# 6 sininhos de latão (uma nota por cor de sininho) + "cu-cu" de madeira. Sempre o mesmo arquivo.
CUCO_NOTAS = [('laranja', 784.0), ('verde', 1046.5), ('azul', 1318.5), ('roxo', 1174.7), ('vermelho', 880.0), ('amarelo', 1568.0)]
CUCO_T = [0.0, 0.17, 0.34, 0.51, 0.68, 0.85]          # início de cada nota (s)
CUCU_T = [1.12, 1.42]
def sino(f, d=0.9):
    n = int(d*SR); t = np.arange(n)/SR
    x = sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/dc) for r, a, dc in ((1, 1, .45), (2.76, .35, .18), (5.4, .15, .07), (8.9, .06, .03)))
    return x * np.minimum(1, t/0.002)
def cucu(f, d=0.26):
    n = int(d*SR); t = np.arange(n)/SR
    fr = f * (1 - 0.04*t/d)
    x = np.sin(2*np.pi*np.cumsum(fr)/SR) + 0.25*np.sin(4*np.pi*np.cumsum(fr)/SR) + bp(rng.standard_normal(n), f*0.8, f*2.5)*0.15
    return x * np.minimum(1, t/0.025) * np.minimum(1, (d-t)/0.07).clip(0, 1) * 0.7
def cuco_tune():
    x = np.zeros(int(1.85*SR))
    for (_, f), at in zip(CUCO_NOTAS, CUCO_T): put(x, sino(f), at, 0.5)
    put(x, cucu(740.0), CUCU_T[0], 0.8); put(x, cucu(622.3, 0.32), CUCU_T[1], 0.8)
    x[-int(0.15*SR):] *= np.linspace(1, 0, int(0.15*SR))
    return x / np.max(np.abs(x)) * 0.9
CUCO_ARQ = f'{D}/../audio/cubo-cuco.wav'
if not os.path.exists(CUCO_ARQ): wrf(CUCO_ARQ, cuco_tune())
CU = rdf(CUCO_ARQ)

sfx = np.zeros(N); ck = np.zeros(N)
cuco_toques = []
def cuco(at, g):
    put(ck, CU, at, g); cuco_toques.append(round(at, 3))
# 0,0 s: som marcante — portinha deslizando na catraca + baque + whoosh da sala indo embora
put(sfx, boom(0.8, 70), 0.0, 1.0); put(sfx, catraca(1.5), 0.0, 0.7); put(sfx, whoosh(0.7), 0.05, 0.6)
put(sfx, rumble(3.0), 1.45, 0.8); put(sfx, clunk(), 1.45, 0.5)                    # plano largo: cubo girando
put(sfx, whoosh(0.6), W(1, 13) - 0.2, 0.6); put(sfx, catraca(0.8), W(1, 13) - 0.1, 0.4)   # "foi embora"
for k in range(int(L[3] - L[2]) + 1):                                               # HUD 09:59 entra com tic
    put(sfx, tick(), L[2] + 0.05 + k, 0.5)
cuco(L[4] + 0.02, 1.0)                                                               # 1º cuco (plantado)
put(sfx, clang(), L[6] + 0.05, 0.7)                                                 # TONG na parede de aço
put(sfx, whoosh(0.8), W(6, 7) - 0.2, 0.5)                                           # sala 100 passando
put(sfx, despertador(1.4), W(7, 6), 0.35)                                           # sala da segunda-feira
put(sfx, plim(), W(7, 12), 0.5)                                                     # "seis horas" (HUD 6h)
put(sfx, creak(0.8), W(8, 5) - 0.3, 0.6); put(sfx, clunk(), W(8, 5) + 0.3, 0.6)     # volante + portinha do teto
put(sfx, boom(0.7, 60), L[9] + 0.02, 0.9); put(sfx, despertador(1.6), L[9] + 0.2, 0.45)   # caiu de bunda na fila
put(sfx, carimbo(), L[10] + 0.02, 0.8)                                              # LIBERADO
put(sfx, pof(), W(10, 3), 0.5)                                                       # HUD 00:59 POF
cuco(L[11] + 0.02, 1.0)                                                              # 2º cuco ("O cuco tocou.")
put(sfx, pof(), L[13] - 0.08, 0.8); put(sfx, plim(), L[13] - 0.05, 0.8)             # VIRADA: flash + ding
cuco(L[13] + 0.35, 0.3)                                                              # sininhos acendendo (baixinho)
put(sfx, plim(), W(14, 3), 0.6)                                                     # "mapa"
for k in range(3):                                                                   # portinha em portinha
    put(sfx, porta_aco(0.5), L[15] + 0.1 + k*0.7, 0.35); put(sfx, tick(), L[15] + 0.1 + k*0.7, 0.4)
cuco(L[15] + 0.2, 0.22)                                                              # a música de fundo do "cantando mal"
put(sfx, clunk(), L[16] + 0.05, 0.6); put(sfx, shimmer(1.4), W(16, 3), 0.7)         # saída abre (luz clara)
put(sfx, clack(1.2, 4, 0), L[18] + 0.2, 0.35)                                        # engrenagens do painel
for k in range(3): put(sfx, clunk(), W(20, 5) + k*0.22, 0.6)                        # clack-clack-clack quebra-cabeça
put(sfx, shimmer(1.0), W(20, 8), 0.5)                                               # RESOLVIDO
put(sfx, rumble(1.6), L[21], 0.6); put(sfx, porta_aco(1.0), L[21] + 0.1, 0.5)       # parede abre como garagem
for k in range(5): put(sfx, chirp(), W(21, 4) + 0.15 + k*0.23 + rng.random()*0.05, 0.4)   # parque
put(sfx, whoosh(0.6), W(22, 7) - 0.1, 0.4)
cuco(TOT - 0.05, 0.9)                                                                # 3º cuco cheio: final
huds = [L[8], L[15], L[16]]
for a in huds:
    n = int(0.12*SR); tt = np.arange(n)/SR; put(sfx, np.sin(2*np.pi*(500+2600*tt)*tt) * env(n, 0.001, 0.04) * 0.5, a, 0.5)
# tempos do cuco para o produtor (sininhos acendendo na nota certa)
T['cuco'] = {'arquivo': '3d/audio/cubo-cuco.wav', 'toques': cuco_toques, 'notas': [{'cor': c, 'hz': f, 'dt': t} for (c, f), t in zip(CUCO_NOTAS, CUCO_T)], 'cucu_dt': CUCU_T}
json.dump(T, open(f'{D}/../src/eps/cubo_timing.json', 'w'), ensure_ascii=False)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
os.makedirs(f'{D}/../out', exist_ok=True)
wrf(f'{D}/../out/cubo_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
mix = v + mus + sfx * 0.3 + ck * 0.3
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wrf(f'{D}/../out/cubo_mix.wav', mix)
import subprocess
# loudnorm em 2 passadas: -14 LUFS, pico real até -1,5 dB
import re as _re
r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/../out/cubo_mix.wav','-af','loudnorm=I=-14:TP=-1.7:LRA=11:print_format=json','-f','null','-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}')+1])
def _final(g):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{D}/../out/cubo_mix.wav','-af',f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.76:attack=2:release=60:level=false,aresample=48000','-ar','48000','-ac','1',f'{D}/../out/cubo_final.wav'], check=True)
    r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/../out/cubo_final.wav','-af','loudnorm=print_format=json','-f','null','-'], capture_output=True, text=True).stderr
    return float(json.loads(r[r.rindex('{'):r.rindex('}')+1])['input_i'])
g = -14 - float(m['input_i'])
for _ in range(3):
    li = _final(g)
    if abs(li + 14) < 0.15: break
    g += -14 - li
print('final LUFS', li, 'ganho', round(g, 2))
print('ok', DUR)
