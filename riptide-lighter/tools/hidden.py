"""hidden.py DUMP : of each function's shapes in each dumped frame, the modelled ms, and the part of it in shapes no pixel of which can be seen (all under later opaque paint)."""
import json,sys,collections
import numpy as np
for line in open(sys.argv[1]):
    d=json.loads(line); W,H=d['w'],d['h']; own=np.full((H,W),-1,np.int32); info=[]
    for s in d['shapes']:
        t=np.array(s['t'],float).reshape(-1,3,2); key=(s['who'],s['shape']); idx=len(info)
        if info and info[-1]['key']==key: idx-=1
        else: info.append(dict(key=key,who=s['who'].split('|')[4] if s['who'].count('|')>3 else s['who'],ms=0,area=0,seen=np.zeros(0),soft=False,cov=None)); 
        o=info[idx]
        for tri,a in zip(t,s['alpha']):
            c=np.clip(tri,[0,0],[W,H]); e=np.abs(tri-np.roll(tri,-1,0)); 
            x0,y0=np.maximum(np.floor(tri.min(0)).astype(int),0); x1,y1=np.minimum(np.ceil(tri.max(0)).astype(int),[W,H])
            if x1<=x0 or y1<=y0: continue
            ar=((tri[1]-tri[0])[0]*(tri[2]-tri[0])[1]-(tri[2]-tri[0])[0]*(tri[1]-tri[0])[1])
            ce=np.abs(c-np.roll(c,-1,0)).sum(0); 
            X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); m=np.ones(X.shape,bool)
            if ar==0: continue
            for i in range(3):
                p,q=tri[i],tri[(i+1)%3]; m&=((q[0]-p[0])*(Y-p[1])-(q[1]-p[1])*(X-p[0]))*np.sign(ar)>=0
            n=m.sum(); o['ms']+=(n*11.5+ce[0]*39+ce[1]*28)/1e6; o['area']+=n
            sub=own[y0:y1,x0:x1]
            if a>=250 and s['solid']: sub[m]=idx
            else: o.setdefault('px',[]).append((x0,y0,m))
    vis=np.bincount(own[own>=0],minlength=len(info)); c=collections.defaultdict(lambda:[0,0,0,0,0])
    for i,o in enumerate(info):
        v=vis[i]
        for x0,y0,m in o.get('px',[]): v+=(m&(own[y0:y0+m.shape[0],x0:x0+m.shape[1]]<i+0)).sum() if False else (m&(own[y0:y0+m.shape[0],x0:x0+m.shape[1]]<=i)).sum()
        r=c[o['who']]; r[0]+=o['ms']; r[1]+=0 if v else o['ms']; r[2]+=1; r[3]+=0 if v else 1; r[4]+=max(0,1-v/max(1,o['area']))*o['ms']
    print('frame',d['f'],'deg',d['deg'],'%dx%d'%(W,H))
    for w,(a,b,n,h,q) in sorted(c.items(),key=lambda t:-t[1][0])[:18]:
        if a>.03: print(f'  {a:5.2f} ms, {b:5.2f} in shapes never seen ({h}/{n}); covered or painted twice {q:5.2f}  {w}')
