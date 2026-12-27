import json,sys,statistics as st
D={}
for l in open(sys.argv[1]):
    r=json.loads(l); R=r['rows']; m=lambda f: st.mean(f(x) for x in R)
    D.setdefault((r['level'],r['worn']),{})[r['tag']]=(m(lambda x:x['draws']),m(lambda x:sum(v[1] for v in x['by'].values())),m(lambda x:sum(v[0] for v in x['by'].values())),st.median(x['ms'] for x in R),st.median(x['js'] for x in R))
lv=None
for (l,w),v in D.items():
    if l!=lv: lv=l; base=v; print(f"\n{l}: added over nothing worn, old -> new\n{'worn':22}{'draws':>14}{'tris':>16}{'area':>18}{'paint ms':>16}{'our ms':>16}")
    f=lambda i,p: ' -> '.join(f"{(v[t][i]-base[t][i]):.{p}f}" if t in v else '-' for t in ('old','new'))
    print(f"{w:22}{f(0,0):>14}{f(1,0):>16}{f(2,3):>18}{f(3,1):>16}{f(4,1):>16}")
