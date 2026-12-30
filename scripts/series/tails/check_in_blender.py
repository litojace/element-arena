"""Is the soft chain's weight right? The same hop, by Blender's own soft body:

    python scripts/series/tails/check_in_blender.py <act.track.json> [picture.png]

(needs bpy). The tail is a tube of springs, as heavy along its length as the
chain, hanging on the same moving body. Its stiffness was tried until it swings
by itself as often as the chain and loses as much of a swing; how far it then
flies, sinks and comes back is Blender's own. Both hold one pose, high over
the floor and without a head to meet, since those two are told otherwise there.
"""

import json
import sys
from pathlib import Path

import bpy
import numpy as np
from soft_tail import FPS, METER, Feel, Moment, SoftTail
from swing import DRAWN, FEELS

#: Art units in one of Blender's: its solver likes a tail some units long.
UNIT = METER / 10
#: At 30 frames a second a free fall in Blender's soft body gains 0.9 of what it
#: should (measured in 5.3); its forces go by the square of this.
CLOCK = 0.9**-0.5
RINGS, SIDES = 21, 8
#: For Pyranda from the side: 1.1 swings a second, a third of one left in the
#: next, as the chain's.
SPRINGS = {"pull": 0.8, "push": 0.8, "bend": 0.6, "damping": 5, "friction": 5}
#: So much higher than it goes, so that it never meets the floor.
HIGH = 60
SETTLES = 2 * FPS


def tube(middle: np.ndarray, half: np.ndarray):
    """Points and springs of a tube round a midline (x, up); the first point of
    every ring is on the midline."""
    way = np.gradient(middle, axis=0)
    way /= np.hypot(*way.T)[:, None]
    round_ = 2 * np.pi * np.arange(SIDES) / SIDES
    points, springs, ring = [], set(), SIDES + 1
    for k, ((x, up), (dx, dup), wide) in enumerate(zip(middle, way, half, strict=True)):
        points.append((x, 0, up))
        for a in round_:
            off = wide * np.cos(a)
            points.append((x - dup * off, wide * np.sin(a), up + dx * off))
        mid = k * ring
        for j in range(SIDES):
            a, b = mid + 1 + j, mid + 1 + (j + 1) % SIDES
            springs |= {(mid, a), (min(a, b), max(a, b))}
            if k:
                springs |= {(a - ring, a), (b - ring, a), (a - ring, b)}
                springs |= {(mid - ring, a), (a - ring, mid)}
        if k:
            springs.add((mid - ring, mid))
    return points, sorted(springs)


def soft(thing, half: np.ndarray, feel: Feel, frames: int):
    """Makes a tube a soft body, held by its first two rings."""
    ring = SIDES + 1
    held, heavy = (thing.vertex_groups.new(name=it) for it in ("held", "heavy"))
    held.add(range(RINGS * ring), 0, "REPLACE")
    held.add(range(2 * ring), 1, "REPLACE")
    mass = (half.clip(feel.fluff * half.max()) / half.max()) ** 2
    for k, it in enumerate(mass):
        heavy.add(range(k * ring, (k + 1) * ring), float(it), "REPLACE")
    modifier = thing.modifiers.new("soft", "SOFT_BODY")
    modifier.point_cache.frame_start, modifier.point_cache.frame_end = 1, frames
    told = {
        **{"use_goal": True, "vertex_group_goal": "held", "goal_spring": 0.9},
        **{"goal_min": 0, "goal_max": 1, "goal_default": 1, "goal_friction": 5},
        **{"use_edges": True, "vertex_group_mass": "heavy", "mass": 1},
        **{"speed": CLOCK, "error_threshold": 0.01, "step_min": 20, "step_max": 600},
        **SPRINGS,
    }
    for name, value in told.items():
        setattr(modifier.settings, name, value)


def in_blender(middle, half, roots: np.ndarray, feel: Feel) -> np.ndarray:
    """The midline in every frame, about its root, in art units."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = FPS
    scene.gravity = (0, 0, -9.81 * METER / UNIT * feel.hangs)
    points, springs = tube(middle / UNIT, half / UNIT)
    mesh = bpy.data.meshes.new("tail")
    mesh.from_pydata(points, springs, [])
    thing = bpy.data.objects.new("tail", mesh)
    scene.collection.objects.link(thing)
    path = np.vstack([np.repeat(roots[:1], SETTLES, axis=0), roots]) / UNIT
    soft(thing, half, feel, len(path))
    for frame, (x, up) in enumerate(path, 1):
        thing.location = (x, 0, up)
        thing.keyframe_insert("location", frame=frame)
    out = []
    for frame in range(1, len(path) + 1):
        scene.frame_set(frame)
        now = thing.evaluated_get(bpy.context.evaluated_depsgraph_get())
        on = [now.matrix_world @ now.data.vertices[k * (SIDES + 1)].co for k in range(RINGS)]
        out.append([(it.x * UNIT, it.z * UNIT) for it in on])
    return about_root(np.array(out[SETTLES:]))


def about_root(lines: np.ndarray) -> np.ndarray:
    return lines - lines[:, :1]


def both(track: dict):
    """The same roots, by the chain and by Blender: (chain, Blender, length)."""
    who = track["drawn"].split()[0]
    drawn = DRAWN["tails"][track["drawn"]]
    feel = Feel(**{**FEELS[who], "clear": -np.inf})
    chain = SoftTail(drawn, feel, drawn["still"])
    told = np.array(track["roots"][0]["told"], float)
    roots = np.array([(it["x"], it["up"] + HIGH) for it in track["roots"]])
    held = chain.play([Moment(x, up, told) for x, up in roots])
    at = np.linspace(0, chain.count - 1, RINGS).round().astype(int)
    unloaded = chain._points(np.radians(chain.told_at(told)), np.zeros(2))
    mine = about_root(np.array([it.points[at] for it in held]))
    return mine, in_blender(unloaded[at], chain.half[at], roots, feel), chain.long.sum()


def compared(mine, theirs, long) -> dict:
    """How far apart they are, in shares of the tail's length, and how alike."""
    apart = np.hypot(*(mine - theirs).transpose(2, 0, 1)) / long
    tips = mine[:, -1, 1], theirs[:, -1, 1]

    def alike(late: int) -> float:
        return np.corrcoef(np.roll(tips[0], late)[8:-8], tips[1][8:-8])[0, 1]

    return {
        "tip apart, mean": round(float(apart[:, -1].mean()), 3),
        "tip apart, most": round(float(apart[:, -1].max()), 3),
        "middle apart, mean": round(float(apart[:, RINGS // 2].mean()), 3),
        "tip's lowest and highest": [
            [round(float(f(it) / long), 2) for f in (min, max)] for it in tips
        ],
        "alike": round(float(alike(0)), 3),
        "Blender later by, frames": max(range(-6, 7), key=alike),
    }


def pictured(mine, theirs, path: str, each=6, across=6, size=260):
    """Both midlines over each other, every so many frames of the first hop on."""
    from PIL import Image, ImageDraw

    frames = range(30, len(mine), each)
    down = -(-len(frames) // across)
    sheet = Image.new("RGB", (across * size, down * size + 24), "#c9d6dc")
    pen = ImageDraw.Draw(sheet)
    for i, k in enumerate(frames):
        left, top = i % across * size + 24, i // across * size
        pen.text((left, top + 6), f"frame {k}", fill="black")
        for lines, color, wide in ((theirs, "#2a6fb0", 6), (mine, "#d9541e", 3)):
            on = [(left + x * 1.9, top + 170 - up * 1.9) for x, up in lines[k]]
            pen.line(on, fill=color, width=wide)
    pen.text(
        (24, down * size + 4), "orange: the soft chain. blue: Blender's soft body", fill="black"
    )
    sheet.save(path)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    ours, blenders, length = both(json.loads(Path(sys.argv[1]).read_text()))
    for what, value in compared(ours, blenders, length).items():
        print(f"{what}: {value}")
    if len(sys.argv) > 2:
        pictured(ours, blenders, sys.argv[2])
