"""What a frame costs, one line a run: read-pace.py FILE [layers N]."""
import json
import sys
from statistics import mean, median

COLUMNS = [
    # name, width and decimals, how to read it from a frame, how to sum up
    ("draws", 7, 1, lambda f: f["draws"], mean),
    ("triangles", 11, 0, lambda f: sum(t for _, t in f["by"].values()), mean),
    ("screens", 9, 2, lambda f: sum(a for a, _ in f["by"].values()), mean),
    ("binds", 7, 0, lambda f: f["binds"], mean),
    ("shown", 7, 0, lambda f: f["shown"], mean),
    ("listed", 8, 0, lambda f: f["top"], mean),
    ("paint ms", 10, 2, lambda f: f["ms"], median),
    ("no draws", 10, 2, lambda f: f["js"], median),
    ("our step", 10, 2, lambda f: f["steps"], lambda frames: median(sum(frames, []))),
]


def layers(run, most):
    """The layers that fill the most, in screens a frame."""
    area = {}
    for frame in run["rows"]:
        for name, (filled, _) in frame["by"].items():
            area[name] = area.get(name, 0) + filled / len(run["rows"])
    for name, filled in sorted(area.items(), key=lambda x: -x[1])[:most]:
        print(f"    {filled:7.3f}  {name}")


runs = [json.loads(line) for line in open(sys.argv[1])]
most = int(sys.argv[3]) if len(sys.argv) > 3 else 0
print(f"{'build':8}{'level':8}{'mode':7}{'court':17}{'worn':6}"
      + "".join(f"{name:>{width}}" for name, width, *_ in COLUMNS))
for run in sorted(runs, key=lambda r: (r["mode"], r["court"], r["level"], r["worn"], r["tag"])):
    print(f"{run['tag']:8}{run['level']:8}{run['mode']:7}{run['court']:17}{run['worn']:6}"
          + "".join(f"{total([read(f) for f in run['rows']]):{width}.{places}f}"
                    for _, width, places, read, total in COLUMNS))
    layers(run, most)
