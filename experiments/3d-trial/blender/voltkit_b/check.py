"""Measures version B's body in every frame of every clip: python -m voltkit_b.check

Nothing stretches, knees point ahead, and no sole goes under the ground.
"""
import sys

import numpy as np
from scipy.spatial.transform import Rotation as R

from . import clips, shape
from .rig import BONES, NAMES

SOLE = {"heel": (0, 0.05, -0.128), "ball": (0.01, -0.17, -0.135), "toe": (0.01, -0.27, -0.09)}  # from the hock


def placed(data):
    """World place, turn and size of every bone in one frame."""
    out = {}
    for i, b in enumerate(NAMES):
        parent, at = BONES[b]
        up = np.asarray(at, float) - (BONES[parent][1] if parent else 0)
        loc, turn, size = data[i, :3], R.from_quat(data[i, 3:7][[1, 2, 3, 0]]), data[i, 7:]
        M = np.eye(4)
        M[:3, :3], M[:3, 3] = turn.as_matrix() * size, up + loc
        out[b] = out[parent] @ M if parent else M
    return out


def main():
    bad = []
    for c in clips.clips():
        low, stretch, back = 9.0, 1.0, 0
        for f, data in enumerate(clips.sample(c)):
            at = placed(data)
            joint = lambda b: at[b][:3, 3]
            for t in "RL":
                for a, b in (("arm", "fore"), ("fore", "hand"), ("leg", "shin"), ("shin", "foot")):
                    rest = np.linalg.norm(np.subtract(BONES[a + t][1], BONES[b + t][1]))
                    stretch = max(stretch, np.linalg.norm(joint(a + t) - joint(b + t)) / rest)
                low = min(low, *((at["foot" + t] @ [*p, 1])[2] for p in SOLE.values()))
                hip, knee, hock = (joint(b + t) for b in ("leg", "shin", "foot"))
                ahead = at["hips"][:3, :3] @ [0, -1, 0]
                back += (knee - (hip + hock) / 2) @ ahead < -0.01
        fine = stretch <= 1.1 and low > -0.03 and not back
        print(f"{'ok  ' if fine else 'FAIL'} {c.name:8} longest limb x{stretch:.3f}  lowest sole {low:+.3f}  knees bent back {back}")
        bad += [] if fine else [c.name]
    sys.exit(f"voltkit_b check: look at {', '.join(bad)}" if bad else 0)


main()
