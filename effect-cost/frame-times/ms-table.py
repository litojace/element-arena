"""ms-table.py DIR: ms before -> after, median of the rounds, and the worst single frame's script over all of them."""
import glob,json,re,statistics as st,sys
R={}
for f in glob.glob(sys.argv[1]+'/*-*-*-*.log'):
    m=re.search(r'BATTLE_PROFILE (\{.*\})',open(f,errors='ignore').read())
    if m: side,q,h,_=f.split('/')[-1][:-4].split('-'); R.setdefault((q,h),{}).setdefault(side,[]).append(json.loads(m[1]))
md=lambda L,*k:st.median([(lambda d:[d:=d[x] for x in k][-1])(j) for j in L])
print("| Squad | Level | Script p50 | Script p95 | Worst script frame | Between p50 | Between p95 | Frames over 50 ms |\n|---|---|---|---|---|---|---|---|")
for (q,h),s in sorted(R.items(),key=lambda t:(t[0][0]!="low",t[0][1]!="voltkit",t[0][1])):
    b,a=s["before"],s["after"]; F=lambda *k:f"{md(b,*k):.1f} -> {md(a,*k):.1f}"
    long=lambda L:st.median([100*j["longFrames"]/j["frameIntervalMs"]["n"] for j in L])
    print(f"| {h} | {q} | {F('frameStepMs','p50')} | {F('frameStepMs','p95')} | {max(j['frameStepMs']['max'] for j in b):.0f} -> {max(j['frameStepMs']['max'] for j in a):.0f} | {F('frameIntervalMs','p50')} | {F('frameIntervalMs','p95')} | {long(b):.0f}% -> {long(a):.0f}% |")
