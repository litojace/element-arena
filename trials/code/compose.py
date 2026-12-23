"""Set the game's cutouts into a painting: shaped light, rim light, brush grain, contact shadow."""
import numpy as np, cv2, sys
S='/tmp/claude-0/s/428528258689/scratchpad/'
def load(n): 
    a=cv2.imread(S+'cut/'+n,cv2.IMREAD_UNCHANGED).astype(np.float32)/255; return a[...,:3]*a[...,3:],a[...,3]  # premultiplied BGR
def scale(p,a,h,flip=False,top=None):
    ys=np.nonzero(a.max(1)>.03)[0]; xs=np.nonzero(a.max(0)>.03)[0]; p=p[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; a=a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
    k=h/a.shape[0]; sz=(round(a.shape[1]*k),round(h)); it=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC
    p,a=cv2.resize(p,sz,interpolation=it),cv2.resize(a,sz,interpolation=it); 
    if flip:p,a=p[:,::-1],a[:,::-1]
    return p.clip(0,1),a.clip(0,1)
def turn(p,a,deg):
    h,w=a.shape; c=np.hypot(h,w); M=cv2.getRotationMatrix2D((w/2,h/2),deg,1); M[:,2]+=(c-w)/2,(c-h)/2; s=(int(c),int(c))
    return cv2.warpAffine(p,M,s,flags=cv2.INTER_CUBIC).clip(0,1),cv2.warpAffine(a,M,s,flags=cv2.INTER_CUBIC).clip(0,1)
def grain(shape,seed,ang=28):
    """Short soft strokes, like the painting's canvas."""
    n=np.random.default_rng(seed).normal(size=shape).astype(np.float32); k=np.zeros((15,15),np.float32)
    d=np.deg2rad(ang); cv2.line(k,(int(7-6*np.cos(d)),int(7+6*np.sin(d))),(int(7+6*np.cos(d)),int(7-6*np.sin(d))),1,1); g=cv2.filter2D(n,-1,k/k.sum()); g=cv2.GaussianBlur(g,(0,0),.6); return g/g.std()
def paint(bg,p,a,at,light=(.5,-.8),key=(1,1,1),keyk=.25,shade=(.6,.5,.45),shadek=.35,rim=None,rimk=.8,tint=None,tintk=.12,gr=.03,seed=1,solid=.6,ink=(.30,.16,.16),lift=.55,inner=None,innerk=0):
    h,w=a.shape; x,y=at; c=np.where(a[...,None]>.01,p/np.maximum(a[...,None],.01),0)
    # daub: colors settle into small strokes
    q=cv2.bilateralFilter(c.astype(np.float32),7,.10,4); c=.35*c+.65*q
    hard=(a>solid).astype('uint8'); d=cv2.distanceTransform(hard,cv2.DIST_L2,5); R=.16*h; z=np.sqrt(np.clip(1-(1-np.minimum(d/R,1))**2,0,1)); z=cv2.GaussianBlur(z,(0,0),h*.012)
    gy,gx=np.gradient(z*R); l=np.array(light)/np.hypot(*light); lam=(-(gx*l[0]+gy*l[1])); lam=np.clip(lam/1.2,-1,1)
    up=np.clip(lam,0,1)[...,None]; dn=np.clip(-lam,0,1)[...,None]
    c=c*(1-shadek*dn*(1-np.array(shade))) ; c=1-(1-c)*(1-keyk*up*np.array(key))
    if tint is not None: c=c*(1-tintk)+np.array(tint)*tintk*(.35+.65*c.mean(2,keepdims=True)*2).clip(0,1)
    if rim is not None:
        edge=np.exp(-(d/ (h*.011))**2)*hard; e=(edge*np.clip(lam*1.5+.15,0,1))[...,None]; e=cv2.GaussianBlur(e,(0,0),.8)[...,None]; c=1-(1-c)*(1-rimk*e*np.array(rim))
    if inner is not None:
        yy,xx=np.mgrid[:h,:w]; m=np.exp(-(((xx/w-inner[0])/.26)**2+((yy/h-inner[1])/.26)**2))[...,None]*(hard[...,None]); c=1-(1-c)*(1-innerk*m*np.array((.10,.45,.95)))
    lum=c.mean(2,keepdims=True); k=lift*np.clip(1-lum/.20,0,1); c=c*(1-k)+np.array(ink)*k  # ink takes the scene's color
    g=grain((h,w),seed,20+40*np.sin(seed)); mid=(4*lum*(1-lum)).clip(0,1); c=c*(1+gr*cv2.GaussianBlur(g,(0,0),1.1)[...,None]*2*mid); c=c.clip(0,1)
    r=bg[y:y+h,x:x+w]; bg[y:y+h,x:x+w]=r*(1-a[...,None])+c*a[...,None]; return bg
def shadow(bg,cx,cy,rx,ry,col,k,blur):
    m=np.zeros(bg.shape[:2],np.float32); cv2.ellipse(m,(int(cx),int(cy)),(int(rx),int(ry)),0,0,360,1,-1,cv2.LINE_AA); m=cv2.GaussianBlur(m,(0,0),blur)[...,None]*k; return bg*(1-m*(1-np.array(col)))
def glow(bg,cx,cy,r,col,k): 
    yy,xx=np.mgrid[:bg.shape[0],:bg.shape[1]]; m=np.exp(-(((xx-cx)**2+(yy-cy)**2)/r**2))[...,None]*k; return 1-(1-bg)*(1-m*np.array(col))
def ledge(bg):
    """The rock's snow again, where the old creatures sat: a soft crest from edge to edge."""
    xs=np.arange(150,745); top=np.interp(xs,(150,200,260,400,520,640,700,744),(617,630,636,641,639,644,650,657))+1.5*np.sin(xs/17)+np.sin(xs/7.3)
    m=np.zeros(bg.shape[:2],np.float32)
    for x,t in zip(xs,top): m[int(t):676,x]=1
    fade=np.zeros(bg.shape[:2],np.float32); fade[:,175:718]=1; fade=cv2.GaussianBlur(fade,(0,0),9)
    m=cv2.GaussianBlur(m,(0,0),1.1); low=np.ones(bg.shape[0],np.float32); low[655:676]=np.linspace(1,0,21); low[676:]=0; m*=low[:,None]*fade
    snow=bg.copy(); snow[600:690,150:745]=bg[735:825,720:1315]
    ref=np.array((.93,.68,.60)); s=snow[600:690,150:745]; s=s/s.mean((0,1))*np.array((.86,.55,.47))
    yy=np.arange(600,690)[:,None]; lit=np.exp(-np.clip(yy-top[None],0,99)/9.)[...,None]; s=s*(1-lit*.55)+ref*lit*.55; snow[600:690,150:745]=s
    # specks the fill left in the haze
    bg=bg.copy()
    for cx,cy,r,dx,dy in((415,365,24,-2,-40),(597,285,16,-34,6),(585,288,14,-34,10)): 
        k=np.zeros(bg.shape[:2],np.float32); cv2.circle(k,(cx,cy),r-6,1,-1); k=cv2.GaussianBlur(k,(0,0),4)[...,None]; bg=bg*(1-k)+np.roll(bg,(-dy,-dx),(0,1))*k
    y0,y1,x0,x1=310,600,215,560; h=bg[y0:y1,x0:x1]; sm=cv2.GaussianBlur(cv2.medianBlur(h.astype(np.float32),5),(0,0),3); odd=cv2.dilate((np.abs(h-sm).max(2)>.10).astype(np.float32),np.ones((9,9))); odd=cv2.GaussianBlur(odd,(0,0),2)[...,None]; bg=bg.copy(); bg[y0:y1,x0:x1]=h*(1-odd)+sm*odd
    return bg*(1-m[...,None])+snow.clip(0,1)*m[...,None]
def aurora():
    bg=cv2.imread(S+'cut/plate-au.png').astype(np.float32)/255
    bg=ledge(bg); green=(.72,.98,.55)
    kw=dict(light=(.55,-.8),key=(.95,.85,.6),keyk=.10,shade=(.62,.38,.40),shadek=.40,rim=green,rimk=.9,tint=(.70,.36,.32),tintk=.16,ink=(.34,.16,.17),gr=.02)
    p,a=scale(*load('halcyra-0.png'),418); x,y=188,246
    bg=shadow(bg,x+a.shape[1]/2-6,y+410,98,13,(.50,.30,.27),.95,7); bg=paint(bg,p,a,(x,y),seed=2,**kw)
    p,a=scale(*load('auralynx-0.png'),424); x,y=424,238
    bg=shadow(bg,x+a.shape[1]/2,y+412,98,13,(.50,.30,.27),.95,7); bg=paint(bg,p,a,(x,y),seed=3,**kw)
    # a little snow over their toes
    src=ledge(cv2.imread(S+'cut/plate-au.png').astype(np.float32)/255)
    m=np.zeros(bg.shape[:2],np.float32)
    for cx,y0 in((188+a.shape[1]*0+118,668),(424+a.shape[1]/2,667)):
        xs=np.arange(int(cx-120),int(cx+120)); t=y0+3*np.sin(xs/13)+2*np.sin(xs/5+cx)
        for xx,yy in zip(xs,t): m[int(yy)-4:int(yy)+7,xx]=1
    m=cv2.GaussianBlur(m,(0,0),2.2)[...,None]; return bg*(1-m)+(src*.94+.06)*m
def lumiwick():
    bg=cv2.imread(S+'cut/plate-em.png').astype(np.float32)/255
    p,a=load('lw.png'); H,W=a.shape
    # the stand's floor shadow goes; the tassel (saturated red) stays
    c=p/np.maximum(a[...,None],.01); sat=c.max(2)-c.min(2); low=np.arange(H)[:,None]>770; kill=low&(sat<.25)&(a<.75); a=np.where(kill,0,a); p=np.where(kill[...,None],0,p)
    # its other ribbon, drawn behind in the game's 3/4 view, stays as the game has it
    # its outline has the rig's own pixels: round their steps off
    c=p/np.maximum(a[...,None],.01); core=a>.6; near=cv2.dilate((~core).astype('uint8'),np.ones((9,9)))[...,None]; b=cv2.GaussianBlur(a,(0,0),2.2); sm=np.clip((b-.28)/.44,0,1); sm=np.where((a>.02)&(a<.6)&(cv2.GaussianBlur(core.astype(np.float32),(0,0),4)<.04),a,sm)
    fc=cv2.GaussianBlur(p,(0,0),2.2)/np.maximum(b[...,None],.02); c=np.where(near>0,fc*.75+c*.25*(a[...,None]>.5)+fc*.25*(a[...,None]<=.5),c); a=sm.astype(np.float32); p=(c*a[...,None]).astype(np.float32)
    p,a=scale(p,a,690); p,a=turn(p,a,-9)
    ys=np.nonzero(a.max(1)>.05)[0]; xs=np.nonzero(a.max(0)>.05)[0]; p=p[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; a=a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
    x,y=245,78; h,w=a.shape; print('lumiwick',w,h)
    bg=glow(bg,x+w*.62,y+h*.55,430,(.10,.42,.95),.30); bg=glow(bg,x+w*.58,1024*.80,330,(.05,.30,.80),.16)
    bg=paint(bg,p,a,(x,y),light=(-.35,.8),key=(.25,.65,1),keyk=.10,shade=(.30,.32,.72),shadek=.42,rim=(.30,.62,1),rimk=.5,tint=(.08,.28,.85),tintk=.10,gr=.012,seed=5,solid=.8,ink=(.06,.12,.36),lift=.6,inner=(.56,.62),innerk=.42)
    return bg
for n in sys.argv[1:]:
    o={'aurora':aurora,'lumiwick':lumiwick}[n](); cv2.imwrite(S+f'cut/trial-{n}.png',(o.clip(0,1)*255).round().astype('uint8')); cv2.imwrite(S+f'look/trial-{n}.png',cv2.resize((o.clip(0,1)*255).astype('uint8'),(1200,800),interpolation=cv2.INTER_AREA))
