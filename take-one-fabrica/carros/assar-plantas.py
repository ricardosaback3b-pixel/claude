# Assa o atlas das plantas (arte própria): folhas modeladas uma a uma no Blender, vistas de cima. Uso: python3 assar-plantas.py [lado]
import bpy, numpy as np, sys, os
from math import pi, sin, cos
from PIL import Image
S = int(sys.argv[1]) if len(sys.argv) > 1 else 2048
FORA, TMP = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'site/assets/plantas'), '/tmp/plantas'
R = np.random.default_rng(7); E = lambda a, b: a + R.random() * (b - a)
P, F, C, U = [], [], [], []  # pontos, faces, cor por ponto, uv (u<0: galho)
norm = lambda v: v / (np.linalg.norm(v) + 1e-9)

def grade(pts, cor, uv):  # pts: [n][m][3]
    n, m = len(pts), len(pts[0]); b = len(P)
    for i in range(n):
        for j in range(m): P.append(pts[i][j]); C.append(cor); U.append(uv[i][j])
    for i in range(n - 1):
        for j in range(m - 1): a = b + i * m + j; F.append((a, a + 1, a + m + 1, a + m))

def folha(o, d, cima, L, larg, forma, cor, dobra=.25, cai=.35):  # folha dobrada na nervura e curvada para baixo
    d = norm(d); lado = norm(np.cross(d, cima)); cima = np.cross(lado, d); pts, uv, p = [], [], np.array(o, float); N = 14
    for i in range(N + 1):
        t = i / N; a = -cai * t * 1.6; dd = d * cos(a) + cima * sin(a); cc = cima * cos(a) - d * sin(a)
        w = larg * forma(t); onda = .05 * larg * sin(t * 17 + o[0] * 90)
        pts.append([p + lado * w * s + cc * (abs(s) * w * dobra + onda * abs(s) * s) for s in (-1, -.5, 0, .5, 1)]); uv.append([(s * .5 + .5, t) for s in (-1, -.5, 0, .5, 1)]); p = p + dd * L / N
    grade(pts, cor, uv)

def galho(a, b, r0, r1, cor=(.16, .11, .07), arco=0.):
    a, b = np.array(a, float), np.array(b, float); d = norm(b - a); l = norm(np.cross(d, (0, 0, 1.))); c = np.cross(l, d); pts = []
    for i in range(9): t = i / 8; r = r0 + (r1 - r0) * t; pts.append([a + (b - a) * t + c * arco * sin(pi * t) + r * (l * cos(k * pi / 3) + c * sin(k * pi / 3)) for k in range(7)])
    grade(pts, cor, [[(-1, 0)] * 7] * 9)

obov = lambda t: .5 * (np.sin(pi * min(1, t ** 1.45 * .97 + .012)) ** .75) * (1 if t > .0 else .15)       # amendoeira: larga perto da ponta
elip = lambda t: .5 * np.sin(pi * min(1, t * .985 + .012)) ** .85
fita = lambda t: .5 * min(1, t * 9 + .35) * (1 - t ** 2.6) ** .8

def verde(a=(.060, .118, .018), b=(.135, .195, .032)): k = R.random(); f = E(.8, 1.2); return tuple((np.array(a) * (1 - k) + np.array(b) * k) * f)
def velha(): return [(.42, .10, .03), (.45, .24, .04), (.30, .035, .02), (.33, .30, .05)][R.integers(4)]

# --- coqueiro: 0..448 x 0..2048 (unidade: pixel/1000; y para cima) ---
def coqueiro():
    x0, y0, H = .224, .012, 2.02
    galho((x0, y0, 0), (x0, y0 + H, .0), .013, .002, (.30, .30, .09)); n = 74
    for i in range(n):
        t = i / (n - 1); y = y0 + H * (.02 + .955 * t); l = .30 * (np.sin(pi * min(1, .20 + t * .77)) ** .7)
        for s in (-1, 1):
            a = (1.02 - .62 * t) + E(-.07, .07); L = l * E(.88, 1.05)
            if s * sin(a) * L > 0: L = min(L, .212 / sin(a))
            L = min(L, .212 / sin(a)); c = np.array(verde((.070, .115, .020), (.150, .185, .045))) * E(.85, 1.1)
            if R.random() < .05: c = np.array((.26, .20, .08))
            folha((x0 + s * .008, y + E(-.004, .004), .01), (s * sin(a), cos(a), E(.02, .2)), np.array((s * .25, 0, 1.)), L, .0185, fita, tuple(c), .5, .2)

# --- roseta de amendoeira: folhas em volta da ponta do galho ---
def roseta(x, y, z, r, n, eixo, tomb=.0):
    eixo = norm(np.array(eixo, float)); a0 = E(0, 6.3); t1 = norm(np.cross(eixo, (.3, .9, .2))); t2 = np.cross(eixo, t1)
    for k in range(n):
        a = a0 + k * 2.39996; el = .95 - 1.05 * (k / n) + E(-.12, .12); h = t1 * cos(a) + t2 * sin(a); d = h * cos(el) + eixo * sin(el) * .8
        L = r * E(.8, 1.1) * (.62 + .38 * min(1, k / n * 1.8)); o = np.array((x, y, z)) + h * .018 * r / .2 - eixo * .05 * k / n
        c = velha() if R.random() < .022 else verde() if k > 2 else verde((.12, .20, .03), (.21, .30, .05))
        folha(o, d, eixo, L, L * E(.50, .60), obov, c, .22, E(.15, .45))

def bloco(x0, y0, ros, base):  # várias rosetas ligadas por galhos
    for (x, y, z, r, n, e) in sorted(ros, key=lambda q: q[2]): galho((x0 + base[0], y0 + base[1], -.10), (x0 + x, y0 + y, z - .02), .013, .006, arco=.03); roseta(x0 + x, y0 + y, z, r, n, e)

def arbusto(x0, y0):
    for g in range(17):
        a = E(-1.05, 1.05); L = E(.35, .84) * (1 - .22 * abs(a)); o = np.array((x0 + .384 + E(-.08, .08), y0 + .05, E(-.12, .1))); d = np.array((sin(a) * .62, cos(a), E(-.1, .22))); f = o + d * L
        f[0] = np.clip(f[0], x0 + .12, x0 + .65); galho(o, f, .007, .003); m = int(L * 30)
        for i in range(m):
            t = .2 + .8 * i / m; p = o + (f - o) * t; b = i * 2.4; dd = norm(d) * E(.4, .9) + np.array((cos(b), .15, sin(b) * .8)) ; novo = t > .85
            c = verde((.10, .19, .03), (.18, .27, .05)) if novo else verde((.045, .10, .016), (.10, .17, .028)); LL = E(.085, .125) * (.8 if novo else 1)
            folha(p, dd, np.array((0, .25, 1.)), LL, LL * E(.42, .52), elip, c, .3, E(.1, .5))

coqueiro()
bloco(.512, 0, [(.24, .30, .02, .20, 13, (-.35, -.35, 1)), (.53, .36, .06, .20, 14, (.3, -.2, 1)), (.38, .56, .14, .215, 15, (0, 0, 1)), (.21, .74, .05, .19, 13, (-.4, .3, 1)), (.55, .78, .04, .195, 13, (.35, .35, 1))], (.38, .5))
bloco(1.28, 0, [(.22, .24, .0, .18, 12, (-.8, .3, .55)), (.54, .30, .05, .19, 12, (.7, .3, .6)), (.24, .53, .06, .19, 13, (-.6, .6, .5)), (.52, .62, .02, .20, 13, (.6, .6, .5)), (.37, .80, .08, .19, 14, (0, .8, .6))], (.38, .04))
bloco(.512, 1.024, [(.38, .76, .05, .22, 15, (0, .5, .9)), (.27, .36, .03, .20, 12, (-.6, .1, .8)), (.54, .46, .08, .20, 13, (.5, .1, .9))], (.38, .04))
arbusto(1.28, 1.024)

s = bpy.context.scene; [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
me = bpy.data.meshes.new('f'); me.from_pydata([tuple(p) for p in P], [], F); me.shade_smooth()
at = me.color_attributes.new('cor', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[np.array(C), np.ones(len(C))].astype('f4').ravel())
at = me.attributes.new('fuv', 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', np.c_[np.array(U), np.zeros(len(U))].astype('f4').ravel())
ob = bpy.data.objects.new('f', me); s.collection.objects.link(ob)
# textura de uma folha: nervura clara, laterais finas, manchas
v, u = np.mgrid[0:512, 0:256] / np.array([511, 255]).reshape(2, 1, 1); lado = np.abs(u - .5) * 2
fase = (v * 11 - lado * 1.5) % 1; lat = np.exp(-(np.minimum(fase, 1 - fase) / .045) ** 2) * (1 - lado * .6); meio = np.exp(-((u - .5) / .018) ** 2)
def ruido(h, w, f, sem): g = np.random.default_rng(sem).random((f, f)); return np.asarray(Image.fromarray((g * 255).astype('u1')).resize((w, h), Image.BICUBIC)) / 255.
k = .80 + .28 * ruido(512, 256, 9, 1) + .14 * ruido(512, 256, 40, 2) - .10 * np.abs(fase - .5); px = np.stack([k + .55 * lat + 1.3 * meio, k + .30 * lat + .9 * meio, k + .25 * lat + .8 * meio, np.ones_like(k)], -1)
im = bpy.data.images.new('fl', 256, 512, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(px.astype('f4').ravel())
def material(nor):
    m = bpy.data.materials.new('m'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); out = n.new('ShaderNodeOutputMaterial'); A = lambda q: (lambda x: (setattr(x, 'attribute_name', q), x)[1])(n.new('ShaderNodeAttribute'))
    if nor:
        g = n.new('ShaderNodeNewGeometry'); a = n.new('ShaderNodeVectorMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = a.inputs[2].default_value = (.5,) * 3; e = n.new('ShaderNodeEmission'); l.new(g.outputs['Normal'], a.inputs[0]); l.new(a.outputs[0], e.inputs[0]); l.new(e.outputs[0], out.inputs[0]); return m
    t = n.new('ShaderNodeTexImage'); t.image = im; t.extension = 'EXTEND'; l.new(A('fuv').outputs['Vector'], t.inputs[0]); x = n.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; l.new(A('cor').outputs['Color'], x.inputs[0]); l.new(t.outputs[0], x.inputs[1])
    d = n.new('ShaderNodeBsdfDiffuse'); tr = n.new('ShaderNodeBsdfTranslucent'); mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .25
    l.new(x.outputs[0], d.inputs[0]); l.new(x.outputs[0], tr.inputs[0]); l.new(d.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0]); return m
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.location = (1.024, 1.024, 3); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.048
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
s.render.engine = 'CYCLES'; s.cycles.use_denoising = False; s.cycles.max_bounces = 3; s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = S; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.look = 'None'; s.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'
def render(nor):
    me.materials.clear(); me.materials.append(material(nor)); s.cycles.samples = 12 if nor else 40; s.view_settings.view_transform = 'Raw' if nor else 'Standard'; s.render.filepath = f'{TMP}/{"nor" if nor else "cor"}.png'; bpy.ops.render.render(write_still=True); return np.asarray(Image.open(s.render.filepath)).astype('f4') / 255
if "--casca" in sys.argv: cor, nor = [np.asarray(Image.open(f"{TMP}/{n}.png")).astype("f4") / 255 for n in ("cor", "nor")]
else: cor, nor = render(False), render(True)

def dilata(rgb, a):  # a cor da folha escorre para o vazio, para não nascer borda clara nas miniaturas
    pir = [(rgb * a[..., None], a)]
    while pir[-1][1].shape[0] > 4: c, q = pir[-1]; f = lambda x: x.reshape(x.shape[0] // 2, 2, x.shape[1] // 2, 2, -1).sum((1, 3)); pir.append((f(c), f(q)[..., 0]))
    c, q = pir[-1]; r = c / np.maximum(q, 1e-4)[..., None]
    for c, q in pir[-2::-1]: r = r.repeat(2, 0).repeat(2, 1); k = np.minimum(q, 1)[..., None]; r = c / np.maximum(q, 1e-4)[..., None] * k + r * (1 - k)
    return r
a = np.clip((cor[..., 3] - .12) / .76, 0, 1); lin = dilata(cor[..., :3], cor[..., 3]); nn = dilata(nor[..., :3], nor[..., 3])
# fita do folíolo solto (448..512): usada pela palmeira de perto, folha a folha
x0, x1 = S * 448 // 2048, S // 4; h, wd = S, x1 - x0; v, u = np.mgrid[0:h, 0:wd]; v = 1 - v / (h - 1); u = u / (wd - 1); q = np.abs(u - .5) * 2
b = .86 + .16 * ruido(h, wd, 24, 5) + .10 * np.sin(u * 60) * .5 + .28 * np.exp(-(q / .10) ** 2) - .10 * np.exp(-((q - .25) / .12) ** 2); sec = np.clip((v - .86) / .14, 0, 1)[..., None]
base = np.array([.110, .150, .034]) * b[..., None]; fol = base * (1 - sec * .8) + np.array([.30, .22, .10]) * sec * .8; lin[:, x0:x1] = np.where(fol < .0031308, fol * 12.92, 1.055 * np.maximum(fol, 1e-6) ** (1 / 2.4) - .055); a[:, x0:x1] = 1; nn[:, x0:x1] = np.stack([.5 - .28 * np.sign(u - .5) * np.minimum(1, q * 3), .5 + 0 * u, .93 + 0 * u], -1)
sai = lambda n, x, **k: Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype('u1')).save(f'{FORA}/{n}.webp', method=6, **k)
sai('folhas', np.dstack([lin, a]), quality=86, alpha_quality=90, exact=True); sai('folhas_n', nn, quality=84)

# --- cascas: metade esquerda coqueiro (1 m x 2 m), metade direita árvore; o alfa guarda o relevo ---
H, W = 1024, 512
def rep(f, g, sem, dx=1, dy=1):  # ruído que emenda nas bordas
    G = np.random.default_rng(sem).normal(size=(H, W)); fy, fx = np.fft.fftfreq(H) * H, np.fft.fftfreq(W) * W; k = np.sqrt((fy[:, None] * dy) ** 2 + (fx * dx) ** 2); z = np.fft.ifft2(np.fft.fft2(G) * np.exp(-((k - f) / g) ** 2)).real; return z / z.std()
yy, xx = np.mgrid[0:H, 0:W] / np.array([H, W]).reshape(2, 1, 1); n1, n2, fino = rep(4, 4, 1), rep(14, 10, 2), rep(90, 60, 3); an = 17
f = (yy * an + .22 * np.sin(2 * pi * xx) + .10 * n1 + .05 * n2 + .13 * np.sin(yy * 2 * pi * 3)) % 1; sulco = np.exp(-(np.minimum(f, 1 - f) / .085) ** 2); labio = np.exp(-((f - .2) / .10) ** 2)
fib = rep(60, 40, 4, 1, 6); fenda = np.clip(rep(11, 6, 8, 1, .30) - 1.25, 0, 1.2); alt = .55 + .20 * labio - .42 * sulco + .05 * fib + .035 * fino - .35 * fenda
m = np.clip(.5 + .35 * n1, 0, 1)[..., None]; pc = np.array([.30, .255, .20]) * (1 - m) + np.array([.40, .36, .30]) * m; pc = pc * (.50 + .85 * np.clip(alt, 0, 1))[..., None]; liq = np.clip(n2 * .7 + n1 * .5 - 1.0, 0, 1)[..., None] * .5; pc = pc * (1 - liq) + np.array([.44, .46, .40]) * liq
pl = np.abs(rep(9, 5, 11, 1, 3)) ; pl2 = np.abs(rep(22, 12, 12, 1, 2.5)); alt2 = np.clip(.18 + .52 * np.minimum(pl, 1.1) + .16 * np.minimum(pl2, 1.2) + .05 * rep(80, 50, 13), 0, 1)
n3 = rep(5, 4, 14); m = np.clip(.5 + .3 * n3, 0, 1)[..., None]; ac = (np.array([.17, .125, .09]) * (1 - m) + np.array([.27, .225, .18]) * m) * (.35 + .95 * alt2)[..., None]
lin = np.concatenate([pc, ac], 1); s_ = np.where(lin < .0031308, lin * 12.92, 1.055 * np.maximum(lin, 1e-6) ** (1 / 2.4) - .055); sai('casca', np.dstack([s_, .25 + .75 * np.clip(np.concatenate([alt, alt2], 1), 0, 1)]), quality=82, alpha_quality=80, exact=True)
for n in ('folhas', 'folhas_n', 'casca'): print(n, os.path.getsize(f'{FORA}/{n}.webp') // 1024, 'KB')
i = Image.open(f'{FORA}/folhas.webp'); bg = Image.new('RGB', i.size, (150, 170, 190)); bg.paste(i, mask=i.split()[3]); bg.resize((1024, 1024)).save(f'{TMP}/ver.jpg'); Image.open(f'{FORA}/casca.webp').convert('RGB').save(f'{TMP}/ver2.jpg')
