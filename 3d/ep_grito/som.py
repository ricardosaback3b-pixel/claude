# "Fala A!" (Téo 3D curto): vozes (Piper) + grito/música do vídeo de referência enviado pelo dono + efeitos sintetizados.
# uso: python3 som.py <referencia.mp4>  -> out/grito_mix.wav e src/eps/grito_timing.json
import subprocess, json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..'); SR = 48000
DR = 'asetrate=22050*0.90,aresample=22050,atempo=1.10'
FALAS = [('l0', 'Abre a boca e fala: á!', 1.05), ('la', 'Aaa.', 1.5), ('lm', 'Isso. Agora fala um pouquinho mais alto.', 1.08), ('l2', 'Ficou só um pouquinho vermelha.', 1.05), ('l3', 'Agora tosse.', 1.12)]
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
def voz(n, txt, ls):
    raw, out = f'{D}/wav/{n}_r.wav', f'{D}/wav/{n}.wav'
    subprocess.run(['python3', '-m', 'piper', '-m', f'{R}/voz/pt_BR-faber-medium.onnx', '--length-scale', str(ls), '-f', raw], input=txt.encode(), check=True, capture_output=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'{"anull" if n == "la" else DR},{TRIM},loudnorm=I=-16:TP=-2', '-ac', '1', '-ar', str(SR), out], check=True)
    return sf.read(out)[0]
v = [voz(*f) for f in FALAS]; d = [len(x) / SR for x in v]
A0, A1 = 2.34, 15.72                                   # grito + música na referência
BEATS = [4.98, 7.62, 10.42, 12.92]                     # trocas de acorde na referência
s0 = 0.12; sa = s0 + d[0] + 0.16; sm = sa + d[1] + 0.22; S = round((sm + d[2] + 0.22) * 30) / 30   # sa = Téo fala um A normal; sm = "mais alto"
drops = [round((S + b - A0) * 30) / 30 for b in BEATS]; Q = round((S + A1 - A0) * 30) / 30   # Q = silêncio
s2 = Q + 1.15; s3 = s2 + d[3] + 0.40; END = round((s3 + d[4] + 0.70) * 30) / 30
T = dict(s0=s0, sa=sa, sm=sm, S=S, drops=drops, Q=Q, s2=s2, s3=s3, d=d, total=END)
json.dump(T, open(f'{R}/src/eps/grito_timing.json', 'w'), indent=1); print(T)
N = int(END * SR); L = np.zeros((N, 2))
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
    n = min(len(x), N - i)
    if n > 0: L[i:i + n] += g * x[:n]
db = lambda k: 10 ** (k / 20)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(A0), '-t', str(A1 - A0), '-i', sys.argv[1], '-ac', '2', '-ar', str(SR), f'{D}/wav/grito.wav'], check=True)
g = sf.read(f'{D}/wav/grito.wav')[0]; f = int(0.03 * SR); g[-f:] *= np.linspace(1, 0, f)[:, None]
put(g, S, db(3))
for x, t in zip(v, (s0, sa, sm, s2, s3)): put(x, t, db(2))
rng = np.random.default_rng(4); n = lambda s: rng.standard_normal(int(s * SR)); tt = lambda s: np.arange(int(s * SR)) / SR
bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def boom(s=1.1): t = tt(s); return np.sin(2 * np.pi * (38 * t + 9 * (1 - np.exp(-t * 14)))) * np.exp(-t * 4) + 0.35 * bp(n(s), 60, 900) * np.exp(-t * 6)
def toc(f0, s=0.12): t = tt(s); return np.sin(2 * np.pi * f0 * t) * np.exp(-t * 45) + 0.25 * bp(n(s), 800, 5000) * np.exp(-t * 80)
for k, b in enumerate(drops): put(boom(), b, 0.42 if k == 0 else 0.24)
t1 = tt(0.5); put((np.sin(2 * np.pi * 1318 * t1) + np.sin(2 * np.pi * 1976 * t1) * (t1 > 0.09)) * np.exp(-t1 * 9), sa + d[1] + 0.02, 0.07)   # plim: deu certo
put(bp(n(0.18), 2500, 9000) * np.hanning(int(0.18 * SR)), 0.02, 0.05)          # lanterna
w = tt(END - Q); put(bp(n(END - Q), 150, 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * w)), Q, 0.022)   # vento
for k, (t, f0) in enumerate([(0.42, 520), (0.56, 610), (0.66, 480)]): put(toc(f0), Q + t, 0.30 / (k + 1), 0.4)   # tijolinho
def inspira(s): t = tt(s); return bp(n(s), 700, 3800) * (t / s) ** 1.6
put(inspira(0.60), END - 0.60, 0.30)
sf.write(f'{R}/out/grito_mix_raw.wav', np.tanh(L * 0.9) / 0.95, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/out/grito_mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), f'{R}/out/grito_mix.wav'], check=True)
