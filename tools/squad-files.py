"""squad-files.py BEFORE.jsonl AFTER.jsonl [WORD...]: modelled paint of the four-fighter fight by the file that drew it, ms a frame (group A's fit at Low: 11.5 ms a million px covered, 39 across and 28 down a million px of edge). With words, split those files by function and kind of shape."""
import json,sys,collections
M=(11.5,39,28) ; words=sys.argv[3:]
def load(f):
    out={}
    for l in open(f):
        d=json.loads(l); R=[r for r in d['rows'] if 'by' in r]; o=collections.Counter()
        for r in R:
            for q,a in r['by'].items():
                if None in a: print('no number:',d['squad'],q); continue
                p=q.split('|'); full=p[4].split(' < ')[-1] if len(p)>4 else p[0]+' '+(p[3] or p[1]); w=full.split('.')[0]
                chain=p[4] if len(p)>4 else w
                k=next((chain for x in words if x in chain),None) if words else w
                if k: o[k]+=(a[0]*M[0]+a[3]*M[1]+a[4]*M[2])/1e6/len(R)
        out[d['squad']]=o
    return out
A,B=load(sys.argv[1]),load(sys.argv[2])
for s in A:
    print(s,'all %.1f -> %.1f ms'%(sum(A[s].values()),sum(B[s].values())))
    for k in sorted(set(A[s])|set(B[s]),key=lambda k:-max(A[s][k],B[s][k]))[:26]: print(f'   {A[s][k]:5.2f} -> {B[s][k]:5.2f}  {k}')
