"""Pyranda as a solid bust (sculpt.py): 2.0's body, markings and eyes, in three quarters."""
import numpy as np

from brush import blur, filled, grid, lay, lighten
from bust_kit import Eyes, eye_on, in_fur, mix, on_face, plain, step
from faces import curve, stroke
from sculpt import Part, View, along, ball, hollowed, limb, melted, turning

FUR, CREAM, EAR_IN = (0.90, 0.42, 0.20), (1.0, 0.95, 0.87), (0.68, 0.27, 0.17)
TEAR, ARM, BELLY = (0.68, 0.28, 0.13), (0.62, 0.23, 0.12), (0.98, 0.78, 0.60)
STRAP, NOSE, BLUSH = (0.50, 0.32, 0.18), (0.24, 0.10, 0.08), (1.0, 0.56, 0.50)
ACORN, ACORN_CUP = (0.86, 0.62, 0.34), (0.30, 0.16, 0.09)
INK = (0.31, 0.11, 0.08)
RING, TIP = (0.52, 0.18, 0.10), (1.0, 0.80, 0.36)

HEAD_TURN, BODY_TURN = turning(24, 9, -5), turning(16, 0, 0)
NECK = (0, 110, 0)
SKULL = (153, 124, 138)  # half its width, height and depth, as the rig draws it
EYE, FAR_EYE = (73, 16), 0.76  # its place, how wide the far one is seen
EYES_CUT = 190, 293, {-1: (80, 176), 1: (227, 323)}  # where they are in the cutout
TAIL = [(20, 262, -70), (110, 296, -90), (166, 250, -92), (192, 165, -92), (188, 86, -90), (180, 26, -88)]
TAIL_WIDE = [30, 50, 64, 64, 48, 14]


def ear(side: int):
    """A big leaf of an ear, its hollow to the front."""
    a = np.radians(27 * side)
    lean = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
    b = np.radians(-16 * side)
    out = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    turn = lean @ out
    mid = np.array((124 * side, -132, -8), float)
    hollow = mid + turn @ np.array((0, 10, 26))
    return hollowed(ball(tuple(mid), (55, 90, 26), turn), ball(tuple(hollow), (38, 64, 20), turn), 7), mid, turn


EARS = {side: ear(side) for side in (-1, 1)}


def bust() -> list[Part]:
    head = lambda name, form: Part(name, form, HEAD_TURN, NECK)
    body = lambda name, form: Part(name, form, BODY_TURN, NECK)
    skull = melted([ball((0, 0, 0), SKULL), ball((0, 66, 96), (60, 40, 58))], 26)
    arm = lambda s: limb([(66 * s, 148, 5), (90 * s, 188, 30), (38 * s, 194, 80)], [27, 27, 21])
    return [
        head("head", skull),
        head("earL", EARS[-1][0]),
        head("earR", EARS[1][0]),
        head("nose", ball((0, 47, 151), (15, 10, 9))),
        body("body", ball((0, 196, -12), (84, 96, 74))),
        body("armL", arm(-1)),
        body("armR", arm(1)),
        body("acorn", ball((0, 178, 94), (26, 29, 25))),
        body("tail", limb(TAIL, TAIL_WIDE)),
    ]


def head_color(p: np.ndarray) -> np.ndarray:
    """2.0's face: cream brows, cheeks and muzzle, dark tear marks."""
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    round_ = np.degrees(np.arctan2(x / SKULL[0], z / SKULL[2]))  # 0 in front, 90 at the side
    color = np.broadcast_to(np.array(FUR), p.shape).copy()
    color = mix(color, np.array(FUR) * 0.86, step(-y - 70, 60) * 0.5)
    brow = np.hypot((x - 71) / 33, (y + 54 + (x - 71) * 0.14) / 19)
    front = z > 0
    color = mix(color, CREAM, step(1 - brow, 0.12) * front)
    fore = np.interp(y, (-4, 30, 70, 110), (55, 53, 48, 42))
    behind = np.interp(y, (-6, 6, 42, 80, 124), (60, 84, 112, 104, 96))
    cheek = step(round_ - fore, 4) * step(behind - round_, 5) * step(y + 3 - (round_ - 70) * 0.12, 6)
    color = mix(color, CREAM, cheek)
    color = mix(color, BLUSH, np.clip(1.25 - np.hypot((round_ - 66) / 17, (y - 58) / 25), 0, 1) * 0.6)
    tear = step(10 - np.abs(x - 66 - (y - 50) * 0.02), 5) * step(y - 40, 10) * front
    color = mix(color, TEAR, tear * 0.85)
    muzzle = np.hypot(x / 64, (y - 70) / 41)
    return mix(color, CREAM, step(1.02 - muzzle, 0.10) * front)


def ear_color(p: np.ndarray, side: int) -> np.ndarray:
    _, mid, turn = EARS[side]
    q = (p - mid) @ turn
    inside = np.hypot(q[:, 0] / 33, (q[:, 1] - 8) / 58)
    back = step(-q[:, 2] - 4, 6)
    color = mix(CREAM, EAR_IN, step(1 - inside, 0.18) * (q[:, 2] > -6))
    return mix(color, FUR, back)


def body_color(p: np.ndarray) -> np.ndarray:
    color = mix(FUR, BELLY, step(1 - np.hypot(p[:, 0] / 58, (p[:, 1] - 232) / 72), 0.12) * (p[:, 2] > 0))
    over = (p[:, 0] + 30) * 0.60 - (p[:, 1] - 122) * 0.80  # the strap, from its right shoulder
    return mix(color, STRAP, step(9 - np.abs(over), 2.5) * (p[:, 2] > -30))


def tail_place(p: np.ndarray) -> np.ndarray:
    """How far along the tail each point is: 0 at its root, 1 at its flame."""
    best, place = np.full(len(p), 1e6), np.zeros(len(p))
    for k, (a, b) in enumerate(zip(TAIL, TAIL[1:])):
        t, off = along(p, a, b)
        place = np.where(off < best, (k + t) / (len(TAIL) - 1), place)
        best = np.minimum(best, off)
    return place


def tail_color(p: np.ndarray) -> np.ndarray:
    at = tail_place(p)
    ring = step(np.sin(at * 2 * np.pi * 4.6 + 1.2) - 0.05, 0.3)
    color = mix(FUR, RING, ring * 0.9)
    return mix(color, TIP, np.clip((at - 0.80) / 0.2, 0, 1))


def acorn_color(p: np.ndarray) -> np.ndarray:
    return mix(ACORN, ACORN_CUP, step(182 - p[:, 1], 3))


COLORS = {
    "head": head_color, "earL": lambda p: ear_color(p, -1), "earR": lambda p: ear_color(p, 1), "nose": plain(NOSE),
    "body": body_color, "armL": plain(ARM), "armR": plain(ARM), "acorn": acorn_color, "tail": tail_color,
}
BARE = ("nose", "acorn")  # no hair
FLAME = BODY_TURN @ (np.array(TAIL[-1]) - NECK) + NECK - (0, 16, 0)  # its middle, in the room


def hair_of(name: str, p: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Which way the hair lies on a part, how long it is, how far it stands off."""
    one = np.ones(len(p))
    if name == "head":
        x, y = np.abs(p[:, 0]), p[:, 1]
        round_ = np.degrees(np.arctan2(x / SKULL[0], p[:, 2] / SKULL[2]))
        way = (p - np.array((0, 40, 150))) / 150 + np.array((0, 0.25, 0))
        cheek = np.clip((round_ - 45) / 30, 0, 1) * np.clip((y + 5) / 25, 0, 1)
        muzzle = np.hypot(x / 70, (y - 70) / 46) < 1
        crown = np.clip((-y - 85) / 30, 0, 1)
        long = np.where(muzzle & (p[:, 2] > 60), 4.5, 9 + 13 * cheek + 5 * crown)
        return way, long, 0.22 + 0.25 * cheek + 0.15 * crown
    if name.startswith("ear"):
        _, mid, turn = EARS[-1 if name == "earL" else 1]
        q = (p - mid) @ turn
        deep = (np.hypot(q[:, 0] / 33, (q[:, 1] - 8) / 58) < 1) & (q[:, 2] > -6)
        way = np.stack([q[:, 0] / 45, -0.8 * one, np.zeros(len(p))], 1) @ turn.T
        return way, np.where(deep, 7, 13), np.where(deep, 0.15, 0.35)
    if name == "tail":
        at = tail_place(p)
        ends = np.array(TAIL)
        k = np.clip((at * (len(TAIL) - 1)).astype(int), 0, len(TAIL) - 2)
        way = ends[k + 1] - ends[k]
        return way / np.linalg.norm(way, axis=1, keepdims=True), 25 - 13 * at, 0.45 * one
    if name in BARE:
        return p, 0 * one, 0 * one
    strap = np.abs((p[:, 0] + 30) * 0.60 - (p[:, 1] - 122) * 0.80) < 10
    way = np.stack([p[:, 0] / 160, one, 0 * one], 1)
    return way, np.where(strap & (name == "body"), 0, 14 if name == "body" else 11), 0.3 * one


# --- Its face, laid on the bust --------------------------------------------


def face(eyes: Eyes):
    """Its eyes, looking up and out, and a small smile."""

    def on(picture: np.ndarray, view: View) -> np.ndarray:
        parts = bust()
        head = parts[0]
        for side, wide in ((-1, FAR_EYE), (1, 1)):
            at = on_face(head, EYE[0] * side, EYE[1], view)
            picture = eye_on(in_fur(picture, at, 52 * view.scale), eyes[side], head, at, wide, view)
        spot = lambda points: [on_face(head, x, y, view) for x, y in points]
        shape = picture.shape[:2]
        smile = spot(curve((-25, 74), (-14, 89), (0, 78))) + spot(curve((0, 78), (14, 89), (27, 72)))
        picture = lay(picture, NOSE, stroke(shape, smile, 3.0 * view.scale))
        picture = lay(picture, NOSE, stroke(shape, spot([(0, 60), (0, 78)]), 2.2 * view.scale) * 0.8)
        x, y = view.seen(parts[3].out(np.array([[-4, 42, 160]], np.float32)))[0]
        gx, gy = grid(shape)
        shine = np.clip(1.4 - np.hypot((gx - x) / 9, (gy - y) / 5), 0, 1)
        return lighten(picture, (0.9, 0.85, 0.9), blur(shine, 1.2) * 0.8)

    return on


def burning(picture: np.ndarray, view: View) -> np.ndarray:
    """The flame at the tip of its tail: a soft body of light, whitest low down."""
    at = view.seen(FLAME[None])[0]
    shape = picture.shape[:2]
    x, y = grid(shape)
    size = view.scale
    picture = lighten(picture, (1.0, 0.58, 0.20), np.exp(-(np.hypot(x - at[0], y - at[1]) / (58 * size)) ** 2) * 0.55)
    line = lambda share, down: at + (np.concatenate([
        curve((0, 24), (-27, 20), (-19, -8)), curve((-19, -8), (-17, -20), (-10, -24)), curve((-10, -24), (-10, -14), (-3, -14)),
        curve((-3, -14), (-6, -34), (7, -48)), curve((7, -48), (4, -28), (17, -10)), curve((17, -10), (28, 18), (0, 24)),
    ]) * share + (0, down)) * size
    outer, middle, core = (filled(shape, line(s, d)) for s, d in ((1, 0), (0.70, 5), (0.40, 10)))
    picture = lay(picture, (1.0, 0.56, 0.14), blur(outer, 1.4 * size / 1.5))
    picture = lay(picture, (1.0, 0.80, 0.26), blur(middle, 2.6))
    return lay(picture, (1.0, 0.97, 0.78), blur(core, 3))
