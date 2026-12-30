"""Lets a garment fall on a moving figure: Blender's cloth, one act at a time.

An act starts with the figure in its first key's body and head, its arms and
legs at rest inside the garment; they go where that key has them, the cloth
comes to rest, and then the keys play. Blender counts in meters: a champion is
as tall as a child here (METER), so that the cloth falls as fast as a child's.
"""

import copy
import json
import sys
from dataclasses import dataclass
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parents[1]))
import things
from body import Figure
from film_view import FilmView
from garment import SIDES, Garment, cut_out

#: Rig units in a meter.
METER = 90
FPS = 30
#: Frames the garment hangs before a limb moves, those the limbs need, and those
#: it has to come to rest.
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
    "gap": 0.45,
    "self_gap": 0.4,
    "friction": 6,
    "steps": 14,
}
#: How big a part is for the cloth, of what is drawn: the head's underside
#: would press the neckline into the shoulders.
FOR_CLOTH = {"head": 0.95, "snout": 0.9}
ARMS_AT_REST = (23.4, 0, -28.8)
FEET_AT_REST = (7.3, 0, -35.4)
#: Not in the cloth's way: what lies over it, or is far from it.
AWAY = ("ear", "flame", "mossCap", "sprout", "moss", "magnet", "knot", "cape")


@dataclass
class Worn:
    """One frame of an act, in the world's own units."""

    figure: Figure
    standing: list
    cloth: np.ndarray


def _mixed(a, b, share: float):
    """Between two keys: numbers go over, the rest is the first one's."""
    if isinstance(a, dict):
        if a.keys() != b.keys():
            raise ValueError(f"keys: {sorted(a.keys() ^ b.keys())} is in one key and not in the next")
        return {k: _mixed(a[k], b[k], share) for k in a}
    if isinstance(a, list):
        return [_mixed(p, q, share) for p, q in zip(a, b, strict=True)]
    if isinstance(a, (int, float)) and not isinstance(a, bool):
        return a * (1 - share) + b * share
    if a != b:
        raise ValueError(f"keys: {a!r} can't become {b!r}")
    return a


def posed_at(keys: list, frame: float) -> dict:
    """The figure's pose so many frames into the act; eased from key to key,
    or evenly where the first of the two is `even`."""
    at = [key["at"] for key in keys]
    if frame <= at[0]:
        return keys[0]["figure"]
    if frame >= at[-1]:
        return keys[-1]["figure"]
    k = next(i for i in range(len(at) - 1) if frame < at[i + 1])
    share = (frame - at[k]) / (at[k + 1] - at[k])
    if not keys[k].get("even"):
        share = share * share * (3 - 2 * share)
    return _mixed(keys[k]["figure"], keys[k + 1]["figure"], share)


def _limbs_at_rest(pose: dict) -> dict:
    out = copy.deepcopy(pose)
    out.pop("holds", None)
    for side, k in SIDES.items():
        x, y, z = ARMS_AT_REST
        out["paws"][side] = {"body": [k * x, y, z]}
        x, y, z = FEET_AT_REST
        out["feet"][side] = {"body": [k * x, y, z]}
    return out


def _is_in_the_way(part) -> bool:
    return not part.soft and not part.name.startswith(AWAY)


def _shape(part) -> np.ndarray:
    size = FOR_CLOTH.get(part.name, 1)
    middle = part.points.mean(0)
    return middle + (part.points - middle) * size


class Wearing:
    """One act: its camera, what stands there, and the figure frame by frame."""

    def __init__(self, act: dict):
        self.act = act
        self.view = FilmView(act["place"], act["camera"])
        self.standing, self.faces = [], {}
        for it in act.get("things", []):
            parts, sides = things.STANDING[it["is"]](self.view, it)
            self.standing += parts
            self.faces |= sides
        self.keys = act["keys"]
        tail = self.keys[0]["figure"].get("tail", {}).get("turn", 25)
        self.garment: Garment = cut_out(act["wears"], 90 - tail)
        self.starts = HANGS + MOVES + RESTS
        self.lasts = self.starts + self.keys[-1]["at"]
        self.scale = 1 / (self.view.true * METER)

    def figure(self, pose: dict) -> Figure:
        return Figure(self.view, self.faces, pose)

    def at(self, frame: int) -> Figure:
        return self.figure(posed_at(self.keys, frame - self.starts))

    def _limbs_moving(self, frame: int, rest: dict, first: dict) -> dict:
        """The parts' points while the limbs go from rest to the first key; the
        tail grows out of the body through its slit."""
        share = np.clip((frame - HANGS) / MOVES, 0, 1)
        share = share * share * (3 - 2 * share)
        out = {}
        for name, end in first.items():
            begin = rest.get(name, end)
            if name == "tail":
                begin = end.mean(0) * 0 + rest["tail_root"]
            out[name] = begin * (1 - share) + end * share
        return out

    def colliders(self) -> tuple[dict, dict]:
        """Every part's points at every frame, and its faces."""
        rest = self.figure(_limbs_at_rest(self.keys[0]["figure"]))
        first = self.figure(self.keys[0]["figure"])
        at_rest = {p.name: _shape(p) for p in rest.parts if _is_in_the_way(p)}
        if "tail" in at_rest:
            at_rest["tail_root"] = np.array(first.at((0, 4, -29)))
        at_first = {p.name: _shape(p) for p in first.parts if _is_in_the_way(p)}
        faces = {p.name: p.faces for p in first.parts if _is_in_the_way(p)}
        frames = []
        for frame in range(1, self.lasts + 1):
            if frame <= self.starts:
                frames.append(self._limbs_moving(frame, at_rest, at_first))
            else:
                figure = self.at(frame)
                frames.append({p.name: _shape(p) for p in figure.parts if _is_in_the_way(p)})
        for part in self.standing:
            faces[part.name] = part.faces
        return {name: [f[name] for f in frames] for name in at_first} | {
            part.name: [part.points] for part in self.standing
        }, faces

    def garment_on(self, figure: Figure) -> np.ndarray:
        return np.array([figure.at(p) for p in self.garment.points])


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
    pins.add(garment.pinned, 1.0, "REPLACE")
    modifier = it.modifiers.new("cloth", "CLOTH")
    own, hits = modifier.settings, modifier.collision_settings
    own.vertex_group_mass = "pins"
    own.quality, own.mass, own.air_damping = cloth["steps"], cloth["mass"], cloth["air"]
    own.tension_stiffness = own.compression_stiffness = cloth["tension"]
    own.shear_stiffness, own.bending_stiffness = cloth["shear"], cloth["bending"]
    own.tension_damping = own.compression_damping = own.shear_damping = cloth["damping"]
    own.bending_damping = cloth["bending_damping"]
    hits.collision_quality = 4
    unit = 1 / METER
    hits.distance_min = cloth["gap"] * unit
    hits.friction = cloth["friction"]
    hits.use_self_collision = True
    hits.self_distance_min = cloth["self_gap"] * unit
    modifier.point_cache.frame_start, modifier.point_cache.frame_end = 1, lasts


def wear(act: dict, wanted: list[int]) -> tuple[Wearing, dict[int, Worn]]:
    """The act played to its end, and the frames of it that are `wanted`
    (counted from its first key)."""
    it = Wearing(act)
    cloth = CLOTH | act.get("cloth", {})
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end, scene.render.fps = 1, it.lasts, FPS
    frames, faces = it.colliders()
    for name, points in frames.items():
        solid = _moving(name, points, faces[name], it.scale)
        solid.modifiers.new("solid", "COLLISION")
        solid.collision.thickness_outer = 0.2 / METER
        solid.collision.cloth_friction = cloth["friction"]
    hung = it.garment_on(it.at(0))
    moving = [
        hung if frame <= it.starts else it.garment_on(it.at(frame))
        for frame in range(1, it.lasts + 1)
    ]
    coat = _moving("garment", moving if len(it.keys) > 1 else [hung], it.garment.faces, it.scale)
    _as_cloth(coat, it.garment, it.lasts, it.scale, cloth)
    out = {}
    for frame in range(1, it.lasts + 1):
        scene.frame_set(frame)
        if frame - it.starts not in wanted:
            continue
        seen = coat.evaluated_get(bpy.context.evaluated_depsgraph_get())
        points = np.empty(len(it.garment.points) * 3, dtype=np.float32)
        seen.data.vertices.foreach_get("co", points)
        out[frame - it.starts] = Worn(it.at(frame), it.standing, points.reshape(-1, 3) / it.scale)
    return it, out
