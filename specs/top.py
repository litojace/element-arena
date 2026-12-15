import json, sys, collections
ev = json.load(open(sys.argv[1]))["traceEvents"]
names = {}
for e in ev:
    if e.get("ph") == "M" and e.get("name") == "thread_name": names[(e["pid"], e["tid"])] = e["args"]["name"]
tot = collections.Counter(); thr = collections.Counter()
for e in ev:
    if e.get("ph") == "X" and "dur" in e:
        t = names.get((e["pid"], e["tid"]), "?")
        tot[(t, e["name"])] += e["dur"]
for (t, n), d in tot.most_common(28): print(f"{d/3000:8.1f} ms/s  {t[:28]:28} {n}")
