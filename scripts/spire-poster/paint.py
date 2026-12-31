"""The Spire's poster, step 3 of 3: ink lines, light, sky, climbers and paper
over the renders of model.py. Run it from the same work folder; it writes
poster.png and tower-portrait.webp (900 x 1350).
"""
import numpy as np, sys
from PIL import Image, ImageFilter
from scipy import ndimage as nd
rng=np.random.default_rng(3)
b=Image.open('beauty.png').convert('RGBA'); W,H=b.size; W2,H2=W*2,H*2
B=np.asarray(b.resize((W2,H2),Image.LANCZOS)).astype(np.float32)/255
import cv2
N=cv2.imread('normal.png',cv2.IMREAD_UNCHANGED)[...,:3].astype(np.float32)/65535*2-1
I=cv2.imread('ids.png',cv2.IMREAD_UNCHANGED)[...,:3][...,::-1].astype(np.float32)/65535
idd,dep,no=I[...,0],I[...,1],(I[...,2]>.05)&(I[...,2]<.15); rl=nd.binary_dilation((I[...,2]>.15)&(I[...,2]<.25),iterations=2); gemm=I[...,2]>.25; no=nd.binary_dilation(no,iterations=2)
k=H2/2700
def diff(a,f): 
    r=np.zeros((H2,W2),np.float32)
    for ax in(0,1):
        d=f(a,np.roll(a,1,ax)); r=np.maximum(r,d)
    r[0]=0; r[:,0]=0; return r
e_d=diff(dep,lambda a,c:np.abs(a-c))
e_i=diff(idd,lambda a,c:np.abs(a-c))
e_n=np.maximum(1-(N*np.roll(N,1,0)).sum(-1),1-(N*np.roll(N,1,1)).sum(-1))
big=(e_d>.012); mid=(e_i>1e-4)&(e_d>.0012); sm=(e_n>.55)&(e_i<1e-4)
def stroke(m,w): return np.clip(1.0-(nd.distance_transform_edt(~m)-w*k/2)/1.2,0,1)
ink=np.maximum.reduce([stroke(big,4.2),stroke(mid,2.2)*.8,stroke(sm,1.6)*.5])
a=B[...,3]; 
sil=dep>0; sil=sil&(sil.astype(int)>0); out=stroke((sil^nd.binary_erosion(sil,border_value=1))&~no,5)
ink=np.maximum(ink*(a>.3)*np.where(no,.0,1)*np.where(rl,.6,1)*np.where(nd.binary_erosion(gemm,iterations=3),.0,1),out)
rgb=B[...,:3]
# painterly grade
lum=rgb.mean(-1,keepdims=True); rgb=np.clip(lum+(rgb-lum)*1.18,0,1); rgb=np.clip((rgb-.5)*1.06+.52,0,1)
y0=(np.arange(H2)/H2)[:,None]
# light the way a painter would: warm from the left, violet shade on the right, a rim from the crystal
nl=np.clip(N[...,0]*-.62+N[...,1]*-.35+N[...,2]*.5,-1,1); nl=cv2.GaussianBlur(nl.astype(np.float32),(0,0),2*k)
em=nd.binary_dilation(rgb.max(-1)>.97,iterations=2)
lit=np.clip(nl,0,1)[...,None]; dk=np.clip(-nl+.12,0,1)[...,None]*(~em)[...,None]
rgb=np.clip(rgb*(1+lit*np.array([.30,.20,.06]))*(1-dk*np.array([.50,.52,.26]))+dk*np.array([.05,.02,.13]),0,1)
rim=np.clip(N[...,0],0,1)**3*np.clip(1-np.abs(N[...,1])*1.2,0,1); rgb=np.clip(rgb+(rim*.30)[...,None]*np.array([.62,.45,1.0]),0,1)
gid=idd[int(1196*2*k),int(520*2*k)]; gr=cv2.GaussianBlur((np.abs(idd-gid)<2e-4).astype(np.float32),(0,0),.8)[...,None]
gl=rgb.mean(-1,keepdims=True); rgb=np.clip(rgb*(1-gr)+gr*(gl*np.array([.88,1.14,.46])+np.array([.03,.06,.02])),0,1)
inkc=np.clip(rgb*.22,0,1)*.6+np.array([.13,.07,.17])*.55
# ---- sky
y,x=np.mgrid[0:H2,0:W2].astype(np.float32); v=y/H2; u=x/W2
st=[(0,'#1b1650'),(.22,'#3d2c92'),(.42,'#7f49bd'),(.58,'#d56fb0'),(.72,'#ff9f86'),(.84,'#ffc98c'),(1,'#f7a58e')]
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
sky=np.stack([np.interp(v,[s[0] for s in st],[hx(s[1])[c] for s in st]) for c in range(3)],-1).astype(np.float32)
def fbm(sx,sy,seed,o=5):
    r=np.random.default_rng(seed); t=np.zeros((H2,W2),np.float32); amp=1;tot=0
    for i in range(o):
        g=r.random((max(2,int(sy*2**i)+2),max(2,int(sx*2**i)+2))).astype(np.float32); t+=amp*cv2.resize(g,(W2,H2),interpolation=cv2.INTER_CUBIC); tot+=amp; amp*=.5
    return t/tot
# glow behind the crystal and rays
cx,cy=.5*W2,.142*H2; d=np.hypot(x-cx,(y-cy))/H2; an=np.arctan2(y-cy,x-cx)
sky+= (np.exp(-(d/.16)**2)*.55)[...,None]*hx('#d9b0ff')
ray=np.clip(np.sin(an*9+.6)*.5+np.sin(an*17+2)*.3,0,1)**1.5*np.exp(-d/.32); sky+=(ray*.28)[...,None]*hx('#e9c8ff')
for i in range(170):
    X,Y=rng.random()*W2,rng.random()**1.6*H2*.45; s=(rng.random()**3*3+.8)*k; g=np.exp(-((x[int(max(Y-12,0)):int(Y+12),int(max(X-12,0)):int(X+12)]-X)**2+(y[int(max(Y-12,0)):int(Y+12),int(max(X-12,0)):int(X+12)]-Y)**2)/(2*s*s)); sky[int(max(Y-12,0)):int(Y+12),int(max(X-12,0)):int(X+12)]+=(g*rng.uniform(.4,1))[...,None]
def over(d,c,a): return d*(1-a[...,None])+c*a[...,None]
def layer(n,haze,am):
    q=np.asarray(Image.open(n+'.png').convert('RGBA').resize((W2,H2),Image.LANCZOS)).astype(np.float32)/255; c=q[...,:3]; A=q[...,3]; hole=nd.binary_fill_holes(A>.5)&(A<.98); lb,n_=nd.label(hole)
    if n_: 
        far=nd.distance_transform_edt(~(A>.98),return_distances=False,return_indices=True); c=np.where(hole[...,None],c[far[0],far[1]],c); A=np.where(hole,1,A); q=np.dstack([c,A])
    c=c*(1-am)+haze*am; return c,q[...,3]
sky=over(sky,*layer('cl_far',sky,.45)); sky=over(sky,*layer('cl_mid',sky,.12)); sky=np.clip(sky,0,1)
tw=rgb*(1-ink[...,None])+inkc*ink[...,None]; aa=np.maximum(a,out)
img=sky*(1-aa[...,None])+tw*aa[...,None]
# light that blooms
glow=(rgb.max(-1)>.93)&(rgb.max(-1)-rgb.min(-1)>.12); br=np.clip(img*aa[...,None]-.72,0,1)*(.35+.65*glow[...,None]); 
for s,g in((8,1.0),(30,1.5)): img=1-(1-np.clip(img,0,1))*(1-np.clip(cv2.GaussianBlur(br.astype(np.float32),(0,0),s*k)*g,0,1))
# the climbers: the game's own drawings, feet on the steps
import json
F=json.load(open('feet.json')); fl=F['stair']
def near(turn,dx):
    c=[q for q in fl if abs(q[0]-turn*2*np.pi)<1.3]; return min(c,key=lambda q:abs(q[1]-dx))[1:]
def put(img,name,xy,h,rail=False,flip=False):
    s=Image.open('champ/'+name+'.png').convert('RGBA'); s=s.crop(s.getbbox()); hh=int(h*2*k*1.0); ww=int(s.width*hh/s.height); s=s.resize((ww,hh),Image.LANCZOS)
    if flip: s=s.transpose(Image.FLIP_LEFT_RIGHT)
    q=np.asarray(s).astype(np.float32)/255; bot=np.asarray(s)[int(hh*.9):,:,3]; cxx=np.where(bot.max(0)>100)[0].mean()
    X,Y=int(xy[0]*2*k-cxx),int(xy[1]*2*k-hh*.965); A=q[...,3]; reg=(slice(Y,Y+hh),slice(X,X+ww))
    if rail: A=A*(1-rl[reg])
    c=q[...,:3]*np.array([1.0,.96,.99])
    body=nd.binary_opening(q[...,3]>.9,iterations=2); e=stroke(body,3.4); e=e*(1-rl[reg]) if rail else e
    img[reg]=img[reg]*(1-e[...,None])+np.array([.2,.11,.2])*e[...,None]
    img[reg]=img[reg]*(1-A[...,None])+c*A[...,None]
put(img,'voltkit-up',F['ground'][2],116); put(img,'sunbara-right',F['ground'][3],118,flip=True)
put(img,'tidefin-up',F['ground'][4],112)
put(img,'terradon-right',near(1,400),94,True); put(img,'coilemur-right',near(2,545),84,True); put(img,'glacelle-right',near(3,492),74,True)
# haze and front clouds hide the foot of the rock
img=over(img,*layer('cl_front',img,.05))
pap=fbm(60,90,4,4)-.5; img=np.clip(img*(1+pap[...,None]*.10),0,1)
o=Image.fromarray((img*255).astype(np.uint8)); o=o.resize((900,1350),Image.LANCZOS); o.save('poster.png'); o.save('tower-portrait.webp',quality=88,method=6); print(o.size)
