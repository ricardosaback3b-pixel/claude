# Capa de "Nessa cidade, as salas trocam de lugar" (vídeo único, Modelo 2), no molde da capa do Huss:
# quadro limpo do Téo + caixa azul-escura com "NESSA CIDADE..." e o título grande, tudo dentro da faixa 1080x1440 central (y 240-1680).
# uso: python3 3d/ep_cubo/capa.py <quadro.jpg> <saida.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont
FV = "/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
def font(size):
    f = ImageFont.truetype(FV, size)
    try: f.set_variation_by_axes([900])
    except Exception: pass
    return f
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB").resize((1080, 1920))
d = ImageDraw.Draw(im)
BOX = (30, 1080, 1050, 1640)
d.rounded_rectangle(BOX, 34, fill="#161747")
def line(txt, y, size, fill, stroke):
    f = font(size); w = d.textlength(txt, font=f)
    while w > 1000:
        size -= 4; f = font(size); w = d.textlength(txt, font=f)
    d.text(((1080 - w) / 2, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill="#000")
line("NESSA CIDADE...", 1105, 66, "#ffd400", 6)
line("AS SALAS", 1188, 150, "#ffd400", 10)
line("TROCAM DE", 1348, 128, "#ffffff", 9)
line("LUGAR", 1480, 140, "#ffffff", 10)
im.save(out, quality=90, optimize=True)
