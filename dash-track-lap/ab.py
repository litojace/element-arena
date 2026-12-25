# ab.py: before against after, by part of the lap: page-thread ms a frame, p95 (frame-weighted mean of places), long tasks
import json,collections,glob
L='/tmp/claude-0/s/609618597061/scratchpad/lap/'
PART=lambda b:'top' if b in(21,22,23,0,1,2) else 'right' if b<9 else 'bottom' if b<15 else 'left'
import sys
W=sys.argv[1] if len(sys.argv)>1 else ''
def load(kind,side):
    out=[]
    for f in sorted(glob.glob(f'{L}{kind}-{side}-{W if kind=="lap" else ""}*.jsonl')): out+=[json.loads(l) for l in open(f)]
    return out
def avg(rs,k):
    n=sum(r['frames'] for r in rs); return sum(r[k]*r['frames'] for r in rs)/n if n else 0
for kind in('lap','pitch'):
    for side in('before','after'):
        rows=load(kind,side); g=collections.OrderedDict()
        for r in rows:
            if kind=='lap':
                p=PART(int(r['place'].split('/')[1])); g.setdefault((r['time'],p),[]).append(r); g.setdefault((r['time'],'all'),[]).append(r)
            else: g.setdefault((r['time'],r['place']),[]).append(r)
        for k,rs in sorted(g.items()):
            print(f"{kind:5} {side:6} {k[0]:5} {k[1]:12} frames {sum(r['frames'] for r in rs):5} page {avg(rs,'page'):6.1f} p95 {avg(rs,'pageP95'):6.1f} script {avg(rs,'script'):5.1f} style+layout {avg(rs,'style')+avg(rs,'layout'):4.1f} long {sum(r['longTasks'] for r in rs):4} longest {max(r['longest'] for r in rs):6.0f} fps {avg(rs,'fps'):5.1f}")
