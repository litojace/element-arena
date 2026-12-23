"""table18.py MAIN.jsonl OURS.jsonl [MOVES]: what a champion's five moves cost to paint, main beside ours, by the
model fitted here (11.5 ms a million pixels, 39 a million of edge across, 28 down): estimates, not times on a phone."""
import json,sys,collections
def load(p):
    d={}
    for l in open(p):
        r=json.loads(l); rows=r['rows']
        ms=lambda x:sum(v[0]*11.5+(v[3]*39+v[4]*28 if len(v)>4 else 0) for v in x['by'].values())/1e6
        area=lambda x:sum(v[0] for v in x['by'].values())/(x['w']*x['h'])
        e=rows[1:]; m=[ms(x)-ms(rows[0]) for x in e]
        d[r['id'],r['slot']]=(sum(m)/len(m),max(m),sum(area(x)-area(rows[0]) for x in e)/len(e),sum(v[1] for x in e for v in x['by'].values())/len(e))
    return d
A,B=load(sys.argv[1]),load(sys.argv[2])
C=collections.defaultdict(lambda:[[],[]])
for k in B:
    C[k[0]][0].append(A[k]); C[k[0]][1].append(B[k])
av=lambda L,i:sum(x[i] for x in L)/len(L)
print("champion    paint ms/frame main ours |  covered screens main ours | worst frame ms main ours")
for c,(a,b) in sorted(C.items(),key=lambda t:av(t[1][0],0)-av(t[1][1],0)):
    print(f"{c:10} {av(a,0):6.2f} {av(b,0):6.2f} {100*(av(b,0)/av(a,0)-1):+5.0f}% | {av(a,2):6.3f} {av(b,2):6.3f} | {max(x[1] for x in a):5.1f} {max(x[1] for x in b):5.1f}")
t=[sum(av(v[s],0) for v in C.values())/len(C) for s in(0,1)]; print(f"{'all':10} {t[0]:6.2f} {t[1]:6.2f} {100*(t[1]/t[0]-1):+5.0f}%")
print("\nmoves that rose most (paint ms/frame main ours | worst frame main ours)")
for k in sorted(B,key=lambda k:A[k][0]-B[k][0])[:int(sys.argv[3]) if len(sys.argv)>3 else 16]:
    print(f"{k[0]:10} {k[1]} {A[k][0]:6.2f} {B[k][0]:6.2f} | {A[k][1]:5.1f} {B[k][1]:5.1f}")
