import sys,glob,numpy as np,soundfile as sf
for p in sorted(glob.glob(sys.argv[1])):
    y,sr=sf.read(p); P=np.abs(np.fft.rfft(y))**2; f=np.fft.rfftfreq(len(y),1/sr); s=lambda a,b:P[(f>=a)&(f<b)].sum()/P.sum()*100
    n=int(.1*sr); e=[10*np.log10((y[i:i+n]**2).mean()+1e-9) for i in range(0,len(y)-n//2,n)]
    print(f"{p.split('/')[-1][:-4]:22}{len(y)/sr:5.2f}s <300 {s(0,300):3.0f}% 300-3k {s(300,3000):3.0f}% >3k {s(3000,2e4):3.0f}% mid {np.sum(P*f)/P.sum():5.0f} Hz |",' '.join(f'{v:.0f}' for v in e))
