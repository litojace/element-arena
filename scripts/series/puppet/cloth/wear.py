"""Lets a garment fall on a moving figure: Blender's cloth, one act at a time.

An act starts with the figure standing up in the garment as it is cut; the
figure goes into its first key, the cloth comes to rest, and then the keys play.
The coat falls first, on all but the arms; then each sleeve on its own arm.
Blender counts in meters: a champion is as tall as a child here (METER), so that
the cloth falls as fast as a child's.
"""

import copy
import sys
from dataclasses import dataclass
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parents[1]))
import things
from body import Figure
from film_view import FilmView
from garment import SIDES, Garment, cut_out, hooked
from shapes import AROUND
from soft_tail_on import on_pose, tail_of
from steps import stepped

#: Rig units in a meter.
METER = 90
FPS = 30
#: Frames the garment hangs before the figure moves, those it needs to its first
#: key, and those the cloth has to come to rest.
HANGS, MOVES, RESTS = 8, 40, 45
#: Rubbery rain cloth: thick, so few and big folds. `gap` and `self_gap` in rig units.
CLOTH = {
    "mass": 0.35,
    "tension": 40,
    "shear": 25,
    "bending": 4.0,
    "bending_damping": 2.0,
    "damping": 12,
    "air": 1.0,
    "gap": 0.7,
    "self_gap": 0.6,
    "friction": 6,
    "steps": 14,
    "hit_steps": 4,
    "meets_itself": True,
}
#: A sleeve has no room to meet itself between the arm and its root, and needs
#: finer steps to stay on the arm.
SLEEVE = {"steps": 30, "hit_steps": 10, "meets_itself": False}
#: How low a sleeve hangs under its arm's bone.
HANGS_UNDER = 1.4
#: How big a part is for the cloth, of what is drawn: the head's underside
#: would press the neckline into the shoulders.
FOR_CLOTH = {"head": 0.95, "snout": 0.9}
ARM_FOR_CLOTH = 0.85
ARMS_AT_REST = (17.5, 0, -28.5)
FEET_AT_REST = (7.3, 0, -35.4)
#: How high its hips are when it stands.
STANDS = 12.6
#: Not in the cloth's way: what lies over it, or is far from it.
AWAY = ("ear", "flame", "mossCap", "sprout", "moss", "magnet", "knot", "cape", "chestnut", "spoon")


@dataclass
class Worn:
    """One frame of an act, in the world's own units."""

    figure: Figure
    standing: list
    coat: np.ndarray
    sleeves: dict


#: How a pose goes over into the next one: a hop goes up ever slower and comes
#: down ever faster.
EASES = {
    "gently": lambda share: share * share * (3 - 2 * share),
    "evenly": lambda share: share,
    "slowing": lambda share: 1 - (1 - share) ** 2,
    "speeding": lambda share: share**2,
}


def _mixed(a, b, share: float):
    """Between two keys: numbers go over, the rest is the first one's."""
    if isinstance(a, dict):
        if a.keys() != b.keys():
            raise ValueError(
                f"keys: {sorted(a.keys() ^ b.keys())} is in one key and not in the next"
            )
        return {k: _mixed(a[k], b[k], share) for k in a}
    if isinstance(a, list):
        return [_mixed(p, q, share) for p, q in zip(a, b, strict=True)]
    if isinstance(a, (int, float)) and not isinstance(a, bool):
        return a * (1 - share) + b * share
    if a != b:
        raise ValueError(f"keys: {a!r} can't become {b!r}")
    return a


def posed_at(keys: list, frame: float) -> dict:
    """The figure's pose so many frames into the act; from one key to the next as
    the first of the two `goes` (EASES)."""
    at = [key["at"] for key in keys]
    if frame <= at[0]:
        return keys[0]["figure"]
    if frame >= at[-1]:
        return keys[-1]["figure"]
    k = next(i for i in range(len(at) - 1) if frame < at[i + 1])
    share = (frame - at[k]) / (at[k + 1] - at[k])
    goes = keys[k].get("goes", "gently")
    if goes not in EASES:
        raise ValueError(f"key {at[k]}: goes {goes!r}; there are {', '.join(EASES)}")
    return _mixed(keys[k]["figure"], keys[k + 1]["figure"], EASES[goes](share))


def _standing(pose: dict) -> dict:
    """The figure upright over the same spot, its limbs in the garment's holes."""
    out = copy.deepcopy(pose)
    for left_out in ("holds", "head", "squash", "roots"):
        out.pop(left_out, None)
    out["body"] = {"faces": pose.get("body", {}).get("faces", "camera")}
    out["hips"][2] = max(STANDS, pose["hips"][2])
    for side, k in SIDES.items():
        x, y, z = ARMS_AT_REST
        out["paws"][side] = {"body": [k * x, y, z]}
        x, y, z = FEET_AT_REST
        out["feet"][side] = {"body": [k * x, y, z]}
    return out


def _thin(tube: np.ndarray, share: float) -> np.ndarray:
    """A tube (shapes.tube) with so much of its thickness."""
    rings = tube.reshape(-1, AROUND, 3)
    middle = rings.mean(1, keepdims=True)
    return (middle + (rings - middle) * share).reshape(-1, 3)


def is_arm(name: str, side: str = "") -> bool:
    return name.startswith((f"upperArm{side}", f"forearm{side}"))


def _shape(part) -> np.ndarray:
    if is_arm(part.name):
        return _thin(part.points, ARM_FOR_CLOTH)
    size = FOR_CLOTH.get(part.name, 1)
    middle = part.points.mean(0)
    return middle + (part.points - middle) * size


class Wearing:
    """One act: its camera, what stands there, and the figure frame by frame."""

    def __init__(self, act: dict):
        self.act = act = stepped(act)
        self.view = FilmView(act["place"], act["camera"])
        self.standing, self.faces = [], {}
        for it in act.get("things", []):
            parts, sides = things.STANDING[it["is"]](self.view, it)
            self.standing += parts
            self.faces |= sides
        self.keys = act["keys"]
        if "tail" in act:
            self._takes_its_tail()
        tail = self.keys[0]["figure"].get("tail")
        self.garment: Garment = cut_out(act["wears"], tail and 90 - tail["turn"])
        self.hook = hooked(self.garment, act["hook"]) if "hook" in act else 0
        self.starts = HANGS + MOVES + RESTS
        self.lasts = self.starts + self.keys[-1]["at"] + act.get("then", 0)
        self.standing_up = self.figure(_standing(self.keys[0]["figure"]))
        for key in self.keys:
            if refused := self.figure(key["figure"]).refused:
                raise ValueError(f"key {key['at']} of {act['about']!r}: {'; '.join(refused)}")
        self.scale = 1 / (self.view.true * METER)

    def _takes_its_tail(self):
        """Its soft tail, worked out over the whole act, goes on its keys."""
        last = self.keys[-1]["at"]
        tail = tail_of(self.act, self.figure_in, last + 1)
        self.keys = [key | {"figure": on_pose(key["figure"], tail, key["at"])} for key in self.keys]

    def figure_in(self, frame: float) -> Figure:
        """So many frames into the act itself."""
        return self.figure(posed_at(self.keys, frame))

    def figure(self, pose: dict) -> Figure:
        return Figure(self.view, self.faces, pose)

    def at(self, frame: int) -> Figure:
        return self.figure_in(frame - self.starts)

    def under_the_coat(self, names) -> list[str]:
        """What the coat falls on: a cape, without sleeves, on the arms too."""
        return [name for name in names if not (self.garment.sleeves and is_arm(name))]

    def _gets_there(self, frame: int) -> float:
        """How far it is on its way from standing to its first key, 0 to 1."""
        share = np.clip((frame - HANGS) / MOVES, 0, 1)
        return float(share * share * (3 - 2 * share))

    def colliders(self) -> tuple[dict, dict]:
        """Every part's points at every frame, and its faces."""
        standing, first = _in_the_way(self.standing_up), _in_the_way(self.at(self.starts))
        # (The tail is there from the start, a thread in its slit, and swells.)
        if "tail" in standing:
            standing["tail"] = _thin(standing["tail"], 0.06)
        frames = []
        for frame in range(1, self.lasts + 1):
            share = self._gets_there(frame)
            if frame > self.starts:
                frames.append(_in_the_way(self.at(frame)))
            else:
                frames.append({k: standing[k] * (1 - share) + first[k] * share for k in first})
        faces = {p.name: p.faces for p in [*self.standing_up.parts, *self.standing]}
        return {name: [f[name] for f in frames] for name in first} | {
            part.name: [part.points] for part in self.standing
        }, faces

    def hung(self, points: np.ndarray, frame: int) -> np.ndarray:
        """A garment's points as they are cut, on the body at that frame."""
        return self._on_it(lambda figure: np.array([figure.at(p) for p in points]), frame)

    def coat_at(self, frame: int) -> np.ndarray:
        """Where the garment's held points are; what a hook has, pulled away."""
        return self.hung(self.garment.points + self.hook * self._gets_there(frame), frame)

    def sleeve_on(self, sleeve: Garment, side: str, frame: int) -> np.ndarray:
        """A sleeve's points where its arm would have them."""
        return self._on_it(lambda figure: _along_arm(figure, side, sleeve.by_arm), frame)

    def _on_it(self, on, frame: int) -> np.ndarray:
        """`on` the figure at that frame, also on its way to its first key."""
        if frame > self.starts:
            return on(self.at(frame))
        share = self._gets_there(frame)
        return on(self.standing_up) * (1 - share) + on(self.at(self.starts)) * share


def _along_arm(figure: Figure, side: str, by_arm: np.ndarray) -> np.ndarray:
    joints = np.array([tuple(joint) for joint in figure.limbs[f"arm{side}"]])
    bones = np.diff(joints, axis=0)
    long = np.linalg.norm(bones, axis=1)
    ways = bones / long[:, None]
    back = np.array(figure.turned)[:, 1]
    out = []
    for along, off_back, off_up in by_arm * figure.unit:
        k = 0 if along < long[0] else 1
        way = ways[k]
        across = back - way * (back @ way)
        across /= np.linalg.norm(across)
        at = joints[k] + way * (along - (0 if k == 0 else long[0]))
        out.append(at + across * off_back + np.cross(way, across) * off_up)
    return np.array(out) - [0, 0, HANGS_UNDER * figure.unit]


def _in_the_way(figure: Figure) -> dict:
    """The points of the parts that the cloth meets, by name."""
    return {
        part.name: _shape(part)
        for part in figure.parts
        if not part.soft and not part.name.startswith(AWAY)
    }


def _moving(name: str, frames: list, faces: list, scale: float):
    """A mesh that is another shape at every frame (absolute shape keys)."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata((frames[0] * scale).tolist(), [], faces)
    it = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(it)
    if len(frames) > 1:
        it.shape_key_add(name="1")
        for k, points in enumerate(frames[1:], start=2):
            block = it.shape_key_add(name=str(k), from_mix=False)
            block.data.foreach_set("co", (points * scale).ravel())
        keys = mesh.shape_keys
        keys.use_relative = False
        for block, frame in ((keys.key_blocks[0], 1), (keys.key_blocks[-1], len(frames))):
            keys.eval_time = block.frame
            keys.keyframe_insert("eval_time", frame=frame)
        for curve in _curves(keys):
            for point in curve.keyframe_points:
                point.interpolation = "LINEAR"
    return it


def _curves(owner):
    """The animation curves of a data-block (since Blender 5 they are in the
    channel bag of its slot)."""
    data = owner.animation_data
    for layer in data.action.layers:
        for strip in layer.strips:
            yield from strip.channelbag(data.action_slot).fcurves


def _as_cloth(it, garment: Garment, lasts: int, scale: float, cloth: dict):
    pins = it.vertex_groups.new(name="pins")
    for point, firmly in enumerate(garment.held):
        if firmly:
            pins.add([point], float(firmly), "REPLACE")
    modifier = it.modifiers.new("cloth", "CLOTH")
    own, hits = modifier.settings, modifier.collision_settings
    own.vertex_group_mass = "pins"
    own.quality, own.mass, own.air_damping = cloth["steps"], cloth["mass"], cloth["air"]
    own.tension_stiffness = own.compression_stiffness = cloth["tension"]
    own.shear_stiffness, own.bending_stiffness = cloth["shear"], cloth["bending"]
    own.tension_damping = own.compression_damping = own.shear_damping = cloth["damping"]
    own.bending_damping = cloth["bending_damping"]
    hits.collision_quality = cloth["hit_steps"]
    unit = 1 / METER
    hits.distance_min = cloth["gap"] * unit
    hits.friction = cloth["friction"]
    hits.use_self_collision = cloth["meets_itself"]
    hits.self_distance_min = cloth["self_gap"] * unit
    modifier.point_cache.frame_start, modifier.point_cache.frame_end = 1, lasts


def _solids(frames: dict, faces: dict, names, group: str, scale: float, friction: float):
    """Those parts as solids that only the cloth of this group meets."""
    met = bpy.data.collections.new(group)
    bpy.context.scene.collection.children.link(met)
    for name in names:
        solid = _moving(name, frames[name], faces[name], scale)
        met.objects.link(solid)
        solid.modifiers.new("solid", "COLLISION")
        solid.collision.thickness_outer = 0.2 / METER
        solid.collision.cloth_friction = friction
    return met


def _fallen(it: Wearing, garment: Garment, moved: list, meets, cloth: dict) -> list[np.ndarray]:
    """Every frame of a garment whose pinned points go as `moved` has them."""
    scene = bpy.context.scene
    net = _moving("garment", moved, garment.faces, it.scale)
    _as_cloth(net, garment, it.lasts, it.scale, cloth)
    net.modifiers["cloth"].collision_settings.collection = meets
    out = []
    for frame in range(1, it.lasts + 1):
        scene.frame_set(frame)
        seen = net.evaluated_get(bpy.context.evaluated_depsgraph_get())
        points = np.empty(len(garment.points) * 3, dtype=np.float32)
        seen.data.vertices.foreach_get("co", points)
        out.append(points.reshape(-1, 3) / it.scale)
    bpy.data.objects.remove(net)
    return out


def wear(act: dict, wanted: list[int]) -> tuple[Wearing, dict[int, Worn]]:
    """The act played to its end, and the frames of it that are `wanted`
    (counted from its first key)."""
    it = Wearing(act)
    cloth = CLOTH | act.get("cloth", {})
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end, scene.render.fps = 1, it.lasts, FPS
    frames, faces = it.colliders()

    def meets(group: str, names: list):
        return _solids(frames, faces, names, group, it.scale, cloth["friction"])

    body = meets("body", it.under_the_coat(frames))
    coat = _fallen(
        it, it.garment, [it.coat_at(frame) for frame in range(1, it.lasts + 1)], body, cloth
    )
    sleeves = {}
    for side, sleeve in it.garment.sleeves.items():
        moved = [it.sleeve_on(sleeve, side, frame) for frame in range(1, it.lasts + 1)]
        arm = [name for name in frames if is_arm(name, side)]
        if len(arm) != 2:
            raise ValueError(f"arm{side}: expected its two halves, found {arm} in {list(frames)}")
        sleeves[side] = _fallen(it, sleeve, moved, meets(f"arm{side}", arm), cloth | SLEEVE)
    return it, {
        k: Worn(
            figure=it.at(it.starts + k),
            standing=it.standing,
            coat=coat[it.starts + k - 1],
            sleeves={side: points[it.starts + k - 1] for side, points in sleeves.items()},
        )
        for k in wanted
    }
