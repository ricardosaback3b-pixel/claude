# Capa da Parte 1 do Toque de Silêncio: still ToqueCapa + caixa "NESSA CIDADE..." + título + PARTE 1/3 (tudo dentro de 1080x1440 central)
import sys
from PIL import Image, ImageDraw, ImageFont
F = "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB").resize((1080, 1920))
d = ImageDraw.Draw(im)
def center(txt, y, size, fill, stroke=10):
    f = ImageFont.truetype(F, size); w = d.textlength(txt, font=f)
    d.text(((1080 - w) / 2, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill="#000")
f = ImageFont.truetype(F, 58); t = "NESSA CIDADE..."; w = d.textlength(t, font=f)
d.rounded_rectangle(((1080 - w) / 2 - 40, 300, (1080 + w) / 2 + 40, 400), 22, fill="#1f2f6b", outline="#ffffff", width=5)
d.text(((1080 - w) / 2, 312), t, font=f, fill="#ffffff")
center("QUEM FAZ BARULHO", 430, 132, "#ffffff", 12)
center("É LEVADO", 590, 150, "#ffd21f", 12)
f = ImageFont.truetype(F, 70); t = "PARTE 1/3"; w = d.textlength(t, font=f)
d.rounded_rectangle(((1080 - w) / 2 - 36, 1500, (1080 + w) / 2 + 36, 1610), 20, fill="#ffd21f", outline="#111", width=7)
d.text(((1080 - w) / 2, 1510), t, font=f, fill="#111")
im.save(out, quality=92)
