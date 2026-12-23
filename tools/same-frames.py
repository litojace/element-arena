"""same-frames.py A B [SHEET.png [move:frame ...]]: how far each frame of B is from A: pixels off by more than 24 of 255 in a channel, in %, and the mean difference. With SHEET, A, B and the difference (x4) of the frames named, or of the worst one of each move."""
import sys,glob,os
import numpy as np
from PIL import Image
a,b=sys.argv[1:3]; worst={}
for d in sorted(glob.glob(a+'/*/')):
    n=os.path.basename(d[:-1]); row=[]
    for f in sorted(glob.glob(d+'*.png')):
        g=f'{b}/{n}/{os.path.basename(f)}'
        if not os.path.exists(g): continue
        x,y=[np.asarray(Image.open(p).convert('RGB')).astype(int) for p in(f,g)]; D=abs(x-y).max(2)
        row.append(((D>24).mean()*100,D.mean(),int(os.path.basename(f)[:3])))
    if not row: print(n,'no pairs'); continue
    w=max(row); worst[n]=w[2]; print(f"{n:24} {len(row)} frames  off {np.mean([r[0] for r in row]):.3f}% (worst {w[0]:.3f}% at {w[2]})  mean diff {np.mean([r[1] for r in row]):.3f}")
if len(sys.argv)>3:
    pick=[p.rsplit(':',1) for p in sys.argv[4:]] or list(worst.items()); rows=[]
    for n,f in pick:
        x,y=[Image.open(f'{p}/{n}/{int(f):03}.png').convert('RGB') for p in(a,b)]
        D=Image.fromarray(np.clip(abs(np.asarray(x).astype(int)-np.asarray(y))*4,0,255).astype('uint8')); rows.append((x,y,D))
    W,H=rows[0][0].size; o=Image.new('RGB',(W*3,H*len(rows)))
    for r,t in enumerate(rows):
        for c,i in enumerate(t): o.paste(i,(c*W,r*H))
    o.save(sys.argv[3])
