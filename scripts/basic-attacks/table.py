#!/usr/bin/env python3
"""The loudness of each basic attack as a table (README.md):
table.py <loudness-*.json>... Each row is the mean over the files' courts."""
import json
import statistics as st
import sys

# A picture counts while it changes at least this share of the move's peak.
STAYS = 0.05


def one(row, ms):
    """One cast's numbers, with the court's own standing effects taken off."""
    quiet = row["quiet"]["all"]
    frames = row["frames"]
    alls = [max(0, f["all"] - quiet) for f in frames]
    top = max(alls)
    at = frames[alls.index(top)]
    return {
        "cover": max(f["cover"] for f in frames),
        "bright": at["bright"],
        "color": at["color"],
        "pieces": max(f["pieces"] for f in frames) - row["quiet"]["pieces"],
        "edges": max(f["edges"] for f in frames),
        "stays": sum(a > STAYS * top for a in alls) * ms,
        "peak": top,
        "total": sum(alls) * ms / 1000,
        "second": sum(alls) * ms / max(row["cooldown"], 0.001) / 1000,
    }


def main(files):
    by_move = {}
    for file in files:
        data = json.load(open(file))
        for row in data["rows"]:
            key = (row["id"], row["move"])
            by_move.setdefault(key, []).append(one(row, data["ms"]))
    rows = [
        (key, {k: st.mean(c[k] for c in casts) for k in casts[0]})
        for key, casts in by_move.items()
    ]
    rows.sort(key=lambda r: -r[1]["total"])
    print("| # | Move | Covers ‰ | Brightness | Color | Pieces | Edges px | Stays ms | Peak | Whole cast |")
    print("|--:|---|--:|--:|--:|--:|--:|--:|--:|--:|")
    for n, ((champion, move), r) in enumerate(rows, 1):
        print(
            f"| {n} | {move} ({champion.capitalize()}) | {r['cover']:.1f} | {r['bright']:.0f} | {r['color']:.0f}"
            f" | {r['pieces']:.0f} | {r['edges']:.0f} | {r['stays']:.0f} | {r['peak']:.2f} | {r['total']:.2f} |"
        )
    print("\nMedian:", {k: round(st.median(r[k] for _, r in rows), 2) for k in rows[0][1]})


main(sys.argv[1:])
