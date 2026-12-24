# Som do Toque de Silêncio P3: piano do dono + efeitos + voz -> ../out/toque3_mix.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/toque3_timing.json'))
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

def hic():
    # SOLUÇO original (bordão sonoro): estalo de glote + "ic" curto subindo de tom
    n = int(0.26*SR); t = np.arange(n)/SR
    f0 = 260 + 260*np.minimum(1, t/0.05)
    ph = 2*np.pi*np.cumsum(f0)/SR
    voc = sum(np.sin(ph*k)/k for k in range(1, 9))
    voc = bp(voc, 250, 3400) + 0.6*bp(voc, 2100, 2900)
    e = np.minimum(1, t/0.004) * np.exp(-np.maximum(0, t-0.03)/0.045)
    click = lp(rng.standard_normal(n), 2500) * np.exp(-t/0.006) * 1.2
    kk = np.zeros(n); i0 = int(0.11*SR); m = int(0.03*SR); kk[i0:i0+m] = hp(rng.standard_normal(m), 2500) * np.exp(-np.arange(m)/SR/0.008) * 0.5
    x = voc*e*0.6 + click + kk
    return x / np.max(np.abs(x)) * 0.9
H = hic()
H = rdf(f'{D}/../audio/toque-hic.wav') if os.path.exists(f'{D}/../audio/toque-hic.wav') else H
def rumble(d):
    n = int(d*SR); t = np.arange(n)/SR
    x = lp(rng.standard_normal(n), 120) * 3 + np.sin(2*np.pi*42*t)*0.3*(1+0.3*np.sin(2*np.pi*3*t))
    return x * np.minimum(1, t/0.5) * np.minimum(1, (d-t)/0.5).clip(0,1) * 0.5
def whir(d):
    n = int(d*SR); t = np.arange(n)/SR
    return np.sin(2*np.pi*(700+120*np.sin(2*np.pi*1.4*t))*t) * 0.08 * np.minimum(1, t/0.2) * np.minimum(1, (d-t)/0.3).clip(0,1)
def tick():
    n = int(0.05*SR); t = np.arange(n)/SR
    return hp(rng.standard_normal(n), 3000) * np.exp(-t/0.004) * 0.7
def chain():
    x = np.zeros(int(0.9*SR))
    for k in range(6):
        n = int(0.12*SR); t = np.arange(n)/SR
        c = sum(np.sin(2*np.pi*f*t) for f in (2300+137*k, 3400+91*k, 5100)) * np.exp(-t/0.03) * 0.3
        put(x, c, k*0.11 + rng.random()*0.03)
    return x
def sneeze():
    n = int(0.5*SR); t = np.arange(n)/SR
    a = hp(rng.standard_normal(n), 1500) * np.exp(-np.abs(t-0.12)/0.04) * 0.5
    b = bp(rng.standard_normal(n), 2500, 7000) * (t > 0.2) * np.exp(-(t-0.2).clip(0)/0.08)
    return (a + b) * 0.8
def clunk():
    n = int(0.3*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*90*t) + lp(rng.standard_normal(n), 800)*0.6) * np.exp(-t/0.05) * 0.8
def creak(d=1.3):
    n = int(d*SR); t = np.arange(n)/SR
    f = 180 + 120*np.sin(2*np.pi*0.7*t)
    x = np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)) * 0.15
    return bp(x, 400, 2500) * np.minimum(1, t/0.1) * np.minimum(1, (d-t)/0.3).clip(0,1)
sfx = np.zeros(N); hk = np.zeros(N)
def batida(a0, a1, bpm=120, g=0.25):          # batida abafada que vaza dos fones
    k = 0
    while a0 + k*60/bpm < a1:
        n = int(0.09*SR); x = np.sin(2*np.pi*58*np.arange(n)/SR) * env(n, 0.002, 0.045)
        put(sfx, x, a0 + k*60/bpm, g * (1 if k % 2 == 0 else 0.7)); k += 1
def panela():
    n = int(0.5*SR); t = np.arange(n)/SR
    return sum(np.sin(2*np.pi*f*t) for f in (520, 1310, 2240, 3170)) * np.exp(-t/0.12) * 0.25 + hp(rng.standard_normal(n), 2000) * np.exp(-t/0.01) * 0.5
def pof():
    x = np.zeros(int(1.2*SR)); put(x, boom(1.0, 80), 0, 1.0); put(x, splash(), 0, 0.8); put(x, shimmer(1.1), 0.02, 0.9); return x
# 0,0 s: som marcante (pantufas no concreto + POF abafado da festa)
put(sfx, boom(0.8, 65), 0.0, 1.0); put(sfx, splash(), 0.0, 0.6); put(sfx, whoosh(0.6), 0.05, 0.5)
batida(0.0, L[6] - 0.1)                                            # festa muda (só vaza dos fones)
put(sfx, shimmer(1.2), L[2], 0.6)                                   # confete da Bia
put(sfx, plim(), W(3, 4), 0.7)                                      # "De confete"
batida(W(5, 3), L[6] - 0.1, g=0.5)                                  # "Aqui dentro, música alta": a batida sobe
put(sfx, whoosh(0.4), W(5, 3) - 0.15, 0.6)
put(sfx, pof(), L[7] - 0.05, 0.9)                                  # VIRADA: flash branco + POF!
put(sfx, creak(1.0), L[8] + 3.2, 0.6)                              # caminhão de ré, devagar
put(sfx, clunk(), W(9, 6), 0.9); put(sfx, plim(), W(9, 7), 0.6)     # porta abre / "carona"
for k in range(8):                                                 # cidade batendo panela (imaginação da Bia)
    put(sfx, panela(), L[11] + 0.25 + k*0.36 + rng.random()*0.05, 0.55 - k*0.03)
put(sfx, panela(), W(12, 3), 0.9)                                  # "bater panela"
batida(L[13], L[15], g=0.2)
# HIC! que ECOA em todos os fones (sempre o mesmo arquivo)
for j, (dt, g) in enumerate(((0, 1.0), (0.22, 0.45), (0.44, 0.25), (0.66, 0.12))):
    put(hk, lp(H, 3500) if j else H, L[15] + 0.04 + dt, g)
put(sfx, boom(0.6, 60), L[15] + 0.04, 0.5)
# (fala 16: a batida PARA — todo mundo congela)
batida(L[17] + 0.4, L[18], bpm=150, g=0.35)
# HIC-HIC-HIC na música da festa (no ritmo, com bumbo)
for k in range(3):
    put(hk, H, L[18] + 0.1 + k*0.4, 0.9); put(sfx, boom(0.3, 55), L[18] + 0.1 + k*0.4, 0.6)
for k in range(int((L[21] - L[19]) / 0.8)):                         # a festa segue no ritmo do soluço, bem baixinho
    put(hk, lp(H, 2500), L[19] + 0.3 + k*0.8, 0.12); put(sfx, boom(0.25, 55), L[19] + 0.3 + k*0.8, 0.25)
put(sfx, shimmer(1.0), W(19, 4), 0.4)                               # bebê dorme
put(sfx, plim(), W(20, 6), 0.7); put(sfx, whoosh(0.5), W(20, 13), 0.4)
put(sfx, shimmer(1.0), L[21], 0.35)
batida(L[22], TOT + 2.6, g=0.3)                                     # final: Téo e Bia dançando
put(sfx, shimmer(1.6), W(22, 6), 0.7); put(sfx, whoosh(0.6), TOT - 0.1, 0.5)   # confete + cartão final
huds = [L[4], L[6], L[11], L[15], L[20]]
for a in huds:
    n = int(0.12*SR); tt = np.arange(n)/SR; put(sfx, np.sin(2*np.pi*(500+2600*tt)*tt) * env(n, 0.001, 0.04) * 0.5, a, 0.6)
# voz
w = wave.open(f'{D}/voice.wav'); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
os.makedirs(f'{D}/../out', exist_ok=True)
wrf(f'{D}/../out/toque3_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
mix = v + mus + sfx * 0.3 + hk * 0.45
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wrf(f'{D}/../out/toque3_mix.wav', mix)
import subprocess
# loudnorm em 2 passadas: -14 LUFS, pico real até -1,5 dB
import re as _re
r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/../out/toque3_mix.wav','-af','loudnorm=I=-14:TP=-1.7:LRA=11:print_format=json','-f','null','-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}')+1])
def _final(g):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{D}/../out/toque3_mix.wav','-af',f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.76:attack=2:release=60:level=false,aresample=48000','-ar','48000','-ac','1',f'{D}/../out/toque3_final.wav'], check=True)
    r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/../out/toque3_final.wav','-af','loudnorm=print_format=json','-f','null','-'], capture_output=True, text=True).stderr
    return float(json.loads(r[r.rindex('{'):r.rindex('}')+1])['input_i'])
g = -14 - float(m['input_i'])
for _ in range(3):
    li = _final(g)
    if abs(li + 14) < 0.15: break
    g += -14 - li
print('final LUFS', li, 'ganho', round(g, 2))
print('ok', DUR)
