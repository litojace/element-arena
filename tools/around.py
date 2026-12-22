# around.py <dump...>: loudness (phone range, 50 ms) of today and new, half-second by half-second
import sys,json,numpy as np,soundfile as sf
src=open('/home/user/element-arena/scripts/game-sfx/compare.py').read().replace('main(*sys.argv[1:])',''); exec(src)
from scipy.signal import butter,sosfilt
S='/tmp/claude-0/s/942005895929/scratchpad/film/'
def db(p):
    x,r=sf.read(p); x=x.reshape(len(x),-1); pw=(sosfilt(butter(4,PHONE,"bandpass",fs=r,output="sos"),x,axis=0)**2).mean(1); n=int(r*.05)
    return 10*np.log10(pw[:len(pw)//n*n].reshape(-1,n).mean(1)+1e-7)
for d in sys.argv[1:]:
    j=json.load(open(S+d+'.json')); t,n=db(f'{S}{d}/t/r1.wav'),db(f'{S}{d}/n/r1.wav'); print(d,json.dumps(j.get('skills'))[:400]); print(' warnings',[ (round(w.get('t',w.get('at',0)),2) if isinstance(w,dict) else w) for w in j.get('warnings',[])][:12])
    for l,y in(('today',t),('new',n)): print(f'  {l:5}',' '.join(f'{y[i:i+10].max():4.0f}' for i in range(0,len(y)-9,10)))
