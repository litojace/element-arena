import sys,json
from pathlib import Path
from PIL import Image,ImageDraw
# strip.py out film x0 x1 up down cols scale t0 t1 [step]  (window round the fighter, film px)
o,f,x0,x1,up,dn,cols,sc,t0,t1=sys.argv[1:11]; step=float(sys.argv[11]) if len(sys.argv)>11 else .2
f=Path('/tmp/claude-0/s/215315732532/scratchpad/clips')/f; at=json.loads((f/'places.json').read_text()); x0,x1,up,dn,cols=map(int,(x0,x1,up,dn,cols)); sc=float(sc)
fr=sorted((f/'frames').glob('*.png')); t=float(t0); ims=[]
while t<=float(t1)+1e-6:
    i=min(len(fr)-1,round((.5+t)*30)); a=at[i]; im=Image.open(fr[i]).convert('RGB').crop((int(a['x']*2+x0),int(a['y']*2-up),int(a['x']*2+x1),int(a['y']*2+dn))); im=im.resize((int(im.width*sc),int(im.height*sc)),Image.LANCZOS); ImageDraw.Draw(im).text((4,4),f'{t:.2f}',fill='red'); ims.append(im); t+=step
w,h=ims[0].size; rows=-(-len(ims)//cols); s=Image.new('RGB',(cols*(w+4),rows*(h+4)))
for k,im in enumerate(ims): s.paste(im,((k%cols)*(w+4),(k//cols)*(h+4)))
s.save(o,quality=88); print(s.size)
