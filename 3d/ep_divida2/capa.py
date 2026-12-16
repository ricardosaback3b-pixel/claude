# Capa da Cidade dividida P2: still 3D (DividaCapa2) + texto (mesmo estilo da P1)
import sys
from PIL import Image, ImageDraw, ImageFont
F = "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB").resize((1080, 1920))
d = ImageDraw.Draw(im)
def ft(s): return ImageFont.truetype(F, s)
def centro(txt, y, size, fill, stroke=10, maxw=980):
    f = ft(size)
    while d.textlength(txt, font=f) > maxw: size -= 4; f = ft(size)
    w = d.textlength(txt, font=f)
    d.text(((1080 - w) / 2, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill="#000")
    return y + size * 1.12
# caixa NESSA CIDADE...
d.rounded_rectangle((200, 250, 880, 360), 26, fill="#1f2a55", outline="#000", width=8)
f = ft(78); w = d.textlength("NESSA CIDADE...", font=f); d.text(((1080 - w) / 2, 258), "NESSA CIDADE...", font=f, fill="#fff")
y = centro("O QUE PROMETERAM", 400, 130, "#fff")
y = centro("x O QUE VIROU", y - 6, 140, "#ffd400")
# PARTE 2/3
d.rounded_rectangle((345, 1530, 735, 1655), 26, fill="#ffd400", outline="#000", width=8)
f = ft(96); w = d.textlength("PARTE 2/3", font=f); d.text(((1080 - w) / 2, 1532), "PARTE 2/3", font=f, fill="#1f2a55")
im.save(out, quality=92)
print("ok", out)
