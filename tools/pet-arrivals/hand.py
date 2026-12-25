from PIL import Image, ImageDraw, ImageChops
from pathlib import Path
S=Path("/tmp/claude-0/s/215315732532/scratchpad/blink")
# pet's middle on the stage: how much bright, saturated ink is there
def ink(m):
    c=m.crop((60,60,140,190)).convert("HSV"); px=list(c.getdata()); return sum(1 for h,s,v in px if v>110)
ds=sorted(S.iterdir()); N=13
o=Image.new("RGB",(N*200,len(ds)*222)); d=ImageDraw.Draw(o)
for r,p in enumerate(ds):
    fs=sorted(p.iterdir()); ims=[Image.open(f).convert("RGB").crop((84,60,350,320)).resize((200,195)) for f in fs]
    k=[ink(m) for m in ims]; low=min(range(len(k)),key=k.__getitem__); 
    dif=[0]+[ImageChops.difference(a.crop((40,60,160,195)),b.crop((40,60,160,195))).convert("L").resize((1,1),Image.BOX).getpixel((0,0)) for a,b in zip(ims,ims[1:])]
    sw=next(i for i in range(1,len(ims)) if dif[i]>12)
    h=max(range(sw+1,min(sw+40,len(ims))),key=dif.__getitem__)
    print(p.name,"least ink",k[low],"at",fs[low].stem,"| usual",sorted(k)[len(k)//2],"| swap",fs[sw].stem,"| handover",fs[h].stem,"diff",dif[h])
    for c,i in enumerate(range(max(0,sw-2),max(0,sw-2)+N)):
        o.paste(ims[i],(c*200,r*222+22)); d.text((c*200+4,r*222+5),(p.name[9:]+" " if c==0 else "")+fs[i].stem.split("-")[1]+" ms",fill=(255,255,255))
o.save(S.parent/"blink.png")
