"""within.py DIR SIDE REGEX...: ms a frame spent in functions matching each regex (name@file) with all they call, by squad."""
import glob,json,re,sys
for f in sorted(glob.glob(f"{sys.argv[1]}/{sys.argv[2]}-*.cpu.json")):
    j=json.load(open(f)); p=j["profile"]; n=len(j["raw"]["step"]); N={x["id"]:x for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}
    nm=lambda i:f"{N[i]['callFrame']['functionName']}@{N[i]['callFrame']['url'].split('/')[-1].split('?')[0]}"
    out=[]
    for rx in sys.argv[3:]:
        hit={}
        for i in N:
            k=i; ok=False
            while k and not ok: ok=bool(re.search(rx,nm(k))); k=up.get(k)
            hit[i]=ok
        out.append(f"{rx}: {sum(dt for s,dt in zip(p['samples'],p['timeDeltas']) if hit[s])/1000/n:.3f}")
    print(f.split("/")[-1],n,"frames"," | ".join(out))
