#!/usr/bin/env python3
"""O Segredo da Muralha (versão com o Téo): sobreposições estilo Téo (Poppins Bold), efeitos, piano e montagem."""
import json, math, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/home/claude/claude/tools')
from musica_fundo import trilha
from warp import old, new_of_old, END, NF

FR = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fr'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'out.mp4'
W, H, FPS, DUR = 1080, 1920, 30, END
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

# ------------------------------------------------------------ legendas estilo Téo (1–2 palavras, MAIÚSCULAS)
VO = json.load(open('vo_teo.json'))
DISP = {2: 'Ela tem 21.196 km!', 10: 'Essa receita tem uns 1.500 anos!'}
SKIP = {0, 1, 2, 14}          # abertura e payoff já têm texto grande
DEST = {'MURALHA', 'CHINA', 'COMIDA?', 'ZERO!', 'TERRA', 'SOCADA.', 'CHUVA...', 'ESFARELA!', 'TIJOLO', 'PEDRA,', 'MING.', 'GRUDA', 'CAL...', 'ARROZ', 'GRUDENTO!',
        'AMILOPECTINA.', 'ÁGUA.', '1.500', 'TORRES', 'VIGIA,', 'HOJE!', 'DOMINGO,', 'NOVA.', 'COMPACTA,', 'DURA'}
caps = []
for i, s in enumerate(VO):
    if i in SKIP: continue
    toks = DISP.get(i, s['txt']).upper().split()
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

# ------------------------------------------------------------ elementos (tempo ANTIGO da cena)
TAGS = [
    (7.30, 11.0, tag_img(['TERRA SOCADA']), 540, 430),
    (11.85, 13.1, tag_img(['ESFARELA!'], bg=RED, fg=WHITE), 540, 430),
    (14.6, 20.4, tag_img(['DINASTIA MING', '1368–1644']), 540, 450),
    (22.75, 23.95, tag_img(['ARGAMASSA'], size=72), 540, 420),
    (31.0, 33.5, tag_img(['UNS 1.500 ANOS'], arrow=False), 540, 660),
    (34.0, 36.7, tag_img(['TORRES DE VIGIA']), 540, 430),
    (36.9, 38.8, tag_img(['EM PÉ ATÉ HOJE'], bg=(120, 200, 90)), 540, 430),
]
CARD_CA = tag_img(['CAL + ARROZ'], size=104, arrow=False)
CARD_AM = tag_img(['AMILOPECTINA'], size=92, arrow=False)
SUBS = [(27.55, '+ COMPACTA'), (28.35, '+ DURA'), (29.05, 'RESISTE À ÁGUA')]
SUBIMG = [(t, tag_img([s], size=58, bg=WHITE, arrow=False)) for t, s in SUBS]
QIMG = text_img('?', 300, fill=YEL)
PAY = text_img('ARROZ!', 210, fill=YEL)
HANDLE = text_img('@mundoemhistorias', 62); DOMINGO = tag_img(['TODO DOMINGO, UMA CONSTRUÇÃO NOVA'], size=40, arrow=False)
# abertura nova (tempo NOVO)
T_MUR = tag_img(['MURALHA DA CHINA'], size=92, arrow=False)
HOOK1, HOOK2 = text_img('COLADA COM', 104), text_img('COMIDA?', 170, fill=YEL)
LEV = text_img('LEVANTAMENTO DE 2012', 50)
V = [(x['t0'], x['t1']) for x in VO]

def counter(base, T):
    a0 = V[2][0]; a = env(T, a0, V[3][0] - .05, .15, .2)
    if a <= 0: return
    p = cl((T - a0 - .1) / 2.2); p = 1 - (1 - p) ** 3
    v = int(round(21196 * p / 7) * 7) if p < 1 else 21196
    s = f'{v:,}'.replace(',', '.') + ' KM'
    box = Image.new('RGBA', (900, 260), (0, 0, 0, 0)); d = ImageDraw.Draw(box)
    d.rounded_rectangle([10, 10, 890, 230], 30, fill=INK); d.rounded_rectangle([0, 0, 880, 220], 30, fill=(46, 40, 36), outline=YEL, width=8)
    num = text_img(s, 130, fill=YEL, stroke=0); box.alpha_composite(num, ((880 - num.width) // 2, (220 - num.height) // 2))
    paste(base, box, 540, 470, backout((T - a0) / .3), a)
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

def overlay(base, T):
    t = old(T)
    # abertura: o que é + a pergunta + o tamanho
    a = env(T, .1, V[1][0] - .02, .08, .1)
    if a > 0: paste(base, T_MUR, 540, 420, backout((T - .1) / .3), a)
    a = env(T, V[1][0], V[2][0] - .02, .06, .1)
    if a > 0:
        paste(base, HOOK1, 540, 400, backout((T - V[1][0]) / .25), a)
        paste(base, HOOK2, 540, 560, backout((T - V[1][0] - .12) / .28) * (1 + .04 * math.sin(T * 12)), a)
    counter(base, T)
    if T > V[3][0] - .1: rewind(base, t)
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
            if b > 0: paste(base, im, 540, 600 + i * 112, backout((t - ts) / .22), b)
    tp = V[14][0]
    if T >= tp:
        a2 = T - tp
        s2 = 1.6 - (1.6 - .86) * a2 / .05 if a2 < .05 else (.86 + .21 * (a2 - .05) / .05 if a2 < .1 else (1.07 - .07 * (a2 - .1) / .06 if a2 < .16 else 1))
        paste(base, PAY, 540, 540, s2)
    a = env(T, V[15][0], 99, .15, .1)
    if a > 0:
        paste(base, HANDLE, 540, 740, backout((T - V[15][0]) / .3), a); paste(base, DOMINGO, 540, 840, 1, a)
    for a0, b0, im in CAPIMG:
        if a0 <= T < b0:
            paste(base, im, 540, 1300, backout((T - a0) / .1) if (T - a0) < .1 else 1); break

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
    if t is None: return
    i = int(t * SR); j = min(N, i + len(sig))
    if 0 <= i < N: fx[i:j] += sig[:j - i] * g
O = new_of_old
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
# abertura
for T in (.1, V[1][0], V[1][0] + .12, V[2][0]): put(pop(), T, .5)
for T in np.arange(V[2][0] + .1, V[2][0] + 2.2, .07): put(tic(), T, .35)
# o resto, no tempo antigo convertido
for t0, t1, _, _, _ in TAGS: put(pop(), O(t0), .5)
for t in (20.6, 22.75, 31.0): put(pop(), O(t), .5)
put(pop(), V[15][0], .5)
for ts, _ in SUBS: put(pop(), O(ts), .45)
put(ding(), O(24.0), .55); put(ding(), O(25.9), .6)
for a, b in ((7.25, 10.75), (13.55, 20.25), (22.45, 22.95), (33.7, 35.75)):
    A, B = O(a), O(b); step = .17 * (B - A) / (b - a)
    for T in np.arange(A, B, max(.07, step)): put(tum(85 + 20 * rng.random()), T, .32)
put(boom(), O(36.0), .7); put(boom(), V[14][0], .8)
for a, b in ((11.1, 13.3), (26.9, 30.5)):
    A, B = O(a), O(b); r = noise(B - A, 1500, 7000); e = np.minimum(1, np.minimum(tt(B - A) / .3, (B - A - tt(B - A)) / .3)); put(r * e, A, .05)
for T in np.arange(O(11.85), O(12.9), .11): put(noise(.12, 150, 1200) * np.exp(-tt(.12) * 25), T, .25)
for a, b in ((1.85, 2.35), (13.1, 13.45)):
    A, B = O(a), O(b); d = B - A; x = tt(d); put(noise(d, 400, 4000) * np.sin(np.pi * x / d) ** 2, A, .12)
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
                       '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p',
                       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
for f in range(NF):
    im = Image.open(f'{FR}/f{f:05d}.jpg').convert('RGBA')
    overlay(im, f / FPS)
    ff.stdin.write(im.convert('RGB').tobytes())
ff.stdin.close(); ff.wait(); print('ok', OUT)
