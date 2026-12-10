"""Remove quadros "piscando" (quadro com pedaço da imagem repetido em faixas, erro de captura do Chrome/swangle).
Uso: python3 limpar_quadros.py entrada.mp4 saida.mp4
Troca cada quadro defeituoso pelo último quadro bom antes dele (invisível a 30 fps) e mantém o áudio.
Opcional (10/12/2026): --proteger 32.7-33.6,69.1-70.1  -> nessas janelas (segundos) as piscadas são EFEITO de propósito
(luz piscando em código, flash da virada) e não são trocadas; quadros "em faixas" continuam sendo consertados em qualquer lugar."""
import subprocess, sys, numpy as np
src, dst = sys.argv[1], sys.argv[2]
PROT = []
if '--proteger' in sys.argv:
    PROT = [tuple(map(float, x.split('-'))) for x in sys.argv[sys.argv.index('--proteger') + 1].split(',')]
W, H = 1080, 1920; w, h = 54, 96
def sig():
    raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(float)
f = sig(); n = len(f)
D = lambda a, b: np.abs(f[a] - f[b]).mean()
bad = set(); i = 1
while i < n:
    d = D(i - 1, i)
    if d > 10:
        for j in range(i + 1, min(n, i + 6)):
            if D(i - 1, j) < d * 0.45:
                bad.update(range(i, j)); i = j; break
    i += 1
# quadro em faixas (topo repetido em 5 faixas) logo depois de um corte: troca pelo quadro seguinte bom
bad = {k for k in bad if not any(a <= k / 30 <= b for a, b in PROT)}
band = {k for k in range(n) if np.abs(f[k, :-19] - f[k, 19:]).mean() < 3 and f[k].std() > 8}
src_of = {}
for k in sorted(bad | band):
    if k in band:
        j = k + 1
        while j < n and (j in band or j in bad): j += 1
        src_of[k] = min(j, n - 1)
    else:
        j = k - 1
        while j > 0 and (j in band or j in bad): j -= 1
        src_of[k] = j
print('quadros consertados:', len(src_of))
dec = subprocess.Popen(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-i',src,
                        '-map','0:v','-map','1:a?','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-c:a','copy','-shortest',dst], stdin=subprocess.PIPE)
size = W * H * 3; frames = {}; k = 0; out_k = 0
def read():
    b = dec.stdout.read(size); return b if len(b) == size else None
def get(i):
    global k
    while k <= i:
        b = read()
        if b is None: return None
        frames[k] = b; k += 1
    return frames.get(i)
while True:
    b = get(out_k)
    if b is None: break
    srci = src_of.get(out_k, out_k)
    b = get(srci) or b
    enc.stdin.write(b)
    for old in [x for x in frames if x < out_k - 8]: del frames[old]
    out_k += 1
k = out_k
enc.stdin.close(); enc.wait(); dec.wait()
print('ok', k)
