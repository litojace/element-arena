"""Which drawing code a frame's triangles come from (shapes.spec.ts).

read-shapes.py out.jsonl [rows] [callers]: for each run, the triangles a frame
on average and at most, and in how many of its frames, by the innermost
`callers` functions (1: the drawing function; more: who asked it to).
"""

import collections
import json
import re
import sys

path = sys.argv[1]
show = int(sys.argv[2]) if len(sys.argv) > 2 else 20
callers = int(sys.argv[3]) if len(sys.argv) > 3 else 2


def short(who):
    """The functions and files, without their lines."""
    return " < ".join(re.sub(r":\d+$", "", f) for f in who.split(" < ")[:callers])


for line in open(path):
    run = json.loads(line)
    rows = run["rows"]
    total, most, seen = (collections.Counter() for _ in range(3))
    for row in rows:
        frame = collections.Counter()
        for who, n in row.items():
            if n > 0:
                frame[short(who)] += n
        for who, n in frame.items():
            total[who] += n / len(rows)
            most[who] = max(most[who], n)
            seen[who] += 1
    everything = sum(total.values())
    print(
        f"\n{run['tag']} {','.join(run['heroes'])} {run['mode']} {run['level']} "
        f"worn {run['worn']}: {everything:.0f} triangles a frame, {len(rows)} frames"
    )
    print("average  share   most  frames  drawn by")
    for who, n in total.most_common(show):
        print(
            f"{n:7.0f} {100 * n / everything:5.1f}% {most[who]:6.0f} {seen[who]:7}  {who}"
        )
