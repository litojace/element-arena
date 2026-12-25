"""sheet.py OUT.webp TITLE ROW...: ROW = "label|film dir|t,t,t|note"; a scene's moments, one direction a row, all at one scale."""
import sys, json, textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
B="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; R="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
INK,CREAM,GOLD=(24,18,16),(255,246,226),(255,194,61)
F=lambda p,s: ImageFont.truetype(p,s)
import os
h0,u0,d0=map(int,os.environ.get('CROP','245,250,60').split(',')); K=float(os.environ.get('K','1.6'))
HALF,UP,DN,LEFT,GAP=round(h0*K),round(u0*K),round(d0*K),470,6
out,title,rows=sys.argv[1],sys.argv[2],[r.split("|") for r in sys.argv[3:]]
n=len(rows[0][2].split(",")); W=LEFT+n*(2*HALF+GAP); H=90+len(rows)*(UP+DN+GAP)
s=Image.new("RGB",(W,H),INK); d=ImageDraw.Draw(s); d.text((24,22),title,font=F(B,38),fill=CREAM)
for r,(label,film,ts,note) in enumerate(rows):
    y0=90+r*(UP+DN+GAP); film=Path(film)
    at=json.loads((film/"places.json").read_text()); fr=sorted((film/"frames").glob("*.jpg"))
    d.multiline_text((24,y0+24),"\n".join(textwrap.wrap(label,17)),font=F(B,34),fill=GOLD if "Hướng" in label else CREAM,spacing=8)
    k=len(textwrap.wrap(label,17)); d.multiline_text((24,y0+36+k*46),"\n".join(textwrap.wrap(note,28)),font=F(R,25),fill=CREAM,spacing=7)
    for c,t in enumerate(map(float,ts.split(","))):
        i=min(len(fr)-1,round((.3+t)*30)); a=at[i]; x,y=a["x"]*2,a["y"]*2
        im=Image.open(fr[i]).convert("RGB"); 
        x0=max(0,min(im.width-2*h0,round(x-h0))); y1=max(0,min(im.height-u0-d0,round(y-u0)))
        im=im.crop((x0,y1,x0+2*h0,y1+u0+d0)).resize((2*HALF,UP+DN),Image.LANCZOS); s.paste(im,(LEFT+c*(2*HALF+GAP),y0))
        d.text((LEFT+c*(2*HALF+GAP)+12,y0+10),f"{t:.1f} giây".replace(".",","),font=F(B,22),fill=CREAM,stroke_width=3,stroke_fill=INK)
s.save(out,quality=90); print(out,s.size)
