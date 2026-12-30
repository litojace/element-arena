"""Do his feet stay on the ground? Follows the skin of both feet through every clip, and fails if any sinks.

    python build_designs.py anime && python check_feet.py anime
"""
import pickle
import sys

import numpy as np

from designs import clips, rig, stance
from designs.shape import Shape
from designs.table import DESIGNS

SINKS = 0.012  # as deep as a sole may dip: less than grass hides


def lowest(frame, V, W, bones):
    """The height of the lowest of these skin points in one frame."""
    at = stance.world(bones, frame)
    P = np.column_stack([V, np.ones(len(V))])
    z = [P @ at[b][2] - at[b][2, :3] @ np.array(p, float) for b, (_, p) in bones.items()]
    return np.einsum("ij,ji->i", W, np.array(z)).min()


def main(name):
    sh = Shape(DESIGNS[name])
    skeleton = clips.skeleton(sh)
    names = skeleton.names
    _, model = pickle.loads(open(f"../out/design_{name}.sculpt.pickle", "rb").read())
    body = next(p for p in model.parts if p.name == "body")
    W = rig.weights(body, sh, names)
    foot = W[:, [i for i, b in enumerate(names) if b.startswith(("foot", "toes"))]].sum(axis=1) > 0.5
    sample, bad = clips.sampler(skeleton, sh), 0
    for clip in clips.clips():
        lows = [lowest(f, body.V[foot], W[foot], skeleton.bones) for f in sample(clip)]
        ok = min(lows) >= -SINKS
        bad += not ok
        print(f"{'ok  ' if ok else 'BAD '} {name} {clip.name:8} lowest sole {min(lows):+.3f} at frame {int(np.argmin(lows))}")
    sys.exit(1 if bad else 0)


main(sys.argv[1])
