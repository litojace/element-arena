"""parts.py FILE.jsonl... : one ultimate's modelled paint a frame (ms: fill + edges), by the function that drew it; then each frame's total over the idle court."""
import json,sys,collections
ms=lambda v:(v[0]*11.5/1e6,(v[3]*39+v[4]*28)/1e6)
import signal; signal.signal(signal.SIGPIPE,signal.SIG_DFL)
for p in sys.argv[1:]:
  for l in open(p):
    d=json.loads(l); R=d['rows']; n=len(R)-1; c=collections.defaultdict(lambda:[0,0,0])
    for j,r in enumerate(R):
      for k,v in r['by'].items():
        q=k.split('|'); w=q[4] if len(q)>4 else q[0]+' '+q[1]+' '+q[3]; f,e=ms(v); s=-1 if j==0 else 1/n
        c[w][0]+=f*s; c[w][1]+=e*s; c[w][2]+=v[1]*s
    tot=lambda r:sum(sum(ms(v)) for v in r['by'].values())
    print(p.split('/')[-1],d['level'],d.get('deg'),'average %.2f ms over %d frames'%(sum(tot(r) for r in R[1:])/n-tot(R[0]),n))
    for w,(f,e,v) in sorted(c.items(),key=lambda t:-sum(t[1][:2]))[:24]:
      if f+e>.02: print(f'  {f:5.2f} + {e:5.2f} = {f+e:5.2f}  {v:6.0f}v  {w}')
    print('  frames',' '.join('%.1f'%(tot(r)-tot(R[0])) for r in R[1:]))
