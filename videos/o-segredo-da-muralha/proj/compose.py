#!/usr/bin/env python3
"""O Segredo da Muralha: sobreposições (PIL, fonte pixel do kit), efeitos sonoros, piano do dono e montagem final."""
import json, math, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/home/claude/claude/tools')
from musica_fundo import trilha

FR = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fr'
OUT = sys.argv[2] if len(sys.argv) > 2 else '../o-segredo-da-muralha.mp4'
W, H, FPS, DUR = 1080, 1920, 30, 44.8
NF = int(round(DUR * FPS))
FONT = 'pixel.ttf'
_fc = {}
def F(s):
    if s not in _fc: _fc[s] = ImageFont.truetype(FONT, s)
    return _fc[s]
YEL, INK, WHITE, RED = (255, 210, 63), (36, 30, 26), (255, 255, 255), (220, 50, 45)
cl = lambda x, a=0, b=1: max(a, min(b, x))
def backout(p):  # pop
    p = cl(p); c1 = 2.0; c3 = c1 + 1
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2
def env(t, a, b, fi=.12, fo=.12):
    if t < a or t > b: return 0
    return cl((t - a) / fi) * cl((b - t) / fo)

def text_img(txt, size, fill=WHITE, shadow=INK, sh=None):
    f = F(size); sh = sh or max(4, size // 12)
    bb = f.getbbox(txt); w, h = bb[2] - bb[0] + sh + 8, bb[3] - bb[1] + sh + 8
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((4 - bb[0] + sh, 4 - bb[1] + sh), txt, font=f, fill=shadow)
    d.text((4 - bb[0], 4 - bb[1]), txt, font=f, fill=fill)
    return im
def tag_img(lines, size=90, bg=YEL, fg=INK, arrow=True):
    f = F(size); ws = [f.getbbox(l) for l in lines]
    tw = max(b[2] - b[0] for b in ws); lh = size + 14
    pw, ph = tw + 64, lh * len(lines) + 34
    im = Image.new('RGBA', (pw + 14, ph + 14 + (40 if arrow else 0)), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([10, 10, pw + 10, ph + 10], fill=INK)                    # sombra dura
    d.rectangle([0, 0, pw, ph], fill=bg, outline=INK, width=7)
    for i, (l, b) in enumerate(zip(lines, ws)):
        d.text(((pw - (b[2] - b[0])) // 2 - b[0], 20 + i * lh - b[1] + 4), l, font=f, fill=fg)
    if arrow:
        cx = pw // 2; d.polygon([(cx - 30, ph), (cx + 30, ph), (cx, ph + 40)], fill=INK); d.polygon([(cx - 20, ph - 4), (cx + 20, ph - 4), (cx, ph + 24)], fill=bg)
    return im
def paste(base, im, cx, cy, scale=1.0, alpha=1.0):
    if alpha <= 0 or scale <= 0.01: return
    if abs(scale - 1) > .01:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.NEAREST)
    if alpha < 1:
        a = im.getchannel('A').point(lambda v: int(v * alpha)); im = im.copy(); im.putalpha(a)
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

# ------------------------------------------------------------ legendas (1–3 palavras), tempo pelas frases da voz
VO = json.load(open('vo.json'))
DISP = {1: 'São 21.196 km, somando todos os trechos.', 4: 'Então vieram tijolo e pedra. Na dinastia Ming, de 1368 a 1644.',
        8: 'Essa receita tem uns 1.500 anos.'}
SKIP = {0, 12}
DEST = {'21.196', 'km,', 'terra', 'socada.', 'chuva,', 'esfarela.', 'tijolo', 'pedra.', 'Ming,', '1368', '1644.', 'gruda', 'cal...', 'arroz', 'amilopectina.',
        'água.', '1.500', 'vigia,', 'hoje.', 'muralha?', 'domingo,'}
caps = []
for i, s in enumerate(VO):
    if i in SKIP: continue
    toks = DISP.get(i, s['txt']).split()
    groups, cur = [], []
    for tk in toks:
        cur.append(tk)
        if len(cur) == 3 or re.search(r'[.,?:!]$', tk) or len(' '.join(cur)) > 12: groups.append(cur); cur = []
    if cur: groups.append(cur)
    tot = sum(len(' '.join(g)) + 2 for g in groups); t = s['t0']; span = s['t1'] - s['t0']
    for g in groups:
        d = span * (len(' '.join(g)) + 2) / tot; caps.append((t, t + d, g)); t += d
def caption_img(g):
    parts = []
    for w in g:
        im = text_img(w.rstrip(',:'), 100, fill=YEL if w in DEST else WHITE, sh=8); parts.append(im)
    tw = sum(p.width for p in parts) + 22 * (len(parts) - 1); hh = max(p.height for p in parts)
    im = Image.new('RGBA', (tw, hh), (0, 0, 0, 0)); x = 0
    for p in parts: im.alpha_composite(p, (x, 0)); x += p.width + 22
    return im
CAPIMG = [(a, b, caption_img(g)) for a, b, g in caps]

# ------------------------------------------------------------ elementos fixos
TAGS = [  # (t0, t1, imagem, cx, cy)
    (7.30, 11.0, tag_img(['TERRA SOCADA']), 540, 430),
    (11.85, 13.1, tag_img(['ESFARELA!'], bg=RED, fg=WHITE), 540, 430),
    (14.6, 20.4, tag_img(['DINASTIA MING', '1368–1644']), 540, 450),
    (22.75, 23.95, tag_img(['ARGAMASSA'], size=80), 540, 420),
    (31.0, 33.5, tag_img(['UNS 1.500 ANOS'], arrow=False), 540, 640),
    (34.0, 36.7, tag_img(['TORRE DE VIGIA']), 540, 430),
    (36.9, 38.8, tag_img(['EM PÉ ATÉ HOJE'], bg=(120, 200, 90)), 540, 430),
]
CARD_CA = tag_img(['CAL + ARROZ'], size=120, arrow=False)
CARD_AM = tag_img(['AMILOPECTINA'], size=104, arrow=False)
SUBS = [(27.55, '+ COMPACTA'), (28.35, '+ DURA'), (29.05, 'RESISTE À ÁGUA')]
SUBIMG = [(t, tag_img([s], size=66, bg=WHITE, arrow=False)) for t, s in SUBS]
HOOK1, HOOK2 = text_img('COLADA COM', 118, sh=10), text_img('COMIDA?', 190, fill=YEL, sh=14)
QIMG = text_img('?', 330, fill=YEL, sh=20)
PAY = text_img('arroz.', 240, sh=18)
HANDLE = text_img('@mundoemhistorias', 64, sh=6); DOMINGO = text_img('TODO DOMINGO, UMA CONSTRUÇÃO NOVA', 44, fill=YEL, sh=5)
LEV = text_img('LEVANTAMENTO DE 2012', 58, sh=6)

def counter(base, t):
    a = env(t, 2.4, 7.0, .15, .2)
    if a <= 0: return
    p = cl((t - 2.55) / 2.0); p = 1 - (1 - p) ** 3
    v = int(round(21196 * p / 7) * 7) if p < 1 else 21196
    s = f'{v:,}'.replace(',', '.') + ' KM'
    box = Image.new('RGBA', (900, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(box)
    d.rectangle([10, 10, 890, 230], fill=INK); d.rectangle([0, 0, 880, 220], fill=(46, 40, 36), outline=YEL, width=8)
    num = text_img(s, 150, fill=YEL, sh=10); box.alpha_composite(num, ((880 - num.width) // 2, (220 - num.height) // 2 + 4))
    paste(base, box, 540, 470, backout((t - 2.4) / .3), a)
    paste(base, LEV, 540, 640, 1, a)

def hourglass(base, t):
    a = env(t, 31.0, 33.5)
    if a <= 0: return
    im = Image.new('RGBA', (160, 220), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    wood, glass, sand = (120, 78, 40), (210, 235, 245), (235, 200, 110)
    d.rectangle([0, 0, 159, 22], fill=wood); d.rectangle([0, 197, 159, 219], fill=wood)
    p = cl((t - 31.0) / 2.4)
    for y in range(22, 197, 8):
        k = abs(y - 110) / 88; half = int(14 + 56 * k)
        d.rectangle([80 - half, y, 80 + half, y + 7], fill=glass)
        top = y < 110 and (110 - y) / 88 < (1 - p) * .95
        bot = y > 110 and (y - 110) / 88 > 1 - p * .95
        if top or bot: d.rectangle([80 - half + 8, y, 80 + half - 8, y + 7], fill=sand)
    if p < 1: d.rectangle([77, 105, 83, 190], fill=sand)
    paste(base, im, 540, 440, backout((t - 31.0) / .3) * (1 + .03 * math.sin(t * 9)), a)

def rewind(base, t):
    a = max(env(t, 1.85, 2.38, .05, .08), env(t, 13.1, 13.5, .05, .08))
    if a <= 0: return
    ov = Image.new('RGBA', (W, H), (60, 160, 255, int(46 * a))); d = ImageDraw.Draw(ov)
    for y in range(0, H, 12): d.rectangle([0, y, W, y + 3], fill=(0, 0, 0, int(28 * a)))
    x0, y0 = 120, 300
    for k in range(2):
        xs = x0 + k * 70; d.polygon([(xs + 70, y0), (xs + 70, y0 + 90), (xs, y0 + 45)], fill=(255, 255, 255, int(235 * a)))
    base.alpha_composite(ov)

def overlay(base, t):
    # gancho
    if t < 2.35:
        a = 1 - cl((t - 2.2) / .15)
        paste(base, HOOK1, 540, 430, backout(t / .25), a)
        paste(base, HOOK2, 540, 600, backout((t - .12) / .28) * (1 + .04 * math.sin(t * 12)), a)
    rewind(base, t)
    counter(base, t)
    for t0, t1, im, cx, cy in TAGS:
        a = env(t, t0, t1, .08, .12)
        if a > 0: paste(base, im, cx, cy + 6 * math.sin((t - t0) * 5), backout((t - t0) / .25), a)
    hourglass(base, t)
    a = env(t, 20.6, 22.5, .08, .12)
    if a > 0: paste(base, QIMG, 540, 470, backout((t - 20.6) / .25) * (1 + .05 * math.sin(t * 8)), a)
    a = env(t, 24.0, 25.45, .06, .12)
    if a > 0: paste(base, CARD_CA, 540, 470, backout((t - 24.0) / .25), a)
    a = env(t, 25.9, 30.5, .06, .15)
    if a > 0:
        paste(base, CARD_AM, 540, 430, backout((t - 25.9) / .25), a)
        for i, (ts, im) in enumerate(SUBIMG):
            b = env(t, ts, 30.5, .06, .15)
            if b > 0: paste(base, im, 540, 610 + i * 118, backout((t - ts) / .22), b)
    if t >= 40.78:
        a2 = t - 40.78
        s2 = 1.6 - (1.6 - .86) * a2 / .05 if a2 < .05 else (.86 + .21 * (a2 - .05) / .05 if a2 < .1 else (1.07 - .07 * (a2 - .1) / .06 if a2 < .16 else 1))
        paste(base, PAY, 540, 560, s2)
    a = env(t, 41.8, 50, .15, .1)
    if a > 0:
        paste(base, HANDLE, 540, 760, backout((t - 41.8) / .3), a); paste(base, DOMINGO, 540, 850, 1, a)
    # legenda
    for a0, b0, im in CAPIMG:
        if a0 <= t < b0:
            paste(base, im, 540, 1250, backout((t - a0) / .12) if (t - a0) < .12 else 1); break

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
vo = np.zeros(N, np.float32); v = rd('vo.wav'); vo[:min(N, len(v))] = v[:N]
fx = np.zeros(N, np.float32); rng = np.random.default_rng(7)
def put(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N: fx[i:j] += sig[:j - i] * g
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
def noise(d, lo, hi):
    from scipy.signal import butter, sosfilt
    sos = butter(2, [lo, hi], btype='band', fs=SR, output='sos'); return sosfilt(sos, rng.standard_normal(int(d * SR))).astype(np.float32)
for t0, t1, _, _, _ in TAGS: put(pop(), t0, .5)
for t in (0.0, .12, 2.4, 20.6, 22.75, 31.0, 41.8): put(pop(), t, .5)
for ts, _ in SUBS: put(pop(), ts, .45)
put(ding(), 24.0, .55); put(ding(), 25.9, .6)
for t in np.arange(2.55, 4.55, .07): put(tic(), t, .35)
for a, b in ((7.25, 10.75), (13.55, 20.25), (22.45, 22.95), (33.7, 35.75)):
    for t in np.arange(a, b, .17): put(tum(85 + 20 * rng.random()), t, .32)
put(boom(), 36.0, .7); put(boom(), 40.78, .8)
for a, b in ((11.1, 13.3), (26.9, 30.5)):
    r = noise(b - a, 1500, 7000); e = np.minimum(1, np.minimum(tt(b - a) / .3, (b - a - tt(b - a)) / .3)); put(r * e, a, .05)
for t in np.arange(11.85, 12.9, .11): put(noise(.12, 150, 1200) * np.exp(-tt(.12) * 25), t, .25)
for a, b in ((1.85, 2.35), (13.1, 13.45)):
    d = b - a; x = tt(d); put(noise(d, 400, 4000) * np.sin(np.pi * x / d) ** 2, a, .12)
mus = trilha(DUR, sr=SR, mono=True, abertura_s=2.5, abertura_db=12)
mus = np.asarray(mus, np.float32)[:N]
mix = vo * 1.0 + fx * .55 + np.pad(mus, (0, N - len(mus)))
mix = np.clip(mix, -1, 1)
with wave.open('mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())

# ------------------------------------------------------------ vídeo
only = sys.argv[3] if len(sys.argv) > 3 else None
if only:   # quadros de teste: compose.py fr out "t1,t2,..."
    for t in map(float, only.split(',')):
        f = int(round(t * FPS)); im = Image.open(f'{FR}/f{f:05d}.jpg').convert('RGBA'); overlay(im, t); im.convert('RGB').save(f'/tmp/ov_{t:05.2f}.jpg')
    sys.exit()
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', 'mix.wav',
                       '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
for f in range(NF):
    t = f / FPS
    im = Image.open(f'{FR}/f{min(f, 1344):05d}.jpg').convert('RGBA')
    overlay(im, t)
    ff.stdin.write(im.convert('RGB').tobytes())
ff.stdin.close(); ff.wait(); print('ok', OUT)
