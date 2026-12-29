"""Tidefin as a solid bust (sculpt.py): 2.0's body, markings and eyes, looking up at the sun."""
import cv2
import numpy as np

from brush import disc, filled, grid, lay
from bust_kit import Eyes, eye_on, mix, on_face, plain, step
from faces import curve, stroke
from sculpt import Part, View, ball, limb, melted, turning

SKIN, MUZZLE, BLUSH = (0.26, 0.83, 0.86), (0.76, 0.95, 0.97), (1.0, 0.58, 0.70)
NAVY, GOLD, PEARL, RIB = (0.16, 0.22, 0.46), (0.96, 0.76, 0.34), (1.0, 0.88, 0.70), (0.86, 0.62, 0.42)
INK = (0.05, 0.22, 0.33)

HEAD_TURN, BODY_TURN = turning(-13, 17, -9), turning(-8, 0, 0)
NECK = (0, 110, 0)
SKULL = (152, 125, 136)
EYE, FAR_EYE = (74, 8), 0.86
EYES_CUT = 141, 246, {-1: (108, 200), 1: (255, 347)}


def band(p: np.ndarray) -> np.ndarray:
    """How far each point is above or below the middle of its headband."""
    return p[:, 1] + 40 + 0.27 * p[:, 2]


def headband(p: np.ndarray) -> np.ndarray:
    round_ = ball((0, 0, 0), tuple(r + 6 for r in SKULL))(p)
    return np.maximum(round_, np.abs(band(p)) - 17)


def bust() -> list[Part]:
    head = lambda name, form: Part(name, form, HEAD_TURN, NECK)
    body = lambda name, form: Part(name, form, BODY_TURN, NECK)
    skull = melted([ball((0, 0, 0), SKULL), ball((0, 66, 70), (78, 40, 62))], 40)
    arm = lambda s: limb([(56 * s, 150, 0), (86 * s, 206, 12), (92 * s, 270, 30)], [28, 29, 25])
    return [
        head("head", skull),
        head("band", headband),
        head("shell", ball((0, -88, 128), (38, 35, 14), turning(0, -24, 0))),
        body("body", ball((0, 196, -12), (82, 96, 70))),
        body("armL", arm(-1)),
        body("armR", arm(1)),
    ]


def head_color(p: np.ndarray) -> np.ndarray:
    x, y = np.abs(p[:, 0]), p[:, 1]
    color = np.broadcast_to(np.array(SKIN), p.shape).copy()
    color = mix(color, MUZZLE, step(1 - np.hypot(x / 116, (y - 98) / 52), 0.05) * (p[:, 2] > 0))
    return mix(color, BLUSH, step(1 - np.hypot((x - 100) / 25, (y - 62) / 17), 0.25) * 0.75 * (p[:, 2] > 0))


def shell_color(p: np.ndarray) -> np.ndarray:
    """Ribs that fan out from its foot."""
    fan = np.degrees(np.arctan2(p[:, 0], -(p[:, 1] + 52)))
    rib = np.abs((fan / 17 + 0.5) % 1 - 0.5) * 2
    return mix(PEARL, RIB, step(0.22 - rib, 0.15) * (p[:, 1] < -66))


def body_color(p: np.ndarray) -> np.ndarray:
    color = mix(SKIN, MUZZLE, step(1 - np.hypot(p[:, 0] / 56, (p[:, 1] - 226) / 66), 0.05) * (p[:, 2] > 0))
    over = p[:, 0] * 0.56 + (p[:, 1] - 176) * 0.83
    color = mix(color, NAVY, step(11 - np.abs(over), 2) * (p[:, 2] > -40))
    buckle = (np.abs(over) < 14) & (np.abs(p[:, 0] * 0.83 - (p[:, 1] - 176) * 0.56 - 8) < 9) & (p[:, 2] > 0)
    return mix(color, GOLD, buckle.astype(float))


COLORS = {"head": head_color, "band": plain(NAVY), "shell": shell_color, "body": body_color, "armL": plain(SKIN), "armR": plain(SKIN)}


# --- Its gills -------------------------------------------------------------

# Where each is in the cutout, where it grows from the head, its size and its turn.
GILLS = [
    ((0, 0, 162, 132), (150, 118), (-100, -70, -20), 0.74, -12),
    ((0, 134, 118, 200), (112, 168), (-140, -2, -20), 0.92, -8),
    ((0, 208, 136, 296), (128, 224), (-118, 46, -20), 0.80, -10),
    ((280, 0, 445, 134), (296, 120), (98, -70, -20), 0.80, -2),
    ((322, 138, 445, 206), (326, 172), (134, -2, -20), 0.98, -4),
    ((304, 210, 445, 300), (314, 228), (114, 48, -20), 0.94, -4),
]


def gills(art: np.ndarray, picture: np.ndarray, view: View) -> np.ndarray:
    """The rig's own gills, each set where it grows and shaded in one hard step."""
    size = picture.shape[1::-1]
    for (x0, y0, x1, y1), root, place, share, by in GILLS:
        one = art[y0:y1, x0:x1]
        at = view.seen((HEAD_TURN @ (np.array(place) - NECK) + NECK)[None])[0]
        turn = cv2.getRotationMatrix2D((root[0] - x0, root[1] - y0), 9 + by, share * view.scale)
        turn[:, 2] += at - np.array((root[0] - x0, root[1] - y0))
        alpha = cv2.warpAffine(one[..., 3], turn, size, flags=cv2.INTER_AREA).clip(0, 1)
        color = cv2.warpAffine(one[..., :3] * one[..., 3:], turn, size, flags=cv2.INTER_AREA) / np.maximum(alpha, 1e-3)[..., None]
        x, y = grid(alpha.shape)
        deep = np.clip(118 * share * view.scale * 0.55 - np.hypot(x - at[0], y - at[1]) + 0.5, 0, 1)
        color = color * (1 - deep[..., None] * (1 - np.array((0.84, 0.60, 0.86))))
        picture = lay(picture, color, alpha)
    return picture


# --- Its face --------------------------------------------------------------


def face(eyes: Eyes):
    """Its eyes up at the sun, and an open laugh without teeth."""

    def on(picture: np.ndarray, view: View) -> np.ndarray:
        head = bust()[0]
        for side, wide in ((-1, 1), (1, FAR_EYE)):
            picture = eye_on(picture, eyes[side], head, on_face(head, EYE[0] * side, EYE[1], view), wide, view)
        spot = lambda points: np.array([on_face(head, x, y, view) for x, y in points])
        shape = picture.shape[:2]
        rim = spot(np.concatenate([curve((-32, 44), (0, 56), (32, 44)), curve((32, 44), (32, 95), (0, 97)), curve((0, 97), (-32, 95), (-32, 44))]))
        hole = filled(shape, rim)
        picture = lay(picture, INK, np.maximum(hole, stroke(shape, np.concatenate([rim, rim[:1]]), 5 * view.scale)))
        inside = filled(shape, rim.mean(0) + (rim - rim.mean(0)) * 0.95)
        picture = lay(picture, (0.52, 0.08, 0.24), inside)
        tongue = disc(shape, (*spot([(0, 102)])[0], 24 * view.scale), 1.5) * inside
        picture = lay(picture, (1.0, 0.47, 0.55), tongue)
        light = disc(shape, (*spot([(-8, 87)])[0], 6 * view.scale), 1.5)
        return lay(picture, (1.0, 0.72, 0.76), light * tongue)

    return on


def starred(eyes: Eyes) -> Eyes:
    """The rig's eyes looking up, their star, which the edge cuts, whole and further in."""
    out = {}
    for side, eye in eyes.items():
        eye = eye.copy()
        h, w = eye.shape[:2]
        x, y = grid((h, w))
        dark = np.array((0.10, 0.08, 0.21))
        old = (np.hypot(x - 73, y - 17) < 9) & (eye[..., :3].min(2) > 0.35)
        inside = np.hypot((x - w / 2) / 38, (y - h / 2) / 43) < 1
        fill = np.where(inside[..., None], dark, np.array(INK))
        there = cv2.dilate(old.astype(np.uint8), np.ones((3, 3))) > 0
        eye[there, :3] = fill[there]
        reach = np.sqrt(np.abs(x - 65) / 8) + np.sqrt(np.abs(y - 29) / 9)
        out[side] = np.dstack([lay(eye[..., :3], (1, 1, 1), np.clip((1 - reach) * 5, 0, 1)), eye[..., 3]])
    return out
