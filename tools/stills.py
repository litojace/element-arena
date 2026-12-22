import sys,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
# stills.py out up name:film:t …  (battle size on the left, 3x on the right)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22); C=Path('clips'); out=sys.argv[1]; rows=[]
for a in sys.argv[2:]:
    name,film,t=a.split(':'); d=C/film; fr=sorted((d/'frames').glob('*.png')); i=min(len(fr)-1,round((.5+float(t))*30)); at=json.loads((d/'places.json').read_text())[i]
    im=Image.open(fr[i]).convert('RGB'); x,y=at['x']*2,at['y']*2
    def crop(w,h,k,up):
        l=max(0,min(im.width-w,int(x-w/2))); tp=max(0,min(im.height-h,int(y-h*up))); return im.crop((l,tp,l+w,tp+h)).resize((int(w*k),int(h*k)),Image.LANCZOS)
    small=crop(1100,780,.5,.6); big=crop(440,280,1.5,.66)
    r=Image.new('RGB',(550+8+big.width,max(390,big.height)+34),(24,18,16)); r.paste(small,(0,34)); r.paste(big,(558,34)); dr=ImageDraw.Draw(r); dr.text((8,5),name+'  battle size (1x)',font=F,fill=(255,246,226)); dr.text((566,5),'enlarged (3x)',font=F,fill=(255,194,61)); rows.append(r)
s=Image.new('RGB',(rows[0].width*2+8,(rows[0].height+8)*-(-len(rows)//2)))
for k,r in enumerate(rows): s.paste(r,((k%2)*(r.width+8),(k//2)*(r.height+8)))
s.save(out,quality=90); print(s.size)
