"""slowby.py <share> <n> <outs...> [-- <outs...>]: ms a slow frame by the effect file that made it (its engine calls included), two sides beside each other."""
import sys,json,collections
D='/tmp/claude-0/s/880914153974/scratchpad/cost/'
share=float(sys.argv[1]); m=int(sys.argv[2]); rest=sys.argv[3:]; i=rest.index('--'); sides=[rest[:i],rest[i+1:]]
ENG=('fx-engine','fx-kits','battle-curves','vertices','path','graphics-','draw-commands','still','band-shape','arc-','convex','colour-cycle','fade-curves','phaser','held','drawn-memory','keep')
def frames(n):
    p=json.load(open(D+n+'.cpuprofile')); N={x['id']:x for x in p['nodes']}; par={c:x['id'] for x in p['nodes'] for c in x.get('children',[])}
    def who(x):
        ks=[]
        while x in N:
            c=N[x]['callFrame']; ks.append((c['functionName'],c['url'].split('?')[0].split('/')[-1].replace('.ts','')));x=par.get(x)
        if ks and 'garbage' in ks[0][0]: return 'GC'
        if not any('frame-cap' in k[1] for k in ks): return None
        for f,u in ks:
            if u=='draw-commands' or f=='renderGraphics': return 'RENDER graphics'
        for f,u in ks:
            if u and not u.startswith(ENG): return u+' '+f
        return 'other'
    W={i:who(i) for i in N}; out=[]; cur=None
    for s,d in zip(p['samples'],p['timeDeltas']):
        w=W[s]
        if w=='GC':
            if cur is not None: cur['GC']+=d/1000; cur['T']+=d/1000
        elif w:
            cur=cur if cur is not None else collections.Counter(); cur[w]+=d/1000; cur['T']+=d/1000
        elif cur is not None: out.append(cur); cur=None
    return [f for f in out if f['T']>.5]
def top(ns):
    c=collections.Counter(); k=0
    for n in ns:
        f=sorted(frames(n),key=lambda f:-f['T']); q=max(1,int(len(f)*share)); k+=q
        for x in f[:q]: c.update(x)
    return {a:b/k for a,b in c.items()}
a,b=top(sides[0]),top(sides[1])
def byfile(x):
    r=collections.Counter()
    for k,v in x.items(): r[k if k in('T','GC') or k.startswith('RENDER') else k.split(' ')[0]]+=v
    return r
A,B=byfile(a),byfile(b)
for k in sorted(set(A)|set(B),key=lambda k:-abs(B[k]-A[k]))[:m]: print(f'{A[k]:6.2f} {B[k]:6.2f} {B[k]-A[k]:+6.2f}  {k}')
print('-- functions')
for k in sorted(set(a)|set(b),key=lambda k:-(b.get(k,0)-a.get(k,0)))[:m]: print(f'{a.get(k,0):6.2f} {b.get(k,0):6.2f}  {k}')
