import sys,collections
d=collections.defaultdict(set)
for l in open(sys.argv[1],encoding='utf-8'):
    wh,c,p,t=l.rstrip('\n').split('\t'); L=t.split(' / ')
    for a,b in zip(L,L[1:]):
        x=a.split()[-1]; y=b.split()[0]
        if x[-1] in '.,!?…”:': continue
        d[(' '.join(a.split()[-2:]),' '.join(b.split()[:2]))].add((wh.split('x')[0],p))
for (a,b),w in sorted(d.items(),key=lambda k:sorted(k[1])[0][1]): print(f"{a} | {b}   [{','.join(sorted({s for s,_ in w}))}] {sorted({p for _,p in w})[0]}")
