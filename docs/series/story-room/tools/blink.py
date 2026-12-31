"""Finds small things that exist for only 1-6 pictures while what is around them is calm.
Use: blink.py clip [half] ; prints time, pictures, box (540x960), contrast against the movement around it."""
import sys,subprocess,numpy as np
from scipy import ndimage as nd
f=sys.argv[1]; half='half' in sys.argv
vf=('crop=540:960:540:0,' if half else '')+'scale=540:960'
raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',vf,'-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.uint8).reshape(-1,960,540).astype(np.int16)
out=[]
for n in range(1,7):
  for t in range(1,len(a)-n):
    b,c=a[t-1],a[t+n]
    if np.abs(b-c).mean()>20: continue
    d=np.abs(a[t:t+n]-(b+c)/2).min(0)
    m=nd.binary_opening((d>18)&(np.abs(b-c)<18),np.ones((3,3)))
    l,k=nd.label(m)
    for i,s in enumerate(nd.find_objects(l)):
      own=l[s]==i+1; ar=int(own.sum())
      if ar<30: continue
      y0,x0=max(0,s[0].start-14),max(0,s[1].start-14)
      r=(slice(y0,s[0].stop+14),slice(x0,s[1].stop+14))
      ring=l[r]!=i+1; 
      move=max(np.abs(a[u]-a[u-1])[r][ring].mean() for u in range(t,t+n+1))
      con=d[s][own].mean()
      out.append((con/(move+1),t,n,s[1].start,s[0].start,s[1].stop-s[1].start,s[0].stop-s[0].start,ar,con,move))
seen=[]
for o in sorted(out,reverse=True):
  if o[0]<3: break
  if any(abs(o[1]-p[1])<8 and abs(o[3]-p[3])<40 and abs(o[4]-p[4])<40 for p in seen): continue
  seen.append(o)
print(f,len(a),'pictures;',len(seen),'finds')
for q,t,n,x,y,w,h,ar,con,mv in seen[:18]: print(f'  {t/30:.2f}s for {n} at {x},{y} {w}x{h} area {ar} contrast {con:.0f} around {mv:.1f} score {q:.1f}')
