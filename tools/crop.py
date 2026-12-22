import sys
from PIL import Image
# out scale  file:x,y,w,h ...
out,sc=sys.argv[1],int(sys.argv[2]); ims=[]
for a in sys.argv[3:]:
    f,b=a.rsplit(':',1); x,y,w,h=map(int,b.split(','))
    ims.append(Image.open(f).convert('RGB').crop((x,y,x+w,y+h)).resize((w*sc,h*sc),Image.NEAREST))
W=sum(i.width+8 for i in ims); H=max(i.height for i in ims)
o=Image.new('RGB',(W,H),'magenta'); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+8
o.save(out)
