"""one-moment.py FILE.cpu.json FROM TO: own time by function between two moments (s) of a processor profile, and the same
functions' own time a second later on, to tell code that is always dear from code that was dear once."""
import collections,json,sys
j=json.load(open(sys.argv[1])); a,b=map(float,sys.argv[2:4]); p=j["profile"]; N={x["id"]:x for x in p["nodes"]}
name=lambda s:(lambda c:f"{c['functionName'] or '(anonymous)'}@{c['url'].split('/')[-1].split('?')[0]}:{c['lineNumber']+1}")(N[s]["callFrame"])
now,later=collections.Counter(),collections.Counter(); t=0; end=sum(p["timeDeltas"])/1e6
for s,dt in zip(p["samples"],p["timeDeltas"]):
    t+=dt/1e6
    if a<=t<b: now[name(s)]+=dt/1000
    elif t>=b+1: later[name(s)]+=dt/1000
print(sys.argv[1].split("/")[-1],f"{a}-{b} s")
for k,v in now.most_common(16):
    if "(program)" not in k: print(f"   {v:6.1f} ms   later {later[k]/(end-b-1):6.2f} ms a second   {k}")
why={x["callFrame"]["functionName"]+"@"+x["callFrame"]["url"].split("/")[-1].split("?")[0]:x["deoptReason"] for x in p["nodes"] if x.get("deoptReason")}
print("   thrown away by the compiler:",{k:v for k,v in why.items() if any(u in k for u in("stills","vertices","draw-commands","graphics-render"))})
