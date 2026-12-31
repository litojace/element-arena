"""Finds what exists in ONE picture of a film only, while nothing moves near it.

python3 one_picture.py film.mp4 [from s] [to s]     needs numpy and ffmpeg
A line: second, strength (0-255), how many 12 px cells, where at 1080x1920.
Found two pictures of a shut eye turned to a squint in episode 2, shot 39.
It cannot judge a place where something else moves: look at those by eye.
About 0.35 s of time for each second of film; run parts side by side.
"""
import subprocess,sys,numpy as np
from collections import deque
film=sys.argv[1];a=float(sys.argv[2]) if len(sys.argv)>2 else 0.0;b=float(sys.argv[3]) if len(sys.argv)>3 else 1e5;W,H=360,640;K=4
p=subprocess.Popen(["ffmpeg","-v","error","-ss",str(max(0,a-0.1)),"-t",str(b-a+0.3),"-i",film,"-vf",f"scale={W}:{H}:flags=area","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
def pool(m): return m.reshape(H//K,K,W//K,K).mean((1,3),dtype=np.float32)
def df(x,y): return np.abs(x-y).max(2)
def dil(m,r=5):
    o=m.copy()
    for d in range(1,r+1):
        o[d:]=np.maximum(o[d:],m[:-d]);o[:-d]=np.maximum(o[:-d],m[d:])
    m=o.copy()
    for d in range(1,r+1):
        o[:,d:]=np.maximum(o[:,d:],m[:,:-d]);o[:,:-d]=np.maximum(o[:,:-d],m[:,d:])
    return o
q=deque(maxlen=7);i=round(max(0,a-0.1)*30)
while True:
    d=p.stdout.read(W*H*3)
    if len(d)<W*H*3:break
    q.append(np.frombuffer(d,np.uint8).reshape(H,W,3).astype(np.int16))
    if len(q)==7:
        f=list(q);s=pool(np.minimum(df(f[2],f[3]),df(f[3],f[4])))-1.5*dil(np.maximum(np.maximum(pool(df(f[2],f[4])),pool(df(f[0],f[2]))),pool(df(f[4],f[6]))))
        m=s.max()
        if m>3:
            y,x=np.unravel_index(s.argmax(),s.shape);print(f"{(i-3)/30:.3f} {m:.0f} n={(s>3).sum()} x={x*12} y={y*12}")
    i+=1
