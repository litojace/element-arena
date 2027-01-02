"""The comic's own sound with the music under it, led as the game's places are."""
import json,sys,subprocess,wave,numpy as np
clip,out,lvl=sys.argv[1],sys.argv[2],float(sys.argv[3]); SR=44100; DEEP=[(13.67+.17,13.67+2.0)]
def dec(fn): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',fn,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float)
fx=dec(clip); m=dec('ch1-loop.wav'); n=len(fx); m=np.resize(m,(n,2)) if n>len(m) else m[:n].copy()
def phone(x):
    X=np.fft.rfft(x.mean(1)); f=np.fft.rfftfreq(len(x),1/SR); X[(f<300)|(f>9000)]=0; return np.fft.irfft(X,len(x))
h=SR//20
def loud(x):
    y=phone(x); k=len(y)//h; r=20*np.log10(np.sqrt((y[:k*h].reshape(k,h)**2).mean(1))+1e-9); return r
a=loud(fx); b=loud(m); g=10**((lvl-np.percentile(b,99))/20); m*=g
# duck 8 dB while the page sounds, from its own level: 80 ms down, 600 ms back
env=np.repeat(a,h); env=np.pad(env,(0,n-len(env)),mode='edge'); on=(env>-52).astype(float)
look=int(.08*SR); on=np.concatenate([on[look:],np.zeros(look)])
k=10; o=on[::SR//100]; s=np.zeros(len(o)); v=0
for i,t in enumerate(o): v+=(t-v)*(1-np.exp(-1/(3 if t>v else 30))); s[i]=v
d=np.interp(np.arange(n),np.arange(len(s))*(SR//100),s); gain=10**(-8*d/20)
for t0,t1 in DEEP:
    tt=np.arange(n)/SR; e=np.clip((tt-(t0-.5))/.5,0,1)*np.clip((t1+2.4-tt)/2.4,0,1); gain=gain*10**(-16*e/20)
fi=np.minimum(1,np.arange(n)/(1.5*SR))*np.minimum(1,(n-np.arange(n))/(2*SR)); m=m*(gain*fi)[:,None]
c=loud(m); hit=a>-45
print('effects loudest',round(a.max(),1),'music 99%',round(np.percentile(c,99),1),'moments',hit.sum(),'margin at them: median',round(np.median((a-c)[hit]),1),'least',round((a-c)[hit].min(),1))
x=fx+m; up=10**(-1/20)/max(np.abs(x).max(),1e-6); up=min(up,10**(14/20)); x*=up; print('raised by',round(20*np.log10(up),1),'dB for the clip')
w=wave.open('mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',clip,'-i','mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out],check=True)
