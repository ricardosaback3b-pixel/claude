"""Voz do Téo (Piper faber, --length-scale 0.88, travada) para O Segredo da Pirâmide."""
import subprocess, json, wave, numpy as np, os, sys
MODEL = '/home/claude/claude/3d/voz/pt_BR-faber-medium.onnx'
SR = 22050
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
L = [
 ("Essa é a Grande Pirâmide do Egito!", .2),
 ("Como arrastaram pedras de duas toneladas e meia até aqui?", .2),
 ("Cento e quarenta e seis metros, dois milhões e trezentos mil blocos!", .2),
 ("Bora construir do zero!", .25),
 ("Pedra de longe vinha de barco, pelo Nilo.", .22),
 ("O calcário de Tura cobria tudo por fora.", .22),
 ("E o granito vinha de Assuã, bem lá no sul!", .22),
 ("Em terra, o bloco ia num trenó, com cordas.", .22),
 ("Mas, na areia seca, o trenó trava!", .25),
 ("Pra subir, provavelmente uma rampa, com cordas e postes.", .25),
 ("Mas e a areia que trava?", .25),
 ("Num túmulo, um homem pintado joga água na frente do trenó.", .22),
 ("Areia molhada na medida certa: metade da força pra puxar!", .3),
 ("O segredo da pirâmide?", .3),
 ("É a água!", .45),
 ("Segue o perfil pra próxima construção!", .1),
]
if os.path.exists('subst.json'):
    for i, s in json.load(open('subst.json')).items(): L[int(i)] = (s, L[int(i)][1])
os.makedirs('wav', exist_ok=True)
import re, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
WM = WhisperModel('small', compute_type='int8')
KEY = {3: r'bora constru', 4: r'longe', 6: r'(?<!a )s[uw]a[mn]|assu|asu', 7: r'tren[óo]', 10: r'mas e', 14: r'^é água', 15: r'segue'}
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
