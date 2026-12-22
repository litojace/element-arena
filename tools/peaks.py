import sys,glob,numpy as np,soundfile as sf
from scipy.signal import find_peaks
for p in sys.argv[1:]:
    y,sr=sf.read(p); y=y.mean(1) if y.ndim>1 else y
    on=np.argmax(np.abs(y)>.1*np.abs(y).max()); z=y[on+int(.03*sr):on+int(.5*sr)]
    P=20*np.log10(np.abs(np.fft.rfft(z*np.hanning(len(z)),1<<17))+1e-9); f=np.fft.rfftfreq(1<<17,1/sr)
    k,_=find_peaks(P,height=P.max()-22,distance=int(40/(f[1])))
    e=[int(round(10*np.log10((y[i:i+int(.1*sr)]**2).mean()+1e-9))) for i in range(0,min(len(y),int(1.5*sr)),int(.1*sr))]
    print(p.split('/')[-1],round(len(y)/sr,2),'on',round(on/sr,3),[(int(f[i]),int(P[i]-P.max())) for i in sorted(k,key=lambda i:-P[i])[:7]],e)
