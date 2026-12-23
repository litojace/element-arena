"""How far apart a page's figures stand on two casts, to find the crowded ones.

    python3 -I scripts/story-cast/gaps.py <pages> [size-lang] [least gap]

Reads the notes pages.spec.ts leaves and prints every two neighbors on one
line, closer than `least gap` px (4) on the 2.0 cast, with today's gap next
to it (a minus: their boxes overlap), and every figure whose box runs past
its panel's edge.
"""
import json
import sys
from pathlib import Path

SAME_LINE = 6  # px between two figures' feet, at most


def panels(folder, page):
    return json.loads((folder / page).read_text())["panels"]


def neighbors(panel):
    """Each figure and the next one to its right on its line, and the gap."""
    row = sorted(panel["figures"], key=lambda f: f["body"]["x"])
    foot = lambda f: f["body"]["y"] + f["body"]["height"]
    for i, a in enumerate(row):
        for b in row[i + 1 :]:
            if abs(foot(a) - foot(b)) <= SAME_LINE:
                gap = b["body"]["x"] - (a["body"]["x"] + a["body"]["width"])
                yield f'{a["who"]}-{b["who"]}', round(gap, 1)
                break


def past_edges(panel):
    left = panel["box"]["x"]
    right = left + panel["box"]["width"]
    for f in panel["figures"]:
        x, w = f["body"]["x"], f["body"]["width"]
        over = max(left - x, x + w - right)
        if over > 0:
            yield f["who"], round(over, 1)


def main(pages, size="667x375-en", least="4"):
    today, new = (Path(pages) / cast / size for cast in ("today", "polished"))
    for note in sorted(p.name for p in new.glob("*.json")):
        if not (today / note).exists():
            print(f"{note}: not on today's cast")
            continue
        for old, now in zip(panels(today, note), panels(new, note)):
            was = dict(neighbors(old))
            for pair, gap in neighbors(now):
                if gap < float(least):
                    print(f"{note[:-5]}  {pair}  {gap}  (today {was.get(pair)})")
            before = dict(past_edges(old))
            for who, over in past_edges(now):
                print(f"{note[:-5]}  {who} past the edge by {over}  (today {before.get(who, 0)})")


main(*sys.argv[1:])
