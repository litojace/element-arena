"""Chapter 1's reading music: written here, played by free instruments
(MuseScore_General, MIT), rendered as a loop that closes on itself."""
import numpy as np, struct, subprocess, wave, random, sys
SR=44100; BPM=72; BARS=48; BEAT=60/BPM; L=int(round(BARS*4*BEAT*SR)); assert L%64==0
TPB=960
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def p(s): return 12*(int(s[-1])+1)+N[s[0]]
# chord: bass, pad voicing, guitar voicing (low to high)
CH={
'C':  ('C2','G3 D4 E4','C3 G3 D4 E4'),
'CE': ('E2','G3 C4 D4','E3 G3 C4 D4'),
'Em': ('E2','G3 B3 D4','E3 B3 D4 G4'),
'Am': ('A2','G3 C4 E4','A2 E3 G3 C4'),
'F':  ('F2','A3 C4 E4','F3 A3 C4 E4'),
'Dm': ('D2','A3 C4 F4','D3 A3 C4 F4'),
'G':  ('G2','G3 C4 D4','G2 D3 G3 C4'),
'GB': ('B2','G3 B3 D4','B2 D3 G3 B3'),
}
A='C Em Am F CE Dm F G'.split(); A2='C Em Am F CE Dm G C'.split()
B='F Em Dm Am F CE Dm G'.split(); R='Am F C GB Am F Dm G'.split()
SONG=A+A2+B+R+A+B; assert len(SONG)==BARS
# melody: (bar, beat, note, beats, softness 0..1)
mA=[(0,1.5,'E4',1,.8),(0,2.5,'G4',1.8,1),(1,1,'G4',1,.7),(1,2,'E4',2,.8),(2,1,'A4',1,1),(2,2,'G4',1,.8),(2,3,'E4',1.5,.7),(3,1,'A4',2.8,.8),
    (4,.5,'G4',1,.9),(4,1.5,'E4',1,.7),(4,2.5,'D4',1.6,.8),(5,1,'F4',1,.8),(5,2,'A4',2,1),(6,1,'G4',1,.8),(6,2,'E4',1.8,.7),(7,1,'D4',2.8,.8)]
mA2=mA[:8]+[(4,.5,'G4',1,.9),(4,1.5,'C5',1.5,1),(4,3,'A4',1.2,.8),(5,1,'F4',1,.8),(5,2,'E4',1,.7),(5,3,'D4',1,.7),(6,1,'E4',.9,.7),(6,2,'D4',1.8,.8),(7,0,'C4',3.5,.8)]
mB=[(0,1,'A4',1,.8),(0,2,'C5',1.9,1),(1,1,'B4',1,.9),(1,2,'G4',1.9,.8),(2,1,'F4',1,.7),(2,2,'A4',1.9,.9),(3,1,'G4',1,.8),(3,2,'E4',1.9,.7),
    (4,1,'F4',.9,.7),(4,2,'G4',.9,.8),(4,3,'A4',1,.9),(5,1,'G4',2.8,.9),(6,1.5,'F4',1,.7),(6,2.5,'E4',1.4,.7),(7,1,'D4',2.8,.8)]
mR=[(0,2,'E4',1.9,.7),(1,2,'C4',1.9,.6),(2,1,'D4',1,.7),(2,2,'E4',1.9,.8),(3,2,'D4',1.9,.6),(4,2,'E4',.9,.7),(4,3,'G4',1,.8),(5,1,'A4',2.8,.8),(6,2,'F4',1.9,.7),(7,1,'D4',2.8,.7)]
rnd=random.Random(8)
def hum(v,s=.011): return (rnd.gauss(0,s), int(round(v*(1+rnd.gauss(0,.07)))))
ev={k:[] for k in('gtr','bass','pad','pno','ep')}
def add(t,track,note,beats,vel,jit=.011):
    dt,v=hum(vel,jit); ev[track].append(((t*BEAT+dt)%(BARS*4*BEAT),p(note) if isinstance(note,str) else note,beats*BEAT,max(8,min(110,v))))
swing=lambda e:(e//2)+(.0 if e%2==0 else .54)
PAT=[[0,1,2,3,None,2,1,None],[0,2,3,None,1,2,3,None],[0,1,2,None,3,None,2,1],[0,None,2,3,None,1,2,None]]
for b,c in enumerate(SONG):
    bass,pad,g=CH[c]; t=b*4; sec=b//8; quiet=sec==3
    half=b%8
    add(t,'bass',bass,3.1,46 if not quiet else 36)
    if half in(1,3,5) and not quiet: add(t+3.0,'bass',bass if c!='Dm' else 'A2',.9,30)
    for n in pad.split(): add(t-.06,'pad',n,4.15,38,.0)
    G=g.split()
    if quiet and half<4:
        for i,n in enumerate(G): add(t+i*.06,'gtr',n,3.6,36)
    else:
        pt=PAT[(b*3+sec)%4] if half!=7 else [0,1,2,3,None,None,None,None]
        for e,k in enumerate(pt):
            if k is not None: add(t+swing(e),'gtr',G[k],1.9,[52,38,42,38,46,37,41,35][e]*(.86 if quiet else 1))
for sec,(m,inst) in enumerate([(mA,'pno'),(mA2,'pno'),(mB,'pno'),(mR,'ep'),(mA,'ep'),(mB,'pno')]):
    for (b,bt,n,d,s) in m: add(sec*32+b*4+bt,inst,n,d,44*s+8)
def vlq(x):
    o=[x&127]; x>>=7
    while x: o.append((x&127)|128); x>>=7
    return bytes(reversed(o))
def midi(track,prog,fn):
    T=BARS*4*BEAT; e=[]
    for k in range(3):
        for(t,n,d,v) in ev[track]:
            a=int(round((t+k*T)/BEAT*TPB)); z=int(round((t+k*T+d)/BEAT*TPB)); e.append((a,1,bytes([0x90,n,v]))); e.append((z,0,bytes([0x80,n,0])))
    e.sort(key=lambda x:(x[0],x[1])); d=b'\x00\xff\x51\x03'+struct.pack('>I',int(round(BEAT*1e6)))[1:]+bytes([0,0xC0,prog,0,0xB0,7,100]); last=0
    for a,_,m in e: d+=vlq(a-last)+m; last=a
    d+=b'\x00\xff\x2f\x00'; open(fn,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,TPB)+b'MTrk'+struct.pack('>I',len(d))+d)
def load(fn):
    w=wave.open(fn); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768; return x
SF='/usr/share/sounds/sf3/MuseScore_General_Lite.sf3'
def circ(x,H): return np.fft.irfft(np.fft.rfft(x,axis=0)*H[:,None],n=L,axis=0)
f=np.fft.rfftfreq(L,1/SR)
lp=lambda fc,o=2:1/np.sqrt(1+(f/fc)**(2*o)); hp=lambda fc,o=2:1/np.sqrt(1+(fc/np.maximum(f,1e-3))**(2*o))
bell=lambda fc,g,w:10**(g/20*np.exp(-(np.log2(np.maximum(f,1)/fc)/w)**2))
hs=lambda fc,g:10**(g/20*(1/(1+(fc/np.maximum(f,1))**2)))
parts={'gtr':(24,.85,-.22,hs(1400,9)*lp(7000,1)*hp(110)*bell(650,-3,.8)),'bass':(32,.6,0,lp(900)),'pad':(89,1.0,.0,lp(1500)*hp(150)*bell(650,-4,.9)),'pno':(0,1.35,.18,hs(1300,10)*lp(6000,1)*hp(150)),'ep':(4,1.0,.2,hs(1300,8)*lp(5000,1)*hp(150))}
dry=np.zeros((L,2)); send=np.zeros((L,2)); stems={}
procs=[]
for k,(pr,*_) in parts.items():
    midi(k,pr,k+'.mid'); procs.append(subprocess.Popen(['fluidsynth','-ni','-R','0','-C','0','-g','0.7','-r',str(SR),'-F',k+'.wav',SF,k+'.mid'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL))
for q in procs: q.wait()
wet={'gtr':.35,'bass':.05,'pad':.35,'pno':.5,'ep':.5}
for k,(pr,g,pan,H) in parts.items():
    x=load(k+'.wav')[L:2*L]; assert len(x)==L
    x=circ(x,H)*g; x=x*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414
    stems[k]=x; dry+=x; send+=x*wet[k]
# a soft room, wrapped round the loop
r=np.random.default_rng(3); n=int(2.6*SR); tt=np.arange(n)/SR
ir=r.normal(size=(n,2))*np.exp(-tt/.52)[:,None]; ir[:int(.018*SR)]=0
IR=np.zeros((L,2)); IR[:n]=ir; W=np.fft.rfft(IR,axis=0)*(lp(1700,1)*hp(260))[:,None]
wetx=np.fft.irfft(np.fft.rfft(send,axis=0)*W,n=L,axis=0); wetx*=.35*np.sqrt((send**2).mean()/(wetx**2).mean())*2
mix=dry+wetx; mix/=np.abs(mix).max()/10**(-3/20)
def w(fn,x):
    o=wave.open(fn,'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); o.close()
w('ch1-loop.wav',mix)
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
print('len',L/SR,'rms',round(db(mix),1)); print({k:round(db(v)-db(dry),1) for k,v in stems.items()},'wet',round(db(wetx)-db(dry),1))
d=np.abs(np.diff(np.vstack([mix[-2000:],mix[:2000]]),axis=0)).max(1); print('joint step',d[1999],'typ max',np.abs(np.diff(mix,axis=0)).max())
b=[round(db(mix[i*L//12:(i+1)*L//12]),1) for i in range(12)]; print('12 parts',b)
S=np.abs(np.fft.rfft(mix.mean(1)))**2; tot=S.sum()
for a,z in((0,150),(150,300),(300,500),(500,850),(850,2000),(2000,4000),(4000,20000)): print(a,z,round(10*np.log10(S[(f>=a)&(f<z)].sum()/tot+1e-12),1))
