# samesheet.py <old dir> <new dir> <names>: each clip of the old sheet against the new sheet's
import sys,re,subprocess,numpy as np
def load(d,n):
    ts=open(f"{d}/{n}.ts").read()
    c={m[0]:(float(m[1]),float(m[2]),float(m[3])) for m in re.findall(r'"?([\w-]+)"?: \{\s*at: ([\d.]+),\s*length: ([\d.]+),\s*db: (-?[\d.]+)',ts)}
    y=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{d}/{n}.m4a","-ac","1","-ar","44100","-f","f32le","-"],capture_output=True,check=True).stdout,np.float32)
    return c,y
for n in sys.argv[3:]:
    (a,x),(b,y)=load(sys.argv[1],n),load(sys.argv[2],n); w=[]
    for k,(at,l,db) in a.items():
        if k not in b: w.append((99,k,"gone"));continue
        at2,l2,db2=b[k]; p=x[int(at*44100):int((at+l)*44100)]*10**(-db/20); q=y[int(at2*44100):int((at2+l2)*44100)]*10**(-db2/20)
        m=min(len(p),len(q)); h=min(2205,max(1,m)); r=lambda z:20*np.log10(np.sqrt((z[:m//h*h].reshape(-1,h)**2).mean(1))+1e-4)
        P,Q=r(p),r(q); loud=P>P.max()-25; w.append((float(np.abs(P-Q)[loud].max()),k,round(l2-l,4)))
    print(n,"clips",len(a),"->",len(b),"largest difference per 50 ms",[(round(v,2),k,d) for v,k,d in sorted(w,key=lambda t:-t[0])[:3]])
