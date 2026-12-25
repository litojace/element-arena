import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
S=Path("/tmp/claude-0/s/541283528308/scratchpad"); B="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; F=lambda s: ImageFont.truetype(B,s)
INK,CREAM,GOLD=(24,18,16),(255,246,226),(255,194,61)
R=[("Cổng hư không","void-in",.9,1.5,1.4),("Đại kiếm","void-win",.8,1.3,1.1),("Bình mặt trăng","gold-in",.5,1.8,1.8),("Đĩa vá vàng","gold-win",.9,1.6,1.5)]
N={"void-in":("A: Cổng bị phong ấn","B: Đền đổ nát"),"void-win":("A: Ngai kiếm","B: Nhát chém trăng khuyết"),"gold-in":("A: Cây mai vàng","B: Trăng trong bình"),"gold-win":("A: Đĩa nở hoa","B: Bộ đĩa lăn vào")}
W,H=1013,468; s=Image.new("RGB",(3*W+12,80+4*(H+50)),INK); d=ImageDraw.Draw(s)
d.text((20,20),"TRONG SẢNH (điện thoại 844×390): hôm nay, hướng A, hướng B, lúc đẹp nhất",font=F(34),fill=CREAM)
for r,(name,key,t0,ta,tb) in enumerate(R):
    for c,(v,t) in enumerate((("today",t0),("a",ta),("b",tb))):
        im=Image.open(S/f"lobby/{key}-{v}/frames/{round(t*15):04d}.jpg").convert("RGB").resize((W,H),Image.LANCZOS)
        x,y=c*(W+6),80+r*(H+50); s.paste(im,(x,y)); lab=f"{name}: hôm nay" if v=="today" else "Hướng "+N[key][c-1]
        d.text((x+W//2,y+H+32),lab,font=F(25),fill=CREAM if v=="today" else GOLD,anchor="ms")
s.save(S/"out/5-trong-sanh.webp",quality=88); print(s.size)
