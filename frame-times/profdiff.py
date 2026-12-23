"""profdiff.py <a> <b>: self ms by function, two CPU profiles beside each other; and inside the game step only."""
import sys,json,collections
D='/tmp/claude-0/s/994232672153/scratchpad/cost/'
def load(n):
    p=json.load(open(D+n+'.cpuprofile')); N={x['id']:x for x in p['nodes']}; par={c:x['id'] for x in p['nodes'] for c in x.get('children',[])}
    def key(x):
        c=N[x]['callFrame']; return f"{c['functionName'] or '(anon)'} {c['url'].split('?')[0].split('/')[-1]}:{c['lineNumber']+1}"
    self_=collections.Counter(); inc=collections.Counter(); steps=0
    ms=collections.Counter()
    for s,d in zip(p['samples'],p['timeDeltas']): ms[s]+=d/1000
    for s,d in ms.items():
        ks=[];x=s
        while x in N: ks.append(key(x)); x=par.get(x)
        if not any('frame-cap' in k for k in ks): continue
        steps+=d; self_[ks[0].split(':')[0]]+=d
        for k in set(k.split(':')[0] for k in ks): inc[k]+=d
    return self_,inc,steps
a,b=load(sys.argv[1]),load(sys.argv[2]); print('in game.step ms',round(a[2]),round(b[2]))
for i,t in((0,'SELF'),(1,'INCLUSIVE')):
    print(t)
    for k in sorted(set(a[i])|set(b[i]),key=lambda k:-(b[i][k]-a[i][k]))[:28 if i else 24]: print(f'{a[i][k]:7.1f} {b[i][k]:7.1f}  {k}')
