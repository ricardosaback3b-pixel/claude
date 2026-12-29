# Som do "Nessa cidade, quem atravessa perde a voz": piano do dono + sino PLÉM + assobio + efeitos + voz -> ../out/vila_mix.wav e vila_final.wav
import numpy as np, json, wave, os, sys, math, subprocess
from scipy.signal import butter, lfilter, resample_poly
sys.path.insert(0, '/home/claude/claude/tools'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from musica_fundo import trilha
from sons import garantir, SINO, ASSOBIO, rdf
D = os.path.dirname(os.path.abspath(__file__)); O = f'{D}/../out'; os.makedirs(O, exist_ok=True)
SR = 48000
T = json.load(open(f'{D}/../src/eps/vila_timing.json'))
L = T['starts']; TOT = T['total']
DUR = math.ceil((TOT + 2.0) * 30) / 30
N = int(DUR * SR)
rng = np.random.default_rng(29)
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
def pof():   # contador / etiqueta
    n = int(0.2 * SR); t = np.arange(n) / SR
    return np.sin(2*np.pi*np.cumsum(420*np.exp(-t*9))/SR) * env(n, 0.001, 0.06) * 0.8 + lp(rng.standard_normal(n), 1500) * env(n, 0.001, 0.025) * 0.4
def plin(up=True):   # contador verde sobe / vermelho desce
    n = int(0.25*SR); t = np.arange(n)/SR; f = (660 if up else 880) * (1.5 if up else 0.67) ** (t / t[-1])
    return np.sin(2*np.pi*np.cumsum(f)/SR) * env(n, 0.002, 0.1) * 0.5
def cof():   # tosse da vó (ruído filtrado, 2 golpes)
    x = np.zeros(int(0.5*SR))
    for k, a in ((0, 1.0), (0.2, 0.7)):
        n = int(0.16*SR); c = bp(rng.standard_normal(n), 300, 2400) * env(n, 0.004, 0.05)
        c += np.sin(2*np.pi*190*np.arange(n)/SR) * env(n, 0.004, 0.04) * 0.4
        put(x, c * a, k)
    return x * 0.6
def pipoca(k=5, d=0.8):
    x = np.zeros(int(d*SR)); r = np.random.default_rng(31)
    for _ in range(k):
        n = int(0.025*SR); c = bp(r.standard_normal(n), 1200, 6000) * env(n, 0.0004, 0.006)
        put(x, c * r.uniform(0.4, 0.9), r.uniform(0, d - 0.05))
    return x
def clique():
    n = int(0.05*SR); return bp(rng.standard_normal(n), 2000, 7000) * env(n, 0.0005, 0.006) * 0.6
def risco(d=0.5):   # caneta riscando "FLORESTA"
    n = int(d*SR); t = np.arange(n)/SR
    return bp(rng.standard_normal(n), 1500, 6000) * (0.5 + 0.5*np.sin(2*np.pi*9*t)**2) * np.sin(np.pi*t/t[-1]) * 0.35
garantir(); FX_SINO = rdf(SINO); FX_ASS = rdf(ASSOBIO)
SINO_MUDO = lp(FX_SINO[:int(0.12*SR)], 900) * np.linspace(1, 0, int(0.12*SR)) * 1.5   # mão segurando o badalo: só um "tunc"
sfx = np.zeros(N)
# 0,0 s: o sino já balançando (som marcante) + batida grave
put(sfx, FX_SINO, 0.0, 1.0); put(sfx, boom(0.7, 95), 0.0, 0.5)
put(sfx, pof(), W(1, 2), 0.7); put(sfx, plin(False), W(1, 2) + 0.15, 0.6)          # COLHERES 3 -> 0 (POF!)
put(sfx, whoosh(0.5), W(2, 7) - 0.2, 0.35); put(sfx, pof(), W(2, 11), 0.7)         # câmera passa para "PRA SEMPRE"
put(sfx, FX_SINO, W(3, 6), 0.55)                                                    # gato pisa: PLÉM! (mesmo arquivo)
for k in range(3): put(sfx, clique(), W(3, 10) + 0.1 + k*0.12, 0.6)                # 3 portas/lanternas
put(sfx, cof(), L[5] - 0.42, 0.9)                                                   # "...ela só tosse." -> COF!
put(sfx, FX_ASS, L[6] - 0.55, 0.75)                                                 # seu Juca: FIU-FIU (mesmo arquivo)
put(sfx, pof(), W(5, 12), 0.5)                                                      # etiqueta "ERA PÃO"
put(sfx, pof(), L[6] + 0.05, 0.6)                                                   # TENTATIVA 1/2
put(sfx, boom(0.8, 90), L[7] + 0.02, 0.5); put(sfx, whoosh(0.3), L[7], 0.4)         # fala 8: PLÉM (o sino já está na voz) + flash
for k in range(3): put(sfx, clique(), L[7] + 0.6 + k*0.15, 0.6)                     # janelas acendem
put(sfx, FX_ASS, L[10] - 0.7, 0.75)                                                 # Téo no espelho: FIU-FIU (mesmo arquivo)
put(sfx, cof(), L[11] - 0.4, 0.7)                                                   # vó ri e tosse
put(sfx, pof(), L[11] + 0.05, 0.7); put(sfx, plin(False), L[11] + 0.2, 0.5)         # TENTATIVA 2/2 em vermelho
put(sfx, whoosh(0.8), L[12] - 0.15, 0.55); put(sfx, shimmer(1.2), L[12] + 0.1, 0.45)  # re-gancho: troca de cor
put(sfx, pipoca(5), W(13, 8), 0.6)                                                  # anciãos cheirando a pipoca
put(sfx, pipoca(1, 0.2), L[14] + 0.25, 0.9)                                         # pipoca cai na cabeça
put(sfx, SINO_MUDO, W(15, 10), 0.8)                                                 # SEM PLÉM (badalo seguro)
put(sfx, whoosh(0.5), L[16] - 0.2, 0.5); put(sfx, shimmer(1.6), L[16] - 0.05, 0.7)  # FLASH BRANCO -> cidade normal
put(sfx, risco(0.55), W(17, 9) - 0.1, 0.8)                                          # "FLORESTA" riscado -> "CHÁ"
put(sfx, pof(), L[19] + 0.1, 0.6); put(sfx, plin(True), W(19, 9), 0.7)              # COLHERES 0 -> 12 (verde)
put(sfx, FX_SINO, L[21] - 0.3, 0.35)                                                # sino vira campainha (mesmo arquivo, baixinho)
put(sfx, shimmer(1.2), L[22] + 0.05, 0.5)                                           # vó canta
put(sfx, FX_ASS, L[23] - 0.6, 0.7)                                                  # seu Juca acompanha: FIU-FIU
put(sfx, shimmer(1.8), W(23, 7), 0.6)                                               # "volta cantando"
# voz (falas -18 LUFS; o PLÉM da fala 8 já está na voz)
v = rdf(f'{D}/voice.wav'); v = np.pad(v, (0, max(0, N - len(v))))[:N]
mus = trilha(DUR, sr=SR, alvo_lufs=-44.0, mono=True, abertura_s=2.5, abertura_db=14)[:N]
wrf(f'{O}/vila_music.wav', mus[int(4.5*SR):] * 10 ** (4/20))
wrf(f'{O}/vila_sfx.wav', sfx * 0.25 * 10 ** (4/20)); wrf(f'{O}/vila_voz.wav', v * 10 ** (4/20))
mix = v + mus + sfx * 0.25
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
wrf(f'{O}/vila_mix.wav', mix)
r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{O}/vila_mix.wav','-af','loudnorm=I=-14:TP=-1.7:LRA=11:print_format=json','-f','null','-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}')+1])
def _final(g):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{O}/vila_mix.wav','-af',f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.76:attack=2:release=60:level=false,aresample=48000','-ar','48000','-ac','1',f'{O}/vila_final.wav'], check=True)
    r = subprocess.run(['ffmpeg','-hide_banner','-i',f'{O}/vila_final.wav','-af','loudnorm=print_format=json','-f','null','-'], capture_output=True, text=True).stderr
    return float(json.loads(r[r.rindex('{'):r.rindex('}')+1])['input_i'])
g = -14 - float(m['input_i'])
for _ in range(3):
    li = _final(g)
    if abs(li + 14) < 0.15: break
    g += -14 - li
print('final LUFS', li, 'ganho', round(g, 2))
print('ok', DUR)
