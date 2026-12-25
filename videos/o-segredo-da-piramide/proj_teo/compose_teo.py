#!/usr/bin/env python3
"""O Segredo da Pirâmide (com o Téo): sobreposições estilo Téo (Poppins Bold), efeitos, piano e montagem."""
import json, math, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/home/claude/claude/tools')
from musica_fundo import trilha

FR = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fr'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'out.mp4'
_VO = json.load(open('vo_teo.json'))
W, H, FPS = 1080, 1920, 30
DUR = round(_VO[-1]['t1'] + 1.3, 3); NF = int(DUR * FPS)
FONT = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
_fc = {}
def F(s):
    if s not in _fc: _fc[s] = ImageFont.truetype(FONT, s, layout_engine=ImageFont.Layout.BASIC)
    return _fc[s]
YEL, INK, WHITE, RED = (255, 206, 40), (20, 16, 14), (255, 255, 255), (220, 50, 45)
cl = lambda x, a=0, b=1: max(a, min(b, x))
def backout(p):
    p = cl(p); c1 = 2.0; c3 = c1 + 1
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2
def env(t, a, b, fi=.12, fo=.12):
    if t < a or t > b: return 0
    return cl((t - a) / fi) * cl((b - t) / fo)
def text_img(txt, size, fill=WHITE, stroke=None):
    f = F(size); sw = stroke if stroke is not None else max(5, size // 9)
    bb = f.getbbox(txt, stroke_width=sw); w, h = bb[2] - bb[0] + 12, bb[3] - bb[1] + 16
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((6 - bb[0] + 4, 6 - bb[1] + 6), txt, font=f, fill=(0, 0, 0, 150), stroke_width=sw, stroke_fill=(0, 0, 0, 150))
    d.text((6 - bb[0], 6 - bb[1]), txt, font=f, fill=fill, stroke_width=sw, stroke_fill=INK)
    return im
def tag_img(lines, size=78, bg=YEL, fg=INK, arrow=True):
    f = F(size); ws = [f.getbbox(l) for l in lines]
    tw = max(b[2] - b[0] for b in ws); lh = int(size * 1.18)
    pw, ph = tw + 70, lh * len(lines) + 34
    im = Image.new('RGBA', (pw + 14, ph + 14 + (40 if arrow else 0)), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([10, 10, pw + 10, ph + 10], 26, fill=INK)
    d.rounded_rectangle([0, 0, pw, ph], 26, fill=bg, outline=INK, width=7)
    for i, (l, b) in enumerate(zip(lines, ws)):
        d.text(((pw - (b[2] - b[0])) // 2 - b[0], 17 + i * lh - b[1] + (lh - (b[3] - b[1])) // 2 - 6), l, font=f, fill=fg)
    if arrow:
        cx = pw // 2; d.polygon([(cx - 30, ph), (cx + 30, ph), (cx, ph + 40)], fill=INK); d.polygon([(cx - 20, ph - 4), (cx + 20, ph - 4), (cx, ph + 24)], fill=bg)
    return im
def paste(base, im, cx, cy, scale=1.0, alpha=1.0):
    if alpha <= 0 or scale <= 0.01: return
    if abs(scale - 1) > .01:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BILINEAR)
    if alpha < 1:
        a = im.getchannel('A').point(lambda v: int(v * alpha)); im = im.copy(); im.putalpha(a)
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

VO = json.load(open('vo_teo.json'))
V = [(x['t0'], x['t1']) for x in VO]
T0 = lambda i: V[i][0]; T1 = lambda i: V[i][1]
# ------------------------------------------------------------ legendas estilo Téo (1–2 palavras, MAIÚSCULAS)
DISP = {2: '146 metros, 2.300.000 blocos!', 6: 'E o granito vinha de Assuã, bem lá no sul!'}
SKIP = {0, 14}
DEST = {'PIRÂMIDE', 'TONELADAS', 'MEIA', '146', 'METROS,', '2.300.000', 'BLOCOS!', 'ZERO!', 'BARCO,', 'NILO.', 'CALCÁRIO', 'TURA', 'GRANITO', 'ASSUÃ,', 'SUL!',
        'TRENÓ', 'MADEIRA,', 'CORDAS.', 'SECA,', 'TRAVA!', 'RAMPA,', 'POSTES.', 'AREIA', 'TÚMULO,', 'ÁGUA', 'MOLHADA', 'METADE', 'FORÇA', 'SEGREDO', 'PIRÂMIDE?', 'SEGUE', 'CONSTRUÇÃO!'}
caps = []
for i, s in enumerate(VO):
    if i in SKIP: continue
    toks = DISP.get(i, s['txt']).upper().replace('...', '').split()
    groups, cur = [], []
    for tk in toks:
        cur.append(tk)
        if len(cur) == 2 or len(tk) > 3 or re.search(r'[.,?:!]$', tk): groups.append(cur); cur = []
    if cur: groups.append(cur)
    tot = sum(len(' '.join(g)) + 3 for g in groups); t = s['t0']; span = s['t1'] - s['t0'] + .1
    for g in groups:
        d = span * (len(' '.join(g)) + 3) / tot; caps.append((t, t + d, g)); t += d
def caption_img(g):
    parts = [text_img(w.rstrip(',:.'), 112 if len(' '.join(g)) < 11 else 96, fill=YEL if w in DEST else WHITE) for w in g]
    tw = sum(p.width for p in parts) + 10 * (len(parts) - 1); hh = max(p.height for p in parts)
    im = Image.new('RGBA', (tw, hh), (0, 0, 0, 0)); x = 0
    for p in parts: im.alpha_composite(p, (x, 0)); x += p.width + 10
    return im
CAPIMG = [(a, b, caption_img(g)) for a, b, g in caps]
GREEN = (90, 200, 90)
# ------------------------------------------------------------ etiquetas (pop) e cartões amarelos (ding)
TAGS = [
    (T0(1) + .35, T1(1) + .1, tag_img(['≈ 2,5 T']), 800, 880),
    (T0(4) + .5, T1(4) + .1, tag_img(['RIO NILO'], bg=(120, 190, 255)), 540, 430),
    (T0(6) + .9, T1(6) + .1, tag_img(['LÁ NO SUL DO EGITO'], size=54, bg=WHITE, arrow=False), 540, 640),
    (T0(7) + 1.3, T1(7) + .1, tag_img(['2,5 T'], size=64), 760, 760),
    (T0(8) + .95, T1(8) + .15, tag_img(['TRAVOU!'], bg=RED, fg=WHITE), 540, 430),
    (T0(9) + .9, T1(9) + .1, tag_img(['ACHADA EM 2018', '≈ 4.500 ANOS'], size=54, bg=WHITE, arrow=False), 540, 660),
    (T0(11) + .2, T0(11) + 1.3, tag_img(['TÚMULO DE DJEHUTIHOTEP'], size=48, bg=WHITE, arrow=False), 540, 330),
]
CARDS = [
    (T0(5) + .35, T1(5) + .1, tag_img(['CALCÁRIO', 'DE TURA'], size=96, arrow=False), 540, 470),
    (T0(6) + .4, T1(6) + .1, tag_img(['GRANITO', 'DE ASSUÃ'], size=96, arrow=False), 540, 450),
    (T0(7) + .55, T1(7) + .1, tag_img(['TRENÓ'], size=110, arrow=False), 540, 450),
    (T0(9) + .3, T1(9) + .1, tag_img(['RAMPA'], size=110, arrow=False), 540, 450),
    (T0(12) + 1.6, T1(12) + .2, tag_img(['AREIA MOLHADA', '= MENOS ATRITO'], size=74, arrow=False), 540, 430),
]
T_NAME1, T_NAME2 = text_img('GRANDE', 120), text_img('PIRÂMIDE', 150, fill=YEL)
QIMG = text_img('?', 300, fill=YEL)
PAY = text_img('ÁGUA!', 230, fill=YEL)
HANDLE = text_img('@mundoemhistorias', 62)
def boxnum(s, w=880):
    box = Image.new('RGBA', (w + 10, 240), (0, 0, 0, 0)); d = ImageDraw.Draw(box)
    d.rounded_rectangle([10, 10, w + 10, 230], 30, fill=INK); d.rounded_rectangle([0, 0, w, 220], 30, fill=(46, 40, 36), outline=YEL, width=8)
    num = text_img(s, 116 if len(s) < 12 else 96, fill=YEL, stroke=0); box.alpha_composite(num, ((w - num.width) // 2, (220 - num.height) // 2))
    return box
def counter(base, T):
    a0 = T0(2); a = env(T, a0, T0(3) - .05, .15, .2)
    if a <= 0: return
    p = 1 - (1 - cl((T - a0 - .05) / 1.2)) ** 3
    paste(base, boxnum(f'{int(round(146 * p))} M', 560), 540, 400, backout((T - a0) / .3), a)
    a1 = a0 + 1.45
    if T >= a1:
        p = 1 - (1 - cl((T - a1) / 1.6)) ** 3
        v = 2300000 if p >= 1 else int(round(2300000 * p / 1371) * 1371)
        paste(base, boxnum(f'{v:,}'.replace(',', '.') + ' BLOCOS'), 540, 640, backout((T - a1) / .3), a)
def forcebar(base, T):
    a0 = T0(12) + .2; a = env(T, a0, T1(12) + .2, .15, .2)
    if a <= 0: return
    p = 1 - (1 - cl((T - a0 - .5) / 1.6)) ** 2
    val = 100 - 50 * p
    im = Image.new('RGBA', (860, 230), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([8, 8, 858, 228], 28, fill=INK); d.rounded_rectangle([0, 0, 850, 220], 28, fill=(46, 40, 36), outline=WHITE, width=6)
    lab = text_img('FORÇA PRA PUXAR', 48, stroke=4); im.alpha_composite(lab, (30, 12))
    d.rounded_rectangle([30, 100, 820, 190], 18, fill=(25, 22, 20))
    col = tuple(int(RED[k] + (GREEN[k] - RED[k]) * p) for k in range(3))
    d.rounded_rectangle([30, 100, 30 + int(790 * val / 100), 190], 18, fill=col)
    n = text_img(f'{int(round(val))}%', 70, stroke=5); im.alpha_composite(n, (425 - n.width // 2, 145 - n.height // 2))
    paste(base, im, 540, 700, backout((T - a0) / .3), a)
    if p > .95:
        paste(base, tag_img(['−50% FORÇA'], size=64, bg=GREEN, arrow=False), 540, 880, backout((T - a0 - 2.1) / .25), a)
REW0 = T0(3) + .05
def rewind(base, T):
    a = env(T, REW0, REW0 + .75, .05, .08)
    if a <= 0: return
    ov = Image.new('RGBA', (W, H), (60, 160, 255, int(46 * a))); d = ImageDraw.Draw(ov)
    for y in range(0, H, 12): d.rectangle([0, y, W, y + 3], fill=(0, 0, 0, int(28 * a)))
    for k in range(2):
        xs = 120 + k * 70; d.polygon([(xs + 70, 300), (xs + 70, 390), (xs, 345)], fill=(255, 255, 255, int(235 * a)))
    base.alpha_composite(ov)
def overlay(base, T):
    a = env(T, 0, T0(1) - .02, .01, .1)
    if a > 0:
        paste(base, T_NAME1, 540, 330, backout((T + .2) / .3), a); paste(base, T_NAME2, 540, 470, backout((T + .05) / .3), a)
    counter(base, T); rewind(base, T); forcebar(base, T)
    for t0, t1, im, cx, cy in TAGS:
        a = env(T, t0, t1, .08, .12)
        if a > 0: paste(base, im, cx, cy + 6 * math.sin((T - t0) * 5), backout((T - t0) / .25), a)
    for t0, t1, im, cx, cy in CARDS:
        a = env(T, t0, t1, .06, .12)
        if a > 0: paste(base, im, cx, cy, backout((T - t0) / .25), a)
    a = env(T, T0(10), T1(10) + .15, .06, .1)
    if a > 0: paste(base, QIMG, 540, 470, backout((T - T0(10)) / .25) * (1 + .05 * math.sin(T * 8)), a)
    tp = T0(14)
    if tp <= T < T0(15):
        a2 = T - tp
        s2 = 1.6 - (1.6 - .86) * a2 / .05 if a2 < .05 else (.86 + .21 * (a2 - .05) / .05 if a2 < .1 else (1.07 - .07 * (a2 - .1) / .06 if a2 < .16 else 1))
        paste(base, PAY, 540, 520, s2)
    a = env(T, T0(15), 99, .15, .1)
    if a > 0: paste(base, HANDLE, 540, 560, backout((T - T0(15)) / .3), a)
    for a0, b0, im in CAPIMG:
        if a0 <= T < b0:
            paste(base, im, 540, 1330, backout((T - a0) / .1) if (T - a0) < .1 else 1); break
# ------------------------------------------------------------ áudio
SR = 48000
def rd(p):
    with wave.open(p) as w:
        sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if sr != SR:
        from scipy.signal import resample_poly
        g = math.gcd(sr, SR); a = resample_poly(a, SR // g, sr // g).astype(np.float32)
    return a
N = int(DUR * SR)
vo = np.zeros(N, np.float32); v = rd('vo_teo.wav'); vo[:min(N, len(v))] = v[:N]
fx = np.zeros(N, np.float32); rng = np.random.default_rng(7)
def put(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if 0 <= i < N: fx[i:j] += sig[:j - i] * g
tt = lambda d: np.arange(int(d * SR)) / SR
def pop():
    x = tt(.07); return np.sin(2 * np.pi * (700 + 9000 * x) * x) * np.exp(-x * 45)
def ding():
    x = tt(1.0); return (np.sin(2 * np.pi * 1568 * x) + .6 * np.sin(2 * np.pi * 2093 * x) + .25 * np.sin(2 * np.pi * 3136 * x)) * np.exp(-x * 4.5) / 1.8
def tic():
    x = tt(.012); return np.sin(2 * np.pi * 2400 * x) * np.exp(-x * 400)
def tum(f=95):
    x = tt(.12); return (np.sin(2 * np.pi * f * x * (1 - x * 1.5)) * np.exp(-x * 30) + .15 * rng.standard_normal(len(x)) * np.exp(-x * 60))
def boom():
    x = tt(.7); return np.sin(2 * np.pi * 55 * x * (1 - x * .4)) * np.exp(-x * 6) + .35 * rng.standard_normal(len(x)) * np.exp(-x * 9)
def toin():
    x = tt(.6); f = 420 * np.exp(-x * 2.2); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 4) * (1 + .3 * np.sin(2 * np.pi * 9 * x))
def noise(d, lo, hi):
    from scipy.signal import butter, sosfilt
    sos = butter(2, [lo, hi], btype='band', fs=SR, output='sos'); return sosfilt(sos, rng.standard_normal(int(d * SR))).astype(np.float32)
def swell(a, b, lo, hi, g):
    r = noise(b - a, lo, hi); x = tt(b - a); e = np.minimum(1, np.minimum(x / .3, (b - a - x) / .3)); put(r * e, a, g)
x = tt(.5); put(noise(.5, 300, 3000) * np.sin(np.pi * x / .5) ** 2, 0.0, .12)            # whoosh abertura
put(pop(), .02, .5); put(boom() * .6, T0(1) + .25, .7)
for t0, *_ in TAGS: put(pop(), t0, .5)
for t0, *_ in CARDS: put(ding(), t0, .55)
put(pop(), T0(10), .5); put(pop(), T0(15), .5)
for T in np.arange(T0(2) + .05, T0(2) + 1.25, .07): put(tic(), T, .35)
for T in np.arange(T0(2) + 1.45, T0(2) + 3.05, .07): put(tic(), T, .35)
for T in np.arange(T0(12) + .7, T0(12) + 2.3, .09): put(tic(), T, .3)
x = tt(.75); put(noise(.75, 400, 4000) * np.sin(np.pi * x / .75) ** 2, REW0, .14)          # rebobinar
LAYERS = [(T0(4) - .1, T0(4) + 1.9), (T0(5), T1(5)), (T0(6), T0(6) + 1.6), (T0(7), T1(7)), (T0(9) + .2, T1(9)), (T0(10), T0(11) + 1.2), (T0(12), T1(12) - .3)]
for a, b in LAYERS + [(T0(13) - .05, T0(14) - .15)]:
    for T in np.arange(a, b, .2): put(tum(85 + 20 * rng.random()), T, .22)
put(tum(70), T0(7) + 1.0, .6)
put(toin(), T0(8) + .95, .35)
put(boom(), T0(14), .85)
swell(T0(4) - .2, T1(6) + .2, 200, 1500, .035)        # água do rio
swell(T0(11) + 1.5, T0(12) + 2.8, 600, 5000, .045)    # água caindo
mus = trilha(DUR, sr=SR, mono=True, abertura_s=2.5, abertura_db=12)
mus = np.asarray(mus, np.float32)[:N]
mix = vo * 1.0 + fx * .55 + np.pad(mus, (0, max(0, N - len(mus))))
mix = np.clip(mix, -1, 1)
with wave.open('mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
only = sys.argv[3] if len(sys.argv) > 3 else None
if only:
    for T in map(float, only.split(',')):
        f = int(round(T * FPS)); im = Image.open(f'{FR}/f{f:05d}.jpg').convert('RGBA').resize((W, H)); overlay(im, T); im.convert('RGB').save(f'/tmp/ov_{T:05.2f}.jpg')
    sys.exit()
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', 'mix.wav',
                       '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
for f in range(NF):
    im = Image.open(f'{FR}/f{f:05d}.jpg').convert('RGBA').resize((W, H), Image.BICUBIC)
    overlay(im, f / FPS)
    ff.stdin.write(im.convert('RGB').tobytes())
ff.stdin.close(); ff.wait(); print('ok', OUT)
