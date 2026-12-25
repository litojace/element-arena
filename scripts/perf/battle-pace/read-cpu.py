"""Processor share of each thread, old -> new, each run shown (low-high)."""
import json,sys,collections
D=collections.defaultdict(list); info={}
for l in open(sys.argv[1]):
    r=json.loads(l); D[r['mode'],r['tag']].append(r)
for m in sorted({k[0] for k in D}):
    names=collections.Counter()
    for t in ('old','new'):
        for r in D[m,t]:
            for k,v in r['cpu'].items(): names[k]=max(names[k],v)
    print(m,{t:[(r['played'],r['sound'][0]['state'] if r['sound'] else 'none',len(r['sound'])) for r in D[m,t]] for t in('old','new')})
    for k,v in names.most_common(14):
        print(f"  {k:44}"+'  '.join(t+' '+', '.join(f"{100*r['cpu'].get(k,0):5.1f}%" for r in D[m,t]) for t in('old','new')))
