# Before/after strip per den: three moments, before above, after below, labelled.
import os
from PIL import Image, ImageDraw, ImageFont
B="/tmp/claude-0/s/441780757650/scratchpad/look/before"; A="/tmp/claude-0/s/441780757650/scratchpad/look/after"
OUT="/tmp/claude-0/s/441780757650/scratchpad/strips"
NAMES={"club":"Clubhouse","locker":"Locker Room","tree":"Treehouse","dojo":"Dojo","beach":"Beach Hut","cabin":"Snow Cabin","roof":"Rooftop","space":"Space Deck"}
TIMES=["0000","02.9","07.7"]
try: font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception: font=ImageFont.load_default()
for den,name in NAMES.items():
    tiles=[]
    for t in TIMES:
        b=Image.open(f"{B}/{den}-{t}.png").convert("RGB"); a=Image.open(f"{A}/{den}-{t}.png").convert("RGB")
        w,h=b.size; s=0.5; b=b.resize((int(w*s),int(h*s))); a=a.resize((int(w*s),int(h*s)))
        tiles.append((b,a))
    tw,th=tiles[0][0].size; gap=8; lab=40
    im=Image.new("RGB",(lab+len(tiles)*(tw+gap), 34+2*(th+gap)),(24,24,28)); d=ImageDraw.Draw(im)
    d.text((lab,6),f"{name}: before (main) on top, after (this PR) below, at 0 s, 2.9 s, 7.7 s",fill=(240,234,213),font=font)
    for i,(b,a) in enumerate(tiles):
        x=lab+i*(tw+gap); im.paste(b,(x,34)); im.paste(a,(x,34+th+gap))
    d.text((6,34+th//2),"B",fill=(240,234,213),font=font); d.text((6,34+th+gap+th//2),"A",fill=(240,234,213),font=font)
    im.save(f"{OUT}/den-{den}-before-after.png", optimize=True)
    print(den, im.size)
