"""Renders what stands in front of an App Store picture's place: the device
with an opening for the game, the figures and the shade they lay on the floor.

  python foreground.py <shot> <device> <out.png> --cuts <folder> [--percent 100]
                       [--samples 32]

Everything else is see-through: picture.py lays it over the painted place.
"""
import argparse
import math
import os
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import props  # noqa: E402
import screen  # noqa: E402
import shots  # noqa: E402
import sizes  # noqa: E402
from mathutils import Vector  # noqa: E402
from view import view  # noqa: E402

OWN_LIGHT = .7    # how much of a figure's color shows whatever the light;
                  # the place's light adds the rest, and never more
APART = .004      # how far one figure of a row stands behind the last: two in
                  # one plane would show through each other
CLOSER = .002     # and how much nearer each one on the device is, of its width
NEAR = .006       # how far before the device's face what lies on it is, and
BEHIND = .06      # how far behind it who holds on stands, of its width
SQUASH = .004     # how far a figure's shape may be off its drawing's


def linear(hexed):
    srgb = (int(hexed[i:i + 2], 16) / 255 for i in (1, 3, 5))
    return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in srgb]


def sun(way, strength, color, soft=4):
    light = bpy.data.lights.new("sun", "SUN")
    light.energy, light.color, light.angle = strength, linear(color), math.radians(soft)
    o = bpy.data.objects.new("sun", light)
    o.rotation_euler = Vector(way).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)


def sky(color, strength):
    world = bpy.data.worlds.new("sky")
    world.use_nodes = True
    ground = world.node_tree.nodes["Background"]
    ground.inputs[0].default_value, ground.inputs[1].default_value = (*linear(color), 1), strength
    bpy.context.scene.world = world


def brightest(light):
    """What the place's light makes of white at most: every sun full on it."""
    sky_color, strength = light["sky"]
    suns = [[c * power / math.pi for c in linear(color)] for _, power, color in light["suns"]]
    return max(sum(channel) for channel in zip(*suns, [c * strength for c in linear(sky_color)]))


def lights(light):
    """The place's light, turned down until the brightest spot of a figure is
    its drawing's own color: nothing is overexposed (owner, 1 Jan 2027)."""
    share = (1 - OWN_LIGHT) / brightest(light)
    for way, power, color in light["suns"]:
        sun(way, power * share, color)
    color, strength = light["sky"]
    sky(color, strength * share)


def camera(v):
    c = bpy.data.cameras.new("camera")
    c.sensor_fit, c.lens, c.clip_start, c.clip_end = "HORIZONTAL", c.sensor_width * v.focal / v.wide, .01, 500
    c.shift_x = (v.left + v.wide / 2 - v.axis) / v.wide
    c.shift_y = (v.horizon - v.top - v.tall / 2) / v.wide
    o = bpy.data.objects.new("camera", c)
    o.location, o.rotation_euler = (0, 0, v.eye), (math.pi / 2, 0, 0)
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o
    return o


def floor():
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 20, 0))
    bpy.context.object.is_shadow_catcher = True


def cutout(cuts, name):
    path = os.path.join(cuts, name + ".png")
    if not os.path.exists(path):
        raise SystemExit(f"no cut-out {path} (cutouts.ts makes them)")
    return path


def stand(v, f, cuts, work, top):
    """A figure of the shot's list, where it says: on the floor, on a thing
    of the place so many units high (`on`), or on top of the device."""
    away = v.away(f["foot"])
    x, high = v.across(f["x"], away), f.get("air", 0)
    on = top if f.get("on") == "device" else f.get("on", 0)
    return props.figure(cutout(cuts, f["cut"]), work, (x, away, on + high), f["tall"], OWN_LIGHT, f.get("flip", False))


def play(v, f, i, cuts, work, shape, data):
    """A figure on the device's frame (`hold`): `low` of its height is below
    the top edge (or `high` its feet are, on the floor's side of it). One that
    "sits" is in front of it; one "behind" it has its paws round the edge. It is
    the `i`-th there, before the ones already on it."""
    x, away, wide = screen.stands(v, data)
    tall, at = wide * shape.tall, v.across(f["x"], away)
    feet = tall - f["low"] * f["tall"] if "low" in f else f["high"]

    def plane(near):
        """That figure so far off, showing just where it would at the device's face."""
        k = near / away
        return (at * k, near, v.eye + (feet - v.eye) * k), f["tall"] * k, k
    path, front = cutout(cuts, f["cut"]), away - (NEAR + i * CLOSER) * wide
    if f["hold"] == "sits":
        where, size, _ = plane(front)
        return props.figure(path, work, where, size, OWN_LIGHT)
    where, size, _ = plane(away + (BEHIND - i * CLOSER) * wide)
    body = props.figure(path, work, where, size, OWN_LIGHT)
    where, size, k = plane(front)
    # Over the top only the paws come forward; at the side the whole arm does, over what it wears.
    edges = [(x - wide / 2) * k, (x + wide / 2) * k, 0, v.eye + (tall - v.eye) * k] if "low" in f else None
    props.figure(path, work, where, size, OWN_LIGHT, grip=cutout(cuts, f["cut"] + "-grip"), within=edges)
    return body


def upright(v, figures):
    """Every figure keeps its drawing's shape, whole in the picture, and stands straight."""
    from bpy_extras.object_utils import world_to_camera_view as see
    from mathutils import Vector
    bpy.context.view_layer.update()
    s, cam = bpy.context.scene, bpy.context.scene.camera
    for o in figures:
        half, tall = o["body"]
        flat = [see(s, cam, o.matrix_world @ Vector((x, 0, z))) for x, z in ((-half, 0), (half, 0), (half, tall), (-half, tall))]
        a, b, c, d = [(p.x * v.size[0], p.y * v.size[1]) for p in flat]
        own = tall / (2 * half)
        shape = (d[1] - a[1]) / (b[0] - a[0]) / own
        lean = math.degrees(math.atan2(d[0] - a[0], d[1] - a[1]))
        if abs(shape - 1) > SQUASH or abs(lean) > .1:
            raise SystemExit(f"{o.name}: squashed to {shape:.3f} of its shape, leaning {lean:.1f} degrees")
        if a[0] < 0 or b[0] > v.size[0]:
            raise SystemExit(f"{o.name}: cut by the picture's edge, from {a[0] / v.size[0]:.3f} to {b[0] / v.size[0]:.3f} of it")
        print(f"CHECK {o.name}: shape {shape:.3f}, leans {lean:.1f}, {(d[1] - a[1]) / v.size[1]:.0%} of the picture tall, feet at {1 - a[1] / v.size[1]:.2f}")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("shot")
    a.add_argument("device")
    a.add_argument("out")
    a.add_argument("--cuts", required=True)
    a.add_argument("--percent", type=int, default=100)
    a.add_argument("--samples", type=int, default=32)
    o = a.parse_args()
    shot = sizes.sized(shots.shot(o.shot, o.device), o.cuts)
    place = shots.place(shot["place"])
    v = view(place, o.device)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = *v.size, o.percent
    with tempfile.TemporaryDirectory() as work:
        camera(v)
        floor()
        x, away, wide = screen.stands(v, shot["device"])
        top = screen.top(v, o.device, shot["device"])
        standing = [stand(v, f, o.cuts, work, top) for f in shot["figures"] if "hold" not in f]
        for i, one in enumerate(standing):
            one.location.y += i * APART
        holding = [f for f in shot["figures"] if "hold" in f]
        figures = standing + [play(v, f, i, o.cuts, work, screen.SHAPES[o.device], shot["device"]) for i, f in enumerate(holding)]
        props.device(screen.SHAPES[o.device], wide, (x, away, 0))
        upright(v, figures)
        lights(place["light"])
        s.render.engine, s.cycles.device, s.cycles.samples, s.cycles.use_denoising = "CYCLES", "CPU", o.samples, True
        s.cycles.max_bounces, s.cycles.transparent_max_bounces = 4, 24
        s.view_settings.view_transform = "Standard"
        s.render.film_transparent = True
        s.render.filepath, s.render.image_settings.file_format, s.render.image_settings.color_mode = os.path.abspath(o.out), "PNG", "RGBA"
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
