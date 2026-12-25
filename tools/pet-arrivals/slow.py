from PIL import Image, ImageDraw
from pathlib import Path
S=Path("/tmp/claude-0/s/215315732532/scratchpad/blink"); ds=sorted(S.iterdir()); N=13
o=Image.new("RGB",(N*200,len(ds)*222)); d=ImageDraw.Draw(o)
from PIL import ImageChops
for r,p in enumerate(ds):
    fs=sorted(p.iterdir()); ims=[Image.open(f).convert("RGB").crop((84,60,350,320)).resize((200,195)) for f in fs]
    ch=[0]+[ImageChops.difference(a,b).convert("L").point(lambda v:255 if v>16 else 0).resize((1,1),Image.BOX).getpixel((0,0)) for a,b in zip(ims,ims[1:])]
    # drop frames where nothing on the stage changed
    keep=[i for i in range(len(ims)) if i==0 or ch[i]>0]
    big=next((n for n,i in enumerate(keep) if ch[i]>18),1); keep=keep[max(0,big-1):][:N]
    for c,i in enumerate(keep):
        o.paste(ims[i],(c*200,r*222+22)); d.text((c*200+4,r*222+5),(p.name.replace("pet-","")+" " if c==0 else "")+fs[i].stem.split("-")[1]+" ms",fill=(255,255,255))
o.save(S.parent/"slow.png")
