"""How much each page's picture changed since the pages at 3b5c8aa36b (28773d1bb), the figures' breathing blurred away."""
import io,subprocess,glob,os,sys
from PIL import Image,ImageChops,ImageFilter
import numpy as np
P='/tmp/claude-0/s/602880262297/scratchpad/pics/'; R='3b5c8aa36b'
for l in sys.argv[1:]:
    out=[]
    for f in sorted(glob.glob(f'{P}pages-{l}/667x375/*.webp')):
        n=os.path.relpath(f,P)
        try: o=Image.open(io.BytesIO(subprocess.check_output(['git','-C',P,'show',f'{R}:{n}'],stderr=subprocess.DEVNULL))).convert('RGB')
        except Exception: out.append((999,n)); continue
        a=Image.open(f).convert('RGB').filter(ImageFilter.GaussianBlur(3)); o=o.filter(ImageFilter.GaussianBlur(3))
        d=np.asarray(ImageChops.difference(a,o)).max(axis=2); m=d>40; ys,xs=np.where(m)
        out.append((int(m.sum()),os.path.basename(f)[:-5],(xs.min(),ys.min(),xs.max(),ys.max()) if len(xs) else ''))
    print(l,[ (o[1],o[0],tuple(int(v) for v in o[2]) if o[2] else '') for o in sorted(out,key=lambda o:-o[0]) if o[0]>150])
