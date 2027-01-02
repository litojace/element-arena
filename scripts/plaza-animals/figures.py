"""The corgi and the cat as simple solids, one size each: what the drawings in
hub-art/animals/ are measured against. Lengths are the drawings' own units,
taken from their side views (corgi.ts, cat.ts), which the rest must agree
with: `f` forward of the middle of the feet, `l` across toward the animal's
right, `u` up as the side view shows it.
"""
from dataclasses import dataclass, field


@dataclass
class Ball:
    at: tuple          # f, l, u
    size: tuple        # half its length, width and height
    pitch: float = 0.0  # its front end up (radians)


@dataclass
class Tube:
    points: list       # (f, l, u, radius)


@dataclass
class Ear:
    root: tuple
    tip: tuple
    wide: float


@dataclass
class Figure:
    """A pose: its parts by name, and the points that are measured."""
    body: dict = field(default_factory=dict)
    # About the head's middle, so that it can look another way than the body.
    head: dict = field(default_factory=dict)
    head_at: tuple = (0, 0, 0)
    joints: dict = field(default_factory=dict)


def legs(hip, shoulder, feet, thick, paw):
    out = {}
    for i, (f, l) in enumerate(feet):
        fore = i % 2 == 1
        root = shoulder if fore else hip
        side = 1 if l > 0 else -1
        a, b, c = thick["fore" if fore else "hind"]
        out[f"leg{i}"] = Tube([(root[0], side * root[2], root[1], a),
                               ((root[0] + f) / 2 - (1.2 if fore else -1.5), (side * root[2] + l) / 2, root[1] * 0.5, b),
                               (f - (0 if fore else 1.5), l, 4.5, c), (f, l, 2.0, c)])
        out[f"paw{i}"] = Ball((f + 1.4, l, 1.9), paw)
    return out


def corgi(pose):
    thick = {"hind": (5.2, 3.6, 2.4), "fore": (4.6, 3.4, 2.4)}
    fig = Figure()
    if pose == "sit":
        hip, sho, head = (-10, 11.1), (6.4, 25.0), (16.0, 40.4)
        feet = [(-2.5, -8.4), (12, -4), (-2.5, 8.4), (12, 4)]
        fig.body = legs((-4, 7, 7.6), (sho[0] + 1, sho[1] - 5, 4.6), feet, thick, (4, 3.1, 2.2))
        fig.body |= {"torso": Tube([(-9.6, 0, 11.2, 10), (-1.6, 0, 17.6, 9.6), (5.4, 0, 24.0, 10)]),
                     "thighL": Ball((-6, -7, 8), (7.4, 4, 7)), "thighR": Ball((-6, 7, 8), (7.4, 4, 7))}
        tail = (-17.5, 6.5), (-25, 10)
    else:
        hip, sho, head = (-13, 16.5), (12, 16.5), (22.6, 32.3)
        feet = [(-13.5, -5.2), (12, -4.8), (-13.5, 5.2), (12, 4.8)]
        if pose == "walk":
            feet = [(-20, -5.2), (18, -4.8), (-7, 5.2), (5, 4.8)]
        fig.body = legs((-13, 15, 5.4), (12, 14, 5), feet, thick, (4, 3.1, 2.2))
        fig.body |= {"torso": Tube([(-12.5, 0, 18.7, 9.2), (0, 0, 18.6, 9.2), (11, 0, 18.5, 10.5)])}
        tail = (-20, 23.5), (-27.5, 28.5)
    fig.body["tail"] = Tube([(tail[0][0], 0, tail[0][1], 3), ((tail[0][0] + tail[1][0]) / 2, 0, (tail[0][1] + tail[1][1]) / 2, 3.8), (tail[1][0], 0, tail[1][1], 2)])
    fig.body["neck"] = Tube([(sho[0] + 3, 0, sho[1] + 4, 7.6), (head[0] - 2, 0, head[1] - 4, 7)])
    fig.head_at = (head[0], 0, head[1])
    fig.head = {"skull": Ball((0, 0, 0), (10.4, 11.2, 10.2)), "muzzle": Ball((10.5, 0, -4), (6.5, 5.2, 4.2)),
                "nose": Ball((16.4, 0, -2.2), (1.8, 2.5, 1.7)),
                "earL": Ear((-1, -6.6, 6.5), (-1, -12, 24), 4.9), "earR": Ear((-1, 6.6, 6.5), (-1, 12, 24), 4.9)}
    fig.joints = {"hip": (hip[0], 0, hip[1]), "shoulder": (sho[0], 0, sho[1]), "head": fig.head_at,
                  "tail root": (tail[0][0], 0, tail[0][1]), "tail tip": (tail[1][0], 0, tail[1][1])}
    fig.joints |= {f"foot{i}": (f, l, 0) for i, (f, l) in enumerate(feet)}
    return fig


def cat(pose):
    thick = {"hind": (4.2, 2.8, 1.8), "fore": (3.6, 2.5, 1.8)}
    fig = Figure()
    if pose == "sit":
        hip, sho, head = (-7.9, 7.6), (6.1, 18.6), (13.1, 30.0)
        feet = [(-0.5, -6), (8.6, -2.8), (-0.5, 6), (8.6, 2.8)]
        fig.body = legs((-3, 6, 5.4), (sho[0] + 1, sho[1] - 4, 3.2), feet, thick, (3.1, 2.4, 1.8))
        fig.body |= {"torso": Tube([(-7.9, 0, 8.4, 7.4), (-1, 0, 14, 7), (4.8, 0, 18.6, 7.2)]),
                     "thighL": Ball((-4, -4.6, 6.4), (6, 3.2, 5.6)), "thighR": Ball((-4, 4.6, 6.4), (6, 3.2, 5.6))}
        tail = [(-14, 0, 4, 2.6), (-15, -5, 2.4, 2.5), (-9, -9.5, 2.3, 2.4), (-1, -10.5, 2.2, 2.2)]
    else:
        hip, sho, head = (-10.5, 15), (9.5, 15), (18.5, 25.4)
        feet = [(-10.5, -3.8), (9.6, -3.2), (-10.5, 3.8), (9.6, 3.2)]
        if pose == "walk":
            feet = [(-15, -3.8), (14, -3.2), (-6, 3.8), (5, 3.2)]
        fig.body = legs((-10.5, 13, 3.8), (9.5, 12.5, 3.4), feet, thick, (3.1, 2.4, 1.8))
        fig.body |= {"torso": Tube([(-10.3, 0, 16.4, 7), (0, 0, 16.5, 6.7), (9.2, 0, 16.6, 7.6)])}
        tail = [(-15, 0, 19.6, 2.6), (-19, 0, 24, 2.5), (-18, 0, 31, 2.4), (-16, 0, 37, 2.1)]
    fig.body["tail"] = Tube(tail)
    fig.body["neck"] = Tube([(sho[0] + 2, 0, sho[1] + 3, 5.8), (head[0] - 2, 0, head[1] - 3, 5.4)])
    fig.head_at = (head[0], 0, head[1])
    fig.head = {"skull": Ball((0, 0, 0), (8.8, 9.6, 8.4)), "muzzle": Ball((7.4, 0, -3), (3.4, 4, 2.8)),
                "nose": Ball((10.6, 0, -1.8), (0.9, 1.3, 0.9)),
                "earL": Ear((-1, -5.6, 5), (-1, -8.6, 15.4), 4), "earR": Ear((-1, 5.6, 5), (-1, 8.6, 15.4), 4)}
    fig.joints = {"hip": (hip[0], 0, hip[1]), "shoulder": (sho[0], 0, sho[1]), "head": fig.head_at,
                  "tail root": tail[0][:3], "tail tip": tail[-1][:3]}
    fig.joints |= {f"foot{i}": (f, l, 0) for i, (f, l) in enumerate(feet)}
    return fig


FIGURES = {"dog": corgi, "cat": cat}
POSES = ("stand", "sit", "walk")
