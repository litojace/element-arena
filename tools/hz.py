import sys,json,numpy as np,soundfile as sf
F=sys.argv[1]
def env(p,a,b,w=.1):
    y,sr=sf.read(p); y=y.mean(1) if y.ndim>1 else y
    out=[]
    for i in range(int((b-a)/w)):
        s=y[int((a+i*w)*sr):int((a+(i+1)*w)*sr)]
        out.append(10*np.log10((s**2).mean()+1e-9) if len(s) else -90)
    return ' '.join(f'{v:3.0f}' if v>-75 else '  .' for v in out)
for d in sys.argv[2:]:
    j=json.load(open(f'{F}/{d}.json'))
    for s in j['skills']:
        print(d,s['name'],f"{s['from']:.1f}-{s['to']:.1f}")
        for l in ('t','n'): print('  ',l,env(f'{F}/{d}/{l}/r1.wav',s['from'],s['to']))
