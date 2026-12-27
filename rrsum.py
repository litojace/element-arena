import json,sys,glob,collections
S='/tmp/claude-0/s/569699189147/scratchpad/raw/rr/'
melee=set("cindrake terradon wombolder tidefin".split())
w=collections.Counter();n=collections.Counter()
for tag in sys.argv[1:]:
  for f in glob.glob(S+tag+'-?.json'):
    for r in json.load(open(f)):
      o=r[1] if r[0]=='sunbara' else r[0]
      if r[2]: n[o]+=1; w[o]+=r[2]=='sunbara'
N=sum(n.values());W=sum(w.values());p=W/N
print(' '.join(sys.argv[1:]),f'sunbara {100*p:.1f}% of {N} (±{100*(p*(1-p)/N)**.5:.1f})')
print('  ',' '.join(f'{o[:8]} {100*w[o]/n[o]:.0f}' for o in sorted(n,key=lambda o:w[o]/n[o])))
