"""The bones of a chosen design, worked out from its own numbers, and which skin follows which.
Every bone rests along the world's axes, as in version A."""
import numpy as np

from kit.paint import step
from kit.skin import by_distance, limb, soften

MIRROR = np.array([-1, 1, 1])
# By the first letters of a part's name; brows, wings, body and head are worked out below.
WHOLE = {"pad": "head", "rim": "head", "glass": "head", "screw": "head", "bridge": "head", "strap": "head", "buckle": "head", "nose": "head",
         "tuft": "head", "fluff": "head", "eye": "head", "collar": "chest", "cap": "tail5", "orb": "tail5"}


BALL = -0.125  # how far in front a foot bends at its ball


def _pair(name, parent, at, own_side=False):
    """A bone and its mirror image; own_side: its parent has a side too."""
    at = np.asarray(at, float)
    return {name + t: (parent + (t if own_side else ""), tuple(at * (1 if t == "R" else MIRROR))) for t in "RL"}


def _ear_root(sh):
    """Where an ear leaves the head, and the way it points."""
    e = sh.d.ear
    way = np.array([e.at[0], 0, e.at[2] - sh.d.head.at])
    way /= np.linalg.norm(way)
    return np.array(e.at) - way * e.size[2] * 0.72, way


def bones(sh):
    """name: (parent, where it turns)"""
    d, l, T = sh.d, sh.d.limbs, sh.d.tail.line
    elbow = (sh.shoulder + sh.wrist) / 2
    hip, brow = (l.apart - 0.01, 0.0, 0.2), (d.eye.x, -0.36, d.fur.brows[0] if d.fur.brows else d.eye.z + d.eye.tall)
    return {
        "root": (None, (0, 0, 0)),
        "hips": ("root", (0, 0, 0.2)),
        "chest": ("hips", (0, 0.01, 0.34)),
        "head": ("chest", (0, 0.03, 0.53)),
        **_pair("ear", "head", _ear_root(sh)[0]),
        **_pair("brow", "head", brow),
        "jaw": ("head", (0, -0.3, 0.7)),
        **_pair("arm", "chest", sh.shoulder),
        **_pair("fore", "arm", elbow, True),
        **_pair("hand", "fore", sh.wrist, True),
        **{k: v for n, (root, _, _) in (sh.hand.digits if sh.hand else {}).items() for k, v in _pair(n, "hand", sh.from_hand(root), True).items()},
        **_pair("leg", "hips", hip),
        **_pair("foot", "leg", (l.apart, 0.02, 0.085), True),
        **(_pair("toes", "foot", (l.apart, BALL, 0.045), True) if l.toes else {}),
        **_pair("wing", "chest", (0.15, 0.17, 0.4)),
        "scarf": ("chest", (0, -0.2, d.scarf.turns[0][0] - 0.03)),
        "tail1": ("hips", (0.05, 0.19, 0.16)),
        **{f"tail{i}": (f"tail{i - 1}", T[i]) for i in range(2, 6)},
    }


def _segments(sh):
    """(bone, from, to, how thick) for everything the body's skin is made of."""
    l, (w, _, _) = sh.d.limbs, sh.d.belly
    out = [("hips", np.array([0, 0, 0.18]), np.array([0, 0, 0.27]), w * 0.92), ("chest", np.array([0, 0, 0.37]), np.array([0, 0.01, 0.46]), w * 0.8)]
    elbow, tip = (sh.shoulder + sh.wrist) / 2, sh.wrist + sh.arm_way * 0.05
    # To the tips of his toes: beyond its bone's end they would follow his hips.
    foot = [l.apart, 0.03, 0.07], (sh.toe(0) if l.toes else [l.apart, -0.12, 0.06])
    for t in "RL":
        side = lambda *ps, t=t: [np.asarray(p, float) * (1 if t == "R" else MIRROR) for p in ps]
        out += limb([b + t for b in ("arm", "fore", "hand")], *side(sh.shoulder + sh.arm_way * 0.03, elbow, sh.wrist, tip), radii=(l.arm, l.arm * 1.02, l.mitt))
        out += limb(["leg" + t], *side((l.apart, 0, 0.17), (l.apart, 0, 0.12)), radii=(0.098,))
        out += limb(["foot" + t], *side(*foot), radii=(0.092,))
    line, fat = sh.d.tail.line, sh.d.tail.fat
    return out + limb(["tail1", "tail1", "tail2", "tail3", "tail4", "tail5"][: len(line) - 1], *line, radii=fat[1:])


def _with_digits(V, sh, names, W):
    """A sole goes with its foot, toes with the front of it, and each finger's skin goes with its own bone: the softening above would web them together."""
    for s, t in ((1, "R"), (-1, "L")):
        for n, k in sh.hand.follows(sh.in_hand(V * [s, 1, 1])).items():
            k = k * (V[:, 0] * s > 0)
            W = W * (1 - k[:, None])
            W[:, names.index(n + t)] += k
        # The inner edge of a foot is as near his belly as its own bone, yet it is all foot.
        hips, foot = names.index("hips"), names.index("foot" + t)
        own = step(0.09, 0.04, V[:, 2]) * step(0.012, 0.045, V[:, 0] * s) * step(0.14, 0.1, V[:, 1])
        W[:, foot] += W[:, hips] * own
        W[:, hips] *= 1 - own
        front = step(BALL + 0.022, BALL - 0.022, V[:, 1])
        W[:, names.index("toes" + t)] = W[:, foot] * front
        W[:, foot] *= 1 - front
    return W


def _jaw(V, sh):
    """How far his chin and lower lip follow the jaw: all below his lips, less towards the cheeks."""
    _, z, wide, tall = sh.d.head.mouth
    return step(z + tall * 0.3, z - tall * 0.5, V[:, 2]) * step(-0.2, -0.42, V[:, 1]) * step(wide * 2.6, wide * 0.8, np.abs(V[:, 0]))


def weights(part, sh, names):
    """(vertices, bones): how much each vertex of a part follows each bone."""
    V, name = part.V, part.name
    W = np.zeros((len(V), len(names)))
    put = lambda b, w: W.__setitem__((slice(None), names.index(b)), W[:, names.index(b)] + w)
    start = next((s for s in WHOLE if name.startswith(s)), None)
    if start:
        put(WHOLE[start], 1.0)
    elif name == "head":
        rest, (root, way) = np.ones(len(V)), _ear_root(sh)
        for t, s in (("R", 1), ("L", -1)):
            Q = V * [s, 1, 1]
            w = step(-0.02, 0.12, (Q - root) @ way) * (Q[:, 0] > 0.1)
            put("ear" + t, w)
            rest -= w
        jaw = _jaw(V, sh)
        put("jaw", jaw)
        put("head", rest - jaw)
    elif name == "body":
        by_distance(V, _segments(sh), put)
        W = soften(part, W / W.sum(axis=1, keepdims=True), 9)
        return _with_digits(V, sh, names, W) if sh.hand else W
    elif name == "mouth":
        jaw = _jaw(V, sh)
        put("jaw", jaw)
        put("head", 1 - jaw)
    elif name in ("kerchief", "bolt"):
        w = step(0.43, 0.3, V[:, 2])
        put("scarf", w)
        put("chest", 1 - w)
    elif name.startswith("brow"):
        put(name, 1.0)
    elif name.startswith(("membrane", "rib")):
        put("wing" + name.rstrip("0123456789")[-1], 1.0)
    else:
        raise KeyError(f"designs rig: no bones for part {name}")
    return W / W.sum(axis=1, keepdims=True)
