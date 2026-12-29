# Sons ORIGINAIS sintetizados (nada baixado), gerados uma vez e reaproveitados (mesmo arquivo todas as vezes):
#  ../audio/vila-sino-plem.wav  sino de bronze "PLÉM" (parciais inarmônicos de sino, ataque metálico, cauda 2,2 s)
#  ../audio/vila-assobio.wav    assobio "fiu-fiu" curto e afinado (2 notas que sobem: sol5->ré6, duas vezes)
import numpy as np, wave, os
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, '..', 'audio'); SR = 48000
SINO = os.path.join(A, 'vila-sino-plem.wav'); ASSOBIO = os.path.join(A, 'vila-assobio.wav')
def wrf(p, x):
    o = wave.open(p, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
def rdf(p, sr=SR):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
    if w.getframerate() != sr:
        from scipy.signal import resample_poly; from math import gcd; g = gcd(sr, w.getframerate()); x = resample_poly(x, sr // g, w.getframerate() // g)
    return x
def sino():
    d = 2.4; n = int(d * SR); t = np.arange(n) / SR; f0 = 620.0
    x = np.zeros(n)
    for r, a, dec in ((0.5, 0.35, 1.6), (1.0, 1.0, 1.1), (1.19, 0.55, 0.9), (1.5, 0.4, 0.7), (2.0, 0.45, 0.55), (2.51, 0.25, 0.35), (3.01, 0.18, 0.25), (4.2, 0.12, 0.12)):
        x += a * np.sin(2 * np.pi * f0 * r * t + r) * np.exp(-t / dec)
    x *= 1 + 0.08 * np.sin(2 * np.pi * 4.5 * t)                              # batimento do bronze
    rng = np.random.default_rng(5); k = int(0.012 * SR)
    x[:k] += rng.standard_normal(k) * np.exp(-np.arange(k) / (0.002 * SR)) * 0.8   # "PL" do badalo
    x *= np.minimum(1, t / 0.0015)
    return x / np.max(np.abs(x)) * 0.9
def assobio():
    rng = np.random.default_rng(8); parts = []
    for f_a, f_b, d in ((784, 1175, 0.17), (0, 0, 0.06), (784, 1175, 0.22)):   # fiu ... fiu (sobe uma 5ª)
        n = int(d * SR); t = np.arange(n) / SR
        if f_a == 0: parts.append(np.zeros(n)); continue
        u = t / t[-1]; f = f_a + (f_b - f_a) * (1 - (1 - u) ** 2.2)            # escorrega pra cima e firma na nota
        f = f * (1 + 0.006 * np.sin(2 * np.pi * 6 * t))                        # vibrato leve
        ph = 2 * np.pi * np.cumsum(f) / SR
        tom = np.sin(ph) + 0.08 * np.sin(2 * ph)
        ar = np.convolve(rng.standard_normal(n), np.ones(6) / 6, 'same') * 0.06   # sopro
        e = np.minimum(1, t / 0.025) * np.minimum(1, (t[-1] - t) / 0.04)
        parts.append((tom + ar) * e)
    x = np.concatenate(parts); return x / np.max(np.abs(x)) * 0.85
def garantir():
    if not os.path.exists(SINO): wrf(SINO, sino())
    if not os.path.exists(ASSOBIO): wrf(ASSOBIO, assobio())
if __name__ == '__main__': garantir(); print(SINO, ASSOBIO)
