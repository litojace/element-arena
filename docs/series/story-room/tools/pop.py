"""Finds soft flat patches (shadows) that switch on or off from one picture to the next in calm surroundings. pop.py clip [half]"""
import sys,subprocess,numpy as np
from scipy import ndimage as nd
f=sys.argv[1]; half='half' in sys.argv
vf=('crop=540:960:540:0,' if half else '')+'scale=540:960'
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',vf,'-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,960,540).astype(np.int16)
seen=[]
for t in range(2,len(a)-2):
  s=a[t]-a[t-1]
  if np.abs(s).mean()>14: continue
  for sign in (1,-1):
    m=(sign*s>12)&(np.abs(a[t-1]-a[t-2])<9)&(np.abs(a[t+1]-a[t])<9)
    m[:300]=0
    m=nd.binary_opening(m,np.ones((3,5)))
    l,k=nd.label(m)
    for i,q in enumerate(nd.find_objects(l)):
      own=l[q]==i+1;ar=int(own.sum());h=q[0].stop-q[0].start;w=q[1].stop-q[1].start
      if ar<45 or w<1.6*h or ar<.45*w*h: continue
      r=(slice(max(0,q[0].start-10),q[0].stop+10),slice(max(0,q[1].start-10),q[1].stop+10))
      ring=l[r]!=i+1; mv=np.abs(s[r][ring]).mean(); con=np.abs(s[q][own]).mean()
      seen.append((con/(mv+1),t,q[1].start,q[0].start,w,h,ar,con,mv,'off' if sign>0 else 'on'))
keep=[]
for o in sorted(seen,reverse=True):
  if any(abs(o[1]-p[1])<6 and abs(o[2]-p[2])<40 and abs(o[3]-p[3])<40 for p in keep): continue
  keep.append(o)
print(f,len(a),'pictures;',len(keep),'finds')
for q,t,x,y,w,h,ar,con,mv,s in keep[:10]: print(f'  {t/30:.2f}s for 1 at {x},{y} {w}x{h} area {ar} {s} contrast {con:.0f} around {mv:.1f} score {q:.1f}')
