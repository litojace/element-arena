"""The tables of docs/story-audio/README.md, from measure.py's numbers.

    python3 scripts/story-audio/tables.py out.json
"""
import json
import sys
from collections import Counter, defaultdict

import numpy as np

comics = json.load(open(sys.argv[1]))
chapters = defaultdict(list)
for c in comics:
    chapters[c["id"].split(".")[0]].append(c)
name = lambda k: "Finale" if k == "c8" else k[2:]

print("| Chapter | Comics | Minutes | Sounds a minute | A panel | Of them pops and page turns | 3 or more at once | Most at once | With music | Places, changes |")
print("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
for k, cs in chapters.items():
    s = sum(c["seconds"] for c in cs)
    n = sum(c["starts"] for c in cs)
    kinds = Counter()
    for c in cs:
        kinds.update(c["kinds"])
    share = lambda f: sum(c[f] * c["seconds"] for c in cs) / s * 100
    print(f"| {name(k)} | {len(cs)} | {s / 60:.1f} | {n / s * 60:.0f} | {n / sum(c['panels'] for c in cs):.1f} "
          f"| {(kinds['pop'] + kinds['turn']) / n * 100:.0f}% | {share('three'):.0f}% | {max(c['most'] for c in cs)} "
          f"| {share('song'):.1f}% | {sum(c['places'] for c in cs)}, {sum(c['changes'] for c in cs)} |")


def score(w):
    return w["starts"] + 2 * w["kinds"] + 2 * w["most"] + w["jump"] / 4


print("\n| | Chapter, page | From | In 4 s | What |\n| --- | --- | --- | --- | --- |")
worst = []
for c in comics:
    best = max(c["windows"], key=score, default=None)
    if best:
        worst.append((score(best), c["id"], best))
worst.sort(key=lambda x: -x[0])
for i, (_, id, w) in enumerate(worst[:16], 1):
    print(f"| {i} | {id} `{w['panel']}` | {w['at']:.0f} s | {w['starts']} starts, {w['kinds']} kinds, up to {w['most']} at once, +{w['jump']:.0f} dB "
          f"| {', '.join(f'{a}×{b}' if b > 1 else a for a, b in w['cues'])} |")

levels = defaultdict(list)
for c in comics:
    for x in c["cue_db"]:
        levels[x["kind"]].append(x["db"])
print()
for k, v in levels.items():
    print(f"{k:6} n={len(v):4} median {np.median(v):.1f}  10-90%: {np.percentile(v, 10):.1f} to {np.percentile(v, 90):.1f}")
print("kinds of sound:", len({x["cue"] for c in comics for x in c["cue_db"]}))
