"""rounds.py DIR [DRIFT_MS]: before -> after of every measure with a 95% range (rounds resampled as pairs),
for all runs and for the rounds where neither side's fight fell behind the clock by DRIFT_MS (500)."""
import glob,json,random,re,sys,statistics as st
LIM=float(sys.argv[2]) if len(sys.argv)>2 else 500
R={}
for f in glob.glob(sys.argv[1]+'/*-*-*-*.log'):
    m=re.search(r'BATTLE_PROFILE (\{.*\})',open(f,errors='ignore').read()); side,q,h,r=f.split('/')[-1][:-4].split('-')
    if not m: print('no numbers in',f); continue
    j=json.loads(m.group(1)); s,g,t=j['frameStepMs'],j['gpu'],j['frameIntervalMs']
    R.setdefault((q,h),{}).setdefault(int(r),{})[side]=dict(mean=s['mean'],p50=s['p50'],p95=s['p95'],between=t['p50'],between_mean=t['mean'],between_p95=t['p95'],vertices=g['vertices']['mean'],draws=g['drawCalls']['mean'],drift=abs(g['simulation'].get('drift',g.get('progressDriftMs',0))),frames=s['n'])
random.seed(1)
def line(P,k):
    ch=lambda ps:100*(st.median(p['after'][k] for p in ps)/st.median(p['before'][k] for p in ps)-1)
    b=sorted(ch([random.choice(P) for _ in P]) for _ in range(4000))
    return f"{st.median(p['before'][k] for p in P):9.1f} -> {st.median(p['after'][k] for p in P):9.1f} {ch(P):+6.1f}%  [{b[100]:+.0f}, {b[3899]:+.0f}]"
for key in sorted(R,reverse=True):
    P=[p for _,p in sorted(R[key].items()) if len(p)==2]; C=[p for p in P if max(p['before']['drift'],p['after']['drift'])<LIM]
    print(*key,f"all {len(P)} rounds | {len(C)} rounds on the clock | drift ms before {[round(p['before']['drift']) for p in P]} after {[round(p['after']['drift']) for p in P]}")
    for k in('mean','p50','p95','between','between_mean','between_p95','vertices','draws','frames'):
        print(f"  {k:13}{line(P,k)}   |  {line(C,k) if len(C)>1 else '-'}")
