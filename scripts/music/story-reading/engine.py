"""Plays pieces.py into loops that close on themselves (compose.py's way)."""
import numpy as np,struct,subprocess,wave,random,sys,os
from concurrent.futures import ThreadPoolExecutor
from pieces import P
SR=44100;TPB=960;SF='/usr/share/sounds/sf3/MuseScore_General_Lite.sf3'
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
CH={'C':('C','CEGD'),'C/E':('E','CEGD'),'Dm7':('D','DFAC'),'Em7':('E','EGBD'),'Fmaj7':('F','FACE'),'G':('G','GBDA'),'Am7':('A','ACEG')}
note=lambda s:12*(int(s[-1])+1)+N[s[0]]
def spread(pcs,lo,n):
    o=[];m=lo
    while len(o)<n:
        if m%12 in pcs:o.append(m)
        m+=1
    return o
def vlq(x):
    o=[x&127];x>>=7
    while x:o.append((x&127)|128);x>>=7
    return bytes(reversed(o))
# program: (gain dB against the arpeggio, pan, low-pass Hz, room)
TONE={24:(0,-.2,6500,.4),25:(-2,-.2,2200,.4),26:(0,.16,4200,.45),45:(0,-.2,4500,.5),46:(0,-.2,5500,.5),0:(0,.16,5500,.5),4:(0,.14,4800,.45),
 73:(0,.16,2600,.7),71:(0,.16,2600,.55),42:(0,.12,1700,.6),89:(0,0,1500,.35),48:(0,0,1600,.5),32:(0,0,900,.05)}
WANT=dict(arp=-3.5,lead=-5.5,lead2=-7.5,pad=-11,bass=-8.5)
def make(k):
    s=P[k];B=60/s['bpm'];bar=s['beats'];bars=8*len(s['order']);T=bars*bar
    # a tempo whose loop is whole blocks of 64 samples: fluidsynth starts notes on those, so both ends match
    us=min(range(int(B*1e6*.995),int(B*1e6*1.005)),key=lambda u:(round(abs((u*T*.0441+32)%64-32),3)>.02,abs(u-B*1e6)));B=us/1e6;L=int(round(us*T*.0441))
    rnd=random.Random(hash(k)%1 or sum(map(ord,k)));ev={t:[] for t in('arp','bass','pad','lead','lead2')}
    def add(tr,t,m,d,v,j=.01): ev[tr].append(((t+rnd.gauss(0,j)/B)%T,m,d,max(8,min(110,int(v*(1+rnd.gauss(0,.07)))))))
    for si,S in enumerate(s['order']):
        ch,tune=s[S];ch=ch.split();tune=tune.split('|');assert len(ch)==8==len(tune),(k,S);calm=S=='C'
        again=s['order'][:si].count(S);lead='lead2' if calm or (again==2 and k!='c3') else 'lead'
        for b,c in enumerate(ch):
            t=(si*8+b)*bar;root,pcs=CH[c];pc={N[x] for x in pcs};seven={N[x] for x in pcs[:4]}
            r=N[root]+36+(0 if N[root]>=4 else 12)
            for i,(at,d) in enumerate(s['bassat']):
                if calm and i: continue
                add('bass',t+at,r if i==0 or b%2 else r+7 if (r+7)%12 in(0,2,4,5,7,9,11) else r,d,44-8*i)
            for m in spread(seven,55,3): add('pad',t-.04,m,bar+.15,38,0)
            A=[spread({N[root]},45,1)[0]];A+=spread(pc-{N[root]},A[0]+4,3)
            for i,(at,n,v) in enumerate(s['arp']):
                if b==7 and at>bar*.6: continue
                if calm and i%2 and bar!=4 or calm and bar==4 and at%1 and rnd.random()<.6: continue
                sw=s['swing'] if at%1==.5 else 0
                add('arp',t+at+sw+.012*n,A[n],2.0 if bar!=3 else 1.8,v*(.85 if calm else 1))
            at=0
            for tok in tune[b].split():
                n,d=tok.split('/');d=float(d)
                if n!='r': add(lead,t+at+(s['swing'] if at%1==.5 else 0),note(n),d*.97,(50 if at==0 else 44)*(.88 if calm else 1),.014)
                at+=d
            assert abs(at-bar)<1e-6,(k,S,b,at)
    f=np.fft.rfftfreq(L,1/SR);F=np.maximum(f,1e-3)
    lp=lambda c,o:1/np.sqrt(1+(F/c)**(2*o));hp=lambda c,o:1/np.sqrt(1+(c/F)**(2*o));bell=lambda c,g,w:10**(g/20*np.exp(-(np.log2(F/c)/w)**2));hs=lambda c,g:10**(g/20/(1+(c/F)**2))
    circ=lambda x,H:np.fft.irfft(np.fft.rfft(x,axis=0)*H[:,None],n=L,axis=0);rms=lambda x:np.sqrt((x**2).mean())
    os.makedirs('tmp',exist_ok=True);stems={}
    def play(tr):
        e=[]
        for c in range(3):
            for t,m,d,v in ev[tr]:
                a=int(round((t+c*T)*TPB));e.append((a,1,bytes([0x90,m,v])));e.append((a+int(d*TPB),0,bytes([0x80,m,0])))
        e.sort(key=lambda x:x[:2]);z=b'\0\xff\x51\x03'+struct.pack('>I',us)[1:]+bytes([0,0xC0,s['inst'][tr],0,0xB0,7,100]);last=0
        for a,_,m in e:z+=vlq(a-last)+m;last=a
        z+=b'\0\xff\x2f\0';fn=f'tmp/{k}-{tr}';open(fn+'.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,TPB)+b'MTrk'+struct.pack('>I',len(z))+z)
        subprocess.run(['fluidsynth','-ni','-R','0','-C','0','-g','0.7','-r',str(SR),'-F',fn+'.wav',SF,fn+'.mid'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,check=True)
        w=wave.open(fn+'.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)[L:2*L]/32768;w.close();os.remove(fn+'.wav');os.remove(fn+'.mid');return x
    dry=np.zeros((L,2));send=dry.copy()
    for tr in ev:
        if not ev[tr]: continue
        _,pan,c,room=TONE[s['inst'][tr]];x=play(tr);x=x.mean(1,keepdims=True)*.6+x*.4
        H=lp(c,1)*(hp(150,2) if tr!='bass' else 1)*bell(650,-3 if tr!='bass' else 0,.8)*(hs(1300,7) if tr in('arp','lead') and s['inst'][tr] not in(71,73,42,25) else 1)
        x=circ(x,H);act=np.abs(x).max(1)>1e-4;x*=10**(WANT[tr]/20)/np.sqrt((x[act]**2).mean());x*=np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414
        stems[tr]=x;dry+=x;send+=x*room
    g=np.random.default_rng(3);n=int(2.6*SR);tt=np.arange(n)/SR;ir=g.normal(size=(n,2))*np.exp(-tt/.52)[:,None];ir[:int(.018*SR)]=0;I=np.zeros((L,2));I[:n]=ir
    wet=np.fft.irfft(np.fft.rfft(send,axis=0)*np.fft.rfft(I,axis=0)*(lp(1700,1)*hp(260,2))[:,None],n=L,axis=0);wet*=.7*rms(send)/rms(wet)
    x=dry+wet
    # the same loudness as chapter 1's in a phone's range, peaks held under -2 dB
    X=np.fft.rfft(x.mean(1));X[(f<300)|(f>9000)]=0;y=np.fft.irfft(X,n=L);h=SR//20;q=len(y)//h;r=20*np.log10(np.sqrt((y[:q*h].reshape(q,h)**2).mean(1))+1e-9)
    x*=10**((REF-np.percentile(r,99))/20);r+=REF-np.percentile(r,99);pk=np.abs(x).max()
    w=wave.open(f'{k}-loop.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x/max(1,pk/.89),-1,1)*32767).astype('<i2').tobytes());w.close()
    S=np.abs(X)**2;Z=np.abs(np.fft.rfft(x.mean(1)))**2;bd=[round(10*np.log10(Z[(f>=a)&(f<b)].sum()/Z.sum()+1e-12)) for a,b in((0,150),(150,300),(300,500),(500,850),(850,2000),(2000,4000),(4000,20000))]
    e=[round(20*np.log10(rms(x[i*L//8:(i+1)*L//8])),1) for i in range(8)]
    return f"{k:7} {L/SR:6.1f}s peak {20*np.log10(pk):5.1f} phone 5/50/90/99% {[round(float(np.percentile(r,p)),1) for p in(5,50,90,99)]} joint {np.abs(x[0]-x[-1]).max():.4f} (largest step {np.abs(np.diff(x,axis=0)).max():.3f}) bands {bd} eighths {[float(v) for v in e]}"
def phone99(fn):
    w=wave.open(fn);x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).mean(1)/32768;X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X[(f<300)|(f>9000)]=0;y=np.fft.irfft(X,n=len(x));h=SR//20;q=len(y)//h
    return float(np.percentile(20*np.log10(np.sqrt((y[:q*h].reshape(q,h)**2).mean(1))+1e-9),99))
if __name__=='__main__':
    REF=phone99('ch1-loop.wav');print('chapter 1',round(REF,1))
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(make,sys.argv[1:] or list(P)): print(r)
