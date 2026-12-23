from PIL import Image
import json,base64,io,sys,numpy as np
D={'ipad13':2,'ipad11':2,'promax':3,'iphone16':3,'se':2}
def L(a): return np.abs(4*a[1:-1,1:-1]-a[:-2,1:-1]-a[2:,1:-1]-a[1:-1,:-2]-a[1:-1,2:]).mean()
for v in sys.argv[1:]:
  for d,r in D.items():
    out=[]
    for k in('champ','pet'):
      j=json.load(open(f'{v}/{d}-{k}.json')); c=Image.open(io.BytesIO(base64.b64decode(j['url'].split(',')[1]))).convert('RGBA'); x,y,w,h=j['b']; s=min(w/c.width,h/c.height)*r
      ox=(x*r+(w*r-c.width*s)/2); oy=(y*r+(h*r-c.height*s)/2)
      # opaque block in the middle of the face
      if k=='champ': u=c.width/650; bx=[(325-20)*u,(265+235)*u-20*u,(325+20)*u,(265+235)*u+20*u]
      else: u=c.width/100; bx=[42*u,52*u,58*u,66*u]
      bx=[round(b) for b in bx]; own=c.crop(bx); a=np.asarray(own.convert('L'),float)
      page=Image.open(f'{v}/{d}.png').convert('RGB'); pb=[round(ox+bx[0]*s),round(oy+bx[1]*s),round(ox+bx[2]*s),round(oy+bx[3]*s)]
      p=np.asarray(page.crop(pb).convert('L'),float)
      out.append(f"{k}: canvas {L(a):.2f} screen {L(p):.2f} kept {L(p)/L(a):.2f} scale {s:.4f} offset {ox%1:.2f},{oy%1:.2f}")
    print(v,d,' | '.join(out))
