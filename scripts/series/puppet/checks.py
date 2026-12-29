"""What is wrong with a pose in depth: parts that pass through each other. And
what the camera sees of it: which part covers which, and what hides a joint."""

import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

#: How deep, in rig units, before it counts: fur against wood or paper, and
#: between two soft parts of one body, past how they are when it just stands.
GIVES, GIVES_ITSELF = 1.0, 2.0


class Solid:
    def __init__(self, part):
        self.part = part
        self.points = [Vector(p) for p in part.points.tolist()]
        self.tree = BVHTree.FromPolygons(self.points, part.faces)
        self.low, self.high = part.points.min(0), part.points.max(0)

    def holds(self, point) -> float:
        """How deep inside it a point is; 0 outside."""
        if np.any(np.array(point) < self.low) or np.any(np.array(point) > self.high):
            return 0.0
        near, out, _, far = self.tree.find_nearest(point)
        return far if (point - near).dot(out) < 0 else 0.0


def deepest(a: Solid, b: Solid) -> float:
    """How far one of the two is into the other."""
    if np.any(a.low > b.high) or np.any(b.low > a.high):
        return 0.0
    # (A block has corners alone: its sides are asked from the round one.)
    into = [
        max((b.holds(p) for p in a.points), default=0),
        max((a.holds(p) for p in b.points), default=0),
    ]
    return max(into)


def crossings(solids: list[Solid], unit: float, at_rest: dict) -> list[dict]:
    """Pairs that pass through each other by more than fur gives; a figure's own
    parts, by more than they do when it just stands (`at_rest`, by whose)."""
    found = []
    for i, a in enumerate(solids):
        for b in solids[i + 1 :]:
            if a.part.whose == b.part.whose == "thing" or a.part.soft or b.part.soft:
                continue
            itself = a.part.whose == b.part.whose
            pair = (a.part.name, b.part.name)
            deep = deepest(a, b) / unit
            if itself:
                deep -= at_rest[a.part.whose].get(pair, 0)
            if deep > (GIVES_ITSELF if itself else GIVES):
                found.append({"parts": (a.part.called, b.part.called), "deep": round(deep, 1)})
    return sorted(found, key=lambda it: -it["deep"])


def gaps(solids: list[Solid], unit: float, claimed: list) -> list[dict]:
    """Of the pairs a pose says touch, those that don't, and how far apart."""
    named = {solid.part.called: solid for solid in solids}
    found = []
    for pair in claimed:
        for name in pair:
            if name not in named:
                raise ValueError(
                    f"touches: there is no part {name!r}; there are {', '.join(named)}"
                )
        a, b = (named[name] for name in pair)
        near = [b.tree.find_nearest(p)[3] for p in a.points]
        near += [a.tree.find_nearest(p)[3] for p in b.points]
        apart = min(near) / unit
        if apart > GIVES and not deepest(a, b):
            found.append({"parts": pair, "apart": round(apart, 1)})
    return found


def bared(torso: Solid, joints: dict, unit: float) -> list[dict]:
    """Drawn hips and shoulders that are less deep in the torso than its own by
    more than fur gives: there the flat top of the limb comes out."""
    found = []
    for name, (drawn, own) in joints.items():
        short = (torso.holds(own) - torso.holds(drawn)) / unit
        if short > GIVES:
            deep = round(torso.holds(drawn) / unit, 1)
            found.append({"joint": name, "deep": deep, "short": round(short, 1)})
    return found


def own_overlaps(solids: list[Solid], unit: float) -> dict:
    return {
        (a.part.name, b.part.name): deepest(a, b) / unit
        for i, a in enumerate(solids)
        for b in solids[i + 1 :]
    }


def hidden_by(solids: list[Solid], eye: Vector, joint: Vector, own: set) -> list[str]:
    """What is between the camera and a joint, nearest first."""
    way = joint - eye
    far = way.length
    hits = []
    for solid in solids:
        if solid.part.called in own:
            continue
        spot, _, _, at = solid.tree.ray_cast(eye, way.normalized(), far)
        if spot is not None:
            hits.append((at, solid.part.called))
    return [name for _, name in sorted(hits)]


def order(solids: list[Solid], view, across: int = 72, down: int = 128) -> list[dict]:
    """For parts that share some of the picture: which covers the other there,
    and over how much of what they share."""
    eye = Vector((view.eye[0], -view.focal, view.high))
    front: dict[tuple[str, str], int] = {}
    for i in range(across):
        for j in range(down):
            x = view.x + ((i + 0.5) / across - 0.5) * 1080 / view.zoom
            y = view.y + ((j + 0.5) / down - 0.5) * 1920 / view.zoom
            way = (view.world((x, y), 0) - eye).normalized()
            hits = []
            for solid in solids:
                spot, _, _, far = solid.tree.ray_cast(eye, way)
                if spot is not None:
                    hits.append((far, solid.part.called))
            names = [name for _, name in sorted(hits)]
            for k, near in enumerate(names):
                for behind in names[k + 1 :]:
                    front[near, behind] = front.get((near, behind), 0) + 1
    out = []
    for (near, behind), count in front.items():
        other = front.get((behind, near), 0)
        if count > other or (count == other and near < behind):
            out.append({"over": near, "under": behind, "share": round(count / (count + other), 2)})
    return out
