# Capa do E se bexigas: still limpo + título (Anton), tudo na faixa central 1080x1440.
import sys
from PIL import Image, ImageDraw, ImageFont
F = "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"
im = Image.open(sys.argv[1]).convert("RGB").resize((1080, 1920))
d = ImageDraw.Draw(im)
linhas = [("QUANTAS BEXIGAS", (255, 255, 255)), ("ME LEVANTAM?", (255, 214, 0))]
y = 1190
for txt, cor in linhas:
    s = 150
    f = ImageFont.truetype(F, s)
    while f.getlength(txt) > 960:
        s -= 4; f = ImageFont.truetype(F, s)
    d.text((540, y), txt, font=f, fill=cor, anchor="mt", stroke_width=12, stroke_fill=(0, 0, 0))
    y += int(s * 1.18)
im.save(sys.argv[2], quality=92)
print(sys.argv[2], "fim do texto em y =", y)
