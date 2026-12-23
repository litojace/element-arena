"""Before/after sheets of the pages whose picture changed, a line under each figure."""
import glob,os,shutil
from PIL import Image,ImageDraw,ImageFont,ImageChops
S='/tmp/claude-0/s/602880262297/scratchpad/'; D=S+'pics/feet/'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
O='opening roof field captain edge back-again dome bridge nest morning evening'.split()
pg=[]
for o in O: pg+=sorted(os.path.basename(p)[:-12] for p in glob.glob(f'{S}set-en/ch4.{o}-[0-9][0-9]-*-667x375.png'))
num={p:i+1 for i,p in enumerate(pg)}; assert len(pg)==68
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20); W=900
def cell(p,t):
    i=Image.open(p).convert('RGB') if os.path.exists(p) else Image.new('RGB',(W,340),'#ddd')
    i=i.resize((W,int(i.height*W/i.width)),Image.LANCZOS)
    o=Image.new('RGB',(W,i.height+30),'white'); o.paste(i,(0,30)); ImageDraw.Draw(o).text((6,4),t,font=F,fill='black'); return o
def changed(p):
    a,b=(f'{S}{d}/{p}-667.png' for d in ('feet-before','feet'))
    if not os.path.exists(b): print('no picture now:',p); return False
    if not os.path.exists(a): return True
    A,B=[Image.open(x).convert('RGB').resize((600,240)) for x in (a,b)]
    return ImageChops.difference(A,B).convert('L').point(lambda v:255 if v>40 else 0).histogram()[255]>900
ch=[p for p in pg if changed(p)]; print(len(ch),[num[p] for p in ch])
for size in (667,852,1280):
    for k in range(0,len(ch),6):
        rows=[(cell(f'{S}feet-before/{p}-{size}.png',f'{num[p]}. {p[4:]}: before'),cell(f'{S}feet/{p}-{size}.png',f'{num[p]}. now')) for p in ch[k:k+6]]
        h=[max(a.height,b.height)+8 for a,b in rows]; o=Image.new('RGB',(2*W+8,sum(h)),'white'); y=0
        for (a,b),x in zip(rows,h): o.paste(a,(0,y)); o.paste(b,(W+8,y)); y+=x
        o.save(f'{D}before-after-{size}-{k//6+1}.jpg',quality=86)
