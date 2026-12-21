"""Cartaz de story das histórias 3D do Téo (@mundoemhistorias).

Uso (dentro do repositório):
  python3 tools/cartaz3d.py embreve <saida.jpg> "<TÍTULO>" "03/12 · 21h52"
  python3 tools/cartaz3d.py estreou <saida.jpg> "<TÍTULO>" [capa.jpg]
  Parte de série: acrescente no fim  --serie "CIDADE DIVIDIDA" --parte "2/3"
  (embreve: nome da série + PARTE grande em cima e o título da parte como subtítulo;
   estreou: faixa só "PARTE 2 SAIU!", sem repetir a série; sem "/3": dono 16/12 "deixa normal, parte 2, parte 3"). Dono, 16/12/2026: "senão eu não sei que é a mesma história".

Parte de série com cena (dono 20/12/2026, "nesse estilo" = igual ao ESTREOU, e "nome da série em tudo"):
  python3 tools/cartaz3d.py embreve <saida.jpg> "" "22/12 · 21h52" --serie "Toque de Silêncio" --parte "2/3" --foto <quadro.jpg>
  (quadro.jpg = um quadro da PARTE ANTERIOR: ffmpeg -ss <seg> -i <video_anterior.mp4> -frames:v 1 quadro.jpg; escolha um
   com o Téo de frente/expressivo; o HUD de cima e a legenda de baixo são cortados sozinhos)
  python3 tools/cartaz3d.py capa <saida.jpg> <still_limpo.jpg> --serie "Toque de Silêncio" --parte "2/3"   (capa do vídeo da parte)
embreve: Téo da ficha (3d/teo_mascote.png) sobre a cidade à noite + título + selo "EM 3D" + faixa amarela
         "EM BREVE / data · horário". Não precisa do vídeo pronto.
estreou: capa real do vídeo (se passar o caminho e ela existir) ou o mesmo fundo do embreve, com a faixa
         amarela "ESTREOU EM 3D!".
"""
import os
import sys
import textwrap

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"
YELLOW = (255, 214, 0)
W, H = 1080, 1920


def font(size):
    return ImageFont.truetype(FONT, size)


def fundo():
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):  # céu noturno -> azul da cidade
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(18 + 40 * t), int(24 + 50 * t), int(64 + 80 * t)))
    # casas de bloco ao fundo
    cores = [(214, 92, 70), (86, 150, 110), (240, 190, 90), (90, 120, 200), (200, 120, 170)]
    x = -40
    i = 0
    while x < W:
        w = 170 + (i * 37) % 60
        h = 260 + (i * 53) % 160
        top = H - 520 - h
        d.rectangle([x, top, x + w, H - 520], fill=cores[i % len(cores)], outline=(10, 10, 20), width=6)
        d.polygon([(x - 10, top), (x + w / 2, top - 90), (x + w + 10, top)], fill=(120, 40, 40), outline=(10, 10, 20))
        for wy in range(top + 40, H - 560, 90):
            d.rectangle([x + 30, wy, x + 70, wy + 50], fill=(255, 220, 120))
        x += w + 20
        i += 1
    d.rectangle([0, H - 520, W, H], fill=(60, 60, 75))
    # lua
    d.ellipse([850, 620, 990, 760], fill=(250, 245, 220))
    return im


def teo():
    ficha = Image.open(os.path.join(ROOT, "3d", "teo_mascote.png")).convert("RGB")
    crop = ficha.crop((800, 275, 1120, 790))  # Téo de frente
    bg = crop.getpixel((5, 5))
    mask = Image.new("L", crop.size, 0)
    px, mp = crop.load(), mask.load()
    for y in range(crop.size[1]):
        for x in range(crop.size[0]):
            r, g, b = px[x, y]
            if abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2]) > 40 and not (r > 200 and g > 190 and b > 140 and abs(r - bg[0]) < 40):
                mp[x, y] = 255
    mask = mask.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    s = 1.55
    return crop.resize((int(crop.width * s), int(crop.height * s))), mask.resize((int(crop.width * s), int(crop.height * s)))


def serie_topo(im, serie, parte, sub):
    """Parte de série: nome da série + PARTE N/T grandes, título da parte menor embaixo, selo EM 3D."""
    d = ImageDraw.Draw(im)
    y = 140
    for l, cor, size in [(serie.upper(), (255, 255, 255), 120), ("PARTE " + parte.split("/")[0], YELLOW, 120)]:
        f = font(size)
        while f.getlength(l) > W - 100:
            size -= 4
            f = font(size)
        d.text((W / 2, y), l, font=f, fill=cor, anchor="mt", stroke_width=10, stroke_fill=(0, 0, 0))
        y += int(size * 1.22)
    linhas = []  # sem subtítulo: dono 16/12 "a parte 2 é a cidade dividida, não tem outro nome"
    f = font(64)
    for l in linhas:
        d.text((W / 2, y + 6), l, font=f, fill=(255, 255, 255), anchor="mt", stroke_width=6, stroke_fill=(0, 0, 0))
        y += 80
    f2 = font(70)
    d.rounded_rectangle([W / 2 - 150, y + 10, W / 2 + 150, y + 115], 30, fill=(230, 40, 60), outline=(0, 0, 0), width=8)
    d.text((W / 2, y + 62), "EM 3D", font=f2, fill=(255, 255, 255), anchor="mm")
    return y + 115


def titulo(im, texto):
    """Título + selo EM 3D. Devolve o y de baixo do selo (para o Téo não ficar embaixo dele).
    10/12: entrelinha maior (antes o acento do É encostava na linha de baixo) e fonte que cabe na largura."""
    d = ImageDraw.Draw(im)
    linhas = textwrap.wrap(texto.upper(), 18)[:4]
    size = 112 if len(linhas) <= 3 else 96
    f = font(size)
    while max(f.getlength(l) for l in linhas) > W - 100:
        size -= 4
        f = font(size)
    y = 140
    for l in linhas:
        d.text((W / 2, y), l, font=f, fill=(255, 255, 255), anchor="mt", stroke_width=10, stroke_fill=(0, 0, 0))
        y += int(size * 1.28)
    # selo EM 3D
    f2 = font(70)
    d.rounded_rectangle([W / 2 - 150, y + 10, W / 2 + 150, y + 115], 30, fill=(230, 40, 60), outline=(0, 0, 0), width=8)
    d.text((W / 2, y + 62), "EM 3D", font=f2, fill=(255, 255, 255), anchor="mm")
    return y + 115


def faixa(im, linhas):
    d = ImageDraw.Draw(im)
    size = 170 if len(linhas) == 1 else 140
    f = font(size)
    while max(f.getlength(l) for l in linhas) > W - 200:
        size -= 6
        f = font(size)
    tw = min(W - 60, max(f.getlength(l) for l in linhas) + 120)
    lh = size * 1.08
    hgt = lh * len(linhas) + 70
    top = 1760 - hgt
    d.rounded_rectangle([W / 2 - tw / 2, top, W / 2 + tw / 2, top + hgt], 44, fill=YELLOW, outline=(0, 0, 0), width=10)
    for i, l in enumerate(linhas):
        d.text((W / 2, top + 35 + lh * (i + 0.5)), l, font=f, fill=(0, 0, 0), anchor="mm")


def cena(caminho):
    """Quadro do vídeo sem o HUD de cima nem a legenda de baixo: a faixa do meio fica nítida e
    o resto do 9:16 é a própria cena desfocada (sem zoom exagerado)."""
    q = Image.open(caminho).convert("RGB").resize((W, H))
    meio = q.crop((0, int(H * 0.15), W, int(H * 0.76)))
    im = q.filter(ImageFilter.GaussianBlur(30))
    im = Image.blend(im, Image.new("RGB", (W, H), (10, 12, 30)), 0.35)
    im.paste(meio, (0, (H - meio.height) // 2 + 60))
    return im


def capa_serie(foto, serie, parte, cru=False):
    """Capa de parte de série (dono 20/12/2026: "nome da série em tudo", no estilo da capa do vídeo):
    caixa "NESSA CIDADE..." fica de fora; nome da série grande + caixa amarela "PARTE N"."""
    im = Image.open(foto).convert("RGB").resize((W, H)) if cru else cena(foto)  # cru = still limpo da produção
    d = ImageDraw.Draw(im)
    y = 330
    palavras = serie.upper().split()
    linhas = [" ".join(palavras[:len(palavras) // 2 + len(palavras) % 2]), " ".join(palavras[len(palavras) // 2 + len(palavras) % 2:])] if len(serie) > 14 else [serie.upper()]
    for i, l in enumerate(x for x in linhas if x):
        size = 150
        f = font(size)
        while f.getlength(l) > W - 120:
            size -= 4
            f = font(size)
        d.text((W / 2, y), l, font=f, fill=(255, 255, 255) if i == 0 else YELLOW, anchor="mt", stroke_width=12, stroke_fill=(0, 0, 0))
        y += int(size * 1.15)
    f = font(80)
    t = "PARTE " + parte.split("/")[0] + (" · FINAL" if "/" in parte and parte.split("/")[0] == parte.split("/")[1] else "")
    w = f.getlength(t)
    d.rounded_rectangle([(W - w) / 2 - 40, 1480, (W + w) / 2 + 40, 1610], 22, fill=YELLOW, outline=(17, 17, 17), width=8)
    d.text((W / 2, 1545), t, font=f, fill=(17, 17, 17), anchor="mm")
    return im


def capa_reduzida(caminho, base=1460):
    """Capa inteira (com o título dela) reduzida acima da faixa, sobre um fundo desfocado da própria capa.

    Antes a capa ocupava a tela toda e a faixa amarela cobria o fim do título da capa
    ("CADA MENTIRA APAGA..." sem o "UMA LUZ"). Agora nada da capa fica embaixo da faixa.
    """
    capa = caminho if isinstance(caminho, Image.Image) else Image.open(caminho).convert("RGB").resize((W, H))
    im = capa.filter(ImageFilter.GaussianBlur(40))
    im = Image.blend(im, Image.new("RGB", (W, H), (10, 12, 30)), 0.45)
    topo = 230  # abaixo do nome do perfil no story, acima da faixa (top ~1506)
    s = (base - topo) / H
    pw, ph = int(W * s), int(H * s)
    peq = capa.resize((pw, ph))
    x = (W - pw) // 2
    mask = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, pw - 1, ph - 1], 36, fill=255)
    ImageDraw.Draw(im).rounded_rectangle([x - 8, topo - 8, x + pw + 8, topo + ph + 8], 44, fill=(0, 0, 0))
    im.paste(peq, (x, topo), mask)
    return im


def main():
    serie = parte = None
    a = sys.argv
    if "--serie" in a:
        i = a.index("--serie"); serie = a[i + 1]; del a[i:i + 2]
    if "--parte" in a:
        i = a.index("--parte"); parte = a[i + 1]; del a[i:i + 2]
    foto = None
    if "--foto" in a:
        i = a.index("--foto"); foto = a[i + 1]; del a[i:i + 2]
    if a[1] == "capa":  # capa do vídeo de parte de série: capa <saida.jpg> <still.jpg> --serie X --parte N/T
        capa_serie(a[3], serie, parte, cru=True).save(a[2], quality=92)
        print(a[2])
        return
    modo, out, tit = a[1], a[2], a[3]
    top = (lambda img: serie_topo(img, serie, parte, tit)) if serie and parte else (lambda img: titulo(img, tit))
    if modo == "estreou" and len(sys.argv) > 4 and os.path.exists(sys.argv[4]):
        im = capa_reduzida(sys.argv[4])
    elif modo == "embreve" and foto and serie and parte:
        im = capa_reduzida(capa_serie(foto, serie, parte), base=1360)  # mesmo estilo do ESTREOU (dono 20/12)
    elif modo == "embreve" and foto:
        im = capa_reduzida(foto, base=1360)
    else:
        im = fundo()
        t, m = teo()
        base = top(Image.new("RGB", (W, H)))  # só mede onde o selo termina
        livre = 1395 - (base + 25)  # Téo em pé no chão (1395), abaixo do selo
        if t.height > livre:
            s = livre / t.height
            t = t.resize((int(t.width * s), livre))
            m = m.resize(t.size)
        im.paste(t, ((W - t.width) // 2, 1395 - t.height), m)
        top(im)
    if modo == "embreve":
        faixa(im, ["EM BREVE", sys.argv[4].upper()])
    elif modo == "estreou":
        faixa(im, ["PARTE " + parte.split("/")[0] + " SAIU!"] if serie and parte else ["ESTREOU EM 3D!"])
    else:
        sys.exit("modo deve ser embreve ou estreou")
    im.save(out, quality=90)
    print(out)


if __name__ == "__main__":
    main()
