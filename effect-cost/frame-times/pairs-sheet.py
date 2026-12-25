"""pairs-sheet.py DIR OUT COURT MOVE BOX(w,h) FRAME...: rows of drawn | picture | difference x4, cut round where they differ, at 3x
(nearest pixel), with the real-size pair on the left."""
import glob,gzip,sys,re,numpy as np
from PIL import Image,ImageDraw
d,out,court,move=sys.argv[1:5]; w,h=map(int,sys.argv[5].split(",")); rows=[]
def load(p):
    W,H=map(int,re.search(r"_(\d+)x(\d+)\.gz",p).groups()); return np.frombuffer(gzip.open(p).read(),np.uint8).reshape(H,W,4)[::-1,:,:3]
for f in map(int,sys.argv[6:]):
    a,b=(load(glob.glob(f"{d}/{court}_{move}_{f:03d}_{k}_*")[0]) for k in("drawn","picture")); D=np.abs(a.astype(int)-b).max(2)
    # The w x h window that holds the most of the difference.
    c=np.pad(D.astype(np.int64).cumsum(0).cumsum(1),((1,0),(1,0))); s=c[h:,w:]-c[:-h,w:]-c[h:,:-w]+c[:-h,:-w]; y,x=np.unravel_index(s.argmax(),s.shape)
    cut=lambda i:Image.fromarray(i[y:y+h,x:x+w].copy()); big=lambda i:cut(i).resize((w*3,h*3),Image.NEAREST)
    row=Image.new("RGB",(w+9*w+40,3*h+22),"white"); row.paste(cut(a),(0,20)); row.paste(cut(b),(0,30+h))
    for i,im in enumerate((a,b,np.repeat(np.minimum(255,D*4)[:,:,None],3,2).astype(np.uint8))): row.paste(big(im),(w+10+i*(3*w+10),20))
    ImageDraw.Draw(row).text((4,4),f"{d.split('/')[-1]} {court} {move} frame {f}: real size (top drawn, bottom picture) | drawn 3x | picture 3x | difference x4",fill="black"); rows.append(row)
S=Image.new("RGB",(rows[0].width,sum(r.height for r in rows)),"white"); y=0
for r in rows: S.paste(r,(0,y)); y+=r.height
S.save(out)
