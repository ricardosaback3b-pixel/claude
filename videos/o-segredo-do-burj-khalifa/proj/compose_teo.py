#!/usr/bin/env python3
"""O Segredo do Burj Khalifa (com o Téo): sobreposições estilo Téo (Poppins Bold), efeitos, piano e montagem."""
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
DISP = {0: 'Esse é o Burj Khalifa, o prédio mais alto do mundo!', 1: '828 metros, no deserto.', 11: 'Passo três: o concreto. Lá faz mais de 45 graus.', 14: 'Uma bomba empurrava o concreto até 606 metros. Recorde mundial!', 20: 'E empurraram pra cima com macacos hidráulicos: mais de 200 metros, 4.000 toneladas!'}
SKIP = set()
DEST = {'BURJ', 'KHALIFA,', 'ALTO', '828', 'DESERTO.', 'AREIA.', 'AFUNDA?', 'ZERO!', 'UM:', 'CHÃO.', 'PESO.', 'ESTACAS', 'CONCRETO', 'FUNDO,', 'METRO', 'ATRITO', 'PREGO', 'RADIER.', 'DOIS:', 'MIOLO.', 'TORCE', 'VENTO.', 'Y:', 'NÚCLEO', 'SEIS', 'TRIPÉ.', 'TRÊS:', 'CONCRETO.', '45', 'GRAUS.', 'RACHA!', 'GELO', 'NOITE.', '606', 'RECORDE', 'MUNDIAL!', 'QUATRO:', 'REDEMOINHOS', 'RECUOS.', 'DEGRAUS,', 'ESPIRAL.', 'CONFUNDIR', 'CINCO:', 'PONTA.', 'GUINDASTE', 'AGULHA', 'AÇO', 'MACACOS', 'HIDRÁULICOS:', '200', '4.000', 'TONELADAS!', 'TUDO:', 'ESTACAS,', 'RADIER,', 'Y,', 'GELADO,', 'RECUOS', 'AGULHA.', 'VIRADA', 'LUZES!', 'PRÉDIO', 'AGORA?'}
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
GREEN = (90, 200, 90); BLUE = (120, 190, 255)
def step_card(n, nome):
    return tag_img([f'PASSO {n}', nome], size=92, bg=WHITE, arrow=False)
TAGS = [
    (T0(1) + 1.2, T1(1) + .1, tag_img(['PRÉDIO COMUM'], size=56, bg=WHITE), 660, 1560),
    (T0(4) + 1.7, T1(4) + .1, tag_img(['AREIA CEDE'], bg=RED, fg=WHITE), 540, 760),
    (T0(5) + 1.8, T1(5) + .1, tag_img(['ESTACA · 1,5 M'], size=64), 540, 760),
    (T0(6) + .3, T1(6) + .1, tag_img(['ATRITO SEGURA'], size=60, bg=(255, 160, 60)), 540, 400),
    (T0(8) + 2.0, T1(8) + .1, tag_img(['TORCEU!'], bg=RED, fg=WHITE), 540, 430),
    (T0(10) + .1, T0(10) + .95, tag_img(['UMA ASA APOIA A OUTRA'], size=54, bg=GREEN, arrow=False), 540, 400),
    (T0(12) + .5, T1(12) + .1, tag_img(['RACHOU!'], bg=RED, fg=WHITE), 540, 400),
    (T0(13) + .6, T1(13) + .1, tag_img(['GELO + NOITE'], size=72, bg=BLUE), 540, 430),
    (T0(15) + 1.4, T1(15) + .1, tag_img(['REDEMOINHO BALANÇA'], size=56, bg=BLUE), 540, 420),
    (T0(17) + .6, T1(17) + .1, tag_img(['CONFUNDIR O VENTO'], size=64, bg=BLUE, arrow=False), 540, 420),
    (T0(18) + 1.5, T1(18) + .1, tag_img(['BRAÇO CURTO!'], bg=RED, fg=WHITE), 540, 430),
    (T0(20) + 2.2, T1(20) + .1, tag_img(['200 M+'], size=72), 300, 760),
    (T0(20) + 3.0, T1(20) + .1, tag_img(['4.000 T+'], size=72), 780, 760),
]
CARDS = [
    (T0(4) + .05, T0(4) + 1.3, step_card(1, 'O CHÃO'), 540, 450),
    (T0(5) + .9, T0(5) + 2.2, tag_img(['ESTACA'], size=110, arrow=False), 540, 450),
    (T0(7) + 1.5, T1(7) + .1, tag_img(['RADIER'], size=110, arrow=False), 540, 450),
    (T0(8) + .05, T0(8) + 1.4, step_card(2, 'O MIOLO'), 540, 450),
    (T0(9) + 1.4, T1(9) + .1, tag_img(['NÚCLEO EM Y'], size=100, arrow=False), 540, 430),
    (T0(11) + .05, T0(11) + 1.4, step_card(3, 'O CONCRETO'), 540, 450),
    (T0(13) + 1.5, T1(13) + .1, tag_img(['CONCRETO', 'COM GELO'], size=92, arrow=False), 540, 450),
    (T0(15) + .05, T0(15) + 1.3, step_card(4, 'O VENTO'), 540, 450),
    (T0(16) + 1.0, T1(16) + .1, tag_img(['RECUOS'], size=110, arrow=False), 540, 430),
    (T0(18) + .05, T0(18) + 1.4, step_card(5, 'A PONTA'), 540, 450),
    (T0(20) + .4, T0(20) + 2.1, tag_img(['MACACO', 'HIDRÁULICO'], size=92, arrow=False), 540, 450),
]
XS = [T0(2) + 1.4, T0(8) + 2.15, T0(18) + 1.3]
T_NAME1, T_NAME2 = text_img('BURJ', 170), text_img('KHALIFA', 170, fill=YEL)
HANDLE = text_img('@mundoemhistorias', 62)
STAMP = tag_img(['RECORDE', 'MUNDIAL'], size=80, bg=RED, fg=WHITE, arrow=False).rotate(-12, expand=True, resample=Image.BICUBIC)
def ximg():
    im = Image.new('RGBA', (420, 420), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for w, c in [(86, INK), (60, RED)]:
        d.line([(60, 60), (360, 360)], fill=c, width=w); d.line([(360, 60), (60, 360)], fill=c, width=w)
    return im
XIMG = ximg()
def nail():
    im = Image.new('RGBA', (300, 220), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([10, 120, 290, 200], 10, fill=(170, 120, 70), outline=INK, width=6)
    for y in (145, 172): d.line([(20, y), (280, y)], fill=(140, 95, 55), width=3)
    d.rectangle([138, 40, 162, 170], fill=(170, 172, 178), outline=INK, width=4); d.rectangle([110, 26, 190, 46], fill=(170, 172, 178), outline=INK, width=4)
    return im
NAIL = nail()
def boxnum(s, w=600):
    box = Image.new('RGBA', (w + 10, 240), (0, 0, 0, 0)); d = ImageDraw.Draw(box)
    d.rounded_rectangle([10, 10, w + 10, 230], 30, fill=INK); d.rounded_rectangle([0, 0, w, 220], 30, fill=(46, 40, 36), outline=YEL, width=8)
    num = text_img(s, 130, fill=YEL, stroke=0); box.alpha_composite(num, ((w - num.width) // 2, (220 - num.height) // 2))
    return box
def counter(base, T, i, val, y=420):
    a0 = T0(i); a = env(T, a0, T1(i) + .15, .15, .2)
    if a <= 0: return
    p = 1 - (1 - cl((T - a0 - .05) / 1.3)) ** 3
    paste(base, boxnum(f'{int(round(val * p))} M'), 540, y, backout((T - a0) / .3), a)
def thermo(base, T):
    a0 = T0(11) + 1.3; a = env(T, a0, T1(11) + .2, .12, .15)
    if a <= 0: return
    p = 1 - (1 - cl((T - a0) / 1.2)) ** 2
    im = Image.new('RGBA', (260, 620), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([90, 20, 170, 500], 40, fill=WHITE, outline=INK, width=8); d.ellipse([60, 450, 200, 590], fill=RED, outline=INK, width=8)
    top = int(480 - 420 * p); d.rectangle([110, top, 150, 500], fill=RED); d.ellipse([75, 465, 185, 575], fill=RED)
    paste(base, im, 220, 760, backout((T - a0) / .3), a)
    paste(base, tag_img([f'{int(round(45 * p))} °C+'], size=84, bg=RED, fg=WHITE, arrow=False), 640, 700, backout((T - a0) / .3), a)
REW = [T0(3) + .05, T1(8) + .02]
def rewind(base, T):
    for r0 in REW:
        a = env(T, r0, r0 + .7, .05, .08)
        if a <= 0: continue
        ov = Image.new('RGBA', (W, H), (60, 160, 255, int(46 * a))); d = ImageDraw.Draw(ov)
        for y in range(0, H, 12): d.rectangle([0, y, W, y + 3], fill=(0, 0, 0, int(28 * a)))
        for k in range(2):
            xs = 120 + k * 70; d.polygon([(xs + 70, 300), (xs + 70, 390), (xs, 345)], fill=(255, 255, 255, int(235 * a)))
        base.alpha_composite(ov)
SUM = ['ESTACAS', 'RADIER', 'NÚCLEO EM Y', 'CONCRETO GELADO', 'RECUOS', 'AGULHA']
SUMIMG = [tag_img(['✓ ' + s if False else s], size=58, arrow=False) for s in SUM]
SUMOFF = [tag_img([s], size=58, bg=(120, 120, 120), fg=(220, 220, 220), arrow=False) for s in SUM]
def summary(base, T):
    a = env(T, T0(21) + .05, T1(21) + .3, .15, .2)
    if a <= 0: return
    sp = (T1(21) - T0(21)) / 6
    for k in range(6):
        on = T >= T0(21) + .15 + k * sp
        im = SUMIMG[k] if on else SUMOFF[k]
        sc = backout((T - (T0(21) + .15 + k * sp)) / .25) if on else .9
        paste(base, im, 540, 300 + k * 118, sc, a)
def overlay(base, T):
    a = env(T, 0, T0(1) - .02, .01, .1)
    if a > 0:
        paste(base, T_NAME1, 540, 330, backout((T + .2) / .3), a); paste(base, T_NAME2, 540, 500, backout((T + .05) / .3), a)
    counter(base, T, 1, 828); counter(base, T, 14, 606, 300)
    rewind(base, T); thermo(base, T); summary(base, T)
    for t0 in XS:
        a = env(T, t0, t0 + 1.0, .05, .15)
        if a > 0: paste(base, XIMG, 540, 760, backout((T - t0) / .2), a)
    a = env(T, T0(6) + .5, T1(6) + .1, .1, .1)
    if a > 0: paste(base, NAIL, 800, 900, backout((T - T0(6) - .5) / .25), a)
    a = env(T, T0(14) + 2.6, T1(14) + .2, .05, .1)
    if a > 0: paste(base, STAMP, 560, 620, 1.6 - .6 * cl((T - T0(14) - 2.6) / .15), a)
    for t0, t1, im, cx, cy in TAGS:
        a = env(T, t0, t1, .08, .12)
        if a > 0: paste(base, im, cx, cy + 6 * math.sin((T - t0) * 5), backout((T - t0) / .25), a)
    for t0, t1, im, cx, cy in CARDS:
        a = env(T, t0, t1, .06, .12)
        if a > 0: paste(base, im, cx, cy, backout((T - t0) / .25), a)
    a = env(T, T1(22) + .1, 99, .15, .1)
    if a > 0: paste(base, HANDLE, 540, 560, backout((T - T1(22) - .1) / .3), a)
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
put(pop(), .02, .5)
for t0, *_ in TAGS: put(pop(), t0, .45)
for t0, *_ in CARDS: put(ding(), t0, .5)
for t0 in XS: put(toin(), t0, .35)
for T in np.arange(T0(1) + .05, T0(1) + 1.35, .07): put(tic(), T, .3)
for T in np.arange(T0(14) + .05, T0(14) + 1.35, .07): put(tic(), T, .3)
for r0 in REW:
    x = tt(.75); put(noise(.75, 400, 4000) * np.sin(np.pi * x / .75) ** 2, r0, .14)
put(boom() * .6, T0(2) + 1.15, .6); put(tum(70), T0(4) + 1.3, .6); put(boom(), T0(7) + 1.3, .7)
for a, b in [(T0(5) + .3, T1(5) - .2), (T0(9) + .3, T1(9) - .2), (T0(10), T1(10)), (T0(11) + .2, T1(12)), (T0(13) + .2, T0(14) + 1.6), (T0(16) + .2, T1(16) - .1), (T0(19) + .5, T1(19) - .2)]:
    for T in np.arange(a, b, .22): put(tum(85 + 20 * rng.random()), T, .2)
x = tt(.35); crec = noise(.35, 1500, 7000) * np.exp(-x * 12) * (rng.random(len(x)) > .6); put(crec, T0(12) + .3, .5); put(crec, T0(12) + .8, .4)
put(pop(), T0(14) + 2.6, .6)
swell(T0(15) + .3, T1(15), 200, 1500, .04); swell(T0(17), T0(18), 200, 1500, .035)
for k in range(5): put(pop(), T0(22) + .4 + k * .7, .25)
for k in range(6): put(ding() * .6, T0(21) + .15 + k * (T1(21) - T0(21)) / 6, .35)
mus = trilha(DUR, sr=SR, mono=True, abertura_s=2.5, abertura_db=12)
mus = np.asarray(mus, np.float32)[:N]
mix = vo * 1.0 + fx * .55 + np.pad(mus, (0, max(0, N - len(mus))))
mix = np.clip(mix, -1, 1)
with wave.open('mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
only = sys.argv[3] if len(sys.argv) > 3 else None
if only:
    for T in map(float, only.split(',')):
        f = int(round(T * FPS)); im = Image.open(f'{FR}/f{f - f % 2:05d}.jpg').convert('RGBA').resize((W, H)); overlay(im, T); im.convert('RGB').save(f'/tmp/ov_{T:05.2f}.jpg')
    sys.exit()
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', 'mix.wav',
                       '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
for f in range(NF):
    im = Image.open(f'{FR}/f{f - f % 2:05d}.jpg').convert('RGBA').resize((W, H), Image.BICUBIC)
    overlay(im, f / FPS)
    ff.stdin.write(im.convert('RGB').tobytes())
ff.stdin.close(); ff.wait(); print('ok', OUT)
