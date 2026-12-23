"""profile-diff.py A.cpuprofile B.cpuprofile [N]: self time by function inside the game's step, A against B, the most different first."""
import json,sys,collections
def load(f):
    p=json.load(open(f)); N={n['id']:n for n in p['nodes']}; par={c:n['id'] for n in p['nodes'] for c in n.get('children',[])}
    def name(n): c=n['callFrame'];return c['url'].split('?')[0].split('/src/')[-1].split('/node_modules/')[-1]+':'+(c['functionName'] or '?'+str(c['lineNumber']))
    inside={}
    def isin(i):
        if i in inside: return inside[i]
        r='game.loop.callback' in name(N[i]) or (i in par and isin(par[i])); inside[i]=r; return r
    S=collections.Counter()
    for i,d in zip(p['samples'],p['timeDeltas']):
        if isin(i): S[name(N[i])]+=d/1000
    return S
a,b=load(sys.argv[1]),load(sys.argv[2]); n=int(sys.argv[3]) if len(sys.argv)>3 else 30
print(f'inside the step: {sum(a.values()):.0f} -> {sum(b.values()):.0f} ms')
for k in sorted(set(a)|set(b),key=lambda k:-abs(b[k]-a[k]))[:n]: print(f'{a[k]:7.0f} {b[k]:7.0f} {b[k]-a[k]:+7.0f}  {k}')
