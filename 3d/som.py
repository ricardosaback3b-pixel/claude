import numpy as np, wave, json
from scipy.signal import resample_poly, butter, lfilter

SR = 48000
T = json.load(open('/home/claude/claude/3d/timing.json'))
S = T['starts']; DUR = 1622 / 30
N = int(DUR * SR)
rng = np.random.default_rng(3)

def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / r)

def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += x * g

def lp(x, f):
    b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f):
    b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)

def tick(hi=True):
    n = int(0.05 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (3200 if hi else 2400) * t) * env(n, 0.0005, 0.008) + hp(rng.standard_normal(n), 2000) * env(n, 0.0005, 0.004) * 0.5
def whoosh(d=0.35):
    n = int(d * SR); x = rng.standard_normal(n)
    x = lp(hp(x, 300), 3000); t = np.linspace(0, 1, n)
    return x * np.sin(np.pi * t) ** 2 * 0.5
def hit(f=55, d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t * 20))) * env(n, 0.002, 0.35)
    return s + lp(rng.standard_normal(n), 900) * env(n, 0.001, 0.06) * 0.8
def clang():
    n = int(1.4 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(310, 1), (523, .7), (847, .5), (1290, .35), (2011, .2)])
    return x * env(n, 0.001, 0.25) * 0.35 + np.pad(hit(60, 0.6), (0, n - int(0.6 * SR))) * 0.8
def beep(f, d=0.09):
    n = int(d * SR); t = np.arange(n) / SR
    return np.sign(np.sin(2 * np.pi * f * t)) * 0.25 * env(n, 0.002, d)
def step():
    n = int(0.25 * SR)
    return lp(rng.standard_normal(n), 400) * env(n, 0.002, 0.05) * 2 + hit(90, 0.25) * 0.4
def key():
    n = int(0.04 * SR)
    return hp(rng.standard_normal(n), 1500) * env(n, 0.0005, 0.01) * 0.6
def glitch():
    n = int(0.5 * SR); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * 180 * t * (1 + 3 * (t * 37 % 1)))) * 0.25
    return x * (rng.random(n) > 0.3) * env(n, 0.001, 0.3)
def pop():
    n = int(0.12 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (600 + 900 * t / 0.12) * t) * env(n, 0.001, 0.05) * 0.5
def heart():
    n = int(0.6 * SR); out = np.zeros(n)
    put(out, hit(48, 0.25), 0.0, 0.9); put(out, hit(44, 0.25), 0.22, 0.6)
    return out

# ---------- music bed ----------
t = np.arange(N) / SR
mus = np.zeros(N)
drone = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.4 * t) + 0.3 * np.sin(2 * np.pi * 110 * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)))
drone *= 0.55 + 0.45 * np.sin(2 * np.pi * 0.25 * t) ** 2
mus += lp(drone, 500) * 0.35
# pluck motif (minor) on 8ths, from 3s to 34s
notes = [220, 261.6, 329.6, 311.1, 220, 261.6, 349.2, 329.6]
beat = 60 / 112 / 2
k = 0; x = 3.0
while x < 34:
    n = int(0.3 * SR); tt = np.arange(n) / SR
    f = notes[k % 8]
    put(mus, (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * env(n, 0.002, 0.12) * 0.22, x)
    if k % 4 == 0: put(mus, hit(55, 0.4), x, 0.35)
    k += 1; x += beat
# rising tension 34 -> 43
for i, x in enumerate(np.arange(34, 43.2, 0.8 - 0.0)):
    put(mus, heart(), x, 0.5 + i * 0.05)
riser_n = int(9 * SR); rt = np.arange(riser_n) / SR
put(mus, np.sin(2 * np.pi * (200 + 40 * rt ** 1.6) * rt) * (rt / 9) ** 2 * 0.18, 34.1)
mus[int(43.2 * SR):int(45.5 * SR)] *= 0.05  # silence before reveal

# ---------- sfx ----------
fx = np.zeros(N)
# clock ticks almost all the time
x = 0.0; hi = True
while x < DUR:
    g = 0.25 if not (43.2 < x < 45.5) else 0.6
    put(fx, tick(hi), x, g); hi = not hi; x += 0.5
cuts = [S[1], S[2], S[3], S[4], S[5], S[6], S[7], 22.72, S[8], S[9], 28.9, S[10], S[11], S[12], S[13], 38.45, S[14], S[15], S[16], S[17], S[18]]
for c in cuts: put(fx, whoosh(), c - 0.18, 0.35)
put(fx, hit(50, 1.5), 0.0, 0.8)          # hook boom
put(fx, hit(65, 1.0), S[2], 0.5)         # flash
put(fx, pop(), S[5] + 0.3, 0.8)          # comment card
put(fx, clang(), 22.72, 0.9)             # jail bars
for i, f in enumerate([660, 880, 1320]): put(fx, beep(f), 27.9 + i * 0.12, 0.7)
put(fx, hit(45, 1.2), 28.9, 0.7)         # modo detetive
for i in range(3): put(fx, beep(990, 0.06), S[10] + 0.15 + i * 0.35, 0.5)
for i, x in enumerate(np.arange(S[12] + 0.1, S[14], 0.55)): put(fx, step(), x, 0.25 + 0.06 * i)
put(fx, glitch(), 41.85, 0.8)
for x in np.arange(S[16] + 0.1, S[16] + 2.9, 1 / 16):
    if not (S[16] + 1.3 < x < S[16] + 1.5): put(fx, key(), x, 0.7)
put(fx, beep(220, 0.4), S[16] + 1.2, 0.5)
put(fx, hit(40, 2.0), 50.05, 1.0)        # photo reveal
put(fx, whoosh(0.6), 49.6, 0.6)
put(fx, hit(38, 2.5), 51.3, 1.0)

# ---------- voice ----------
w = wave.open('/home/claude/claude/3d/voz/voice.wav')
v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = resample_poly(v, 320, 147)
v = np.pad(v, (0, max(0, N - len(v))))[:N]
v = v / np.max(np.abs(v)) * 0.9
# duck music under voice
e = np.convolve(np.abs(v), np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
duck = 1 - 0.55 * np.clip(e / 0.05, 0, 1)

mix = v * 1.0 + mus * duck * 0.45 + fx * 0.5
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.max(np.abs(mix)) * 0.95
st = np.stack([mix, mix], 1)
o = wave.open('/home/claude/claude/3d/out/mix.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR)
o.writeframes((st * 32767).astype(np.int16).tobytes()); o.close()
print('ok', N / SR)
