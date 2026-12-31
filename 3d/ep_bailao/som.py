# "Tô no bailão, vó" (Téo 3D curto): vozes (Piper) + música do meme tirada do vídeo que o dono enviou (pedido dele, 31/12). Sem --ref, usa a batida original sintetizada.
# uso: python3 som.py [--ref=<video.mp4>] [--reusa] -> out/bailao_mix.wav e src/eps/bailao_timing.json
import sys, subprocess, json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, '..'); SR = 48000; REF = next((a[6:] for a in sys.argv if a.startswith('--ref=')), None); REUSA = '--reusa' in sys.argv; SEM = '--sem-batida' in sys.argv   # reusa as vozes de wav/ e tira a música, para pôr o som oficial no app
ZE = 'asetrate=22050*1.1,aresample=22050,atempo=0.92,vibrato=f=5:d=0.1'; MA = 'asetrate=22050*1.07,aresample=22050,atempo=1.0'
TEL = 'highpass=f=300,lowpass=f=3800'
F = dict(v1=('ze', 'Téo! Já é quase meia-noite! Onde é que você tá?', .98), t1=('teo', 'Eu tô no bailão, vó.', 1.08), t2=('teo', 'Batendo cocha!', 1.2),   # "cocha": o Piper fala "coxe" com x
         v2=('ze', 'Isso é jeito de bater cocha?', 1.05), v3=('ze', 'Segura minha bolsa, menino.', 1.1), m1=('mae', 'Téo, onde está a sua avó?', 1.05))
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
v, words, d = {}, [], {}
from faster_whisper import WhisperModel
wm = WhisperModel('small', compute_type='int8')
for k, (q, txt, ls) in F.items():
    raw, out = f'{D}/wav/{k}_r.wav', f'{D}/wav/{k}.wav'
    if not (SEM or REUSA): subprocess.run(['python3', '-m', 'piper', '-m', f'{R}/voz/pt_BR-faber-medium.onnx', '--length-scale', str(ls), '-f', raw], input=txt.encode(), check=True, capture_output=True)
    fx = {'ze': ZE + ',', 'mae': MA + ',' + TEL + ',', 'teo': ''}[q]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', fx + TRIM + ',loudnorm=I=-16:TP=-2', '-ac', '1', '-ar', str(SR), out], check=True)
    v[k] = sf.read(out)[0]; d[k] = len(v[k]) / SR
BT = .70655 / 2; X0 = 12.93          # meia batida da música do meme; X0: entrada da batida na referência (compasso = 8 BT)
fr = lambda x: round(x * 30) / 30
NB0, NB1, NB2 = 8, 12, 24   # as 3 entradas começam no início da frase do refrão (meia batida 9), pedido do dono 31/12
R0 = fr(NB0 * BT); s = dict(v1=R0 + .62);          # abre dançando (0,0 s); R0: o telefone toca
s['t1'] = s['v1'] + d['v1'] + .22; s['t2'] = s['t1'] + d['t1'] + .42
D1 = fr(s['t2'] + d['t2'] + .12); Q = fr(D1 + NB1 * BT)          # Q: a música para
s['v2'] = Q + 1.55; s['v3'] = s['v2'] + d['v2'] + .38
D2 = fr(s['v3'] + d['v3'] + .38); FG = D2 + 7 * BT                # FG: meia-noite, fogos
E2 = fr(D2 + NB2 * BT); s['m1'] = E2 + .75; END = fr(s['m1'] + d['m1'] + .75)
for k, (q, txt, _) in F.items():
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/wav/{k}.wav', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
    ws = [w for g in wm.transcribe(a, language='pt', word_timestamps=True)[0] for w in g.words]; tk = txt.split()
    print(k, round(s[k], 2), round(d[k], 2), ''.join(w.word for w in ws))
    c = np.cumsum([0] + [len(x) + 1 for x in tk]); ts = [w.start for w in ws] if len(ws) == len(tk) else [d[k] * c[i] / c[-1] for i in range(len(tk))]
    words += [dict(w=x.replace('cocha', 'coxa').replace('está', 'tá'), s=round(s[k] + float(y), 3), k=k) for x, y in zip(tk, ts)]
T = dict(s=s, d=d, words=words, BT=BT, R0=R0, D1=D1, Q=Q, D2=D2, FG=FG, E2=E2, total=END); json.dump(T, open(f'{R}/src/eps/bailao_timing.json', 'w'), ensure_ascii=False, indent=1)
print({k: x for k, x in T.items() if k not in ('words', 'd', 's')})
N = int(END * SR); L = np.zeros((N, 2)); db = lambda k: 10 ** (k / 20); rng = np.random.default_rng(7)
def put(x, t, g=1., pan=0.):
    i = int(t * SR); x = x if x.ndim == 2 else np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n > 0: L[i:i + n] += g * x[:n]
n = lambda s: rng.standard_normal(int(s * SR)); tt = lambda s: np.arange(int(s * SR)) / SR
flt = lambda x, a, b=None: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos') if b else butter(2, a, 'low', fs=SR, output='sos'), x)
# ---- instrumentos ----
def kick(): t = tt(.34); return np.tanh(2.2 * np.sin(2 * np.pi * (46 * t + 7.5 * (1 - np.exp(-t * 32)))) * np.exp(-t * 8))
def tapa(): t = tt(.2); return flt(n(.2), 700, 4200) * (np.exp(-t * 30) + .6 * np.exp(-np.abs(t - .014) * 260)) + .5 * np.sin(2 * np.pi * 210 * t) * np.exp(-t * 34)   # "coxa": tapa seco
def tom(f): t = tt(.2); return np.sin(2 * np.pi * (f * t + 2.2 * (1 - np.exp(-t * 26)))) * np.exp(-t * 15) + .15 * flt(n(.2), 900, 5000) * np.exp(-t * 60)
def chim(): t = tt(.05); return flt(n(.05), 7000, 14000) * np.exp(-t * 85)
def baixo(f, s): t = tt(s); x = np.tanh(2.4 * np.sin(2 * np.pi * f * t)) * np.minimum(1, t * 200) * np.exp(-t * 2.5); x[-300:] *= np.linspace(1, 0, 300); return x
def lead(f, s):  # flautinha/sintetizador de baile
    t = tt(s); ph = 2 * np.pi * f * t + .18 * np.sin(2 * np.pi * 6 * t); x = np.sin(ph) + .45 * np.sin(2 * ph) + .3 * np.sin(3 * ph) + .12 * np.sign(np.sin(ph)); return x * np.minimum(1, t * 120) * np.exp(-t * 5) * np.minimum(1, (s - t) * 80)
nt = lambda m: 440 * 2 ** ((m - 69) / 12)
MEL = [(0, 74), (.75, 74), (1.5, 77), (2.25, 76), (3, 74), (3.5, 69), (4, 72), (4.75, 72), (5.5, 74), (6.25, 72), (7, 70), (7.5, 69)]   # melodia original, ré menor
BX = [38, 38, 36, 34]
def batida(t0, nb, forte):
    B = np.zeros((int((nb * BT + .5) * SR), 2))
    def p(x, b, g, pan=0.):
        i = int(b * BT * SR); m = min(len(x), len(B) - i)
        if m > 0: B[i:i + m] += g * np.stack([x[:m] * (1 - max(0, pan)), x[:m] * (1 + min(0, pan))], 1)
    for b in range(nb):
        for o in ((0, .0), (.75, .0)) if b % 2 == 0 else ((.5, .0),): p(kick(), b + o[0], .75)
        p(tapa(), b, .62 if b % 2 else .42); p(tapa(), b + .5 if b % 4 == 3 else b + .75, .22, .3)
        for o, f in ((.25, 190), (.5, 150), (.75, 120)) if b % 4 in (1, 3) else ((.5, 170),): p(tom(f), b + o, .34, -.3)
        for o in (0, .25, .5, .75): p(chim(), b + o, .10 if o in (0, .5) else .06, .4 * (-1) ** int(o * 4))
        p(baixo(nt(BX[(b // 2) % 4]), .42 * BT * 2), b, .34)
    for k in range(0, nb, 8):
        for o, m in MEL:
            if k + o < nb: p(lead(nt(m), .3), k + o, .15, .15); forte and p(lead(nt(m + 12), .25), k + o, .07, -.4)
    if forte:
        for b in range(nb): p(lead(nt([62, 62, 60, 58][(b // 2) % 4]), .16), b + .5, .1, .5)
    m = int(nb * BT * SR); f = 400; B[m - f:m] *= np.linspace(1, 0, f)[:, None]; B[m:] = 0
    return np.tanh(B * 1.25) * .8
if REF:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', REF, '-ac', '2', '-ar', str(SR), f'{D}/wav/ref.wav'], check=True); X = sf.read(f'{D}/wav/ref.wav')[0]
    def trecho(b0, nb):
        a = int((X0 + b0 * BT) * SR); x = X[a:a + int(nb * BT * SR)].copy(); f = 240; x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; return x / np.sqrt((x ** 2).mean()) * .24
    m0, m1, m2 = trecho(9, NB0), trecho(9, NB1), np.concatenate([trecho(9, 15), trecho(0, NB2 - 15)])   # depois da 24 vem palavrão: volta ao compasso 0
    k = int(.15 * SR); m0[-k:] *= np.linspace(1, 0, k)[:, None] ** 2   # tira o 'ba' da frase seguinte antes do telefone
else: m0, m1, m2 = batida(0, NB0, True), batida(D1, NB1, False), batida(D2, NB2, True)
put(m0[:int(R0 * SR)], 0, 1.0); put(m1, D1, .95); put(m2, D2, 1.1)
if SEM: L[:] = 0; m1 = m1 * 0; m2 = m2 * 0
# baile abafado ao fundo enquanto o Téo está ao telefone, e o fim do baile ao fundo da ligação da mãe
ab = np.stack([flt(np.tile(m1[:int(NB1 * BT * SR), c], 2), 260) for c in (0, 1)], 1); a0 = s['t1'] - .12; seg = ab[:int((D1 - .1 - a0) * SR)]; put(seg, a0, .42)
ab2 = np.stack([flt(m2[:, c], 380) for c in (0, 1)], 1)[:int((END - E2) * SR)]; put(ab2, E2, .34)
for k in v: put(v[k], s[k], db(2.5 if k != 'm1' else 3))
# ---- efeitos ----
def boom(s=1.1): t = tt(s); return np.sin(2 * np.pi * (38 * t + 9 * (1 - np.exp(-t * 14)))) * np.exp(-t * 4) + .35 * flt(n(s), 60, 900) * np.exp(-t * 6)
put(boom(), D1, .16); put(boom(), D2, .28)
def risca(): t = tt(.42); return flt(n(.42), 500, 5000) * np.abs(np.sin(2 * np.pi * (9 * t - 6 * t * t))) * np.exp(-t * 3)   # agulha do disco
put(risca(), Q - .02, .5)
def grilo(): t = tt(.12); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 38 * t) > 0) * np.hanning(len(t))
for a in (.62, .8, 1.12, 1.28): put(grilo(), Q + a, .05, .5)
def pant(): t = tt(.1); return flt(n(.1), 200, 1800) * np.exp(-t * 45)
for a in (.55, .92, 1.29): put(pant(), Q + a, .3)
put(flt(n(.25), 900, 6000) * np.hanning(int(.25 * SR)), D2 - .34, .2)
def toque(): t = tt(.36); return (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1480 * t)) * (np.sin(2 * np.pi * 22 * t) > -.2) * np.hanning(len(t)) ** .3
put(toque(), E2 + .16, .11); put(toque(), R0 + .03, .16); put(risca(), R0 - .02, .22)
for b in range(12, NB2, 4): put(boom(.8), D2 + b * BT, .14)
put(boom(1.2), END - .72, .75)
def fogo(): t = tt(1.0); return flt(n(1.0), 90, 2600) * np.exp(-t * 7) + .5 * flt(n(1.0), 3000, 9000) * np.exp(-t * 5) * (rng.random(len(t)) > .93)
for i in range(17): put(fogo(), FG + i * .37 + rng.random() * .12, .22 if FG + i * .37 < E2 else .07, rng.uniform(-.7, .7))
sf.write(f'{R}/out/bailao_raw.wav', np.tanh(L * .9) / .95, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/out/bailao_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), f'{R}/out/bailao{"_sem" if SEM else "_mix"}.wav'], check=True)
