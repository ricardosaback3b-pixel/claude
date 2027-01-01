# capa do E se meia-noite: still limpo (EseMeiaCapa) + título (Anton branco com contorno, última palavra amarela), tudo na faixa central 1080x1440
import sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB").resize((1080, 1920))
d = ImageDraw.Draw(im)
F = ImageFont.truetype("/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf", 150)
linhas = [("SOME À", "#ffffff"), ("MEIA-NOITE", "#ffd400")]
y = 1130
for txt, cor in linhas:
    w = d.textlength(txt, font=F)
    d.text(((1080 - w) / 2, y), txt, font=F, fill=cor, stroke_width=14, stroke_fill="#000000")
    y += 168
im.save(out, quality=92)
print(out, y)
