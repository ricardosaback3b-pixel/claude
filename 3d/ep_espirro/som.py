# Som do "Nessa cidade, todo espirro te troca de lugar": piano do dono + ATCHIM!/fup + efeitos + voz -> ../out/espirro_mix.wav e espirro_final.wav
import numpy as np, json, wave, os, sys, math
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
T = json.load(open(f'{D}/../src/eps/espirro_timing.json'))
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
# --- "fup" de troca: efeito ORIGINAL, gerado uma vez e reaproveitado (mesmo arquivo em todo ATCHIM!) ---
FUP = f'{D}/../audio/espirro-fup.wav'
if not os.path.exists(FUP):
    n = int(0.32 * SR); t = np.arange(n) / SR
    sw = np.sin(2 * np.pi * np.cumsum(260 + 1500 * (t / t[-1]) ** 1.6) / SR) * env(n, 0.004, 0.09) * 0.7   # sobe "fu-UP"
    ar = bp(np.random.default_rng(3).standard_normal(n), 700, 5000) * np.sin(np.pi * t / t[-1]) ** 2 * 0.35  # ar do puf
    pk = np.zeros(n); m0 = int(0.2 * SR); m = int(0.06 * SR); tt = np.arange(m) / SR
    pk[m0:m0+m] = np.sin(2 * np.pi * 900 * tt) * env(m, 0.0008, 0.018) * 0.6                               # estalinho do fim
    x = sw + ar + pk; wrf(FUP, x / np.max(np.abs(x)) * 0.9)
FX_FUP = rdf(FUP)
def pof():   # "POF!" do relógio de palco (contador muda)
    n = int(0.2 * SR); t = np.arange(n) / SR
    return np.sin(2*np.pi*np.cumsum(420*np.exp(-t*9))/SR) * env(n, 0.001, 0.06) * 0.8 + lp(rng.standard_normal(n), 1500) * env(n, 0.001, 0.025) * 0.4
def buzina():
    n = int(0.5 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in (392, 494): x += np.sign(np.sin(2*np.pi*f*t)) * 0.25
    x = lp(x, 2500); x[:int(0.22*SR)] *= 1; x[int(0.22*SR):int(0.28*SR)] = 0
    return x * np.minimum(1, t / 0.01) * np.minimum(1, (t[-1] - t) / 0.03)
def vibra(d=0.9):
    n = int(d*SR); t = np.arange(n)/SR; return np.sin(2*np.pi*170*t) * (np.sin(2*np.pi*11*t) > 0) * (((t*2.5) % 1) < 0.6) * 0.35
def palmas(d=2.4):
    x = np.zeros(int(d*SR)); r = np.random.default_rng(21)
    for _ in range(160):
        n = int(0.03*SR); c = bp(r.standard_normal(n), 900, 4500) * env(n, 0.0005, 0.008)
        put(x, c * r.uniform(0.2, 0.5), r.uniform(0, d - 0.1))
    return x * np.minimum(1, np.arange(len(x))/SR/0.3) * np.minimum(1, (d - np.arange(len(x))/SR)/0.6)
def thud(): return boom(0.6, 75) * 1.1
def tlin(d=0.35):  # gato de porcelana tombando
    n = int(d*SR); t = np.arange(n)/SR; return (np.sin(2*np.pi*2350*t) + 0.6*np.sin(2*np.pi*3710*t)) * env(n, 0.001, 0.08) * 0.25
sfx = np.zeros(N)
AT = [i for i, q in enumerate(Q) if q in ('atchim', 'atchim_caio')]
for i in AT:   # todo ATCHIM!: fup de troca (sempre o mesmo arquivo) no fim do espirro + puf de ar
    put(sfx, FX_FUP, L[i] + 0.5, 1.0); put(sfx, whoosh(0.3), L[i] + 0.45, 0.5)
put(sfx, boom(0.7, 120), 0.02, 0.6)                                    # 0,0 s: batida marcante do 1º ATCHIM (Caio)
DOURADO = AT[-1]
put(sfx, boom(1.5, 85), L[DOURADO] + 0.45, 1.1); put(sfx, shimmer(1.8), L[DOURADO] + 0.5, 1.0)   # ATCHIM dourado
for i, k in ((3, 4), (10, 0), (20, 0), (22, 0), (25, 0)):              # contador 10:00 / 6:12 / 3:47 / 1:00 / 0:00 CORTINA
    put(sfx, pof(), W(i, k), 0.8)
put(sfx, whoosh(0.4), L[2] - 0.05, 0.4)                                # rebobina "ÚLTIMO TOQUE"
put(sfx, buzina(), L[5] + 0.05, 0.45)                                  # ônibus em zigue-zague
put(sfx, whoosh(0.8), L[5] + 0.5, 0.5)
put(sfx, whoosh(0.5), L[10] + 0.1, 0.5)                                # fileira recua
put(sfx, thud(), W(13, 1), 0.7)                                        # placa ESPIRRO SEGURADO cai
put(sfx, tlin(), L[19] + 0.3, 0.8)                                     # gato de porcelana tomba
put(sfx, vibra(), W(25, 3), 0.5)                                       # celular vibrando (VÓ)
put(sfx, palmas(2.6), L[31] + 0.2, 0.9)                                # plateia aplaude a vó
put(sfx, shimmer(1.2), W(33, 9) + 0.3, 0.5)                            # "lugar certo"
json.dump(T, open(f'{D}/../src/eps/espirro_timing.json', 'w'), ensure_ascii=False)
# voz (falas -18 LUFS; ATCHIM já está na voz)
v = rdf(f'{D}/voice.wav'); v = resample_poly(v, 320, 147); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
os.makedirs(f'{D}/../out', exist_ok=True)
wrf(f'{D}/../out/espirro_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
mix = v + mus + sfx * 0.25
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wrf(f'{D}/../out/espirro_mix.wav', mix)
import subprocess
r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/../out/espirro_mix.wav','-af','loudnorm=I=-14:TP=-1.7:LRA=11:print_format=json','-f','null','-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}')+1])
def _final(g):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{D}/../out/espirro_mix.wav','-af',f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.76:attack=2:release=60:level=false,aresample=48000','-ar','48000','-ac','1',f'{D}/../out/espirro_final.wav'], check=True)
    r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/../out/espirro_final.wav','-af','loudnorm=print_format=json','-f','null','-'], capture_output=True, text=True).stderr
    return float(json.loads(r[r.rindex('{'):r.rindex('}')+1])['input_i'])
g = -14 - float(m['input_i'])
for _ in range(3):
    li = _final(g)
    if abs(li + 14) < 0.15: break
    g += -14 - li
print('final LUFS', li, 'ganho', round(g, 2))
print('ok', DUR)
