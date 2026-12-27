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
    kind = "pace" if "rows" in run else "profile" if "profile" in run else "live"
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


def gaps(run):
    """The time between frames, in ms, shortest first."""
    starts = [frame[0] for frame in run["frames"]]
    return sorted(b - a for a, b in zip(starts, starts[1:]))


def spread(read):
    """The lowest and highest of a build's runs: how much is noise."""
    def show(builds):
        return " | ".join(f"{min(all):.1f}-{max(all):.1f}" for all in ([read(run) for run in builds[tag]] for tag in ("old", "new")))
    return show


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
    ("median frame ms", 1, lambda run: gaps(run)[len(gaps(run)) // 2]),
    ("95% under, ms", 1, lambda run: gaps(run)[int(len(gaps(run)) * 0.95)]),
    ("slowest ms", 0, lambda run: gaps(run)[-1]),
    ("script ms", 2, each(lambda run: run["metrics"]["ScriptDuration"])),
    ("styles ms", 2, each(lambda run: run["metrics"]["RecalcStyleDuration"])),
    ("layout ms", 2, each(lambda run: run["metrics"]["LayoutDuration"])),
    ("main thread ms", 1, threads("renderer/main")),
    ("GPU process ms", 1, threads("GPU")),
])
pace_of = lambda run: (len(run["frames"]) - 1) * 1000 / (run["frames"][-1][0] - run["frames"][0][0])
print("\nframes a second, lowest-highest round, old | new")
for (case, level), builds in runs.get("live", {}).items():
    if len(builds) == 2:
        print(f"{case:6}{level:8}{spread(pace_of)(builds)}")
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
    asked = {tag: {} for tag in builds}
    for tag, some in builds.items():
        for run in some:
            for name, ms in run.get("by", {}).items():
                asked[tag][name] = asked[tag].get(name, 0) + ms / len(some)
    print(f"\nwho asked for a frame's work, {case} {level}: ms a frame, old > new")
    parts = set(asked["old"]) | set(asked["new"])
    for name in sorted(parts, key=lambda n: -asked["new"].get(n, 0) - asked["old"].get(n, 0))[:most]:
        a, b = asked["old"].get(name, 0), asked["new"].get(name, 0)
        print(f"{a:8.2f} > {b:5.2f} {b - a:+6.2f}   {name}")
    print(f"\nprofile {case} {level}: ms a frame, old > new"
          f"\n{'with all it calls':>24}{'its own':>20}")
    grown = sorted(names, key=lambda n: total["old"].get(n, none)[1] - total["new"].get(n, none)[1])
    for name in grown[:most]:
        a, b = total["old"].get(name, none), total["new"].get(name, none)
        print(f"{a[1]:8.2f} > {b[1]:5.2f} {b[1] - a[1]:+6.2f}{a[0]:10.2f} > {b[0]:5.2f}   {name}")
