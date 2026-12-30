"""Poses a figure in 3D before it is drawn:

    <venv>/bin/python scripts/series/puppet/puppet.py <pose.json> [...] --out <folder>

For each pose: `<name>.png` from the film's camera, `<name>-above.png`,
`<name>-side.png` and `<name>.json`. Ends with 1 if a pose was refused: a paw
that its arm does not reach, parts that pass through each other, or parts that
should touch and do not. README.md says how to write a pose and how to get Blender's module.
"""

import argparse
import json
import sys
import time
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)

sys.path.insert(0, str(Path(__file__).parent))
from pictures import render
from report import faults, work_out


def main() -> int:
    asked = argparse.ArgumentParser(description=__doc__)
    asked.add_argument("poses", nargs="+", type=Path)
    asked.add_argument("--out", type=Path, required=True)
    asked.add_argument("--no-pictures", action="store_true")
    asked.add_argument("--through", help="a thing that one more picture shows as if of glass")
    it = asked.parse_args()
    it.out.mkdir(parents=True, exist_ok=True)
    wrong = 0
    for path in it.poses:
        begun = time.time()
        pose, name = json.loads(path.read_text()), path.stem
        view, figures, parts, report = work_out(pose)
        (it.out / f"{name}.json").write_text(json.dumps(report, indent=1))
        if not it.no_pictures:
            render(view, figures, parts, it.out, name, it.through)
        bad = faults(report)
        wrong += bool(bad)
        print(f"{'REFUSED' if bad else 'ok     '} {name} ({time.time() - begun:.0f} s)")
        for line in bad + report["notes"]:
            print(f"  {line}")
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main())
