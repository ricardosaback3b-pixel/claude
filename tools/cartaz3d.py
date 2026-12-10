"""Cartaz de story das histórias 3D do Téo (@mundoemhistorias).

Uso (dentro do repositório):
  python3 tools/cartaz3d.py embreve <saida.jpg> "<TÍTULO>" "03/12 · 21h52"
  python3 tools/cartaz3d.py estreou <saida.jpg> "<TÍTULO>" [capa.jpg]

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


def capa_reduzida(caminho):
    """Capa inteira (com o título dela) reduzida acima da faixa, sobre um fundo desfocado da própria capa.

    Antes a capa ocupava a tela toda e a faixa amarela cobria o fim do título da capa
    ("CADA MENTIRA APAGA..." sem o "UMA LUZ"). Agora nada da capa fica embaixo da faixa.
    """
    capa = Image.open(caminho).convert("RGB").resize((W, H))
    im = capa.filter(ImageFilter.GaussianBlur(40))
    im = Image.blend(im, Image.new("RGB", (W, H), (10, 12, 30)), 0.45)
    topo, base = 230, 1460  # abaixo do nome do perfil no story, acima da faixa (top ~1506)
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
    modo, out, tit = sys.argv[1], sys.argv[2], sys.argv[3]
    if modo == "estreou" and len(sys.argv) > 4 and os.path.exists(sys.argv[4]):
        im = capa_reduzida(sys.argv[4])
    else:
        im = fundo()
        t, m = teo()
        base = titulo(Image.new("RGB", (W, H)), tit)  # só mede onde o selo termina
        livre = 1395 - (base + 25)  # Téo em pé no chão (1395), abaixo do selo
        if t.height > livre:
            s = livre / t.height
            t = t.resize((int(t.width * s), livre))
            m = m.resize(t.size)
        im.paste(t, ((W - t.width) // 2, 1395 - t.height), m)
        titulo(im, tit)
    if modo == "embreve":
        faixa(im, ["EM BREVE", sys.argv[4].upper()])
    elif modo == "estreou":
        faixa(im, ["ESTREOU EM 3D!"])
    else:
        sys.exit("modo deve ser embreve ou estreou")
    im.save(out, quality=90)
    print(out)


if __name__ == "__main__":
    main()
