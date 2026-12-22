# flash.py film…: how often any small area of the picture round the fighter flashes in one second (a flash = a swing of 10% luminance or more and back)
import json,sys
import numpy as np
from pathlib import Path
from PIL import Image
def swings(v):
    hi=lo=v[0]; d=0; out=[]
    for i,x in enumerate(v):
        hi=max(hi,x); lo=min(lo,x)
        if d>=0 and hi-x>=.1: out.append(i); d=-1; lo=x; hi=x
        elif d<=0 and x-lo>=.1: out.append(i); d=1; hi=x; lo=x
        elif d>0: lo=x
        elif d<0: hi=x
    return out
def flashes(v):
    o=swings(v); return max([sum(i<=j<i+30 for j in o) for i in o] or [0])/2
t=np.arange(90)/30
for hz in (0,1,3,5): print('self test',hz,'Hz ->',flashes(.4+.2*np.sin(2*np.pi*hz*t)))
for n in sys.argv[1:]:
    d=Path('clips')/n; at=json.loads((d/'places.json').read_text()); F=sorted((d/'frames').glob('*.png'))[14:]; a=at[60]; x,y=int(a['x']*2),int(a['y']*2); L=[]
    for f in F:
        im=np.asarray(Image.open(f).convert('RGB').crop((x-300,y-300,x+300,y+140)).resize((60,44),Image.BOX),float)/255
        L.append((np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4)@[.2126,.7152,.0722]))
    L=np.array(L); G=np.array([[flashes(L[:,i,j]) for j in range(60)] for i in range(44)])
    ys,xs=np.where(G>3); body=(abs(xs-29.5)<=8)&(ys>=18)&(ys<=34)
    print(n,'| over 3 outside the fighter:',[(int(j)*10-300,int(i)*10-300,float(G[i,j])) for i,j,b in zip(ys,xs,body) if not b][:12],'| most flashes in a second anywhere:',G.max(),'| areas over 3:',int((G>3).sum()),'of 2640',flush=True)
