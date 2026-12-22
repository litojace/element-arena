# When each sound starts in a film's new sound (a rise of 9 dB over the last 60 ms).
import sys,numpy as np,soundfile as sf
for p in sys.argv[1:]:
    y,sr=sf.read(p); y=y.mean(1) if y.ndim>1 else y; h=int(sr/100)
    e=np.array([10*np.log10((y[i:i+h]**2).mean()+1e-8) for i in range(0,len(y)-h,h)]); out=[]
    for i in range(6,len(e)):
        if e[i]>-52 and e[i]-e[i-6:i].min()>9 and (not out or i-out[-1]>12): out.append(i)
    print(p.split('film/')[1],[round(i/100,2) for i in out])
