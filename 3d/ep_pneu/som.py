# "Minha vó me chama de Pneu": história + 1,4 s de silêncio + grito (áudio da referência do dono) + final.
# uso: python3 som.py <referencia.mp4> -> out/pneu_mix.wav e src/eps/pneu_timing.json
import subprocess, json, os, sys, re, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..'); SR = 48000
sys.path.insert(0, os.path.join(R, '..', 'tools')); from musica_fundo import trilha
ZE = 'asetrate=22050*1.1,aresample=22050,atempo=0.86,vibrato=f=5:d=0.1'
F = [  # quem, texto falado, pausa depois
 ('teo', 'Faz oito anos que a minha avó me chama de Pneu.', .22),
 ('teo', 'Meu nome é Téo. Ela entendeu Pneu.', .25),
 ('teo', 'No meu aniversário, o bolo veio assim.', .45),
 ('teo', 'Eu pedi um cachorro. Ganhei um cachecol.', .35),
 ('teo', 'Todo mundo dizia: desiste, ela não escuta nada.', .2),
 ('teo', 'Mas todo domingo, ela perguntava da minha semana.', .2),
 ('teo', 'Eu contava tudo, gritando. E ela só sorria.', .35),
 ('teo', 'Até que um dia, eu vi a vó sozinha no espelho,', .1),
 ('teo', 'treinando rir na hora que os outros riam.', .5),
 ('teo', 'Aquilo acabou comigo.', .35),
 ('teo', 'Então eu vendi limonada. Lavei carro. Vendi até o cachecol.', .25),
 ('teo', 'Cento e doze dias depois, eu comprei um aparelho de ouvido.', .3),
 ('teo', 'Ela ouviu um passarinho... e chorou.', .4),
 ('zeze', 'Meu filho, como é o seu nome de verdade?', .4),
 ('teo', 'Eu esperei oito anos por essa pergunta.', .3),
 ('teo', 'Só que com ela, eu só sabia falar de um jeito.', .15),
 ('zeze', 'Mas que nome lindo... Pneu!', 0)]
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
def voz(i, q, txt):
    raw, out = f'{D}/wav/{i}_r.wav', f'{D}/wav/{i}.wav'
    subprocess.run(['python3', '-m', 'piper', '-m', f'{R}/voz/pt_BR-faber-medium.onnx', '--length-scale', '0.88' if q == 'teo' else '1.05', '-f', raw], input=txt.encode(), check=True, capture_output=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', (ZE + ',' if q == 'zeze' else '') + TRIM + ',loudnorm=I=-16:TP=-2', '-ac', '1', '-ar', str(SR), out], check=True)
    return sf.read(out)[0]
v = [voz(i, q, x) for i, (q, x, _) in enumerate(F)]; d = [len(x) / SR for x in v]
A0, A1 = 2.34, 15.72; BEATS = [4.98, 7.62, 10.42, 12.92]; fr = lambda x: round(x * 30) / 30
st, t = [], .06
for i in range(16): st.append(t); t += d[i] + F[i][2]
M = fr(t); S = fr(M + 1.45); drops = [fr(S + b - A0) for b in BEATS]; Q = fr(S + A1 - A0)      # M = silêncio total; S = grito; Q = depois
st.append(Q + 2.0)
# pausa de comédia antes do "Pneu!": corta no ponto mais quieto entre 55% e 85% da fala
x = v[16]; h = SR // 100; e = np.array([np.abs(x[k * h:k * h + 2 * h]).mean() for k in range(len(x) // h - 2)]); a = int(len(e) * .55); c = (a + int(e[a:int(len(e) * .85)].argmin())) * h
v[16] = np.concatenate([x[:c], np.zeros(int(.4 * SR)), x[c:]]); PN = st[16] + c / SR + .4; d[16] = len(v[16]) / SR; END = fr(PN + 2.5)
# tempos por palavra: alinha o whisper com o texto certo
from faster_whisper import WhisperModel
wm = WhisperModel('small', compute_type='int8'); words = []
for i, (q, txt, _) in enumerate(F):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/wav/{i}.wav', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
    ws = [w for s in wm.transcribe(a, language='pt', word_timestamps=True)[0] for w in s.words]; tk = txt.split()
    print(i, round(st[i], 2), ''.join(w.word for w in ws))
    if len(ws) == len(tk): ts = [w.start for w in ws]
    else: c = np.cumsum([0] + [len(x) + 1 for x in tk]); ts = [d[i] * c[k] / c[-1] for k in range(len(tk))]
    if i == 16: ts = [float(w) for w in ts[:4]] + [PN - st[16]]
    words += [dict(w=x, s=round(st[i] + float(y), 3), line=i) for x, y in zip(tk, ts)]
json.dump(dict(starts=st, d=d, words=words, M=M, PN=PN, S=S, drops=drops, Q=Q, total=END), open(f'{R}/src/eps/pneu_timing.json', 'w'), ensure_ascii=False, indent=1)
print('M', M, 'S', S, 'Q', Q, 'fim', END)
N = int(END * SR); L = np.zeros((N, 2)); db = lambda k: 10 ** (k / 20)
def put(x, t, g=1.0):
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x, x], 1); n = min(len(x), N - i)
    if n > 0: L[i:i + n] += g * x[:n]
for x, t in zip(v, st): put(x, t, db(2))
mu = trilha(M, sr=SR, alvo_lufs=-41, mono=True, abertura_s=2.0, abertura_db=11, fade_in=.01, fade_out=.02)
put(mu, 0)                                            # piano some seco no silêncio
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(A0), '-t', str(A1 - A0), '-i', sys.argv[1], '-ac', '2', '-ar', str(SR), f'{D}/wav/grito.wav'], check=True)
g = sf.read(f'{D}/wav/grito.wav')[0]; f = int(.03 * SR); g[-f:] *= np.linspace(1, 0, f)[:, None]; put(g, S, db(0.5))
rng = np.random.default_rng(4); n = lambda s: rng.standard_normal(int(s * SR)); tt = lambda s: np.arange(int(s * SR)) / SR
bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def boom(s=1.1): t = tt(s); return np.sin(2 * np.pi * (38 * t + 9 * (1 - np.exp(-t * 14)))) * np.exp(-t * 4) + .35 * bp(n(s), 60, 900) * np.exp(-t * 6)
def toc(f0, s=.12): t = tt(s); return np.sin(2 * np.pi * f0 * t) * np.exp(-t * 45) + .25 * bp(n(s), 800, 5000) * np.exp(-t * 80)
def pio(s=.13, a=3200, b=4300): t = tt(s); return np.sin(2 * np.pi * (a * t + (b - a) * t * t / (2 * s))) * np.hanning(len(t))
for k, b in enumerate(drops): put(boom(), b, .42 if k == 0 else .24)
for k in range(5): put(pio(.11, 3000 + 300 * (k % 2), 4200), st[12] + .25 + k * .2, .05)
t = tt(.45); put(np.sin(2 * np.pi * 1318 * t) * np.exp(-t * 9), st[11] + d[11] - .1, .06)
def inspira(s): t = tt(s); return bp(n(s), 700, 3800) * (t / s) ** 1.6
put(inspira(.55), S - .60, .17)
w = tt(END - Q); put(bp(n(END - Q), 150, 700) * (.6 + .4 * np.sin(2 * np.pi * .4 * w)), Q, .022)
for k, (a, f0) in enumerate([(.42, 520), (.56, 610)]): put(toc(f0), Q + a, .3 / (k + 1))
def au(s=.16): t = tt(s); return (np.sin(2 * np.pi * (430 * t - 700 * t * t)) + .5 * np.sin(2 * np.pi * (860 * t - 1400 * t * t)) + .25 * bp(n(s), 500, 2500)) * np.hanning(len(t))
put(au(), Q + 1.25, .16); put(au(), Q + 1.45, .14)
put(np.concatenate([toc(170, .16) * (1 - k * .12) for k in range(6)]), PN + 1.0, .16)   # pneu rolando
sf.write(f'{R}/out/pneu_raw.wav', np.tanh(L * .9) / .95, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/out/pneu_raw.wav', '-af', 'volume=0.5dB,alimiter=limit=0.8:level=0', '-ar', str(SR), f'{R}/out/pneu_mix.wav'], check=True)
