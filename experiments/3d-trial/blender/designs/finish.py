"""What each part is made of, for light and for the texture."""
import numpy as np

from kit.paint import step

# By the first letters of a part's name: (gloss 0..1, outline width 0..1). A gloss
# below nothing is a thin skin, and says how much light comes through it.
FINISH = {
    "head": (0.0, 1), "body": (0.0, 1), "brow": (0.0, 0.0), "nose": (0.9, 0), "tuft": (0.0, 1),
    "pad": (0.28, 0.7), "rim": (0.88, 0.7), "glass": (1.0, 0), "screw": (0.85, 0), "bridge": (0.85, 0.5), "strap": (0.16, 0.8),
    "buckleGem": (0.9, 0), "buckle": (0.85, 0.6), "collar": (0.0, 0.9), "kerchief": (0.0, 0.8), "streamer": (-0.2, 0.8),
    "bolt": (0.9, 0.55), "wing": (0.3, 0.8), "membrane": (-0.8, 0.7), "rib": (0.2, 0.6), "cap": (0.9, 0.7), "orb": (1.0, 0.4),
}
CLOSE = {"head": 1.3, "bolt": 1.6, "buckleGem": 1.4, "nose": 1.5,
         **{f"{n}{s}": k for n, k in (("rim", 1.2), ("glass", 1.4)) for s in "RL"}}


def of(part, sh):
    """(gloss, outline) of each vertex of a part."""
    for start, feel in FINISH.items():
        if part.name.startswith(start):
            break
    else:
        raise KeyError(f"designs finish: nothing says what {part.name} is made of")
    F = np.tile(np.array(feel, float), (len(part.V), 1))
    if part.name.startswith(("head", "body", "tuft")):
        F[:, 0] = sh.d.fur.gloss
    if part.name == "body" and sh.hand:
        F[:, 1] *= step(0.002, 0.016, part.V[:, 2])  # ink under a sole would show as splinters on the ground
    if part.name == "head":
        # The bowls of the ears are thin: the sun comes through them.
        for s in (1, -1):
            Q = sh.ear_place(part.V, s) / np.array(sh.d.ear.size)
            thin = step(1.0, 0.45, np.hypot(Q[:, 0], Q[:, 2])) * (np.abs(Q[:, 1]) < 1.2)
            F[:, 0] = F[:, 0] * (1 - thin) - sh.d.ear.light * thin
        # The rim of an eye's socket is a soft dip: a line of ink in it reads as a scratch.
        e = sh.d.eye
        for o, X, Y, Z in sh.sockets if e.temple else ():
            q = np.hypot((part.V - o) @ X / e.wide, (part.V - o) @ Y / e.tall)
            F[:, 1] *= np.where(np.abs((part.V - o) @ Z) < 0.15, step(1.15, 1.5, q), 1)
    return F


def calm_face(model, skin, sh):
    """The face's normals leaned towards a ball's whose middle sits low: one clean edge of shade under the cheeks."""
    h, P, N = sh.d.head, model.V[skin], model.N[skin]
    ball = (P - [0, 0, h.at - 0.14]) / np.array([h.wide, h.deep, h.up]) ** 2
    ball /= np.linalg.norm(ball, axis=1)[:, None]
    k = h.calm * np.clip((0.05 - P[:, 1]) / 0.2, 0, 1) * np.clip((h.at + 0.3 - P[:, 2]) / 0.2, 0, 1)
    N = N + (ball - N) * k[:, None]
    model.N[skin] = N / np.linalg.norm(N, axis=1)[:, None]


def shut_lids(model, skin, sh):
    """Under his eyes lies the skin of a shut lid: lit as a soft ball, not as the socket it covers."""
    for far, lid in sh.lids(model.V[skin]):
        k = step(1.2, 0.8, far)[:, None]
        N = model.N[skin] * (1 - k) + lid * k
        model.N[skin] = N / np.linalg.norm(N, axis=1)[:, None]


def hair(part, sh):
    """How long the velvet stands on each vertex: none where eyes, nose, mouth and ear bowls are."""
    long = np.zeros(len(part.V))
    f = sh.d.fur
    if not (f.velvet or f.brush) or part.name not in ("head", "body"):
        return long
    long[:] = 1.0
    P = part.V
    if part.name == "head":
        e = sh.d.eye
        for o, X, Y, Z in sh.sockets:
            q = np.hypot((P - o) @ X / e.wide, (P - o) @ Y / e.tall)
            long *= np.where((P - o) @ Z > -0.15, step(0.98, 1.22, q), 1)
        h = sh.d.head
        q = np.hypot((P[:, 0] - h.mouth[0]) / h.mouth[2], (P[:, 2] - h.mouth[1]) / h.mouth[3])
        long *= np.where(P[:, 1] < -0.2, step(0.85, 1.25, q), 1)
        q = np.hypot(P[:, 0] / 0.055, (P[:, 2] - h.nose) / 0.05) / h.nose_size
        long *= np.where(P[:, 1] < -0.2, step(0.8, 1.3, q), 1)
        # Pressed flat under the strap.
        g = sh.d.goggles
        long *= step(1.0, 1.5, np.abs(P[:, 2] - (g.z - 0.075 - 0.14 * P[:, 1])) / g.strap) * 0.9 + 0.1
        for s in (1, -1):
            Q = sh.ear_place(P, s) / np.array(sh.d.ear.size)
            bowl = step(0.95, 0.7, np.hypot(Q[:, 0], Q[:, 2])) * (Q[:, 1] < 0.35) * (Q[:, 1] > -1.5)
            long *= 1 - 0.75 * bowl
    else:
        # And under the scarf and its point.
        k = sh.d.scarf
        down = (k.turns[0][0] - P[:, 2]) / (0.235 * k.point)
        point = (np.abs(P[:, 0]) < 0.19 * k.point * (1.16 - down)) & (P[:, 1] < 0)
        long *= np.where(point | (P[:, 2] > k.turns[0][0] - 1.6 * k.turns[0][2]) & (P[:, 1] < 0.24), 0.05, 1)
    long *= f.velvet
    if part.name == "body" and f.brush:
        t, on = sh.along_tail(P)
        long = np.where(on, np.maximum(long, f.brush * step(0.16, 0.42, t) * step(1.02, 0.9, t)), long)
    return long
