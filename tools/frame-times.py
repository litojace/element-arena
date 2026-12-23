"""frame-times.py DIR: medians of the runs a side, before -> after, and each run's own numbers."""
import glob,json,re,sys,statistics as st
R={}
for f in sorted(glob.glob(sys.argv[1]+'/*-*-*-*.log')):
    m=re.search(r'BATTLE_PROFILE (\{.*\})',open(f,errors='ignore').read()); t,q,h,r=f.split('/')[-1][:-4].split('-')
    if not m: print('none',f); continue
    j=json.loads(m.group(1)); s=j['frameStepMs']; R.setdefault((h,q),{}).setdefault(t,[]).append((s['mean'],s['p50'],s['p95'],j['frameIntervalMs']['p50'],j['gpu']['vertices']['mean'],j['gpu']['particles']['mean'],s['n']))
for k,v in R.items():
    a,b=v['before'],v['after']
    print(k); 
    for i,n in enumerate(('mean','p50','p95','between','vertices','particles')):
        x,y=[st.median(r[i] for r in z) for z in(a,b)]; print(f'  {n:9} {x:9.1f} -> {y:9.1f}  {100*(y/x-1):+.0f}%   before {[round(r[i],1) for r in a]} after {[round(r[i],1) for r in b]}')
