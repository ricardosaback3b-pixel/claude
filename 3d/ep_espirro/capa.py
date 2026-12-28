# Capa de "Nessa cidade, todo espirro te troca de lugar" (vídeo único, Modelo 1), no molde de 3d/ep_cubo/capa.py:
# quadro limpo do Téo subido 120 px (rosto inteiro acima da caixa) + caixa #161747 com "NESSA CIDADE..." e o título,
# tudo dentro da faixa 1080x1440 central (y 240-1680). uso: python3 3d/ep_espirro/capa.py <quadro> <saida.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FV = "/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
def font(size):
    f = ImageFont.truetype(FV, size)
    try: f.set_variation_by_axes([900])
    except Exception: pass
    return f
src, out = sys.argv[1], sys.argv[2]
SH = 120
base = Image.open(src).convert("RGB").resize((1080, 1920))
im = base.resize((1080, 1920)).filter(ImageFilter.GaussianBlur(30))
im.paste(base.crop((0, SH, 1080, 1920)), (0, 0))
d = ImageDraw.Draw(im)
# ATCHIM! inclinado, saindo do nariz para o lado direito (fundo vermelho livre)
lay = Image.new("RGBA", (620, 220), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
f = font(110); ld.text((20, 30), "ATCHIM!", font=f, fill="#ffd400", stroke_width=12, stroke_fill="#000")
lay = lay.rotate(12, expand=True, resample=Image.BICUBIC)
im.paste(lay, (480, 330), lay)
d = ImageDraw.Draw(im)
BOX = (30, 1090, 1050, 1640)
d.rounded_rectangle(BOX, 34, fill="#161747")
def line(txt, y, size, fill, stroke):
    f = font(size); w = d.textlength(txt, font=f)
    while w > 990:
        size -= 4; f = font(size); w = d.textlength(txt, font=f)
    d.text(((1080 - w) / 2, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill="#000")
line("NESSA CIDADE...", 1112, 66, "#ffd400", 6)
line("TODO ESPIRRO", 1196, 150, "#ffd400", 10)
line("TE TROCA DE", 1352, 132, "#ffffff", 9)
line("LUGAR", 1486, 136, "#ffffff", 10)
im.save(out, quality=90, optimize=True)
