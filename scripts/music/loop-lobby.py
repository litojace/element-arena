import numpy as np, wave
f=wave.open('src.wav'); r=44100; x=np.frombuffer(f.readframes(f.getnframes()),'<i2').reshape(-1,2)/32768.
bar=16*0.14285986; s=int(.030*r); L=int(round(75*bar*r)); y=x[s:s+L].copy()*10**(-3.4/20); raw=y.copy()
T=np.arange(L)/r; end=L/r
# the outro eases off over its last two bars, its own tail rounds it off
g=np.ones(L); a=end-2*bar; i=T>a; g[i]=10**(-4*np.clip((T[i]-a)/(bar*1.3),0,1)/20)
# the intro comes in over two beats
fi=2*bar/4; j=T<fi; g[j]*=10**(-9*(np.cos(np.pi*T[j]/fi)+1)/2/20)
y*=g[:,None]
# a soft room on the last two bars, ringing over the joint into the first bar
send=raw*np.clip((T-(end-2*bar))/bar,0,1)[:,None]
send=send[-int(3*bar*r):]; n=int(3.2*r); t=np.arange(n)/r; rng=np.random.default_rng(7)
ir=rng.standard_normal((n,2))*(10**(-3*t/2.6))[:,None]*np.clip(t/.03,0,1)[:,None]
F=np.fft.rfft(ir,axis=0); q=np.fft.rfftfreq(n,1/r); F*=((q>180)/(1+(q/2200)**4))[:,None]; ir=np.fft.irfft(F,n,axis=0); ir/=np.sqrt((ir**2).sum(0))
N=len(send)+n; w=np.fft.irfft(np.fft.rfft(send,N,axis=0)*np.fft.rfft(ir,N,axis=0),N,axis=0)*10**(-7/20)
w[-int(.4*r):]*=np.linspace(1,0,int(.4*r))[:,None]
k=(np.arange(N)+L-len(send))%L; np.add.at(y,k,w)
print('len',L/r,'joint jump',abs(y[0]-y[-1]).max(),'peak',abs(y).max())
def wr(n,z):
    o=wave.open(n,'wb'); o.setparams((2,2,r,0,'NONE','')); o.writeframes((np.clip(z,-1,1)*32767).round().astype('<i2').tobytes()); o.close()
wr('loop.wav',y)
e=lambda z,h:(20*np.log10(np.sqrt((z.mean(1)[:len(z)//h*h].reshape(-1,h)**2).mean(1))+1e-9)).round().astype(int)
for nm,z in(('plain',raw),('new',y)): print(nm,e(np.concatenate([z[-6*r:],z[:4*r]]),r//4))
wr('joint.wav',np.concatenate([y[-22*r:],y[:24*r]]))
