"""Voz do Téo (Piper faber, --length-scale 0.88, travada) para O Segredo do Burj Khalifa."""
import subprocess, json, wave, numpy as np, os, sys
MODEL = '/home/claude/claude/3d/voz/pt_BR-faber-medium.onnx'
SR = 22050
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
L = [
 ('Esse é o Burdj Califa, o prédio mais alto do mundo!', 0.18),
 ('Oitocentos e vinte e oito metros, no deserto.', 0.18),
 ('Só que o chão ali é areia. Como isso não afunda?', 0.18),
 ('Bora construir do zero!', 0.25),
 ('Passo um: o chão. Areia sozinha não aguenta esse peso.', 0.18),
 ('Então enfiaram estacas de concreto bem fundo, com um metro e meio de largura.', 0.18),
 ('Elas seguram pelo atrito com a terra, igual prego na madeira.', 0.18),
 ('Em cima, um bloco de concreto gigante junta todas: o radier.', 0.18),
 ('Passo dois: o miolo. Prédio fino e alto torce com o vento.', 0.25),
 ('Então a planta tem formato de Y: três asas presas num núcleo de seis lados.', 0.18),
 ('Uma asa escora a outra, igual um tripé.', 0.18),
 ('Passo três: o concreto. Lá faz mais de quarenta e cinco graus.', 0.18),
 ('Concreto quente seca rápido demais e racha.', 0.18),
 ('Por isso, misturavam gelo e só concretavam de noite.', 0.18),
 ('Uma bomba empurrava o concreto até seiscentos e seis metros. Recorde mundial!', 0.18),
 ('Passo quatro: o vento. Lá em cima, ele faz redemoinhos que balançam o prédio.', 0.25),
 ('A solução: recuos. O prédio vai afinando em degraus, girando em espiral.', 0.18),
 ('Cada degrau é diferente, e o redemoinho não se forma. É confundir o vento.', 0.18),
 ('Passo cinco: a ponta. Nenhum guindaste alcançava aquela altura.', 0.25),
 ('Então montaram a agulha de aço por dentro do prédio, pedaço por pedaço.', 0.18),
 ('E empurraram pra cima com macacos hidráulicos: mais de duzentos metros, quatro mil toneladas!', 0.18),
 ('Juntando tudo: estacas, radier, núcleo em Y, concreto gelado, recuos e a agulha.', 0.25),
 ('Na virada do ano, ele vira um show de luzes! Qual prédio eu construo agora?', 0.18),
]
if os.path.exists('subst.json'):
    for i, s in json.load(open('subst.json')).items(): L[int(i)] = (s, L[int(i)][1])
os.makedirs('wav', exist_ok=True)
import re, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
WM = WhisperModel('small', compute_type='int8')
KEY = {0: r'califa', 3: r'bora constru', 5: r'estaca', 14: r'recorde'}
def heard(p):
    a, sr = sf.read(p, dtype='float32'); a = resample_poly(a, 16000, sr).astype(np.float32)
    s, _ = WM.transcribe(a, language='pt', beam_size=5); return ' '.join(x.text.strip() for x in s).lower()
out = [np.zeros(int(.12 * SR), np.int16)]; t = .12; tl = []
for i, (txt, g) in enumerate(L):
    raw, w2 = f'wav/{i:02d}_r.wav', f'wav/{i:02d}.wav'
    for tent in range(8):
        subprocess.run(['python3', '-m', 'piper', '-m', MODEL, '--length-scale', '0.88', '-f', raw], input=txt.encode(), check=True, capture_output=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-ac', '1', '-ar', str(SR), '-af', TRIM + ',loudnorm=I=-18', w2], check=True)
        h = heard(w2)
        if i not in KEY or re.search(KEY[i], h): break
    print(i, tent, h)
    w = wave.open(w2); a = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    tl.append({"txt": txt, "t0": round(t, 3), "t1": round(t + len(a) / SR, 3)})
    out += [a, np.zeros(int(g * SR), np.int16)]; t += len(a) / SR + g
a = np.concatenate(out)
with wave.open('vo_teo.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes())
json.dump(tl, open('vo_teo.json', 'w'), ensure_ascii=False, indent=1)
f = a.astype(np.float32) / 32768; hop = SR // 30
rms = [float(np.sqrt(np.mean(f[i:i + hop] ** 2))) for i in range(0, len(f), hop)]
open('mouth.js', 'w').write('window.__MOUTH=' + json.dumps([1 if r > .035 else 0 for r in rms]) + ';window.__VO=' + json.dumps(tl) + ';')
print(round(t, 2), 's'); [print(x['t0'], x['t1'], x['txt']) for x in tl]
