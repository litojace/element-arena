"""infiles.py <file,file> <profiles...>: ms a second of fight in each file: by the line of it that was running (its engine calls apart), lines with position ticks."""
import sys,json,collections
D='/tmp/claude-0/s/880914153974/scratchpad/cost/'
files=sys.argv[1].split(','); tot=collections.Counter(); T=0
for n in sys.argv[2:]:
  p=json.load(open(D+n+'.cpuprofile')); N={x['id']:x for x in p['nodes']}; par={c:x['id'] for x in p['nodes'] for c in x.get('children',[])}
  T+=sum(p['timeDeltas'])/1e6; ms=collections.Counter()
  for s,d in zip(p['samples'],p['timeDeltas']): ms[s]+=d/1000
  for s,d in ms.items():
    x=s; chain=[]
    while x in N:
      c=N[x]['callFrame']; chain.append((c['functionName'] or '(anon)',c['url'].split('?')[0].split('/')[-1].replace('.ts',''),c['lineNumber']+1)); x=par.get(x)
    for i,(f,u,l) in enumerate(chain):
      if u in files:
        leaf=chain[0]; tot[u,f+':'+str(l),'own' if i==0 else 'in '+(chain[i-1][0]+' '+chain[i-1][1])]+=d; break
by=collections.Counter()
for (u,f,w),d in tot.items(): by[u]+=d
for u,d in by.most_common():
  print(f'{u:18} {d/T:6.2f} ms/s')
  for (a,f,w),e in tot.most_common():
    if a==u and e/T>.06: print(f'    {e/T:5.2f}  {f:28} {w}')
