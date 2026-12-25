import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root=Path(sys.argv[1]); place=sys.argv[2]; out=sys.argv[3]
P=[("pet-quillpup-cometking","Comet King"),("pet-sproutling-aurora","Aurora Bloom"),("pet-shellkin-leviathan","Ancient Leviathan"),("pet-sproutling-worldseed","World Seed"),("pet-quillpup-voidhowler","Void Howler"),("pet-shellkin-nebula","Nebula Shell")]
F=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",18)
at=[0,3,6,9,12,15,19,24,29]; C=300
im=Image.new("RGB",(C*len(at)+4*(len(at)-1),(C+30)*6+30),(28,26,34)); d=ImageDraw.Draw(im)
d.text((8,4),f"{place.upper()}, main 634ff27b6 (joined with #1748), High, 844x390. Seconds after its parts take over.",fill=(255,246,226),font=F)
for r,(id,name) in enumerate(P):
    y=30+r*(C+30)
    for c,i in enumerate(at):
        x=c*(C+4); d.text((x+6,y+4),(name+"  " if c==0 else "")+f"{i/20:.2f} s",fill=(255,194,61) if c==0 else (255,246,226),font=F)
        im.paste(Image.open(root/place/id/f"{i:03d}.png").convert("RGB").resize((C,C),Image.LANCZOS),(x,y+28))
im.save(out,quality=88); print(im.size)
