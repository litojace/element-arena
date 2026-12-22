# zoom.py out scale film:t …  crops round the fighter, nearest-neighbour
import sys,json
from pathlib import Path
from PIL import Image,ImageDraw
o,k,*N=sys.argv[1:]; k=float(k); ims=[]
for a in N:
    n,t=a.split(':'); d=Path('clips')/n; fr=sorted((d/'frames').glob('*.png')); i=round((.5+float(t))*30); at=json.loads((d/'places.json').read_text())[i]
    x,y=int(at['x']*2),int(at['y']*2); im=Image.open(fr[i]).convert('RGB').crop((x-150,y-130,x+150,y+70)); im=im.resize((int(im.width*k),int(im.height*k)),Image.NEAREST); ImageDraw.Draw(im).text((4,4),a,fill='red'); ims.append(im)
w,h=ims[0].size; c=2; r=-(-len(ims)//c); s=Image.new('RGB',(c*(w+6),r*(h+6)))
for j,im in enumerate(ims): s.paste(im,((j%c)*(w+6),(j//c)*(h+6)))
s.save(o,quality=90); print(s.size)
