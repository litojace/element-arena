"""Tidefin's avatars: the headband's gem becomes the scallop shell."""
import numpy as np

from brush import blur, lay
from mend import SCALE, curve, enlarged, mended, places, ramp, rgb, ribbon, shape, toned


def scalloped(edge: np.ndarray, lobes: int, bulge: float) -> tuple[np.ndarray, np.ndarray]:
    """The fan's edge drawn as lobes, and the valleys between them."""
    at = np.linspace(0, len(edge) - 1, lobes + 1).round().astype(int)
    valleys = edge[at]
    middle = edge.mean(0)
    parts = []
    for a, b in zip(valleys, valleys[1:]):
        out = (a + b) / 2 - middle
        across = np.array([b[1] - a[1], a[0] - b[0]])
        across = across * np.sign(across @ out) / np.linalg.norm(across)
        parts.append(curve([a, a + (b - a) * 0.2 + across * bulge * 0.8, (a + b) / 2 + across * bulge, a + (b - a) * 0.8 + across * bulge * 0.8, b], 8))
    return np.vstack(parts), valleys


def shell(picture, hinge, edge, left, right, *, stops, rib, ink, line, shade, contact=0.0):
    """A scallop shell: its hinge, its fan's edge from left to right, and the
    sides' bends. Returns the picture and the shell's area."""
    x, y = places()
    hinge = np.array(hinge, float)
    fan, valleys = scalloped(curve(edge), 5, 2.1)
    outline = np.vstack([fan, curve([fan[-1], right, hinge + (2, 0)]), curve([hinge - (2, 0), left, fan[0]])])
    area = shape(outline, soft=0.25)
    far = np.hypot(x - hinge[0], y - hinge[1]) / np.linalg.norm(np.array(edge[len(edge) // 2]) - hinge)
    color = toned(far, stops)
    # Each lobe is a ridge: lit along its left, shaded along its right.
    for a, b in zip(valleys, valleys[1:]):
        lit, dim = a + (b - a) * 0.36, a + (b - a) * 0.80
        color = lay(color, rgb(255, 250, 236), ribbon(np.linspace(hinge + (lit - hinge) * 0.42, lit, 20), (0.3, 2.2), 0.5) * shade)
        color = lay(color, rgb(*rib), ribbon(np.linspace(hinge + (dim - hinge) * 0.3, dim, 20), (0.4, 2.0), 0.6) * shade * 0.6)
    for v in valleys[1:-1]:
        color = lay(color, rgb(*rib), ribbon(np.linspace(hinge, v, 20), (0.6, 1.3), 0.25) * 0.95)
    # The whole shell is a dome: its far side turns from the light.
    side = (x - outline[:, 0].min()) / np.ptp(outline[:, 0]) * 0.8 + (y - outline[:, 1].min()) / np.ptp(outline[:, 1]) * 0.5
    color = lay(color, rgb(184, 96, 84), ramp(side, 0.62, 1.25) * 0.42)
    rim = ribbon(np.vstack([outline, outline[:3]]), (line, line), 0.25)
    whole = np.maximum(area, rim)
    # Its shadow on the band, and where asked a dark one close under its lower edge.
    fall = blur(np.roll(whole, (2 * SCALE, SCALE), (0, 1)), 1.4 * SCALE) * 0.45
    close = blur(np.roll(whole, (3 * SCALE, 0), (0, 1)), 1.1 * SCALE) * contact
    picture = lay(picture, rgb(6, 18, 44), np.maximum(fall, close) * ramp(y, edge[0][1] - 6, edge[0][1] + 4))
    picture = lay(picture, color, area)
    return lay(picture, rgb(*ink), rim), whole


PEACH = [(0.1, (214, 132, 92)), (0.45, (246, 190, 146)), (0.8, (254, 220, 184)), (1.05, (255, 240, 216))]


def soft(painting: np.ndarray, other) -> np.ndarray:
    new, area = shell(
        enlarged(painting), (199, 98), [(176.5, 80), (180, 70), (188, 63.5), (197.5, 64), (206, 73)], (185, 92), (207, 87),
        stops=PEACH, rib=(206, 122, 88), ink=(150, 82, 66), line=0.9, shade=0.6, contact=0.85,
    )
    return mended(painting, new, np.maximum(area, (blur(np.roll(area, (3 * SCALE, 0), (0, 1)), 1.8 * SCALE) * 2).clip(0, 1)))


def anime(painting: np.ndarray, other) -> np.ndarray:
    new, area = shell(
        enlarged(painting), (142, 75.5), [(110.5, 56), (116, 45), (129, 37.5), (143, 39), (156, 52)], (120, 69), (154, 67),
        stops=PEACH, rib=(198, 104, 72), ink=(10, 14, 32), line=2.6, shade=0.5,
    )
    return mended(painting, new, np.maximum(area, blur(np.roll(area, (2 * SCALE, SCALE), (0, 1)), 1.6 * SCALE)))


def gloss(painting: np.ndarray, other) -> np.ndarray:
    new, area = shell(
        enlarged(painting), (89.5, 102), [(74.5, 84), (78, 75.5), (87.5, 70), (97.5, 70.5), (104.5, 77)], (80, 96), (99, 94),
        stops=PEACH, rib=(204, 112, 78), ink=(16, 18, 44), line=2.0, shade=0.6,
    )
    return mended(painting, new, np.maximum(area, blur(np.roll(area, (2 * SCALE, SCALE), (0, 1)), 1.6 * SCALE)))
