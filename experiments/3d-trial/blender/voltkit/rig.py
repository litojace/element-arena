"""Voltkit's bones and which skin follows which. Every bone rests along the world's
axes, so a turn about x, y or z means the same thing on every bone."""
import numpy as np

from kit.paint import step
from . import shape

S, E, W = shape.SHOULDER, shape.ELBOW, shape.WRIST


def _m(v):
    return shape.flip(np.asarray(v, float))


# name: (parent, where it turns)
BONES = {
    "root": (None, (0, 0, 0)),
    "hips": ("root", (0, 0, 0.2)),
    "chest": ("hips", (0, 0.01, 0.34)),
    "head": ("chest", (0, 0.03, 0.53)),
    "earR": ("head", (0.33, 0.03, 1.16)),
    "earL": ("head", (-0.33, 0.03, 1.16)),
    "armR": ("chest", S),
    "armL": ("chest", _m(S)),
    "foreR": ("armR", E),
    "foreL": ("armL", _m(E)),
    "handR": ("foreR", W),
    "handL": ("foreL", _m(W)),
    "legR": ("hips", shape.HIP),
    "legL": ("hips", _m(shape.HIP)),
    "footR": ("legR", (0.147, 0.02, 0.085)),
    "footL": ("legL", (-0.147, 0.02, 0.085)),
    "wingR": ("chest", (0.19, 0.13, 0.43)),
    "wingL": ("chest", (-0.19, 0.13, 0.43)),
    "scarf": ("chest", (0, -0.2, 0.42)),
    "tail1": ("hips", (0.05, 0.19, 0.16)),
    "tail2": ("tail1", tuple(shape.TAIL[2])),
    "tail3": ("tail2", tuple(shape.TAIL[3])),
    "tail4": ("tail3", tuple(shape.TAIL[4])),
    "tail5": ("tail4", tuple(shape.TAIL[5])),
}
NAMES = list(BONES)

WHOLE = {
    "rimR": "head", "rimL": "head", "glassR": "head", "glassL": "head", "bridge": "head",
    "strap": "head", "buckle": "head", "buckleGem": "head", "nose": "head",
    "eyeR": "head", "eyeL": "head", "mouth": "head",
    "wingR": "wingR", "wingL": "wingL", "cap": "tail5", "orb": "tail5", "collar": "chest",
}


def weights(part):
    n, V = len(part.V), part.V
    W_ = np.zeros((n, len(NAMES)))
    put = lambda b, w: W_.__setitem__((slice(None), NAMES.index(b)), W_[:, NAMES.index(b)] + w)
    x, y, z = V.T
    if part.name in WHOLE:
        put(WHOLE[part.name], 1.0)
    elif part.name == "head":
        rest = np.ones(n)
        for s, b in ((1, "earR"), (-1, "earL")):
            d = np.array([0.42, 0, 0.91])
            t = (V * np.array([s, 1, 1]) - np.array([0.33, 0.03, 1.16])) @ d
            w = step(-0.02, 0.12, t) * (x * s > 0.1)
            put(b, w)
            rest -= w
        put("head", rest)
    elif part.name in ("kerchief", "bolt"):
        w = step(0.43, 0.3, z)
        put("scarf", w)
        put("chest", 1 - w)
    elif part.name == "kerchiefBack":
        put("chest", 1.0)
    elif part.name == "body":
        _body(V, put, n)
    else:
        raise KeyError(f"voltkit rig: no bones for part {part.name}")
    W_ /= W_.sum(axis=1, keepdims=True)
    return _soften(part, W_, 6) if part.name == "body" else W_


def _soften(part, W_, rounds):
    """Each vertex leaning towards its neighbours, so shoulders and hips fold without a pinch."""
    from scipy.sparse import coo_matrix, diags

    edges = np.array([(q[i], q[(i + 1) % len(q)]) for q in part.F for i in range(len(q))])
    i, j = np.concatenate([edges, edges[:, ::-1]]).T
    A = coo_matrix((np.ones(len(i)), (i, j)), shape=(len(part.V),) * 2).tocsr()
    A = diags(1 / np.maximum(np.asarray(A.sum(axis=1)).ravel(), 1)) @ A
    for _ in range(rounds):
        W_ = 0.4 * W_ + 0.6 * (A @ W_)
    return W_


def _body(V, put, n):
    from kit import sdf

    x, y, z = V.T
    # The tail, along its own length.
    line = shape.TAIL_LINE
    D = np.linalg.norm(V[:, None] - line[None, :, :3], axis=2) / line[None, :, 3]
    k = np.argmin(D, axis=1)
    t = k / (len(line) - 1) * 5  # 0..5, one per control point
    on = step(1.55, 1.05, D.min(axis=1)) * step(0.15, 0.24, y + 0.35 * np.clip(x, 0, 1))
    left = np.ones(n) - on
    for i, b in enumerate(("tail1", "tail2", "tail3", "tail4", "tail5")):
        at = i + 1 if i else 0.6
        put(b, on * np.clip(1 - np.abs(np.clip(t, 0.6, 5) - at) / (0.4 if i == 0 and False else 1), 0, 1))
    for s, tag in ((1, "R"), (-1, "L")):
        m = np.array([s, 1, 1])
        Q = V * m
        a = shape.WRIST - shape.SHOULDER
        a = a / np.linalg.norm(a)
        l = (Q - shape.SHOULDER) @ a
        off = np.linalg.norm(Q - shape.SHOULDER - np.outer(l, a), axis=1)
        arm = step(-0.005, 0.085, l) * step(0.2, 0.12, off) * (Q[:, 0] > 0.12)
        arm = np.minimum(arm, left)
        fore, hand = step(0.09, 0.19, l), step(0.25, 0.32, l)
        put("arm" + tag, arm * (1 - fore))
        put("fore" + tag, arm * fore * (1 - hand))
        put("hand" + tag, arm * hand)
        left -= arm
        leg = step(0.215, 0.12, z) * step(0.0, 0.05, Q[:, 0]) * step(0.3, 0.2, y)
        leg = np.minimum(leg, left)
        foot = step(0.13, 0.07, z) * step(0.12, 0.0, y) * 0.9
        put("leg" + tag, leg * (1 - foot))
        put("foot" + tag, leg * foot)
        left -= leg
    up = step(0.2, 0.36, z)
    put("chest", left * up)
    put("hips", left * (1 - up))
