"""lag.py DIR: how far the fight on screen was behind the clock in each probed run, over the sample (4 s to 16 s)."""
import json, glob, sys, numpy as np
for f in sorted(glob.glob(sys.argv[1] + "/*.json")):
    j = json.load(open(f)); a = np.array(j["rows"], float); t = (a[:, 0] - j["from"]) / 1000
    m = (t > 4) & (t < 16) & (a[:, 3] < 29); lag = t[m] - a[m, 3]
    print(f"{f.split('/')[-1][:-5]:38s} behind: mean {lag.mean():.2f} s  worst {lag.max():.2f} s  frames over 0.2 s behind {100*np.mean(lag>.2):.0f}%")
