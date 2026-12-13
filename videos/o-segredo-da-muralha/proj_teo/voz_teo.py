"""Voz do Téo (Piper faber, --length-scale 0.88, travada) para o especial da Muralha."""
import subprocess, json, wave, numpy as np, os
MODEL = '/home/claude/claude/3d/voz/pt_BR-faber-medium.onnx'
SR = 22050
TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
# (fala, pausa depois, frase antiga do vídeo original que ela substitui; None = abertura nova)
L = [
 ("Essa é a Muralha da China!", .2, None),
 ("E sabia que ela foi colada com comida?", .2, None),
 ("Ela tem vinte e um mil, cento e noventa e seis quilômetros!", .2, None),
 ("Bora construir do zero!", .25, 'rew'),
 ("Primeiro, terra socada. Camada por camada, batida até endurecer.", .25, 2),
 ("Mas terra pura, com chuva... esfarela!", .25, 3),
 ("Então vieram tijolo e pedra, na dinastia Ming.", .25, 4),
 ("Mas o que gruda um tijolo no outro?", .25, 5),
 ("Argamassa de cal... com sopa de arroz grudento!", .25, 6),
 ("O arroz tem amilopectina. Ela deixa a cal mais compacta, dura e resistente à água.", .25, 7),
 ("Essa receita tem uns mil e quinhentos anos!", .25, 8),
 ("Em cima, construíram torres de vigia, pra avisar de longe.", .25, 9),
 ("Por isso tem trecho em pé até hoje!", .3, 10),
 ("O segredo da Muralha da China?", .3, 11),
 ("É o arroz!", .45, 12),
 ("Segue o perfil: todo domingo, uma construção nova.", .1, 13),
]
os.makedirs('wav', exist_ok=True)
out = [np.zeros(int(.12 * SR), np.int16)]; t = .12; tl = []
for i, (txt, g, old) in enumerate(L):
    raw, w2 = f'wav/{i:02d}_r.wav', f'wav/{i:02d}.wav'
    subprocess.run(['python3', '-m', 'piper', '-m', MODEL, '--length-scale', '0.88', '-f', raw], input=txt.encode(), check=True, capture_output=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-ac', '1', '-ar', str(SR), '-af', TRIM + ',loudnorm=I=-18', w2], check=True)
    w = wave.open(w2); a = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    tl.append({"txt": txt, "t0": round(t, 3), "t1": round(t + len(a) / SR, 3), "old": old})
    out += [a, np.zeros(int(g * SR), np.int16)]; t += len(a) / SR + g
a = np.concatenate(out)
with wave.open('vo_teo.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes())
json.dump(tl, open('vo_teo.json', 'w'), ensure_ascii=False, indent=1)
# boca: 1 quando a voz está alta (por quadro de 30 fps)
f = a.astype(np.float32) / 32768; hop = SR // 30
rms = [float(np.sqrt(np.mean(f[i:i + hop] ** 2))) for i in range(0, len(f), hop)]
json.dump([1 if r > .035 else 0 for r in rms], open('mouth.json', 'w'))
print(round(t, 2), 's'); [print(x['t0'], x['t1'], x['txt']) for x in tl]
words = sum(len(x[0].split()) for x in L); print(words, 'palavras', round(words / t, 2), 'p/s')
