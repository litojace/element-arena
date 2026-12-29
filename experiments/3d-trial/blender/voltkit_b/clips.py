"""Version B's movements. The timing is version A's (voltkit/clips.py); how a body
with elbows, knees and hocks carries it out is worked out here: arms are aimed,
feet are placed and the legs reach for them."""
import numpy as np
from scipy.spatial.transform import Rotation as R

from voltkit import clips as first, shape as first_shape
from voltkit.clips import FPS, Clip
from .rig import BONES, NAMES

STRIDE = 1.55  # his legs are longer than version A's
CROUCH = 0.95  # how far the hips sink where version A squashed
RAISED = -46  # arms go up beside his big head, not behind it
WINGS = {"idle": 0.45, "run": 0.35, "hit": 0.6}  # how open the wings are held; 1 where nothing is said


def _onto(a, b):
    """The smallest turn that takes direction a to b."""
    a, b = np.asarray(a) / np.linalg.norm(a), np.asarray(b) / np.linalg.norm(b)
    v, c = np.cross(a, b), a @ b
    s = np.linalg.norm(v)
    return R.from_rotvec(v / max(s, 1e-9) * np.arctan2(s, c))


def _joint(b):
    return np.array(BONES[b][1])


def sample(clip):
    t = np.arange(clip.frames + 1, dtype=float)
    ch = {k: np.full(len(t), v, float) for k, v in first.STAND.items()}
    ch |= {k: first._track(clip, ks, t) for k, ks in clip.keys.items()}
    zero = np.zeros(len(t))
    get = lambda k: ch.get(k, zero)
    out = np.zeros((len(t), len(NAMES), 10))
    out[..., 3] = 1
    out[..., 7:] = 1

    def put(bone, rot=None, loc=None, size=None):
        i = NAMES.index(bone)
        if rot is not None:
            out[:, i, 3:7] = rot.as_quat()[:, [3, 0, 1, 2]]
        if loc is not None:
            out[:, i, :3] = loc
        if size is not None:
            out[:, i, 7:] = size

    e = lambda b: R.from_euler("yxz", np.column_stack([get(b + ".ry"), get(b + ".rx"), get(b + ".rz")]), degrees=True)
    p = lambda b: np.column_stack([get(b + ".x"), get(b + ".y"), get(b + ".z")])

    def puff(sq):
        return np.column_stack([(1 + sq) ** -0.5, (1 + sq) ** -0.5, 1 + sq])

    squash = get("root.sq")
    for b in NAMES:
        if b[:3] in ("arm", "for", "leg", "shi", "foo", "win"):
            continue
        put(b, e(b), p(b), puff(get(b + ".sq") * 0.6))
    put("root", e("root"), p("root"), puff(squash * 0.35))
    sink = p("hips") + np.column_stack([zero, zero, np.minimum(squash, 0) * CROUCH * 0.42])
    put("hips", e("hips"), sink)
    for s, tag in ((1, "R"), (-1, "L")):
        _arm(put, get, p, s, tag)
        _wing(put, get, e, s, tag)
        _leg(put, get, e, p, sink, s, tag)
    return out


def _arm(put, get, p, s, tag):
    m = np.array([s, 1, 1])
    a, f = "arm" + tag, "fore" + tag
    straight = (first_shape.ELBOW - first_shape.SHOULDER) * m
    shoulder, elbow, wrist = (_joint(b + tag) for b in ("arm", "fore", "hand"))
    upper, lower = _onto(elbow - shoulder, straight), _onto(wrist - elbow, straight)
    turn = first._about((0, 0, 1), get(a + ".yaw") * s) * first._about((1, 0, 0), get(a + ".swing")) * first._about((0, 1, 0), np.maximum(get(a + ".down"), RAISED) * s)
    put(a, turn * upper, p(a))
    put(f, upper.inv() * first._about(first._bend_axis(s), get(f + ".bend")) * lower)


def _wing(put, get, e, s, tag):
    """Folded, the ribs close on each other and the whole wing swings back and down."""
    shut = 1 - get("wings.open")
    from .gear import _wing_frame

    _, X, Y, Z = _wing_frame(s)
    put("wing" + tag, e("wing" + tag) * first._about((0, 0, 1), 38 * s * shut) * first._about(Z, -38 * s * shut))
    put("wingUp" + tag, first._about(Z, -46 * s * shut))
    put("wingLow" + tag, first._about(Z, 20 * s * shut))


def _leg(put, get, e, p, sink, s, tag):
    """The foot goes where the clip says; hip, knee and hock follow it."""
    n = len(sink)
    hips = e("hips")
    H, K, A, base = (_joint(b + tag) if b != "hips" else _joint(b) for b in ("leg", "shin", "foot", "hips"))
    swing = first._about((1, 0, 0), get(f"leg{tag}.rx"))
    reach = np.array([0, 0, -0.2])
    move = (p("leg" + tag) + swing.apply(reach) - reach) * [1, STRIDE, STRIDE]
    follow = get("legs.follow")[:, None]
    planted = np.tile(A, (n, 1)) + move
    # In the air the feet belong to the hips, not the ground.
    carried = base + sink + hips.apply(A - base + move)
    ankle = planted * (1 - follow) + carried * follow
    hip = base + sink + hips.apply(H - base)
    pitch = first._about((1, 0, 0), get(f"foot{tag}.rx") + get(f"leg{tag}.rx") * 0.75)
    ankle[:, 2] = np.maximum(ankle[:, 2], 0.075 * (1 - follow[:, 0]) + _heel(pitch) * (1 - follow[:, 0]))
    l1, l2 = np.linalg.norm(K - H), np.linalg.norm(A - K)
    d = ankle - hip
    far = np.linalg.norm(d, axis=1)
    ankle = hip + d * (np.clip(far, 0.12, (l1 + l2) * 0.985) / far)[:, None]
    d = ankle - hip
    far = np.linalg.norm(d, axis=1)
    u = d / far[:, None]
    # The knee points ahead of the line from hip to hock, and a little out.
    ahead = hips.apply(np.array([0.32 * s, -1, 0.1]))
    ahead -= u * np.einsum("ij,ij->i", ahead, u)[:, None]
    ahead /= np.linalg.norm(ahead, axis=1, keepdims=True)
    cos = np.clip((l1**2 + far**2 - l2**2) / (2 * l1 * far), -1, 1)
    knee = hip + u * (l1 * cos)[:, None] + ahead * (l1 * np.sqrt(1 - cos**2))[:, None]
    thigh = R.concatenate([_onto(K - H, k - h) for k, h in zip(knee, hip)])
    shin = R.concatenate([_onto(A - K, a - k) for a, k in zip(ankle, knee)])
    put("leg" + tag, hips.inv() * thigh)
    put("shin" + tag, thigh.inv() * shin)
    foot = R.concatenate([a if f < 0.5 else b * a for a, b, f in zip(pitch, hips, follow[:, 0])])
    put("foot" + tag, shin.inv() * foot)


def _heel(pitch):
    """How far the hock must rise for the toes of a pitched foot to stay out of the ground."""
    sole = np.array([[0, -0.27, -0.128], [0, 0.0, -0.128], [0, -0.1, -0.128]])
    low = np.min([pitch.apply(q)[:, 2] for q in sole], axis=0)
    return np.maximum(-low, 0) - 0.075


# One foot's way round a stride: (part of the cycle, y back, z up, toes down in degrees).
# It lands ahead of him, passes under, pushes off behind, folds up and swings through.
STEP = ((-0.14, -0.23, 0.0, -10), (0.06, 0.02, 0.0, 0), (0.22, 0.27, 0.03, 42), (0.34, 0.34, 0.24, 80), (0.48, 0.1, 0.27, 58), (0.62, -0.2, 0.19, 10), (0.75, -0.34, 0.1, -20))


def _stride(k, frames):
    for tag, late in (("R", 0.0), ("L", 0.5)):
        at = lambda i, scale: sorted(((u + late) % 1 * frames, v[i] / scale) for u, *v in STEP)
        k[f"leg{tag}.y"], k[f"leg{tag}.z"], k[f"foot{tag}.rx"] = at(0, STRIDE), at(1, STRIDE), at(2, 1)
        k[f"leg{tag}.rx"] = [(0, 0)]


def _own(c):
    """What version B does differently in a clip of version A's."""
    k = dict(c.keys)
    k["wings.open"] = [(0, WINGS.get(c.name, 0.0)), *([(5, 1), (c.frames - 8, 1), (c.frames, 0)] if c.name not in WINGS else [])]
    lift = k.pop("scarf.rx", [(0, 0)])
    if c.name == "run":
        _stride(k, c.frames)
    base = 42 if c.name == "run" else 0
    k["scarf.rx"] = [(f, base + abs(v) * 0.8) for f, v in lift]
    k["scarf2.rx"] = [(f, base * 0.4 + v * 0.6) for f, v in lift]
    return Clip(c.name, c.frames, c.loop, k)


def clips():
    return [_own(c) for c in first.clips()]
