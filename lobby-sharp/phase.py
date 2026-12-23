from PIL import Image
import json,base64,io,numpy as np
from itertools import product
D={'ipad13':2,'ipad11':2,'promax':3,'iphone16':3,'se':2}
def shift(q,o,order=1):
  dy,dx=o; iy,ix=int(np.floor(dy)),int(np.floor(dx)); fy,fx=dy-iy,dx-ix
  R=lambda a,b: np.roll(np.roll(q,a,0),b,1)
  return (1-fy)*((1-fx)*R(iy,ix)+fx*R(iy,ix+1))+fy*((1-fx)*R(iy+1,ix)+fx*R(iy+1,ix+1))
for d,r in D.items():
  for k in('champ','pet'):
    j=json.load(open(f'pic-new/{d}-{k}.json')); c=Image.open(io.BytesIO(base64.b64decode(j['url'].split(',')[1]))).convert('RGBA'); x,y,w,h=j['b']
    A=np.asarray(c,float); g=A[...,:3].mean(2); al=A[...,3]; P=np.asarray(Image.open(f'pic-new/{d}.png').convert('RGB'),float).mean(2)
    res=[]
    H,W=g.shape; n=max(24,W//26)
    for fy in np.linspace(.2,.9,12):
      for fx in np.linspace(.2,.8,9):
        cx,cy=int(W*fx),int(H*fy); a=al[cy-n:cy+n,cx-n:cx+n]
        if a.shape!=(2*n,2*n) or a.min()<255: continue
        t=g[cy-n:cy+n,cx-n:cx+n]; 
        if t.std()<18: continue
        px,py=round(x*r+cx),round(y*r+cy); best=None
        for dx,dy in product(np.arange(-1.5,1.51,.25),repeat=2):
          q=P[py-n-3:py+n+3,px-n-3:px+n+3]
          if q.shape!=(2*n+6,2*n+6): break
          s=shift(q,(-dy,-dx),order=1)[3:-3,3:-3]; e=np.abs(s-t)[2:-2,2:-2].mean()
          if best is None or e<best[0]: best=(round(e,2),dx,dy)
        if best: res.append((round(fx,2),round(fy,2),best))
    print(d,k,'css px',round(x*r,2),round(y*r,2),round(w*r,2),round(h*r,2),'canvas',W,H,res[:7])
