import sys,glob,os,re,gzip
import numpy as np
from PIL import Image
# film.py A B [crops-dir]: every frame of A beside B's
A,B=sys.argv[1:3]; out=sys.argv[3] if len(sys.argv)>3 else None; per={}
for f in sorted(glob.glob(A+"/*.gz")):
  n=os.path.basename(f); W,H=map(int,re.search(r"-(\d+)x(\d+)\.gz",n).groups()); g=B+"/"+n
  if not os.path.exists(g): print("missing",g); continue
  a,b=[np.frombuffer(gzip.open(x).read(),np.uint8).reshape(H,W,4)[::-1,:,:3].astype(int) for x in(f,g)]
  d=np.abs(a-b).max(2); k="-".join(n.split("-")[:2]); p=per.setdefault(k,[0,0,0,0,0,None]); p[0]+=1; p[1]+=int((d>0).any())
  m=int((d>8).sum())
  if m>=p[2]: p[2]=m; p[5]=(n,a,b,d)
  p[3]=max(p[3],int((d>32).sum())); p[4]=max(p[4],int(d.max()))
for k,(n,df,m,m32,mx,w) in per.items():
  print(f"{k:16} {n} frames, {df} differ at all; most pixels in a frame off by >8: {m}, >32: {m32}; largest step {mx}; worst {w[0]}")
  if out:
    os.makedirs(out,exist_ok=True); _,a,b,d=w; y,x=np.unravel_index(d.argmax(),d.shape); 
    ys,xs=np.where(d>8); 
    if len(ys): y,x=int(np.median(ys)),int(np.median(xs))
    h,q=110,160; t=max(0,min(a.shape[0]-h,y-h//2)); l=max(0,min(a.shape[1]-q,x-q//2)); c=[z[t:t+h,l:l+q] for z in(a,b)]; c.append(np.repeat(np.minimum(255,d[t:t+h,l:l+q]*4)[:,:,None],3,2))
    Image.fromarray(np.hstack(c).astype(np.uint8)).resize((q*3*4,h*4),0).save(f"{out}/{k}.png")
