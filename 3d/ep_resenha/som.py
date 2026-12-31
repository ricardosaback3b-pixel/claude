# "Esse ano eu vou dormir cedo" (Téo 3D curto, 1/1/2027): vozes (Piper) + música da figurinha "RESENHA" que o dono mandou (musica.wav, já limpa).
# uso: python3 som.py [--reusa] -> out/resenha_mix.wav e src/eps/resenha_timing.json
import sys, subprocess, json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from faster_whisper import WhisperModel
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..'); SR = 48000; REUSA = '--reusa' in sys.argv
MA = 'asetrate=22050*1.07,aresample=22050'; DOG = 'asetrate=22050*0.82,aresample=22050,atempo=1.1'; TEL = 'highpass=f=260,lowpass=f=3800'
F = dict(t1=('teo', 'Esse ano, eu vou dormir cedo.', 1.0), t2=('teo', 'Alô?', 1.1), c1=('dogtel', 'Bora pra resenha?', 1.2), t3=('teo', 'Não. Eu prometi.', 1.0),
         m1=('mae', 'Você dormiu cedo, filho?', 1.1), t4=('teo', 'Cedinho, mãe. Seis da manhã.', 1.05), c2=('dog', 'Bora pra resenha?', 1.2))
FX = dict(teo='', mae=MA + ',', dog=DOG + ',', dogtel=DOG + ',' + TEL + ',')
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
wm = WhisperModel('small', compute_type='int8'); v, d, ww = {}, {}, {}
for k, (q, txt, ls) in F.items():
    raw, out = f'{D}/wav/{k}_r.wav', f'{D}/wav/{k}.wav'
    if not REUSA:
        subprocess.run(['python3', '-m', 'piper', '-m', f'{R}/voz/pt_BR-faber-medium.onnx', '--length-scale', str(ls), '-f', raw], input=txt.encode(), check=True, capture_output=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', FX[q] + TRIM + ',loudnorm=I=-16:TP=-2', '-ac', '1', '-ar', str(SR), out], check=True)
    v[k] = sf.read(out)[0]; d[k] = len(v[k]) / SR
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', out, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
    ws = [w for g in wm.transcribe(a, language='pt', word_timestamps=True)[0] for w in g.words]; tk = txt.split()
    print(k, round(d[k], 2), ''.join(w.word for w in ws)); c = np.cumsum([0] + [len(x) + 1 for x in tk])
    ww[k] = [(x, float(ws[i].start) if len(ws) == len(tk) else d[k] * c[i] / c[-1]) for i, x in enumerate(tk)]
BT, PH = .3405, .055   # batida da música e onde cai a primeira; só os 22 primeiros tempos (a frase conhecida), depois recomeça
NB = 22; fr = lambda x: round(x * 30) / 30
s = dict(t1=.04); N0 = fr(s['t1'] + d['t1'] + .18); TOCA = N0 + .5        # N0: anoitece (relógio corre até 3:00)
s['t2'] = TOCA + .72; s['c1'] = s['t2'] + d['t2'] + .16; s['t3'] = s['c1'] + d['c1'] + .22
M1 = fr(s['t3'] + d['t3'] + .02); M2 = M1 + NB * BT; E = fr(M2 + NB * BT)   # M1: a música o arranca de casa; M2: laje
s['m1'] = E + .75; s['t4'] = s['m1'] + d['m1'] + .3; s['c2'] = s['t4'] + d['t4'] + .42; END = fr(s['c2'] + d['c2'] + .5)
words = [dict(w=x, s=round(s[k] + y, 3), k=k) for k in F for x, y in ww[k]]
T = dict(s=s, d=d, words=words, BT=BT, PH=PH, N0=N0, TOCA=TOCA, M1=M1, M2=M2, E=E, total=END); json.dump(T, open(f'{R}/src/eps/resenha_timing.json', 'w'), ensure_ascii=False, indent=1)
print({k: round(x, 2) for k, x in T.items() if isinstance(x, float)}, {k: round(x, 2) for k, x in s.items()})
L = np.zeros((int(END * SR), 2)); rng = np.random.default_rng(3); db = lambda k: 10 ** (k / 20)
def put(x, t, g=1.):
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x, x], 1); n = min(len(x), len(L) - i)
    if n > 0: L[i:i + n] += g * x[:n]
n = lambda q: rng.standard_normal(int(q * SR)); tt = lambda q: np.arange(int(q * SR)) / SR
flt = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
X = sf.read(f'{D}/musica.wav')[0]; X = X[:int(NB * BT * SR)].copy(); X /= np.sqrt((X ** 2).mean()); X[-480:] *= np.linspace(1, 0, 480)[:, None]
put(X, M1, .22); put(X, M2, .25)
for k in v: put(v[k], s[k], db(2.5))
def vib(): t = tt(.42); return (np.sin(2 * np.pi * 150 * t) + .5 * np.sin(2 * np.pi * 300 * t)) * (np.sin(2 * np.pi * 25 * t) > -.3) * np.hanning(len(t)) ** .3
def toque(): t = tt(.34); return (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1480 * t)) * (np.sin(2 * np.pi * 22 * t) > -.2) * np.hanning(len(t)) ** .3
put(vib(), TOCA, .2); put(toque(), TOCA + .04, .14)
def tique(): t = tt(.03); return np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 160)
for i in range(6): put(tique(), N0 + i * .075, .18)
def crash(): t = tt(.8); return flt(n(.8), 80, 5000) * np.exp(-t * 7) + np.sin(2 * np.pi * (44 * t + 6 * (1 - np.exp(-t * 20)))) * np.exp(-t * 6)
def vum(q=.5): return flt(n(q), 400, 5000) * np.hanning(int(q * SR))
put(crash(), M1 + 10.5 * BT, .4); put(vum(), M1 - .22, .22); put(vum(), M1 + 19.6 * BT, .25); put(vum(.4), M2 - .2, .22)
def risca(): t = tt(.4); return flt(n(.4), 500, 5000) * np.abs(np.sin(2 * np.pi * (9 * t - 6 * t * t))) * np.exp(-t * 3)
put(risca(), E - .02, .4)
def pio(f): t = tt(.11); return np.sin(2 * np.pi * (f * t + 5 * np.sin(2 * np.pi * 14 * t))) * np.hanning(len(t))
for a, f in ((.24, 3200), (.38, 3700), (.52, 3400), (s['t4'] - E + d['t4'] + .1, 3500), (s['t4'] - E + d['t4'] + .24, 3100)): put(pio(f), E + a, .07)
def pop(): t = tt(.12); return np.sin(2 * np.pi * (300 * t + 1800 * t * t)) * np.exp(-t * 22)
put(pop(), s['c2'] - .16, .5)
sf.write(f'{R}/out/resenha_raw.wav', np.tanh(L * .9) / .95, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/out/resenha_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), f'{R}/out/resenha_mix.wav'], check=True)
