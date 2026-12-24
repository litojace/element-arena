"""pair-sheet.py NOW CUT OUT.png "TITLE" FRAME...: a film's frames before and after a cut (film.spec.ts, folders NOW and
CUT), at battle size side by side, and under each pair the part that changed most at 3x."""
import glob,gzip,re,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont
now,cut,out,title,frames=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5:]
F=lambda s:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",s)
def read(folder,name):
    f,=glob.glob(f"{folder}/{name}-*x*.gz"); W,H=map(int,re.search(r"-(\d+)x(\d+)\.gz",f).groups())
    return np.frombuffer(gzip.open(f).read(),np.uint8).reshape(H,W,4)[::-1,:,:3]
rows=[]
for n in frames:
    a,b=read(now,n),read(cut,n); d=np.abs(a.astype(int)-b).max(2); H,W=d.shape; h,w=150,W//3
    s=np.pad(d.clip(0,60),((1,0),(1,0))).cumsum(0).cumsum(1); q=s[h:,w:]-s[:-h,w:]-s[h:,:-w]+s[:-h,:-w]; y,x=np.unravel_index(q.argmax(),q.shape)
    big=[Image.fromarray(i[y:y+h,x:x+w]).resize((w*3,h*3),0) for i in(a,b)]; row=Image.new("RGB",(W*2+12,H+h*3+70),"white"); p=ImageDraw.Draw(row)
    for i,(im,z,t) in enumerate(zip((a,b),big,("now","with the cut"))):
        X=i*(W+12); p.text((X+6,4),f"{n}, {t}, battle size at Low",fill="black",font=F(20)); row.paste(Image.fromarray(im),(X,32)); p.text((X+6,H+38),f"{t}, 3x",fill="black",font=F(20)); row.paste(z,(X,H+66))
    rows.append(row)
sheet=Image.new("RGB",(rows[0].width,46+sum(r.height+8 for r in rows)),"white"); ImageDraw.Draw(sheet).text((6,8),title,fill="black",font=F(26)); y=46
for r in rows: sheet.paste(r,(0,y)); y+=r.height+8
sheet.save(out)
