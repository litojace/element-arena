import json, sys, collections
ev = json.load(open(sys.argv[1]))["traceEvents"]
names = {}
for e in ev:
    if e.get("ph") == "M" and e.get("name") == "thread_name": names[(e["pid"], e["tid"])] = e["args"]["name"]
tot = collections.Counter(); cnt = collections.Counter()
for e in ev:
    if e.get("ph") == "X" and "dur" in e and names.get((e["pid"], e["tid"])) == "CrRendererMain":
        tot[e["name"]] += e["dur"]; cnt[e["name"]] += 1
for n, d in tot.most_common(int(sys.argv[2]) if len(sys.argv) > 2 else 22): print(f"{d/3000:8.1f} ms/s  x{cnt[n]:<5} {n}")
