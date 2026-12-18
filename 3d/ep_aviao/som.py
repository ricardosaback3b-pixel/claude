# Som do TÉO EXPLICA "avião sem motor" (18/12/2026): música MC808 + efeitos nos textos + voz -> ../out/aviao_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha, ARQ_EXPLICA, LUFS_EXPLICA
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/aviao_timing.json'))
L = T['starts']; TOT = T['total']
DUR = math.ceil((TOT + 2.6) * 30) / 30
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
sfx = np.zeros(N)
REW = [L[6] - 0.72, L[10] - 0.72]
TERM = [L[k] for k in (4, 7, 11)]
STAGE = [L[k] for k in (1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 14, 15)]
for t in TERM: put(sfx, ding(), t, 0.9); put(sfx, pop(), t + 0.05, 0.6)
for t in STAGE: put(sfx, pop(), t, 0.5)
for t in REW: put(sfx, rewind(0.66), t, 0.8)
# abertura: os motores apagando (PUF, PUF) + vento
put(sfx, crack(), 0.02, 0.9); put(sfx, boom(0.8, 70), 0.05, 0.8); put(sfx, crack(), 0.45, 0.8)
put(sfx, whoosh(1.6), 0.3, 0.5)
put(sfx, pop(), 0.2, 0.5); put(sfx, pop(), 0.5, 0.5)
put(sfx, whoosh(0.5), W(0, 'dez') - 0.2, 0.5)
for k in range(12): put(sfx, click(), W(0, 'voou') + k * 0.12, 0.5)
# empurra / asa / ar
put(sfx, whoosh(0.6), W(2, 'empurra'), 0.6)
put(sfx, whoosh(1.2), W(3, 'baixo') - 0.2, 0.6); put(sfx, pop(), W(3, 'cima'), 0.7)
# perdendo velocidade (fracasso)
put(sfx, hum(1.6, 90, lambda t: -0.5 * np.clip(t / 1.6, 0, 1)), W(5, 'perdendo') - 0.4, 0.35)
put(sfx, bonk(), W(5, 'perdendo'), 0.7)
# nariz pra baixo + bicicleta (vento)
put(sfx, whoosh(1.4), W(6, 'nariz'), 0.7)
put(sfx, whoosh(1.8), W(6, 'igual'), 0.6); put(sfx, tone(1500, 0.12, 0.05), W(6, 'igual') + 0.4, 0.3); put(sfx, tone(1500, 0.12, 0.05), W(6, 'igual') + 0.6, 0.3)
# barras desce 1 / anda 10
put(sfx, pop(), W(8, 'desce'), 0.6)
for k in range(10): put(sfx, click(), W(8, 'anda') + k * 0.1, 0.5)
# sem energia: desliga + alarme
put(sfx, boom(0.6, 50), W(9, 'falta') - 0.1, 0.6)
for k in range(5): put(sfx, tone(880, 0.18, 0.08), W(9, 'falta') + 0.1 + k * 0.25, 0.25)
put(sfx, bonk(), W(9, 'falta'), 0.6)
# turbina de ar de impacto: abre e gira
put(sfx, clack(), W(10, 'hélice') - 0.2, 0.8)
put(sfx, hum(L[11] - W(10, 'hélice') + 1.0, 70, lambda t: 1.5 * np.clip(t / 1.2, 0, 1)), W(10, 'hélice'), 0.3)
put(sfx, chime(), W(11, 'impacto') + 0.1, 0.6)
# pouso nos Açores
put(sfx, whoosh(1.6), W(12, 'açores') - 0.9, 0.6)
put(sfx, boom(0.7, 80), W(12, 'açores') + 0.4, 0.8)
put(sfx, lp(rng.standard_normal(int(1.6*SR)), 2500) * env(int(1.6*SR), 0.2, 0.8) * 0.5, W(12, 'todo') - 0.1, 0.7)
put(sfx, fanfare(), W(12, 'todo'), 0.6)
# piada do empurrão
put(sfx, bonk(), W(13, 'empurrar') + 0.1, 0.7)
# recap
put(sfx, whoosh(1.0), L[14], 0.5); put(sfx, pop(), W(14, 'planador'), 0.6)
put(sfx, chime(), L[15], 0.5)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14, arquivo=ARQ_EXPLICA, lufs_base=LUFS_EXPLICA)[:N]
def wr(name, x):
    y = np.clip(x, -1, 1); o = wave.open(f'{D}/../out/{name}', 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((y * 32767).astype(np.int16).tobytes()); o.close()
mix = v + mus + sfx * 0.2
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wr('aviao_mix.wav', mix)
wr('aviao_mus.wav', mus)
print('ok', DUR)
