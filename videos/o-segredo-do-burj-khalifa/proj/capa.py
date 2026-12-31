import sys
from PIL import Image, ImageDraw
src = sys.argv[1]
sys.argv = [None]
exec(open('compose_teo.py').read().split('\nVO = json.load')[0])
im = Image.open(src).convert('RGBA').resize((1080, 1920), Image.BICUBIC)
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
for y in range(0, 640): d.line([(0, y + 250), (1080, y + 250)], fill=(20, 16, 30, int(150 * (1 - y / 640))))
im.alpha_composite(ov)
paste(im, text_img('O SEGREDO DO', 120), 540, 420)
paste(im, text_img('BURJ KHALIFA', 140, fill=YEL), 540, 580)
im.convert('RGB').save('../capa.jpg', quality=92); print('ok')
