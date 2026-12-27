"""Two builds side by side, from matrix.sh: read-matrix.py FILE [FUNCTIONS].

FUNCTIONS: how many of the functions that cost the new build most over the
old one to list for each profiled case (30).
"""
import json
import sys
from statistics import mean

runs = {}
for line in open(sys.argv[1]):
    run = json.loads(line)
    kind = "pace" if "rows" in run else "live" if "threads" in run else "profile"
    runs.setdefault(kind, {}).setdefault((run["case"], run["level"]), {}).setdefault(run["tag"], []).append(run)
most = int(sys.argv[2]) if len(sys.argv) > 2 else 30


def pair(read, builds, places):
    """What `read` says of each build's runs, and the change."""
    a, b = (mean(read(run) for run in builds[tag]) for tag in ("old", "new"))
    change = f"{(b / a - 1) * 100:+.0f}%" if a else ""
    return f"{a:.{places}f} > {b:.{places}f} {change}"


def table(kind, columns):
    print(f"\n{kind:14}" + "".join(f"{name:>22}" for name, *_ in columns) + "  same fight")
    for (case, level), builds in runs.get(kind, {}).items():
        if len(builds) < 2:
            continue
        fights = {run["fought"]["print"] for tag in builds for run in builds[tag]}
        print(f"{case:6}{level:8}"
              + "".join(f"{pair(read, builds, places):>22}" for _, places, read in columns)
              + f"  {'yes' if len(fights) == 1 else 'NO'} x{min(len(b) for b in builds.values())}")


def frames(read):
    return lambda run: mean(read(frame) for frame in run["rows"])


def each(seconds):
    """ms a frame of something counted in seconds over the run."""
    return lambda run: seconds(run) * 1000 / len(run["frames"])


def threads(start):
    return each(lambda run: sum(s for name, s in run["threads"].items() if name.startswith(start)))


table("pace", [
    ("draws", 0, frames(lambda f: f["draws"])),
    ("triangles", 0, frames(lambda f: sum(t for _, t in f["by"].values()))),
    ("screens filled", 2, frames(lambda f: sum(a for a, _ in f["by"].values()))),
    ("paint ms", 1, frames(lambda f: f["ms"])),
    ("our step ms", 2, lambda run: mean(sum((f["steps"] for f in run["rows"]), []))),
    ("textures MB", 0, lambda run: run["textures"][1]),
])
table("live", [
    ("frames a second", 1, lambda run: (len(run["frames"]) - 1) * 1000 / (run["frames"][-1][0] - run["frames"][0][0])),
    ("script ms", 2, each(lambda run: run["metrics"]["ScriptDuration"])),
    ("styles ms", 2, each(lambda run: run["metrics"]["RecalcStyleDuration"])),
    ("layout ms", 2, each(lambda run: run["metrics"]["LayoutDuration"])),
    ("main thread ms", 1, threads("renderer/main")),
    ("GPU process ms", 1, threads("GPU")),
])
for (case, level), builds in runs.get("profile", {}).items():
    if len(builds) < 2:
        continue
    total = {tag: {} for tag in builds}
    for tag, some in builds.items():
        for run in some:
            for name, (own, whole) in run["profile"].items():
                at = total[tag].setdefault(name, [0, 0])
                at[0] += own / len(some)
                at[1] += whole / len(some)
    names = set(total["old"]) | set(total["new"])
    none = [0, 0]
    print(f"\nprofile {case} {level}: ms a frame, old > new"
          f"\n{'with all it calls':>24}{'its own':>20}")
    grown = sorted(names, key=lambda n: total["old"].get(n, none)[1] - total["new"].get(n, none)[1])
    for name in grown[:most]:
        a, b = total["old"].get(name, none), total["new"].get(name, none)
        print(f"{a[1]:8.2f} > {b[1]:5.2f} {b[1] - a[1]:+6.2f}{a[0]:10.2f} > {b[0]:5.2f}   {name}")
