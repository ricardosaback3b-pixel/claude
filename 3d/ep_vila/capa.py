# Capa de "Nessa cidade, quem atravessa perde a voz" (vídeo único, Modelo 2), no molde de 3d/ep_espirro/capa.py:
# quadro limpo ampliado 1,3x no Téo + sino (rosto acima da caixa), "PLÉM!" no sino, caixa #161747 com
# "NESSA CIDADE..." e o título; tudo na faixa 1080x1440 central (y 240-1680).
# uso: python3 3d/ep_vila/capa.py <quadro> <saida.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FV = "/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
def font(size):
    f = ImageFont.truetype(FV, size)
    try: f.set_variation_by_axes([900])
    except Exception: pass
    return f
src, out = sys.argv[1], sys.argv[2]
base = Image.open(src).convert("RGB").resize((1080, 1920))
Z = 1.3; W, H = round(1080 / Z), round(1920 / Z); X0, Y0 = 20, 300
im = base.crop((X0, Y0, X0 + W, Y0 + H)).resize((1080, 1920), Image.LANCZOS)
d = ImageDraw.Draw(im)
lay = Image.new("RGBA", (560, 200), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
ld.text((20, 25), "PLÉM!", font=font(120), fill="#ffd400", stroke_width=12, stroke_fill="#000")
lay = lay.rotate(-8, expand=True, resample=Image.BICUBIC)
im.paste(lay, (520, 250), lay)
d = ImageDraw.Draw(im)
BOX = (30, 1090, 1050, 1640)
d.rounded_rectangle(BOX, 34, fill="#161747")
def line(txt, y, size, fill, stroke):
    f = font(size); w = d.textlength(txt, font=f)
    while w > 990:
        size -= 4; f = font(size); w = d.textlength(txt, font=f)
    d.text(((1080 - w) / 2, y), txt, font=f, fill=fill, stroke_width=stroke, stroke_fill="#000")
line("NESSA CIDADE...", 1112, 66, "#ffd400", 6)
line("QUEM", 1196, 140, "#ffd400", 10)
line("ATRAVESSA", 1340, 140, "#ffd400", 10)
line("PERDE A VOZ", 1484, 130, "#ffffff", 10)
im.save(out, quality=90, optimize=True)
