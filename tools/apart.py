import sys, glob, numpy as np, soundfile as sf
from scipy.signal import stft
def feat(p, n):
    y, sr = sf.read(p); y = y[:int(n*sr)]
    f,t,z = stft(y, sr, nperseg=1024, noverlap=768)
    e = np.geomspace(250, 9000, 25)
    b = np.array([np.sqrt((np.abs(z[(f>=a)&(f<c)])**2).sum(0)+1e-12) for a,c in zip(e,e[1:])])
    b = 20*np.log10(b+1e-5); b = np.maximum(b, b.max()-45); k = np.linspace(0,b.shape[1]-1,60).astype(int)
    b = b[:,k]; return (b-b.mean()).ravel()
for boss in sys.argv[2:]:
    ps = sorted(glob.glob(f"{sys.argv[1]}/{boss}-*-warn.wav")); print(boss)
    for n in (0.4, 0.8):
        r=[]
        for i,a in enumerate(ps):
            for b in ps[i+1:]:
                x,y=feat(a,n),feat(b,n); r.append((x@y/np.linalg.norm(x)/np.linalg.norm(y), a.split('/')[-1][:-9]+' / '+b.split('/')[-1][:-9]))
        print(' ',n,[f"{v:.2f} {k}" for v,k in sorted(r)[::-1][:4]])
