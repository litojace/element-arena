"""crops.py <out.png> <width> <file> <x0,y0,x1,y1> …: crops side by side, nearest neighbour, three a row."""
import sys,glob
from PIL import Image
out,w,*r=sys.argv[1:]; w=int(w); t=[]
for f,b in zip(r[::2],r[1::2]):
    im=Image.open(sorted(glob.glob(f))[0]).convert('RGB').crop(tuple(map(int,b.split(',')))); t.append(im.resize((w,im.height*w//im.width),0))
rows=[t[i:i+3] for i in range(0,len(t),3)]; hs=[max(i.height for i in r)+10 for r in rows]
s=Image.new('RGB',(3*(w+10),sum(hs)),'white'); y=0
for r,h in zip(rows,hs):
    for k,i in enumerate(r): s.paste(i,(k*(w+10),y))
    y+=h
s.save(out)
