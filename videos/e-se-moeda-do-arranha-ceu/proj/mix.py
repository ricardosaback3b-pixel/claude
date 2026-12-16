import sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, lfilter
sys.path.insert(0, '/home/claude/claude/tools')
from musica_fundo import trilha
SR = 48000
P = '/home/claude/claude/videos/e-se-moeda-do-arranha-ceu/proj/audio/'
v, sr = sf.read(P + 'vo.wav', dtype='float32')
v = resample_poly(v, 480, 441).astype(np.float64)
DUR = 38.4; N = int(DUR * SR)
vo = np.zeros(N); vo[:min(N, len(v))] = v[:N]
rng = np.random.default_rng(5)
def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def put(buf, x, at, g=1.0):
    i = int(at * SR); x = x[:len(buf) - i]; buf[i:i + len(x)] += x * g
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
def whoosh(d=0.35):
    n = int(d * SR); x = lp(hp(rng.standard_normal(n), 300), 3000); t = np.linspace(0, 1, n); return x * np.sin(np.pi * t) ** 2 * 0.5
def pop():
    n = int(0.12 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (600 + 900 * t / 0.12) * t) * env(n, 0.001, 0.05) * 0.5
def ding():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(1318, 1), (2637, .35), (3951, .15)]) * env(n, 0.002, 0.35) * 0.45
def tick():
    n = int(0.05 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 3200 * t) * env(n, 0.0005, 0.01)
def tok():  # light coin bonk
    n = int(0.4 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2100 * t) * 0.6 + np.sin(2 * np.pi * 3400 * t) * 0.4) * env(n, 0.001, 0.07) + lp(rng.standard_normal(n), 1500) * env(n, 0.001, 0.02) * 0.4
def wind(d):
    n = int(d * SR); x = lp(hp(rng.standard_normal(n), 200), 1200); t = np.linspace(0, 1, n); return x * np.sin(np.pi * t) * 0.35
fx = np.zeros(N)
for c in [3.0, 6.34, 7.5, 10.73, 12.95, 17.0, 18.96, 22.89, 26.26, 30.07, 32.3, 35.0]: put(fx, whoosh(), c - 0.18, 0.5)
for p in [0.0, 3.6, 4.9, 8.2, 10.08, 11.25, 13.15, 17.0, 19.11, 21.7, 21.85, 21.97, 24.19, 25.75, 26.5, 29.31, 32.4, 35.2, 35.6]: put(fx, pop(), p, 0.55)
put(fx, ding(), 11.62, 0.8)
put(fx, tick(), 9.45, 0.8)
put(fx, tok(), 28.2, 0.8); put(fx, tok(), 31.0, 0.9)
put(fx, wind(1.4), 6.1, 0.6); put(fx, wind(3.9), 18.96, 0.7)
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2) + 1e-12)
import subprocess, tempfile, os
def lufs(x):
    f = tempfile.mktemp(suffix='.wav'); sf.write(f, x.astype(np.float32), SR)
    o = subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    os.remove(f); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
import re
def setl(x, tgt): return x * 10 ** ((tgt - lufs(x)) / 20)
vo = setl(vo, -14)
fx = setl(fx, -29)
mus = trilha(DUR, sr=SR, mono=True, abertura_s=2.5, abertura_db=12)
mus = setl(mus, -40)
print('lufs', lufs(vo), lufs(fx), lufs(mus))
mix = vo + fx + mus
mix = np.stack([mix, mix], 1)
sf.write(P + 'mix.wav', mix.astype(np.float32), SR)
print('ok')
