import sys
from PIL import Image
# zoom.py out file:x,y,w,h ... 3x nearest, 3 across
out=sys.argv[1]; t=[]
for a in sys.argv[2:]:
    f,b=a.rsplit(':',1); x,y,w,h=map(int,b.split(','))
    t.append(Image.open(f).convert('RGB').crop((x,y,x+w,y+h)).resize((w*3,h*3),Image.NEAREST))
W=max(i.width for i in t);H=max(i.height for i in t);c=2
s=Image.new('RGB',(c*(W+12),((len(t)+c-1)//c)*(H+12)),'red')
for k,i in enumerate(t): s.paste(i,((k%c)*(W+12),(k//c)*(H+12)))
s.save(out)
