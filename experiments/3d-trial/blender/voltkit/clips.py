"""Voltkit's movements, as poses on a timeline.

A clip is a table of channels, each a list of (frame, value). Values between
keys ease in and out (a shape-keeping cubic, so nothing overshoots unless a key
says so). Angles are degrees about the world's axes at rest:
  rx  + leans or nods forward     ry  + tips to the picture's right
  rz  + turns to the picture's right
Arms: `down` from the resting A-pose, `swing` + back / - forward, `yaw`, and
`bend` at the elbow. Legs are set against the ground, not the hips, so feet
stay where they are put while the body moves over them.
"""
from dataclasses import dataclass

import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as R

from . import shape
from .rig import BONES

FPS = 30


@dataclass
class Clip:
    name: str
    frames: int
    loop: bool
    keys: dict


def mirror(name, clip):
    """The same movement with the other hand."""
    out = {}
    for ch, ks in clip.keys.items():
        bone, what = ch.split(".")
        if bone[-1] in "RL" and bone not in ("R", "L"):
            bone = bone[:-1] + ("L" if bone[-1] == "R" else "R")
        sign = -1 if what in ("rz", "ry", "x") else 1
        out[f"{bone}.{what}"] = [(f, v * sign) for f, v in ks]
    return Clip(name, clip.frames, clip.loop, out)


def _track(clip, ks, t):
    ks = sorted(ks)
    f, v = [k[0] for k in ks], [float(k[1]) for k in ks]
    if len(ks) == 1:
        return np.full(len(t), v[0])
    if clip.loop:
        n = clip.frames
        if f[-1] < n + f[0]:
            f, v = f + [n + f[0]], v + [v[0]]
        f = [a - n for a in f[:-1]] + f + [a + n for a in f[1:]]
        v = v[:-1] + v + v[1:]
    return PchipInterpolator(f, v)(np.clip(t, f[0], f[-1]))


def _about(axis, degrees):
    return R.from_rotvec(np.outer(np.radians(degrees), axis))


@dataclass(frozen=True)
class Skeleton:
    """What a body needs for these movements: its bones, and how its resting arms turn to where version A's rest."""

    bones: dict
    aim: dict
    gaze: float = 0.0  # the most degrees his face may tip up or down, however his back bends; 0: as the clip says
    on_ground: bool = False  # his soles stay on the ground when his hips sink, and his legs fold

    @property
    def names(self):
        return list(self.bones)


OWN = Skeleton(BONES, {"R": R.identity(), "L": R.identity()})


def _bend_axis(s):
    a = shape.ELBOW * [s, 1, 1] - shape.SHOULDER * [s, 1, 1]
    a = a / np.linalg.norm(a)
    return np.array([a[2], 0, -a[0]])


STAND = {  # what a channel is when a clip says nothing of it
    "armR.down": 38, "armL.down": 38, "armR.swing": -6, "armL.swing": -6, "foreR.bend": 22, "foreL.bend": 22,
}


def sample(clip, body=OWN):
    """(frames + 1, bones, 10): place, turn (w x y z) and size of each bone against its parent."""
    names, bones = body.names, body.bones
    t = np.arange(clip.frames + 1, dtype=float)
    ch = {k: np.full(len(t), v, float) for k, v in STAND.items()}
    for k, ks in clip.keys.items():
        ch[k] = _track(clip, ks, t)
    get = lambda k: ch.get(k, np.zeros(len(t)))
    if body.gaze:
        back = get("hips.rx") + get("chest.rx")
        ch["head.rx"] = body.gaze * np.tanh((back + get("head.rx")) / body.gaze) - back
    out = np.zeros((len(t), len(names), 10))
    out[..., 3] = 1
    out[..., 7:] = 1

    def put(bone, rot=None, loc=None, size=None):
        i = names.index(bone)
        if rot is not None:
            out[:, i, 3:7] = rot.as_quat()[:, [3, 0, 1, 2]]
        if loc is not None:
            out[:, i, :3] = loc
        if size is not None:
            out[:, i, 7:] = size

    e = lambda b: R.from_euler("yxz", np.column_stack([get(b + ".ry"), get(b + ".rx"), get(b + ".rz")]), degrees=True)
    p = lambda b: np.column_stack([get(b + ".x"), get(b + ".y"), get(b + ".z")])

    def puff(b):  # sq < 0 squashed, > 0 stretched, volume kept
        z = 1 + get(b + ".sq")
        return np.column_stack([z**-0.5, z**-0.5, z])

    for b in names:
        if b[:3] in ("arm", "for", "leg", "foo"):
            continue
        put(b, e(b), p(b), puff(b))
    for s, tag in ((1, "R"), (-1, "L")):
        a, f = "arm" + tag, "fore" + tag
        turn = (
            _about((0, 0, 1), get(a + ".yaw") * s)
            * _about((1, 0, 0), get(a + ".swing"))
            * _about((0, 1, 0), get(a + ".down") * s)
        )
        put(a, turn * body.aim[tag], p(a), puff(a))
        put(f, body.aim[tag].inv() * _about(_bend_axis(s), get(f + ".bend")) * body.aim[tag], size=puff(f))
        l, ft = "leg" + tag, "foot" + tag
        hips, hp = e("hips"), p("hips")
        pivot = np.array(bones[l][1]) - np.array(bones["hips"][1])
        want = pivot + hp * np.array([0.75, 0.75, 0.55]) + p(l) + get("legs.follow")[:, None] * (hips.apply(pivot) - pivot + hp * [0.25, 0.25, 0.45])
        place = hips.inv().apply(want - hp) - pivot
        put(l, hips.inv() * e(l), place, puff(l))
        sunk = np.maximum(-0.55 * hp[:, 2], 0) * (1 - get("legs.follow")) * body.on_ground
        put(ft, e(ft), np.column_stack([sunk * 0, sunk * 0, sunk]) if body.on_ground else None)
    return out


def _idle():
    n = 72
    wave = lambda a, shift=0, base=0, beats=1: [
        (f, base + a * np.sin(2 * np.pi * (f / n * beats - shift))) for f in np.linspace(0, n, 12 * beats, endpoint=False)
    ]
    k = {
        "root.sq": wave(0.014, 0.02, 0, 2), "hips.z": wave(0.008, 0.02, -0.006, 2), "hips.x": wave(0.012), "hips.ry": wave(1.6),
        "chest.sq": wave(0.022, 0.08, 0.006, 2), "chest.ry": wave(-1.4, 0.06), "chest.rx": wave(1.0, 0.1, 1, 2),
        "head.ry": wave(2.6, 0.12), "head.rx": wave(1.8, 0.16, -2, 2), "head.z": wave(0.006, 0.14, 0, 2), "head.rz": wave(2.5, 0.3),
        "armR.down": wave(3, 0.1, 31, 2), "armL.down": wave(3, 0.13, 31, 2), "armR.swing": wave(4, 0.15, -16, 2),
        "armL.swing": wave(4, 0.2, -16, 2), "foreR.bend": wave(5, 0.2, 52, 2), "foreL.bend": wave(5, 0.24, 52, 2),
        "scarf.rx": wave(2, 0.2, 0, 2),
    }
    for i, b in enumerate(("tail1", "tail2", "tail3", "tail4", "tail5")):
        k[f"{b}.ry"] = wave(5.5, 0.1 + 0.09 * i)
        k[f"{b}.rx"] = wave(2.5, 0.2 + 0.09 * i, 0, 2)
    for s, tag in ((1, "R"), (-1, "L")):
        k[f"wing{tag}.ry"] = wave(-4 * s, 0.2, 0, 2)
        k[f"wing{tag}.rz"] = wave(5 * s, 0.24, 0, 2)
        # One ear flicks once a loop, a moment before the other.
        a = 40 if s > 0 else 44
        k[f"ear{tag}.ry"] = [(0, 0), (a, 0), (a + 2, 13 * s), (a + 5, -6 * s), (a + 8, 3 * s), (a + 12, 0)]
        k[f"ear{tag}.rx"] = wave(2, 0.25, 0, 2)
    return Clip("idle", n, True, k)


def _run():
    n = 16
    fs = np.linspace(0, n, 16, endpoint=False)
    w = lambda a, shift=0, base=0, beats=1: [(f, base + a * np.sin(2 * np.pi * (f / n * beats - shift))) for f in fs]
    k = {
        "root.sq": w(0.05, 0.1, 0.0, 2), "hips.z": [(f, 0.012 + 0.062 * abs(np.sin(2 * np.pi * (f / n - 0.06)))) for f in fs],
        "hips.rx": [(0, 9)], "hips.rz": w(9), "hips.ry": w(4, 0.05), "hips.y": [(0, 0.0)],
        "chest.rx": w(2.5, 0.2, 9, 2), "chest.rz": w(-17, 0.02), "chest.ry": w(-3),
        "head.rx": w(3.5, 0.36, -15, 2), "head.rz": w(8, 0.02), "head.ry": w(3.5, 0.15), "head.z": w(0.01, 0.3, 0, 2),
        "scarf.rx": w(9, 0.3, -10, 2),
    }
    for s, tag, ph in ((1, "R", 0.0), (-1, "L", 0.5)):
        k[f"leg{tag}.rx"] = w(56, ph + 0.25 - 0.25, 4)
        k[f"leg{tag}.z"] = [(f, 0.075 * max(0, np.sin(2 * np.pi * (f / n - ph + 0.27))) ** 1.2) for f in fs]
        k[f"leg{tag}.y"] = w(0.075, ph + 0.0)
        k[f"foot{tag}.rx"] = w(26, ph + 0.12, 4)
        k[f"arm{tag}.down"] = w(5, ph + 0.1, 33)
        k[f"arm{tag}.swing"] = w(-58, ph + 0.03, -4)
        k[f"fore{tag}.bend"] = w(20, ph + 0.08, 66)
        k[f"wing{tag}.rz"] = w(12 * s, 0.1, 12 * s, 2)
        k[f"wing{tag}.ry"] = w(-13 * s, 0.05, -10 * s, 2)
        k[f"ear{tag}.rx"] = w(8, 0.42, -13, 2)
        k[f"ear{tag}.ry"] = w(5 * s, 0.4, 5 * s, 2)
    for i, b in enumerate(("tail1", "tail2", "tail3", "tail4", "tail5")):
        k[f"{b}.rx"] = w(7, 0.3 + 0.1 * i, 6 if i < 3 else 2, 2)
        k[f"{b}.rz"] = w(8, 0.1 + 0.09 * i)
    return Clip("run", n, True, k)


def _dart():
    k = {
        "root.sq": [(0, 0), (4, -0.075), (6, 0.07), (9, -0.02), (16, 0)],
        "hips.y": [(0, 0), (4, 0.055), (6, -0.075), (10, -0.05), (16, 0)], "hips.z": [(0, 0), (4, -0.03), (6, 0.0), (16, 0)],
        "hips.rz": [(0, 0), (4, 20), (6, -16), (9, -12), (16, 0)],
        "chest.rz": [(0, 0), (4, 27), (6, -30), (8, -34), (16, 0)], "chest.rx": [(0, 0), (4, -7), (6, 13), (9, 9), (16, 0)],
        "head.rz": [(0, 0), (4, -36), (6, 38), (9, 36), (16, 0)], "head.rx": [(0, 0), (4, 5), (6, -11), (9, -4), (16, -2)],
        "head.ry": [(0, 0), (4, -5), (7, 6), (16, 0)],
        "armR.swing": [(0, -16), (4, 46), (6, -88), (9, -80), (16, -16)], "armR.down": [(0, 31), (4, 16), (6, 40), (9, 40), (16, 31)],
        "armR.yaw": [(0, 0), (4, 8), (6, 10), (16, 0)], "foreR.bend": [(0, 52), (3, 96), (4, 100), (6, 2), (9, 8), (16, 52)],
        "armR.sq": [(0, 0), (4, 0), (6, 0.06), (9, 0)],
        "armL.swing": [(0, -16), (4, -58), (6, 42), (9, 34), (16, -16)], "armL.down": [(0, 31), (4, 26), (6, 22), (16, 31)],
        "foreL.bend": [(0, 52), (4, 36), (6, 74), (16, 52)],
        "legR.rx": [(0, 0), (4, 10), (6, 16), (10, 12), (16, 0)], "legR.y": [(0, 0), (4, 0.035), (16, 0)],
        "legL.rx": [(0, 0), (4, -12), (6, -8), (16, 0)], "legL.y": [(0, 0), (3, -0.02), (6, -0.085), (10, -0.08), (16, 0)],
        "legL.z": [(0, 0), (3, 0.04), (6, 0), (16, 0)],
        "scarf.rx": [(0, 0), (5, 10), (8, -26), (12, 9), (16, 0)],
        "wingR.rz": [(0, 0), (4, -14), (7, 26), (16, 0)], "wingL.rz": [(0, 0), (4, 14), (7, -26), (16, 0)],
        "earR.rx": [(0, 0), (4, 10), (7, -20), (11, 8), (16, 0)], "earL.rx": [(0, 0), (4, 8), (8, -18), (12, 6), (16, 0)],
        "tail2.rz": [(0, 0), (5, -14), (9, 20), (16, 0)], "tail3.rz": [(0, 0), (6, -14), (10, 20), (16, 0)],
        "tail4.rx": [(0, 0), (6, -10), (10, 14), (16, 0)],
    }
    return Clip("attackR", 16, False, k)


def _lance():
    both = {
        "root.sq": [(0, 0), (5, -0.13), (11, -0.15), (13, 0.11), (16, -0.03), (28, 0)],
        "hips.z": [(0, 0), (5, -0.055), (11, -0.065), (13, 0.0), (28, 0)],
        "hips.y": [(0, 0), (5, 0.05), (11, 0.075), (13, -0.09), (17, 0.02), (21, 0.02), (28, 0)],
        "hips.rz": [(0, 0), (5, 26), (11, 32), (13, -4), (28, 0)],
        "chest.rz": [(0, 0), (5, 28), (11, 36), (13, 0), (28, 0)], "chest.rx": [(0, 0), (6, 8), (11, 6), (13, 15), (17, 4), (28, 0)],
        "head.rz": [(0, 0), (5, -40), (11, -50), (13, 2), (28, 0)], "head.rx": [(0, 0), (6, -6), (11, -10), (13, -16), (18, -4), (28, -2)],
        "head.ry": [(0, 0), (6, -7), (11, -9), (13, 0), (28, 0)],
        "armR.swing": [(0, -16), (5, 26), (11, 34), (13, -86), (20, -80), (28, -16)], "armR.down": [(0, 31), (5, 36), (11, 38), (13, 42), (28, 31)],
        "armR.yaw": [(0, 0), (6, -10), (11, -10), (13, -20), (20, -18), (28, 0)], "foreR.bend": [(0, 52), (5, 86), (11, 92), (13, 0), (20, 6), (28, 52)],
        "armL.swing": [(0, -16), (5, -40), (11, -36), (13, -88), (20, -82), (28, -16)], "armL.down": [(0, 31), (5, 44), (11, 46), (13, 42), (28, 31)],
        "armL.yaw": [(0, 0), (5, -44), (11, -54), (13, -20), (20, -18), (28, 0)], "foreL.bend": [(0, 52), (5, 58), (11, 56), (13, 0), (20, 6), (28, 52)],
        "legR.y": [(0, 0), (4, 0.06), (11, 0.07), (13, 0.07), (17, 0.1), (28, 0)], "legR.rx": [(0, 0), (4, 14), (12, 14), (14, 20), (28, 0)],
        "legL.y": [(0, 0), (4, -0.05), (12, -0.05), (14, -0.08), (28, 0)], "legL.rx": [(0, 0), (5, -12), (13, -14), (28, 0)],
        "scarf.rx": [(0, 0), (6, 8), (14, -44), (18, -14), (22, 8), (28, 0)],
        "wingR.rz": [(0, 0), (9, -18), (14, 36), (28, 0)], "wingL.rz": [(0, 0), (9, 18), (14, -36), (28, 0)],
        "wingR.ry": [(0, 0), (9, 16), (14, -22), (28, 0)], "wingL.ry": [(0, 0), (9, -16), (14, 22), (28, 0)],
        "earR.rx": [(0, 0), (7, 13), (11, 15), (14, -32), (19, 10), (28, 0)], "earL.rx": [(0, 0), (7, 12), (11, 14), (15, -30), (20, 9), (28, 0)],
        "tail1.rx": [(0, 0), (8, -10), (14, 14), (28, 0)], "tail2.rz": [(0, 0), (8, -18), (15, 24), (28, 0)],
        "tail3.rz": [(0, 0), (9, -18), (16, 24), (28, 0)], "tail4.rx": [(0, 0), (9, -14), (16, 18), (28, 0)],
    }
    return Clip("lance", 28, False, both)


def _storm():
    k = {
        "root.sq": [(0, 0), (7, -0.2), (10, -0.22), (14, 0.17), (20, 0.03), (33, 0.05), (37, 0.12), (40, -0.24), (45, 0.05), (52, 0)],
        "root.z": [(0, 0), (10, 0), (18, 0.62), (25, 0.7), (32, 0.66), (39, 0), (52, 0)],
        "root.rz": [(0, 0), (8, -30), (11, -30), (19, 360), (52, 360)],
        "legs.follow": [(0, 0), (10, 0), (13, 1), (37, 1), (40, 0), (52, 0)],
        "hips.z": [(0, 0), (8, -0.07), (13, 0), (38, 0), (41, -0.07), (52, 0)],
        "hips.rx": [(0, 0), (8, 12), (14, -8), (30, -10), (38, 12), (41, 18), (52, 0)],
        "chest.rx": [(0, 0), (8, 22), (14, -10), (20, -14), (31, -15), (38, 24), (42, 26), (52, 0)],
        "head.rx": [(0, 0), (8, 12), (14, -16), (20, -16), (31, -20), (39, 8), (42, -24), (52, -2)],
        "scarf.rx": [(0, 0), (12, 10), (17, 40), (26, -20), (38, 46), (44, -14), (52, 0)],
    }
    for s, t in ((1, "R"), (-1, "L")):
        k |= {
            f"arm{t}.down": [(0, 31), (8, 48), (14, -72), (20, -84), (31, -86), (34, -92), (39, 34), (43, 40), (52, 31)],
            f"arm{t}.swing": [(0, -16), (8, -46), (14, -10), (31, 4), (39, -34), (43, -26), (52, -16)],
            f"fore{t}.bend": [(0, 52), (8, 96), (14, 4), (20, 12), (31, 6), (39, 10), (52, 52)],
            f"leg{t}.rx": [(0, 0), (9, 0), (14, 26), (20, 14 - 10 * s), (30, 10 + 12 * s), (36, -16), (40, 0), (52, 0)],
            f"foot{t}.rx": [(0, 0), (10, 0), (15, 34), (32, 26), (39, 0), (52, 0)],
            f"leg{t}.x": [(0, 0), (6, 0.03 * s), (12, 0), (38, 0.03 * s), (44, 0.03 * s), (52, 0)],
            f"wing{t}.ry": [(0, 0), (9, 26 * s), (14, -34 * s), (19, 6 * s), (23, -34 * s), (28, 4 * s), (32, -34 * s), (39, 24 * s), (52, 0)],
            f"wing{t}.rz": [(0, 0), (9, 10 * s), (15, -16 * s), (32, -14 * s), (52, 0)],
            f"ear{t}.rx": [(0, 0), (9, 16), (15, 26), (22, -12), (33, -6), (38, -30), (43, 26), (52, 0)],
            f"ear{t}.ry": [(0, 0), (9, 8 * s), (20, -5 * s), (38, -12 * s), (42, 16 * s), (52, 0)],
        }
    for i, b in enumerate(("tail1", "tail2", "tail3", "tail4")):
        k[f"{b}.rx"] = [(0, 0), (9 + i, 10), (15 + i, -16), (24 + i, 10), (33 + i, -6), (39 + i, -16), (45 + i, 12), (52, 0)]
        k[f"{b}.rz"] = [(0, 0), (12 + i, 14), (20 + i, -22), (28 + i, 8), (52, 0)]
    return Clip("storm", 52, False, k)


def _hit():
    k = {
        "root.sq": [(0, 0), (2, -0.12), (5, 0.06), (9, -0.02), (13, 0)], "hips.y": [(0, 0), (3, 0.1), (13, 0)],
        "hips.rx": [(0, 0), (3, -13), (13, 0)], "chest.rx": [(0, 0), (3, -20), (8, 7), (13, 0)],
        "head.rx": [(0, 0), (2, 12), (5, -24), (9, 6), (13, -2)], "head.ry": [(0, 0), (4, 11), (9, -4), (13, 0)],
        "scarf.rx": [(0, 0), (4, -30), (13, 0)],
    }
    for s, t in ((1, "R"), (-1, "L")):
        k |= {
            f"arm{t}.down": [(0, 31), (3, -10), (13, 31)], f"arm{t}.swing": [(0, -16), (3, -48), (13, -16)],
            f"fore{t}.bend": [(0, 52), (3, 16), (13, 52)], f"ear{t}.rx": [(0, 0), (3, 26), (7, -18), (10, 7), (13, 0)],
            f"wing{t}.ry": [(0, 0), (3, -22 * s), (13, 0)],
        }
    return Clip("hit", 13, False, k)


def _victory():
    n = 60
    hop = lambda at, h: [(at - 6, 0), (at - 2, 0), (at + 4, h), (at + 10, 0)]
    k = {
        "root.z": hop(8, 0.4) + hop(26, 0.3) + [(58, 0)],
        "root.sq": [(0, 0), (5, -0.17), (8, 0.13), (12, 0.02), (17, 0.08), (19, -0.17), (23, -0.17), (26, 0.12), (30, 0.02), (35, 0.07), (37, -0.18), (42, 0.05), (47, -0.02), (52, 0), (60, 0)],
        "root.rz": [(0, 0), (6, 0), (18, 0), (22, -14), (37, 360), (60, 360)],
        "legs.follow": [(0, 0), (6, 0), (9, 1), (17, 1), (19, 0), (24, 0), (27, 1), (35, 1), (37, 0), (60, 0)],
        "hips.ry": [(0, 0), (40, 0), (46, 5), (56, 3), (60, 0)],
        "chest.rx": [(0, 0), (5, 14), (10, -12), (19, 14), (28, -10), (37, 14), (44, -8), (56, -6), (60, 0)],
        "head.rx": [(0, -2), (5, 8), (10, -16), (19, 6), (28, -14), (37, 8), (44, -14), (56, -12), (60, -2)],
        "head.ry": [(0, 0), (40, 0), (46, 13), (56, 11), (60, 0)],
        "legL.rx": [(0, 0), (8, 0), (12, 38), (17, 0), (26, 0), (31, 40), (36, 0), (60, 0)], "legR.rx": [(0, 0), (8, 0), (12, -14), (17, 0), (26, 0), (31, -10), (36, 0), (60, 0)],
        "scarf.rx": [(0, 0), (8, 8), (15, 30), (19, -12), (33, 30), (38, -14), (46, 0), (60, 0)],
        "armR.down": [(0, 31), (5, 44), (10, -80), (17, -58), (19, 20), (23, 38), (28, -86), (35, -62), (40, -10), (45, -92), (56, -88), (60, 31)],
        "armL.down": [(0, 31), (5, 44), (10, -80), (17, -58), (19, 20), (23, 38), (28, -86), (35, -62), (38, 20), (45, 14), (56, 14), (60, 31)],
        "foreR.bend": [(0, 52), (5, 80), (10, 8), (19, 60), (23, 80), (28, 8), (38, 60), (45, 14), (56, 20), (60, 52)],
        "foreL.bend": [(0, 52), (5, 80), (10, 8), (19, 60), (23, 80), (28, 8), (38, 90), (45, 116), (56, 114), (60, 52)],
        "armL.swing": [(0, -16), (40, -16), (45, 24), (56, 22), (60, -16)],
    }
    for s, t in ((1, "R"), (-1, "L")):
        k |= {
            f"wing{t}.ry": [(0, 0), (6, 18 * s), (10, -30 * s), (14, 8 * s), (18, -18 * s), (23, 18 * s), (28, -30 * s), (33, 6 * s), (38, 16 * s), (46, -12 * s), (60, 0)],
            f"ear{t}.rx": [(0, 0), (6, 10), (10, 22), (16, -20), (20, 16), (24, 6), (28, 20), (34, -20), (38, 18), (43, -8), (48, 3), (60, 0)],
            f"foot{t}.rx": [(0, 0), (8, 0), (12, 26), (18, 0), (26, 0), (30, 26), (36, 0), (60, 0)],
        }
    for i, b in enumerate(("tail1", "tail2", "tail3", "tail4")):
        k[f"{b}.rx"] = [(0, 0), (6 + i, 8), (11 + i, -14), (18 + i, 12), (28 + i, -14), (37 + i, 14), (46 + i, -4), (60, 0)]
        k[f"{b}.ry"] = [(0, 0), (40, 0), (44 + i, 12), (48 + i, -10), (52 + i, 10), (60, 0)]
    return Clip("victory", n, True, k)


def clips():
    r = _dart()
    return [_idle(), _run(), r, mirror("attackL", r), _lance(), _storm(), _hit(), _victory()]
