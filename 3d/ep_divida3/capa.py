# Capa da Cidade dividida P3: still 3D (DividaCapa3) + texto (mesmo estilo da P1)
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
y = centro("PRA QUE LADO", 400, 140, "#fff")
y = centro("O POVO FUGIA?", y - 6, 140, "#ffd400")
# PARTE 2/3
d.rounded_rectangle((190, 1530, 890, 1655), 26, fill="#ffd400", outline="#000", width=8)
f = ft(84); w = d.textlength("PARTE 3/3 · FINAL", font=f); d.text(((1080 - w) / 2, 1534), "PARTE 3/3 · FINAL", font=f, fill="#1f2a55")
im.save(out, quality=92)
print("ok", out)
