import json,sys,statistics as st
S='/tmp/claude-0/s/872716864702/scratchpad/'; l,n,*tags=sys.argv[1:]
F={t:[json.load(open(f'{S}t-{t}-{l}-{r}.json')) for r in range(1,int(n)+1)] for t in tags}
def row(f):
    ms=sorted(x['ms'] for x in f); N=len(ms); return sum(ms)/N,ms[int(.95*(N-1))],sum(x['vertices'] for x in f)/N,sum(x['pixels'] for x in f)/N/2633280
for mv in F[tags[-1]][0]:
    for t in tags:
        R=[row(f[mv]) for f in F[t] if mv in f]
        if R: print(f"{l:4} {mv:16} {t:7} mean {st.median(r[0] for r in R):5.2f} p95 {st.median(r[1] for r in R):5.2f}  verts {R[0][2]:6.0f} screens {R[0][3]:.3f}   means {[round(r[0],2) for r in R]}")
