"""clip.py match|lobby FILMS OUT.mp4: today, A, B and a Legendary side by side, silent, each scene twice."""
import sys, json, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from concurrent.futures import ProcessPoolExecutor
kind, films, out = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
B="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; F=lambda s: ImageFont.truetype(B,s)
INK,CREAM,GOLD=(24,18,16),(255,246,226),(255,194,61)
SC=[("CỔNG HƯ KHÔNG · Void Knight ra sân","void-in",("A: Cổng bị phong ấn","B: Đền đổ nát"),("Legendary Sun Dynasty","sun-dynasty-in")),
 ("ĐẠI KIẾM · Void Knight chiến thắng","void-win",("A: Ngai kiếm","B: Nhát chém trăng khuyết"),("Legendary Hồn Việt","hon-viet-win")),
 ("BÌNH MẶT TRĂNG · Goldmend ra sân","gold-in",("A: Cây mai vàng","B: Trăng trong bình"),("Legendary Hồn Việt","hon-viet-in")),
 ("ĐĨA VÁ VÀNG · Goldmend chiến thắng","gold-win",("A: Đĩa nở hoa","B: Bộ đĩa lăn vào"),("Legendary Sun Dynasty","sun-dynasty-win"))]
if kind=="match": PW,PH,COLS,FPS=640,430,2,30
else: PW,PH,COLS,FPS=960,444,1,15
def cell(film,i):
    fr=sorted((films/film/"frames").glob("*.jpg")); i=min(i,len(fr)-1); im=Image.open(fr[i]).convert("RGB")
    if kind=="lobby": return im.resize((PW,PH),Image.LANCZOS)
    a=json.loads((films/film/"places.json").read_text())[i]; x,y=a["x"]*2,a["y"]*2
    h,u,d=(250,266,70) if film.endswith(("-in","-in-a","-in-b","-in-today")) else (315,335,88)
    if h==250: d=round(500*PH/PW)-u
    else: d=round(630*PH/PW)-u
    x0=max(0,min(im.width-2*h,round(x-h))); y0=max(0,min(im.height-u-d,round(y-u)))
    return im.crop((x0,y0,x0+2*h,y0+u+d)).resize((PW,PH),Image.LANCZOS)
def page(job):
    n,(title,key,(a,b),(ln,lf)),i=job
    cells=[("Hôm nay",f"{key}-today"),(f"Hướng {a}",f"{key}-a"),(f"Hướng {b}",f"{key}-b"),(ln,lf)] if kind=="match" else [(f"Hướng {a}",f"{key}-a"),(f"Hướng {b}",f"{key}-b")]
    rows=-(-len(cells)//COLS); W=COLS*PW+(COLS-1)*6; G=6 if kind=='match' else 40; H=52+rows*(PH+G); W+=W%2; H+=H%2
    s=Image.new("RGB",(W,H),INK); d=ImageDraw.Draw(s); d.text((16,10),title,font=F(26),fill=CREAM)
    for k,(name,film) in enumerate(cells):
        x,y=(k%COLS)*(PW+6),52+(k//COLS)*(PH+G); s.paste(cell(film,i),(x,y))
        tx=(x+14,y+10) if kind=="match" else (x+PW//2,y+PH+29)
        d.text(tx,name,font=F(22),fill=GOLD if "Hướng" in name else CREAM,stroke_width=4,stroke_fill=INK,anchor="la" if kind=="match" else "ms")
    s.save(TMP/f"{n:05d}.png",compress_level=1)
TMP=Path(out).with_suffix(".frames"); TMP.mkdir(exist_ok=True)
for f in TMP.glob("*.png"): f.unlink()
jobs=[]; L=100 if kind=="match" else 48
for sc in SC:
    for _ in range(2):
        for i in range(L): jobs.append((len(jobs),sc,i))
if __name__=="__main__":
    with ProcessPoolExecutor(4) as ex: list(ex.map(page,jobs,chunksize=16))
    subprocess.run(["ffmpeg","-y","-loglevel","error","-framerate",str(FPS),"-i",str(TMP/"%05d.png"),"-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","20","-r","30","-movflags","+faststart",out],check=True)
    print(out,len(jobs)/FPS,"s")
