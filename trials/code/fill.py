"""PatchMatch fill: paints over a masked region with the picture's own patches."""
import numpy as np, cv2
P=3  # patch radius
def nnf_fill(img, mask, src_ok, iters=4, em=4, seed=0, nnf=None):
    rng=np.random.default_rng(seed); h,w=mask.shape
    k=2*P+1
    # source centres: patch fully outside the mask, and allowed
    ok=cv2.erode((~mask & src_ok).astype('uint8'),np.ones((k,k)),borderValue=0).astype(bool)
    ok[:P]=ok[-P:]=False; ok[:,:P]=ok[:,-P:]=False
    sy,sx=np.nonzero(ok)
    tgt=cv2.dilate(mask.astype('uint8'),np.ones((k,k))).astype(bool); tgt[:P]=tgt[-P:]=False; tgt[:,:P]=tgt[:,-P:]=False
    ty,tx=np.nonzero(tgt); n=len(ty)
    oy,ox=np.mgrid[-P:P+1,-P:P+1]; oy=oy.ravel(); ox=ox.ravel()
    if nnf is None:
        r=rng.integers(0,len(sy),n); ny,nx=sy[r].copy(),sx[r].copy()
    else:
        ny=np.clip(nnf[0][ty//2,tx//2]*2+ty%2,P,h-P-1); nx=np.clip(nnf[1][ty//2,tx//2]*2+tx%2,P,w-P-1)
        bad=~ok[ny,nx]; r=rng.integers(0,len(sy),bad.sum()); ny[bad]=sy[r]; nx[bad]=sx[r]
    idx=np.full((h,w),-1); idx[ty,tx]=np.arange(n)
    cur=img.astype(np.float32).copy()
    def cost(cy,cx,sel):
        a=cur[(ty[sel,None]+oy),(tx[sel,None]+ox)]; b=cur[(cy[:,None]+oy),(cx[:,None]+ox)]
        d=((a-b)**2).sum((1,2))
        return d+ 0.02*((cy-ty[sel])**2*2.0+(cx-tx[sel])**2*.3)  # stay at the same height: sky stays sky
    allsel=np.arange(n)
    for e in range(em):
        c=cost(ny,nx,allsel)
        for it in range(iters):
            for dy,dx in((-1,0),(0,-1),(1,0),(0,1)):
                nb=idx[np.clip(ty+dy,0,h-1),np.clip(tx+dx,0,w-1)]; s=nb>=0
                cy=np.where(s,ny[nb]-dy,ny); cx=np.where(s,nx[nb]-dx,nx)
                g=(cy>=P)&(cy<h-P)&(cx>=P)&(cx<w-P); cy=np.where(g,cy,ny); cx=np.where(g,cx,nx); g&=ok[cy,cx]
                sel=np.nonzero(g&s)[0]; q=cost(cy[sel],cx[sel],sel); b=q<c[sel]; m=sel[b]; ny[m]=cy[m]; nx[m]=cx[m]; c[m]=q[b]
            R=max(h,w)
            while R>1:
                cy=np.clip(ny+rng.integers(-R,R+1,n),P,h-P-1); cx=np.clip(nx+rng.integers(-R,R+1,n),P,w-P-1)
                sel=np.nonzero(ok[cy,cx])[0]; q=cost(cy[sel],cx[sel],sel); b=q<c[sel]; m=sel[b]; ny[m]=cy[m]; nx[m]=cx[m]; c[m]=q[b]
                R//=3
        acc=np.zeros((h,w,3),np.float32); wt=np.zeros((h,w),np.float32)
        ww=np.exp(-c/(2*(np.percentile(c,75)+1)))+1e-4
        for yy,xx in zip(oy,ox):
            np.add.at(acc,(ty+yy,tx+xx),cur[ny+yy,nx+xx]*ww[:,None]); np.add.at(wt,(ty+yy,tx+xx),ww)
        cur[mask]=(acc/np.maximum(wt,1e-6)[...,None])[mask]
    f=(np.zeros((h,w),int),np.zeros((h,w),int)); f[0][:]=np.mgrid[:h,:w][0]; f[1][:]=np.mgrid[:h,:w][1]; f[0][ty,tx]=ny; f[1][ty,tx]=nx
    return cur,f
def fill(img,mask,src_ok,levels=5):
    pyr=[(img.astype(np.float32),mask,src_ok)]
    for _ in range(levels-1):
        i,m,s=pyr[-1]; mf=m.astype(np.float32); hh,ww=(m.shape[0]//2)*2,(m.shape[1]//2)*2
        i,m,s=i[:hh,:ww],m[:hh,:ww],s[:hh,:ww]; k=(~m).astype(np.float32)
        num=cv2.resize(i*k[...,None],(ww//2,hh//2),interpolation=cv2.INTER_AREA); den=cv2.resize(k,(ww//2,hh//2),interpolation=cv2.INTER_AREA)
        pyr.append((num/np.maximum(den,1e-3)[...,None],den<.5,cv2.resize(s.astype('uint8'),(ww//2,hh//2),interpolation=cv2.INTER_NEAREST).astype(bool)))
    f=None; prev=None
    for l in range(levels-1,-1,-1):
        i,m,s=pyr[l]; i=i.copy()
        if prev is None: i=cv2.inpaint(np.clip(i,0,255).astype('uint8'),m.astype('uint8'),5,cv2.INPAINT_TELEA).astype(np.float32)
        else:
            up=cv2.resize(prev,(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC); i[m]=up[m]
        if f is not None:
            f=tuple(cv2.resize(a.astype(np.float32),((m.shape[1]+1)//2,(m.shape[0]+1)//2),interpolation=cv2.INTER_NEAREST).astype(int) for a in f)
        prev,f=nnf_fill(i,m,s,iters=3 if l<2 else 5,em=2 if l==0 else 4,seed=l,nnf=f)
    return np.clip(prev,0,255).astype('uint8')
