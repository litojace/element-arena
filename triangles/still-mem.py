import json,collections
src=open("still-by.py").read().split("for sq in(")[0]; exec(src)
T=collections.Counter
for sq in("mossloth","voltkit"):
    F=[json.loads(l) for l in open(f"still/{sq}.jsonl")]; n=len(F); seen=collections.defaultdict(dict); st={}
    tot=T(); per=[T() for _ in F]
    for f,fr in enumerate(F):
        for who,tri,*nums in fr:
            o=S.owner(who); r=parse(nums); k=(o,r[0]); seen[k][f]=seen[k].get(f,0)+tri; st[k]=r[2]; tot[o]+=tri; per[f][o]+=tri
    hold=[T() for _ in F]; new=T(); keptnew=T()
    for k,fs in seen.items():
        L=sorted(fs); runs=[]; run=[L[0]]
        for x in L[1:]+[10**9]:
            if x==run[-1]+1: run.append(x)
            else: runs.append(run); run=[x]
        for run in runs:
            if len(run)>=6:
                for y in run: hold[y][k[0]]+=fs[y]
    whole=sum(tot.values())/n
    print(sq,round(whole))
    for o in ("sunfire-pillar","radiant-flare","riptide-wave","seed-spit","thunderstorm","leaf-storm","splat","cinder-snap","overgrowth","sloth-time"):
        ks=[k for k in tot if o in k and k.startswith("MOVE")]
        if not ks: continue
        k=ks[0]; h=[x[k] for x in hold]; m=max(h); on=[f for f in range(n) if h[f]]
        print(f"  {o:15} avg {tot[k]/n:5.0f} still {sum(h)/n:4.0f} ({100*sum(h)/tot[k]:.0f}%) most held at once {m} tri = {m*84/1024:.0f} KB; frames holding {len(on)}/{n}, there {sum(h[f] for f in on)/max(1,len(on)):.0f} of {sum(per[f][k] for f in on)/max(1,len(on)):.0f}")
    allh=[sum(x.values()) for x in hold]; print("  moves+all still, avg",round(sum(allh)/n), "peak frame", max(sum(p.values()) for p in per))
