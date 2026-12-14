# Som do TÉO EXPLICA "Como funciona o elevador": música do Téo Explica (assets/musica/explicativo.mp3) + efeitos nos textos + voz -> ../out/elevador_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha, ARQ_EXPLICA, LUFS_EXPLICA
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/elevador_timing.json'))
L = T['starts']; TOT = T['total']
DUR = math.ceil((TOT + 3.0) * 30) / 30
N = int(DUR * SR)
rng = np.random.default_rng(7)
def W(line, frag):
    ws = [w for w in T['words'] if w['line'] == line]
    import re
    for w in ws:
        if re.sub(r'[^a-zà-úç0-9-]', '', w['w'].lower()).startswith(frag): return w['s']
    return L[line]
def env(n, a=0.005, r=0.3):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i < 0 or i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i+len(x)] += x * g
def lp(x, f): b, a = butter(2, f/(SR/2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f/(SR/2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi): b, a = butter(2, [lo/(SR/2), hi/(SR/2)], 'band'); return lfilter(b, a, x)
def tone(fr, d, r=0.2, a=0.002):
    n = int(d*SR); t = np.arange(n)/SR; return np.sin(2*np.pi*fr*t) * env(n, a, r)
def whoosh(d=0.5):
    n = int(d*SR); x = lp(hp(rng.standard_normal(n), 400), 4000); t = np.linspace(0, 1, n); return x * np.sin(np.pi*t)**2 * 0.5
def boom(d=0.9, fr0=120):
    n = int(d*SR); t = np.arange(n)/SR; fr = fr0*np.exp(-t*2.5)
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * env(n, 0.003, 0.3) * 0.6 + lp(rng.standard_normal(n), 700)*env(n,0.002,0.12)*0.3
def crack():
    n = int(0.35*SR); return hp(rng.standard_normal(n), 900) * env(n, 0.0005, 0.03) * 1.2 + boom(0.35, 90)[:n] * 0.6
def splat():
    n = int(0.5*SR); return lp(rng.standard_normal(n), 1800) * env(n, 0.001, 0.08) * 0.9 + boom(0.6, 70)[:n]
def pop():
    n = int(0.12*SR); t = np.arange(n)/SR; return np.sin(2*np.pi*(600+3000*t)*t) * env(n, 0.001, 0.04) * 0.5
def ding():
    return (tone(1318.5, 0.9, 0.35) + 0.5 * tone(2637, 0.9, 0.2) + 0.25 * tone(3951, 0.9, 0.12)) * 0.35
def click():
    n = int(0.03*SR); return hp(rng.standard_normal(n), 2500) * env(n, 0.0003, 0.006) * 0.8
def bonk():
    return tone(180, 0.3, 0.08) * 0.9 + tone(360, 0.3, 0.05) * 0.3
def clack():
    return crack()[: int(0.15*SR)] * 0.8 + tone(900, 0.15, 0.03) * 0.4
def screech(d=0.7):
    n = int(d*SR); t = np.arange(n)/SR; fr = 2400 + 400*np.sin(2*np.pi*13*t)
    return (np.sin(2*np.pi*np.cumsum(fr)/SR) * 0.3 + bp(rng.standard_normal(n), 2000, 6000) * 0.5) * env(n, 0.005, 0.25)
def boing():
    n = int(0.7*SR); t = np.arange(n)/SR; fr = 220 + 160*np.sin(2*np.pi*7*t)*np.exp(-t*3)
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * env(n, 0.003, 0.3) * 0.8
def rewind(d=0.72):   # fita voltando: chiado + tom descendo rápido, com "trepidação"
    n = int(d*SR); t = np.arange(n)/SR; fr = 1800 * np.exp(-t*3) + 300
    x = np.sin(2*np.pi*np.cumsum(fr)/SR) * 0.35 * (0.6 + 0.4*np.sign(np.sin(2*np.pi*22*t)))
    x += bp(rng.standard_normal(n), 1500, 7000) * 0.35
    return x * np.minimum(1, t/0.03) * np.minimum(1, (d - t)/0.05)
def fanfare():
    x = np.zeros(int(1.6*SR))
    for k, fr in enumerate((523.25, 659.25, 783.99, 1046.5)):
        put(x, tone(fr, 0.9 if k == 3 else 0.3, 0.5 if k == 3 else 0.12), k * 0.13, 0.5); put(x, 0.4 * tone(fr*2, 0.3, 0.1), k * 0.13, 0.5)
    return x
def chime():
    x = np.zeros(int(1.2*SR))
    for k, fr in enumerate((784, 988, 1175, 1568)): put(x, tone(fr, 0.4, 0.15), k*0.18, 0.35)
    return x
def hum(d, f0=55, strain=None):
    n = int(d*SR); t = np.arange(n)/SR
    fr = f0 * (1 + (0 if strain is None else strain(t)))
    x = np.sin(2*np.pi*np.cumsum(fr)/SR) * 0.5 + np.sin(2*np.pi*np.cumsum(fr*2)/SR) * 0.25 + lp(rng.standard_normal(n), 300) * 0.3
    return x * np.minimum(1, t/0.2) * np.minimum(1, (d-t)/0.2)

sfx = np.zeros(N)
# ---- mesmos tempos do Elevador.tsx
SNAP0 = 0.55; FH = 4.5; PIT = -3.5
f0 = SNAP0 + 0.15; land0 = f0 + math.sqrt(2 * 45 / 30)
sn2 = L[14] - 0.05; land2 = sn2 + 0.1 + math.sqrt(2 * (7*FH - PIT) / 30)
tm = W(24, 'mordem'); dm = tm - L[21]; park = max(2*FH, 7*FH - 0.5*1.1*dm*dm - 0.6)
land3 = L[29] + math.sqrt(2 * (park - PIT) / 9)
REW = [L[k] - 0.78 for k in (2, 7, 11, 15, 21, 30)]
TERM = [L[k] for k in (5, 8, 12, 16, 22, 25, 31)]
STAGE = [L[k] for k in (3, 4, 6, 7, 10, 11, 13, 15, 19, 21, 23, 24, 26, 29, 30, 32, 33, 35, 37)]
# texto do termo técnico: "ding"; etiqueta/kit/etapa: "pop"
for t in TERM: put(sfx, ding(), t, 0.9); put(sfx, pop(), t + 0.05, 0.6)
for t in STAGE: put(sfx, pop(), t, 0.5)
for t in REW: put(sfx, rewind(), t, 0.8)
# fracassos
put(sfx, crack(), SNAP0, 1.0)
for d in (0.25, 0.6, 0.95, 1.25, 1.55): put(sfx, whoosh(0.35), f0 + d, 0.6)
put(sfx, splat(), land0, 1.1)
put(sfx, crack(), sn2, 1.0)
for d in (0.1, 0.4, 0.65, 0.9): put(sfx, whoosh(0.3), sn2 + 0.1 + d, 0.6)
put(sfx, splat(), land2, 1.1)
put(sfx, splat(), land3, 1.1)
# motor: ronco normal subindo; depois forçando até "enorme"
put(sfx, hum(L[6] - W(4, 'roda')), W(4, 'roda'), 0.35)
put(sfx, hum(L[7] - L[6] - 0.8, 55, lambda t: 0.6 * np.clip((t - (W(6, 'precisar') - L[6])) / 2, 0, 1) + 0.05*np.sin(2*np.pi*9*t)), L[6], 0.5)
put(sfx, boom(1.0, 60), W(6, 'enorme'), 0.7)
# contrapeso descendo (whoosh grave) + gangorra
put(sfx, lp(whoosh(1.4), 600) * 2, W(7, 'desce'), 0.8)
put(sfx, tone(440, 0.15, 0.06), W(7, 'igual'), 0.3); put(sfx, tone(330, 0.15, 0.06), W(7, 'igual') + 1.05, 0.3)
# balança e bate
for k in range(4): put(sfx, bonk(), L[10] + 0.65 + k * 0.45, 0.8)
# guias crescendo
put(sfx, whoosh(1.6), W(11, 'trilhos'), 0.5)
# cabos aparecendo
for k in range(3): put(sfx, pop(), W(15, 'vários') + k * 0.25, 0.6)
# rápido demais: cliques do contador acelerando
for k in range(26): put(sfx, click(), L[19] + 0.15 + k * max(0.05, 0.22 - k * 0.007), 0.6)
put(sfx, whoosh(1.2), L[20], 0.7)
# limitador: tique da roda e o TRAVA
for k in range(14): put(sfx, click(), L[21] + 1.2 + k * max(0.08, 0.3 - k * 0.016), 0.4)
put(sfx, clack(), W(21, 'trava'), 1.0)
# freio: garras mordendo
put(sfx, screech(), tm, 0.8); put(sfx, clack(), tm, 0.6)
# 1854: a corda cortada
put(sfx, crack(), W(26, 'cortar') + 0.35, 0.9)
put(sfx, clack(), W(26, 'cortar') + 0.45, 0.5)
# para-choque
put(sfx, boing(), W(30, 'amortecer') + 0.35, 0.9)
# porta e musiquinha
put(sfx, whoosh(0.5), W(32, 'porta'), 0.4); put(sfx, chime(), W(32, 'musiquinha'), 0.7)
# recapitulando: whoosh em cada corte
for w in ('máqui', 'contr', 'guias', 'cabos', 'limit', 'freio', 'para-'): put(sfx, whoosh(0.3), W(34, w) - 0.05, 0.5)
put(sfx, fanfare(), L[35], 0.9)
for k in range(4): put(sfx, pop(), W(36, 'agora') + k * 0.4, 0.6)
put(sfx, pop(), W(37, 'já'), 0.6); put(sfx, pop(), W(37, 'não'), 0.6)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
# música do Téo Explica: abertura em volume médio 2,5 s, depois baixinha (~26 dB abaixo da voz)
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14, arquivo=ARQ_EXPLICA, lufs_base=LUFS_EXPLICA)[:N]
def wr(name, x):
    y = np.clip(x, -1, 1); o = wave.open(f'{D}/../out/{name}', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close()
mix = v + mus + sfx * 0.2
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wr('elevador_mix.wav', mix)
print('ok', DUR, 'land', round(land0, 2), round(land2, 2), round(land3, 2))
