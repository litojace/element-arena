"""second.py FILE.jsonl... : an ultimate's average, dearest second (30 frames at 30 a second) and worst frame, modelled ms a frame over the idle court, with and without the shared flash."""
import json,sys
ms=lambda v:(v[0]*11.5+v[3]*39+v[4]*28)/1e6
FL=('|4.90|','|4.95|','|4.97|')
for p in sys.argv[1:]:
  for line in open(p):
    d=json.loads(line); R=d['rows']; step=R[2]['f']-R[1]['f']; n=30//step
    def series(keep):
        t=lambda r:sum(ms(v) for k,v in r['by'].items() if keep(k)); return [t(r)-t(R[0]) for r in R[1:]]
    for name,keep in(('all',lambda k:True),('no flash',lambda k:not any(f in k for f in FL))):
        w=series(keep); s=[sum(w[i:i+n])/n for i in range(len(w)-n+1)]
        print(f"{p.split('/')[-1]:32}{d['level']:5}{name:9} average {sum(w)/len(w):5.2f}  dearest second {max(s):5.1f} (from frame {R[1+s.index(max(s))]['f']})  worst frame {max(w):5.1f}  idle {sum(map(ms,R[0]['by'].values())):.1f}")
