"""One library avatar from the game's own cutout, with painted light: avatar.py <cutout.png> <out> ."""
import sys, numpy as np, cv2
sys.path.insert(0,'/tmp/claude-0/s/428528258689/scratchpad'); from compose_lib import paint, scale
N=768
def backdrop(inner,outer,seed=4):
    yy,xx=np.mgrid[:N,:N]/N; t=np.clip(np.hypot(xx-.5,yy-.42)/.72,0,1)[...,None]; bg=np.array(inner)*(1-t)+np.array(outer)*t
    n=np.random.default_rng(seed).normal(size=(6,6)).astype(np.float32); n=cv2.GaussianBlur(cv2.resize(n,(N,N),interpolation=cv2.INTER_CUBIC),(0,0),30); return (bg+.035*n[...,None]).clip(0,1).astype(np.float32)
src,out=sys.argv[1:3]
im=cv2.imread(src,cv2.IMREAD_UNCHANGED).astype(np.float32)/255; a=im[...,3].copy()
# the drifting flakes that touch the head's sides
H,W=a.shape; yy0,xx0=np.mgrid[:H,:W]; band=(yy0>H*.43)&(yy0<H*.572)&((((xx0-W*.5)/(W*.408))**2+((yy0-H*.45)/(H*.206))**2)>1); a[band]=0
# the body only: floating snowflakes are placed again below
n,lab,st,_=cv2.connectedComponentsWithStats((a>.8).astype('uint8')); keep=lab==1+np.argmax(st[1:,4]); keep=cv2.dilate(keep.astype('uint8'),np.ones((7,7)))>0; a=np.where(keep,a,0)
p=im[...,:3]*a[...,None]; p,a=scale(p,a,800); h,w=a.shape; x=(N-w)//2; y=52
bg=backdrop((.98,.80,.56),(.80,.44,.20))
# room below the picture's edge while painting
big=np.concatenate([bg,np.repeat(bg[-1:],400,0)]); 
halo=cv2.GaussianBlur(np.pad(a,((y,N+400-h-y),(x,N-w-x))),(0,0),26)[...,None]; big=1-(1-big)*(1-.28*halo*np.array((1,.95,.8)))
# a bolder outline, as the library's
o=np.pad(a,((y,N+400-h-y),(x,N-w-x))); thick=cv2.dilate(o,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); thick=cv2.GaussianBlur(thick,(0,0),.9)[...,None]; big=big*(1-thick)+np.array((.42,.20,.08))*thick
# the head's shadow on the chest and fins
hy=int(h*.565); yy=np.arange(h)[:,None]; c=p.copy(); xx=(np.arange(w)-w/2)/(w*.40); edge=hy+(.115*h)*(np.sqrt(np.clip(1-xx**2,0,1))-1)+h*.035; sh=1/(1+np.exp((yy-edge[None]-h*.012)/(h*.010))); sh=sh*(yy>edge[None]-h*.035); p=c*(1-.38*cv2.GaussianBlur(sh.astype(np.float32),(0,0),3)[...,None]*(1-np.array((.85,.55,.45))))
big=paint(big.astype(np.float32),p.astype(np.float32),a,(x,y),light=(-.5,-.8),key=(1,1,1),keyk=.20,shade=(.96,.80,.70),shadek=.40,rim=(1,.98,.92),rimk=.18,gr=.0,seed=3,solid=.6,ink=(.36,.16,.07),lift=.5)
r=big[:N].clip(0,1); g=r.mean(2,keepdims=True); r=(g+(r-g)*1.22).clip(0,1); r=(r+.10*(r-.5)*(1-np.abs(2*r-1))).clip(0,1)
def flake(cx,cy,s,k):
    m=np.zeros((N,N),np.float32)
    for i in range(3):
        d=np.deg2rad(60*i+90); q=np.array((np.cos(d),np.sin(d)))*s; cv2.line(m,(int(cx-q[0]),int(cy-q[1])),(int(cx+q[0]),int(cy+q[1])),1,7,cv2.LINE_AA)
    return m[...,None]*k
for f in((74,400,30,.95),(694,372,30,.95)): m=flake(*f); r=r*(1-m)+m
u=(r*255).round().astype('uint8'); cv2.imwrite(out,cv2.resize(u,(256,256),interpolation=cv2.INTER_AREA)); cv2.imwrite(out.replace('.png','-big.png'),u)
