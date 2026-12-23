"""look.py <out> <run> <comics...>: every page of these comics, panel area only, 3 a row."""
import sys,glob,re
from PIL import Image
out,run,*cs=sys.argv[1:]
P=[p for c in cs for p in sorted(glob.glob(f'h3/all/{c}/{run}-*.png'),key=lambda p:int(re.search(r'x\d+-(\d+)-',p)[1]))]
W=480; ims=[]
for p in P:
    i=Image.open(p).convert('RGB'); i=i.crop((0,int(i.height*.14),i.width,int(i.height*.86))); ims.append(i.resize((W,i.height*W//i.width)))
h=max(i.height for i in ims)+4; s=Image.new('RGB',(4*(W+4),-(-len(ims)//4)*h),'white')
for n,i in enumerate(ims): s.paste(i,((n%4)*(W+4),(n//4)*h))
s.save(out); print(out,len(ims),s.size)
