import json,re,collections,sys
from importlib.machinery import SourceFileLoader
a0=sys.argv; sys.argv=["x"]; S=SourceFileLoader("sb","shapes-by.py").load_module()
NUM={0:7,1:0,2:0,3:4,4:2,5:2,6:3,7:2,8:0,9:0,10:6,11:6,14:0,15:0,16:2,17:2,18:1,21:8,22:6,100:7,101:5,102:1,103:5,104:2,105:2}; EACH={102:4,104:2,105:2}
ALPHA={6:[2],7:[1],100:[5]}
def parse(nums):
    i=0;key=[];pts=[];st=False;ok=True
    while i<len(nums):
        c=int(nums[i])
        if c not in NUM: return None
        n=NUM[c]+(EACH[c]*int(nums[i+1]) if c in EACH else 0); a=list(nums[i+1:i+1+n]); 
        for k in ALPHA.get(c,[]): a[k]=0
        key.append((c,*[round(x,2) for x in a])); i+=1+n
        if c==100: st=True; pts.append((a[1],a[2]))
        elif c==102 : pts+=list(zip(a[1::2],a[2::2]))
        elif c in(104,105): pts+=list(zip(a[2::2],a[3::2]))
        elif c in(101,103): pts+=[(a[0]-a[2],a[1]-a[3]),(a[0]+a[2],a[1]+a[3])]
        elif c in(4,5): pts.append((a[0],a[1]))
        elif c==10: pts+=[(a[0],a[1]),(a[2],a[3]),(a[4],a[5])]
    return tuple(key),pts,st
for sq in("mossloth","voltkit"):
    F=[json.loads(l) for l in open(f"still/{sq}.jsonl")]; n=len(F); tot=collections.Counter(); seen=collections.defaultdict(dict); bad=0
    P={}
    for f,fr in enumerate(F):
        for who,tri,*nums in fr:
            o=S.owner(who); tot[o]+=tri; r=parse(nums)
            if r is None: bad+=1; continue
            k=(o,r[0]); seen[k][f]=seen[k].get(f,0)+tri; P[k]=(r[1],r[2])
    NEED=int(a0[1]) if len(a0)>1 else 6
    still=collections.Counter(); kept=collections.Counter(); box=collections.defaultdict(lambda: collections.defaultdict(list)); spans=collections.defaultdict(list)
    for k,fs in seen.items():
        L=sorted(fs); run=[L[0]]
        for x in L[1:]+[10**9]:
            if x==run[-1]+1: run.append(x); continue
            if len(run)>=NEED:
                t=sum(fs[y] for y in run); still[k[0]]+=t; spans[k[0]].append(len(run)*.2)
                if P[k][1]: kept[k[0]]+=t
            run=[x]
    print(f"\n{sq}: {n} frames, {sum(tot.values())/n:.0f} a frame, unread slices {bad}; still {sum(still.values())/n:.0f}")
    print("   avg   still  share  of it already kept   longest s")
    for k,v in tot.most_common(26): print(f"{v/n:6.0f} {still[k]/n:6.0f}  {100*still[k]/v:4.0f}%  {kept[k]/n:6.0f}   {max(spans[k],default=0):.1f}  {k}")
    print("still parts, by line:")
    LN=collections.Counter(); 
    for f,fr in enumerate(F):
        for who,tri,*nums in fr:
            o=S.owner(who); r=parse(nums); k=(o,r[0]); 
            L=sorted(seen[k]); 
            i=j=f
            while i-1 in seen[k]: i-=1
            while j+1 in seen[k]: j+=1
            if j-i+1>=NEED and o.startswith("MOVE"):
                x=[p[0] for p in r[1]]; y=[p[1] for p in r[1]]
                LN[(who.split(" < ")[0]," < ".join(z.split("@")[0] for z in who.split(" < ")[1:3]))]+=tri; box[o][who.split(" < ")[0]]=(round(max(x)-min(x)),round(max(y)-min(y))) if x else 0
    for k,v in LN.most_common(16): print(f"  {v/n:6.0f} {k[0]} < {k[1]}", [b.get(k[0]) for b in box.values() if k[0] in b][:1])
