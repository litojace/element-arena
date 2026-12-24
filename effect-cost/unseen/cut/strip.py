import glob,gzip,re,sys,numpy as np
from PIL import Image,ImageDraw
S="/tmp/claude-0/s/880914153974/scratchpad/cut/"
def load(l,t,f):
    p=glob.glob(S+f"film-{t}-{l}/cindrake-ult-{f:03d}-*.gz")[0]; W,H=map(int,re.search(r"-(\d+)x(\d+)\.gz",p).groups())
    return np.frombuffer(gzip.open(p).read(),np.uint8).reshape(H,W,4)[::-1,:,:3]
for l in("high","low"):
    fs=sorted(int(re.search(r"ult-(\d+)",p)[1]) for p in glob.glob(S+f"film-repo-{l}/*"))
    last=load(l,"repo",fs[-1]).astype(int)
    print(l,[(f,int((np.abs(load(l,"repo",f).astype(int)-last).max(2)>12).sum())) for f in fs[::3]])
for l in("high","low"):
    fs=list(range(90,142,3)); last=load(l,"repo",240).astype(int); m=np.zeros(last.shape[:2],int)
    for f in(99,108,120): m+=(np.abs(load(l,"repo",f).astype(int)-last).max(2)>14)
    ys,xs=np.nonzero(m>=2); x0,x1=np.percentile(xs,[1,99]).astype(int);y0,y1=np.percentile(ys,[1,99]).astype(int); pad=12; x0=max(0,x0-pad);y0=max(0,y0-pad);x1+=pad;y1+=pad
    w,h=x1-x0,y1-y0; z=max(1,round(330/w)); print(l,"crop",w,h,"zoom",z); cols=6; cw,ch=w*z+4,h*z+4; rows=-(-len(fs)//cols)
    im=Image.new("RGB",(cols*cw,rows*(2*ch+16)),"white"); dr=ImageDraw.Draw(im)
    for i,f in enumerate(fs):
        X=(i%cols)*cw; Y=(i//cols)*(2*ch+16); dr.text((X+2,Y+2),f"{(f-90)/30:.1f} s after the pillar: before / after",fill="black")
        for j,t in enumerate(("joined","repo")): im.paste(Image.fromarray(load(l,t,f)[y0:y1,x0:x1]).resize((w*z,h*z),0),(X,Y+16+j*ch))
    im.save(S+f"fade-{l}.png"); print(im.size)
