import numpy as np, sys
from PIL import Image, ImageFilter
from scipy import ndimage as nd
rng=np.random.default_rng(3)
b=Image.open('beauty.png').convert('RGBA'); W,H=b.size; W2,H2=W*2,H*2
B=np.asarray(b.resize((W2,H2),Image.LANCZOS)).astype(np.float32)/255
import cv2
N=cv2.imread('normal.png',cv2.IMREAD_UNCHANGED)[...,:3].astype(np.float32)/65535*2-1
I=cv2.imread('ids.png',cv2.IMREAD_UNCHANGED)[...,:3][...,::-1].astype(np.float32)/65535
idd,dep,no=I[...,0],I[...,1],(I[...,2]>.05)&(I[...,2]<.15); rl=nd.binary_dilation((I[...,2]>.15),iterations=2); no=nd.binary_dilation(no,iterations=2)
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
ink=np.maximum(ink*(a>.3)*np.where(no,.0,1),out)
rgb=B[...,:3]
# painterly grade
lum=rgb.mean(-1,keepdims=True); rgb=np.clip(lum+(rgb-lum)*1.18,0,1); rgb=np.clip((rgb-.5)*1.06+.52,0,1)
inkc=np.clip(rgb*.22,0,1)*.6+np.array([.13,.07,.17])*.55
# ---- sky
y,x=np.mgrid[0:H2,0:W2].astype(np.float32); v=y/H2; u=x/W2
st=[(0,'#2b2270'),(.25,'#5a3fb0'),(.45,'#a566cf'),(.62,'#f08fb4'),(.75,'#ffc48f'),(1,'#ffd9a8')]
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
sky=np.stack([np.interp(v,[s[0] for s in st],[hx(s[1])[c] for s in st]) for c in range(3)],-1).astype(np.float32)
def fbm(sx,sy,seed,o=5):
    r=np.random.default_rng(seed); t=np.zeros((H2,W2),np.float32); amp=1;tot=0
    for i in range(o):
        g=r.random((max(2,int(sy*2**i)+2),max(2,int(sx*2**i)+2))).astype(np.float32); t+=amp*cv2.resize(g,(W2,H2),interpolation=cv2.INTER_CUBIC); tot+=amp; amp*=.5
    return t/tot
# glow behind the crystal and rays
cx,cy=.5*W2,.1*H2; d=np.hypot(x-cx,(y-cy))/H2; an=np.arctan2(y-cy,x-cx)
sky+= (np.exp(-(d/.16)**2)*.55)[...,None]*hx('#d9b0ff')
ray=np.clip(np.sin(an*9+.6)*.5+np.sin(an*17+2)*.3,0,1)**1.5*np.exp(-d/.32); sky+=(ray*.28)[...,None]*hx('#e9c8ff')
for i in range(170):
    X,Y=rng.random()*W2,rng.random()**1.6*H2*.45; s=(rng.random()**3*3+.8)*k; g=np.exp(-((x[int(max(Y-12,0)):int(Y+12),int(max(X-12,0)):int(X+12)]-X)**2+(y[int(max(Y-12,0)):int(Y+12),int(max(X-12,0)):int(X+12)]-Y)**2)/(2*s*s)); sky[int(max(Y-12,0)):int(Y+12),int(max(X-12,0)):int(X+12)]+=(g*rng.uniform(.4,1))[...,None]
# cotton clouds: banks of round puffs, lit from the upper left
def bank(cxs,base,size,col,sh,seed,alpha=1):
    r=np.random.default_rng(seed); h=np.full((H2,W2),-1e9,np.float32)
    for c0,wd in cxs:
        for i in range(int(wd*150)):
            t=r.normal()*.38; X=(c0+t*wd)*W2; R=size*H2*(1-abs(t)*.7)*r.uniform(.22,.62)*(1.25 if i%9==0 else 1); Y=base*H2-r.random()*size*H2*1.2*max(0,1-abs(t)*1.5)
            if R<4: continue
            x0,x1,y0,y1=[int(q) for q in(max(X-R,0),min(X+R,W2),max(Y-R,0),min(Y+R,H2))]
            if x1<=x0 or y1<=y0: continue
            q=R*R-(x[y0:y1,x0:x1]-X)**2-(y[y0:y1,x0:x1]-Y)**2; z=np.where(q>0,np.sqrt(np.maximum(q,0))+r.random()*R*.3,-1e9); h[y0:y1,x0:x1]=np.maximum(h[y0:y1,x0:x1],z)
    m=h>-1e8; hh=np.where(m,h,0); hs=cv2.GaussianBlur(hh,(0,0),5*k); gy,gx=np.gradient(hs); nz=1/np.sqrt(gx**2+gy**2+1); l=np.clip((gx*.42+gy*.62)*nz+.62*nz,0,1)**.9
    c=hx(sh)*(1-l[...,None])+hx(col)*l[...,None]; fade=np.clip((base*H2+size*H2*.5-y)/(size*H2*.8),0,1)
    al=nd.gaussian_filter(m.astype(np.float32),1.3*k)*fade*alpha; ed=stroke(m^nd.binary_erosion(m),2.4)*.0
    c=c*(1-ed[...,None])+hx(sh)*.62*ed[...,None]; return c,al
def over(d,c,a): return d*(1-a[...,None])+c*a[...,None]
sky=over(sky,*bank([(.02,.5),(.98,.45)],.47,.05,'#f3c4ef','#8a63c4',5,.75))
sky=over(sky,*bank([(.12,.6),(.9,.6)],.66,.075,'#ffe3e0','#c584cf',8,.95))
sky=over(sky,*bank([(0,.7),(.5,.8),(1,.7)],.86,.1,'#fff2e6','#d79ad0',11,1))
sky=np.clip(sky,0,1)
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
    s=Image.open('../champ/'+name+'.png').convert('RGBA'); s=s.crop(s.getbbox()); hh=int(h*2*k*1.0); ww=int(s.width*hh/s.height); s=s.resize((ww,hh),Image.LANCZOS)
    if flip: s=s.transpose(Image.FLIP_LEFT_RIGHT)
    q=np.asarray(s).astype(np.float32)/255; bot=np.asarray(s)[int(hh*.9):,:,3]; cxx=np.where(bot.max(0)>100)[0].mean()
    X,Y=int(xy[0]*2*k-cxx),int(xy[1]*2*k-hh*.965); A=q[...,3]; reg=(slice(Y,Y+hh),slice(X,X+ww))
    if rail: A=A*(1-rl[reg])
    c=q[...,:3]*np.array([1.0,.96,.99])
    body=nd.binary_opening(q[...,3]>.9,iterations=2); e=stroke(body,3.4); e=e*(1-rl[reg]) if rail else e
    img[reg]=img[reg]*(1-e[...,None])+np.array([.2,.11,.2])*e[...,None]
    img[reg]=img[reg]*(1-A[...,None])+c*A[...,None]
put(img,'voltkit-up',F['ground'][2],116); put(img,'sunbara-right',F['ground'][3],118,flip=True)
put(img,'tidefin-up',(450,1158),112)
put(img,'terradon-right',near(1,400),94,True); put(img,'coilemur-right',near(2,470),84,True); put(img,'glacelle-right',near(3,492),74,True)
# haze and front clouds hide the foot of the rock
img=over(img,*bank([(-.02,.45),(1.02,.45),(.5,.9)],1.02,.055,'#fff3ee','#cf9bd6',21,1))
pap=fbm(60,90,4,4)-.5; img=np.clip(img*(1+pap[...,None]*.10),0,1)
o=Image.fromarray((img*255).astype(np.uint8)); o=o.resize((900,1350),Image.LANCZOS); o.save('poster.png'); print(o.size)
