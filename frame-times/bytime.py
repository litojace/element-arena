import sys; sys.argv=['x','.08','1','a','--','b']
import json,collections,re
src=open('/tmp/claude-0/s/994232672153/scratchpad/bin/slowby.py').read().split('def top(')[0]
exec(src)
for side in('mn','sk'):
    r=collections.defaultdict(list)
    for n in(1,2,3):
        p=json.load(open(D+f's{n}-{side}.cpuprofile')); fs=frames(f's{n}-{side}'); 
        q=len(fs)//4
        for i in range(4):
            part=sorted(fs[i*q:(i+1)*q],key=lambda f:-f['T'])[:max(1,int(q*.08))]
            r[i].append((sum(f['T'] for f in part)/len(part), sum(f['GC'] for f in part)/len(part), sum(f['RENDER graphics'] for f in part)/len(part), len(fs)))
    for i in range(4): print(side,i,[tuple(round(v,2) for v in x) for x in r[i]])
