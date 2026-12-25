"""frozen-saving.py DIR A B: squad.spec.ts's frozen frames (DIR/{A,B}-{1,2,3}.jsonl): what B saves of A's paint and script, in ms, and triangles."""
import json,statistics as s,random,sys
random.seed(1); D,a,b=sys.argv[1:4]
def load(t):
    R={}
    for r in(1,2,3):
        for l in open(f"{D}/{t}-{r}.jsonl"):
            d=json.loads(l)
            for x in d["rows"]:
                if "t_all" in x: R.setdefault((d["squad"],x["f"]),[]).append((x["t_all"],x["js"],sum(b[1] for b in x["by"].values())/3))
    return R
A,B=load(a),load(b); m=lambda v:v if isinstance(v,(int,float)) else min(v); js=lambda v:sum(v) if isinstance(v,list) else v
for q in sorted({k[0] for k in A}):
    f=sorted(k for k in A if k[0]==q); d=[min(m(x[0]) for x in A[k])-min(m(x[0]) for x in B[k]) for k in f]
    bs=sorted(s.mean(random.choices(d,k=len(d))) for _ in range(5000))
    print(q,"frames",len(f),"paint %.1f -> %.1f"%tuple(s.mean(min(m(x[0]) for x in T[k]) for k in f) for T in(A,B)),"saved %.2f ms [%.2f, %.2f]"%(s.mean(d),bs[125],bs[4875]),"busy %.2f"%s.mean(x for x,k in zip(d,f) if k[1]%180<48),"most %.2f"%max(d),"triangles %d -> %d"%tuple(s.mean(T[k][0][2] for k in f) for T in(A,B)),"script %.2f -> %.2f"%tuple(s.mean(min(js(x[1]) for x in T[k]) for k in f) for T in(A,B)),"by repeat",[round(s.mean(m(A[k][r][0])-m(B[k][r][0]) for k in f),2) for r in range(3)])
