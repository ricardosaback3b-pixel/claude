import sys
from PIL import Image, ImageDraw, ImageFont
sys.argv=[None]; 
exec(open('compose.py').read().split('# ------------------------------------------------------------ legendas')[0])
im=Image.open('/tmp/fr/f01290.jpg').convert('RGBA')
ov=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(ov)
for y in range(0,700): d.line([(0,y+240),(1080,y+240)],fill=(20,16,30,int(150*(1-y/700))))
im.alpha_composite(ov)
paste(im,text_img('O SEGREDO',150,sh=12),540,420)
paste(im,text_img('DA MURALHA',150,fill=YEL,sh=12),540,590)
paste(im,tag_img(['colada com arroz?'],size=70,arrow=False),540,770)
im.convert('RGB').save('../capa.jpg',quality=92); print('ok')
