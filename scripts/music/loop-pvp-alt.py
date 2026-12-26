import wave,numpy as np
# Alternate PvP song: 101 bars at 146 BPM. It opens on the band's pickup; the three count-in ticks before it move to the end, over the last note's tail.
r=44100
f=wave.open('src.wav'); x=np.frombuffer(f.readframes(f.getnframes()),'<i2').reshape(-1,2)/32768.
bar=4*60/146; s=int(6.405*r); L=int(round(101*bar*r))
g=10**(-3.3/20); y=x[s:s+L].copy()
tail=x[s+L:int(174.6*r)].copy(); tail*=np.linspace(1,0,len(tail))[:,None]**2; y[:len(tail)]+=tail
a=int(5.385*r); t=x[a:s].copy(); n=int(.005*r); t[:n]*=np.linspace(0,1,n)[:,None]; t[-n:]*=np.linspace(1,0,n)[:,None]; y[-len(t):]+=t
y*=g
print('len',L/r,'joint',abs(y[0]-y[-1]).max(),'peak',abs(y).max())
def wr(n,z):
    o=wave.open(n,'wb'); o.setparams((2,2,r,0,'NONE','')); o.writeframes((np.clip(z,-1,1)*32767).round().astype('<i2').tobytes()); o.close()
wr('loop.wav',y); wr('joint.wav',np.concatenate([y[-18*r:],y[:18*r]]))
z=np.concatenate([y[-3*r:],y[:3*r]]); h=2205; e=(10*np.log10((z**2).mean(1)[:len(z)//h*h].reshape(-1,h).mean(1)+1e-9)).round().astype(int)
print(e.reshape(-1,20))
