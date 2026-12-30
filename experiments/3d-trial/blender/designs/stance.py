"""Feet that push off as feet do: when a heel rises, the toes bend back and stay flat, and no sole sinks into the ground."""
import numpy as np
from scipy.spatial.transform import Rotation as R

from kit.paint import step

FLAT, FREE = 0.02, 0.1  # how high the ball of a foot is while its toes lie flat, and when they are free of the ground


def world(bones, frame, only=None):
    """Each bone's matrix in the world, for one frame of a clip: (bones, 10), place, turn (w x y z) and size."""
    at = {}
    for (b, (up, p)), v in zip(bones.items(), frame):
        if only and b not in only:
            continue
        M = np.eye(4)
        M[:3, :3] = R.from_quat(v[[4, 5, 6, 3]]).as_matrix() * v[7:]
        M[:3, 3] = np.array(p, float) - (bones[up][1] if up else 0) + v[:3]
        at[b] = at[up] @ M if up else M
    return at


def plant(frames, sh, bones):
    """The same frames, with his toes bent and his feet lifted where the ground asks for it."""
    names, l = list(bones), sh.d.limbs
    ball = np.array(bones["toesR"][1])
    sole = {"foot": ([l.apart, 0.09, 0], [l.apart, ball[1], 0]), "toes": ([l.apart, sh.toe(0)[1] - 0.02, 0],)}
    for frame in frames:
        for t, s in (("R", 1), ("L", -1)):
            foot, toes, leg = "foot" + t, "toes" + t, "leg" + t
            only = ("root", "hips", leg, foot, toes)
            here = lambda at, b, p: (at[b] @ np.append(np.array(p) * [s, 1, 1] - bones[b][1], 1))[2]
            at = world(bones, frame, only)
            ahead = at[foot][:3, 1] / np.linalg.norm(at[foot][:3, 1])
            tipped = np.arcsin(np.clip(ahead[2], 0, 1))  # his front is -y: the heel is up when +y points up
            near = step(FREE, FLAT, here(at, foot, sole["foot"][1]))
            frame[names.index(toes), 3:7] = R.from_rotvec([-tipped * near, 0, 0]).as_quat()[[3, 0, 1, 2]]
            at = world(bones, frame, only)
            low = min(here(at, b + t, p) for b, ps in sole.items() for p in ps)
            if low < 0:
                frame[names.index(foot), :3] += np.linalg.solve(at[leg][:3, :3], [0, 0, -low])
    return frames
