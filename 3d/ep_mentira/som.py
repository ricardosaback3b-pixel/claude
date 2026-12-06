import numpy as np, json, wave, subprocess, os
from scipy.signal import butter, lfilter
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/mentira_timing.json'))
L = T['starts']; TOT = T['total']
import math
DUR = math.ceil((TOT + 2.8) * 30) / 30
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
f = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- trilha original: caixinha de música + pad (95-105 BPM) ----------
BPM = 100; beat = 60 / BPM; bar = 4 * beat
def mbox(m, d=1.6):
    n = int(d * SR); t = np.arange(n) / SR; fr = f(m)
    x = np.sin(2*np.pi*fr*t) + 0.35*np.sin(2*np.pi*fr*2.0*t)*np.exp(-t*6) + 0.18*np.sin(2*np.pi*fr*5.4*t)*np.exp(-t*14)
    return x * env(n, 0.002, 0.55)
def pad(ms, d):
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for det in (-0.08, 0.08):
            fr = f(m) * 2 ** (det / 12)
            x += np.sin(2*np.pi*fr*t) + 0.3*np.sin(2*np.pi*2*fr*t)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
    return lp(x, 1800) * a / len(ms)
music = np.zeros(N)
MINOR = [([57, 60, 64], [69, 72, 76, 72]), ([53, 57, 60], [69, 72, 77, 72]), ([50, 53, 57], [74, 72, 69, 65]), ([52, 56, 59], [68, 71, 76, 71])]   # Am F Dm E
MAJOR = [([48, 52, 55], [72, 76, 79, 76]), ([43, 47, 50], [71, 74, 79, 74]), ([45, 48, 52], [72, 76, 81, 76]), ([41, 45, 48], [72, 77, 81, 77])]   # C G Am F
FELIZ = L[28] - 0.3   # primeira verdade: abre para maior
t0 = 0.0; i = 0
while t0 < DUR:
    prog = MAJOR if t0 >= FELIZ else MINOR
    ch, mel = prog[i % 4]
    put(music, pad(ch, bar + 0.6), t0, 0.5)
    for k, m in enumerate(mel):
        put(music, mbox(m), t0 + k * beat, 0.55 if k % 2 == 0 else 0.4)
    if t0 >= FELIZ:
        put(music, mbox(mel[0] + 12, 1.2), t0 + 3.5 * beat, 0.2)
    t0 += bar; i += 1
fade = np.ones(N); tf = np.arange(N) / SR
fade *= np.minimum(1, tf / 1.0) * np.clip((DUR - tf) / 2.0, 0, 1)
music *= fade

# ---------- efeitos ----------
def whoosh(d=0.6):
    n = int(d*SR); x = lp(hp(rng.standard_normal(n), 400), 4000); t = np.linspace(0, 1, n); return x * np.sin(np.pi*t)**2 * 0.5
def rew(d=1.2):  # rebobinar: tom descendo + chiado
    n = int(d*SR); t = np.arange(n)/SR; fr = 900 * np.exp(-t*1.2)
    return (np.sin(2*np.pi*np.cumsum(fr)/SR)*0.2 + lp(rng.standard_normal(n), 2500)*0.15) * np.sin(np.pi*t/d)
def snap():
    n = int(0.08*SR); return hp(rng.standard_normal(n), 1800) * env(n, 0.0005, 0.012) * 1.4
def tick():
    n = int(0.05*SR); t = np.arange(n)/SR
    return np.sin(2*np.pi*3000*t)*env(n, 0.0005, 0.008) + hp(rng.standard_normal(n), 2000)*env(n, 0.0005, 0.004)*0.5
def horn(d=0.9):
    n = int(d*SR); t = np.arange(n)/SR
    x = sum(np.sign(np.sin(2*np.pi*fr*t)) for fr in (311, 392)) * 0.18
    return lp(x, 2500) * np.minimum(1, t/0.02) * np.minimum(1, (d-t)/0.05)
def glass():
    n = int(1.0*SR); t = np.arange(n)/SR
    return sum(np.sin(2*np.pi*fr*t)*a for fr, a in [(2100,1),(3300,.6),(4700,.4)]) * env(n, 0.001, 0.15) * 0.25 + hp(rng.standard_normal(n), 3000)*env(n,0.001,0.05)*0.3
def shutter():
    n = int(0.15*SR); x = hp(rng.standard_normal(n), 1500)
    e = env(n, 0.001, 0.01); e2 = np.roll(env(n, 0.001, 0.015), int(0.06*SR)); return x * (e + e2) * 0.8
def beep(fr=1400, d=0.12):
    n = int(d*SR); t = np.arange(n)/SR; return np.sin(2*np.pi*fr*t) * env(n, 0.002, d) * 0.4
def shimmer(d=0.9):
    n = int(d*SR); t = np.arange(n)/SR; x = np.zeros(n)
    for k, fr in enumerate((1568, 2093, 2637, 3136)):
        x += np.sin(2*np.pi*fr*t) * env(n, 0.002, 0.25) * (t > k*0.06)
    return x * 0.18
def boom(d=0.9, fr0=180):
    n = int(d*SR); t = np.arange(n)/SR; fr = fr0*np.exp(-t*2)
    return (np.sin(2*np.pi*np.cumsum(fr)/SR) * env(n, 0.003, 0.35) * 0.5 + lp(rng.standard_normal(n), 900)*env(n,0.002,0.2)*0.3)
def down(d=0.8):  # poder apagando
    n = int(d*SR); t = np.arange(n)/SR; fr = 700*np.exp(-t*3)
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * np.sin(np.pi*t/d) * 0.25
def up(d=0.8):
    n = int(d*SR); t = np.arange(n)/SR; fr = 300*np.exp(t*2.2)
    return np.sin(2*np.pi*np.cumsum(fr)/SR) * np.sin(np.pi*t/d) * 0.22
def pop():
    n = int(0.12*SR); t = np.arange(n)/SR; return np.sin(2*np.pi*(600+3000*t)*t) * env(n, 0.001, 0.04) * 0.5
def rip(d=0.5):
    n = int(d*SR); return hp(rng.standard_normal(n), 2500) * np.abs(np.sin(np.arange(n)/SR*90)) * np.sin(np.pi*np.arange(n)/n) * 0.4
sfx = np.zeros(N)
def puf():
    n = int(0.25*SR); t = np.arange(n)/SR
    return lp(rng.standard_normal(n), 700) * env(n, 0.002, 0.06) * 0.9 + np.sin(2*np.pi*(220-300*t)*t) * env(n, 0.001, 0.05) * 0.4
def plim():
    n = int(0.9*SR); t = np.arange(n)/SR
    return (np.sin(2*np.pi*1760*t) + 0.5*np.sin(2*np.pi*2637*t)) * env(n, 0.001, 0.22) * 0.35
for at in [0.3, W(2, 8), W(3, 13) + 0.15, W(4, 13) + 0.2, W(5, 13) + 0.12, W(6, 8) + 0.1, W(6, 9) + 0.05, W(18, 6) + 0.12, W(19, 9) + 0.08, W(20, 12) + 0.08, L[26] + 0.1]:
    put(sfx, puf(), at, 0.9)
for at in [W(26, 4) + 0.1, L[29], L[31], L[34], W(35, 4), W(36, 5), W(37, 4), W(38, 6), L[41], W(44, 4)]:
    put(sfx, plim(), at, 0.8); put(sfx, shimmer(0.7), at + 0.1, 0.4)
for k in range(4): put(sfx, plim(), W(25, 7) + 0.5 * k, 0.4)
put(sfx, whoosh(0.7), L[15], 0.5); put(sfx, whoosh(0.6), L[17], 0.5)
put(sfx, boom(0.4, 140), L[20] + 0.4, 0.5)  # chute
for k in range(3): put(sfx, beep(880, 0.25), W(24, 5) - 0.6 + k * 0.32, 0.5)  # telefone
put(sfx, whoosh(0.8), W(27, 4), 0.5)
put(sfx, shimmer(1.6), L[45], 1.0); put(sfx, up(1.0), L[45], 0.8); put(sfx, boom(1.0, 200), L[45] + 0.8, 0.7)
for k in range(8): put(sfx, pop(), L[45] + 1.0 + k * 0.45, 0.5)
for k in range(6): put(sfx, pop(), L[47] + 0.3 + k * 0.7, 0.4)
put(sfx, shimmer(1.2), W(44, 4), 0.8)
def wr(name, x):
    y = np.clip(x, -1, 1); w = wave.open(f'{D}/{name}', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 32767).astype(np.int16).tobytes()); w.close()
wr('music_raw.wav', music / np.max(np.abs(music)) * 0.8); wr('sfx_raw.wav', sfx / max(1e-9, np.max(np.abs(sfx))) * 0.8)
print('ok', DUR, FELIZ)
