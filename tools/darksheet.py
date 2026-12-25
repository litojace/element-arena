import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
S=Path("/tmp/claude-0/s/541283528308/scratchpad"); B="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; F=lambda s: ImageFont.truetype(B,s)
INK,CREAM,GOLD=(24,18,16),(255,246,226),(255,194,61)
R=[("Cổng · Tidefin Moontide","void-in","A: Cổng bị phong ấn","B: Đền đổ nát",1.5,1.4),("Đại kiếm · Cindrake Sunforged","void-win","A: Ngai kiếm","B: Nhát chém trăng khuyết",1.3,1.1),("Bình · Tidefin Goldmend","gold-in","A: Cây mai vàng","B: Trăng trong bình",1.8,1.8),("Đĩa · Lumoth Goldmend","gold-win","A: Đĩa nở hoa","B: Bộ đĩa lăn vào",1.6,1.5)]
W,H=1000,640; s=Image.new("RGB",(2*W+6,80+4*(H+50)),INK); d=ImageDraw.Draw(s)
d.text((20,20),"TRÊN SÂN TỐI, bốn skin khác: hướng A và hướng B lúc đẹp nhất",font=F(34),fill=CREAM)
for r,(skin,key,a,b,ta,tb) in enumerate(R):
    for c,(v,n,t) in enumerate((("a",a,ta),("b",b,tb))):
        f=S/f"dark/{key}-{v}"; i=round((.3+t)*30); at=json.loads((f/"places.json").read_text())[i]; im=Image.open(f/f"frames/{i:04d}.jpg").convert("RGB")
        h,u,dn=(250,250,70) if key.endswith("in") and "win" not in key else (330,330,92)
        x,y=at["x"]*2,at["y"]*2; x0=max(0,min(im.width-2*h,round(x-h))); y0=max(0,min(im.height-u-dn,round(y-u)))
        im=im.crop((x0,y0,x0+2*h,y0+u+dn)).resize((W,H),Image.LANCZOS); X,Y=c*(W+6),80+r*(H+50); s.paste(im,(X,Y))
        d.text((X+W//2,Y+H+32),f"{skin} · Hướng {n}",font=F(25),fill=GOLD,anchor="ms")
s.save(S/"out/6-san-toi.webp",quality=88); print(s.size)
