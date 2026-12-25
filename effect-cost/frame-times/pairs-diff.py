"""pairs-diff.py DIR: pairs.spec.ts's stills, the picture against the drawing in the same frame: how many pixels differ by over 8, 32
and 64 of 255, the mean step over the pixels that differ at all, and whether drawing it again gives the same frame."""
import glob,gzip,sys,re,numpy as np
def load(p):
    W,H=map(int,re.search(r"_(\d+)x(\d+)\.gz",p).groups()); return np.frombuffer(gzip.open(p).read(),np.uint8).reshape(H,W,4)[::-1,:,:3].astype(np.int16)
for p in sorted(glob.glob(sys.argv[1]+"/*_picture_*")):
    a,b,c=(load(p.replace("_picture_",f"_{k}_")) for k in("drawn","picture","again")); D=np.abs(a-b).max(2); M=D>0
    print(*p.split("/")[-1].split("_")[:3],f"over 8: {(D>8).sum()} over 32: {(D>32).sum()} over 64: {(D>64).sum()} mean step {D[M].mean() if M.any() else 0:.1f} bias {(b-a)[M].mean() if M.any() else 0:+.1f} most {D.max()} again {'same' if (a==c).all() else np.abs(a-c).max()}")
