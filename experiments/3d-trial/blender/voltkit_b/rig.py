"""Version B's bones: real legs with knee and hock, wings that fold like a fan,
brows that move. Every bone rests along the world's axes, as in version A."""
import numpy as np

from kit.paint import step
from . import gear, shape
from .proportions import fit

_f = shape.flip
T = shape.TAIL


def _two(name, parent, at, own_side=True):
    """A bone and its mirror image; its parent has a side too unless own_side is False."""
    return {name + t: (parent + (t if own_side else ""), tuple(at if t == "R" else _f(at))) for t in "RL"}


_SCULPTED = {
    "root": (None, (0, 0, 0)),
    "hips": ("root", (0, 0.03, 0.42)),
    "chest": ("hips", (0, 0.02, 0.56)),
    "head": ("chest", (0, 0.03, 0.83)),
    **_two("ear", "head", (0.21, 0.05, 1.23), False),
    **_two("brow", "head", (0.135, -0.225, 1.158), False),
    **_two("arm", "chest", shape.SHOULDER, False),
    **_two("fore", "arm", shape.ELBOW),
    **_two("hand", "fore", shape.WRIST),
    **_two("leg", "hips", shape.HIP, False),
    **_two("shin", "leg", shape.KNEE),
    **_two("foot", "shin", shape.HOCK),
    **_two("wing", "chest", gear.WING_AT, False),
    **_two("wingUp", "wing", gear.WING_AT),
    **_two("wingLow", "wing", gear.WING_AT),
    "scarf": ("chest", (0.01, 0.16, 0.78)),
    "scarf2": ("scarf", (0.05, 0.23, 0.62)),
    "tail1": ("hips", tuple(T[0])),
    "tail2": ("tail1", tuple(T[1])),
    "tail3": ("tail2", tuple(T[2])),
    "tail4": ("tail3", tuple(T[3])),
    "tail5": ("tail4", tuple(T[4])),
}
BONES = {b: (up, tuple(fit(np.array(at, float), b))) for b, (up, at) in _SCULPTED.items()}
NAMES = list(BONES)

WHOLE = {"pad": "head", "rim": "head", "glass": "head", "screw": "head", "bridge": "head", "strap": "head", "buckle": "head",
         "nose": "head", "eye": "head", "mouth": "head", "cap": "tail5", "orb": "tail5", "kerchief": "chest", "bolt": "chest"}


def _limb(tag, *points, radii):
    return [(b, np.array(points[i]), np.array(points[i + 1]), r) for i, (b, r) in enumerate(zip(tag, radii))]


def _segments():
    """(bone, from, to, how thick) for everything the body's skin is made of."""
    S = shape
    out = [("hips", (0, 0.03, 0.38), (0, 0.03, 0.46), 0.15), ("chest", (0, 0.02, 0.58), (0, 0.02, 0.73), 0.15), ("head", (0, 0.02, 0.86), (0, 0.02, 0.95), 0.11)]
    for t in "RL":
        f = (lambda v: v) if t == "R" else _f
        toe = S.BALL + [0, -0.1, 0]
        hand = S.WRIST + (S.WRIST - S.ELBOW) * 0.8
        out += _limb(["arm" + t, "fore" + t, "hand" + t], f(S.SHOULDER + [0.03, 0, -0.03]), f(S.ELBOW), f(S.WRIST), f(hand), radii=(0.062, 0.05, 0.07))
        out += _limb(["leg" + t, "shin" + t, "foot" + t, "foot" + t], f(S.HIP + [0.02, 0, -0.04]), f(S.KNEE), f(S.HOCK), f(S.BALL), f(toe), radii=(0.1, 0.062, 0.05, 0.07))
    out += _limb(["tail1", "tail2", "tail3", "tail4", "tail5", "tail5"], *T, radii=(0.06, 0.08, 0.1, 0.108, 0.1, 0.07))
    return [(b, np.asarray(p, float), np.asarray(q, float), r) for b, p, q, r in out]


def weights(part):
    V = part.data.get("root", part.V)  # a lock goes whole, with the skin it grows from
    W = np.zeros((len(V), len(NAMES)))
    put = lambda b, w: W.__setitem__((slice(None), NAMES.index(b)), W[:, NAMES.index(b)] + w)
    name, side = part.name, "R" if part.name.rstrip("0123456789")[-1:] == "R" else "L"
    start = next((s for s in WHOLE if name.startswith(s)), None)
    if start:
        put(WHOLE[start], 1.0)
    elif name in ("head", "earR", "earL", "locksHead"):
        rest = np.ones(len(V))
        for t, s in (("R", 1), ("L", -1)):
            Q = shape.ear_frame(V, s)
            w = step(-0.17, -0.09, Q[:, 2]) * step(0.3, 0.24, np.abs(Q[:, 0])) * (V[:, 0] * s > 0.1)
            put("ear" + t, w)
            rest -= w
        put("head", rest)
    elif name == "brows":
        put("browR", (V[:, 0] > 0).astype(float))
        put("browL", (V[:, 0] <= 0).astype(float))
    elif name in ("body", "locksBody"):
        _by_distance(V, put)
        if name == "body":
            return _soften(part, W / W.sum(axis=1, keepdims=True), 5)
    elif name.startswith("collar"):
        put("chest", 0.7)
        put("head", 0.3)
    elif name.startswith("streamer"):
        t = part.loc[:, 1]
        put("chest", step(0.12, 0.0, t))
        put("scarf", step(0.0, 0.12, t) * step(0.75, 0.3, t))
        put("scarf2", step(0.3, 0.75, t))
    elif name.startswith(("membrane", "rib")):
        k = part.loc[:, 0] if name.startswith("membrane") else np.full(len(V), float(name[-1]))
        put("wingUp" + side, np.clip(1 - k / 2, 0, 1))
        put("wingLow" + side, np.clip(k / 2 - 1, 0, 1))
        put("wing" + side, 1 - np.abs(k / 2 - 1))
    else:
        raise KeyError(f"voltkit_b rig: no bones for part {name}")
    return W / W.sum(axis=1, keepdims=True)


def _by_distance(V, put):
    """Each vertex to the bones it is nearest to, for how thick each of them is."""
    for b, p, q, r in _segments():
        ab = q - p
        t = np.clip((V - p) @ ab / (ab @ ab), 0, 1)
        d = np.linalg.norm(V - p - t[:, None] * ab, axis=1) / r
        away = 1.0 if b[-1] not in "RL" or b[:4] == "tail" else step(-0.02, 0.03, V[:, 0] * (1 if b[-1] == "R" else -1))
        put(b, np.maximum(d, 0.25) ** -9 * away + 1e-12)


def _soften(part, W, rounds):
    from scipy.sparse import coo_matrix, diags

    edges = np.array([(q[i], q[(i + 1) % len(q)]) for q in part.F for i in range(len(q))])
    i, j = np.concatenate([edges, edges[:, ::-1]]).T
    A = coo_matrix((np.ones(len(i)), (i, j)), shape=(len(part.V),) * 2).tocsr()
    A = diags(1 / np.maximum(np.asarray(A.sum(axis=1)).ravel(), 1)) @ A
    for _ in range(rounds):
        W = 0.4 * W + 0.6 * (A @ W)
    return W
