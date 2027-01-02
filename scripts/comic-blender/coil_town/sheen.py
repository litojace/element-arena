"""The split storm's own light on the town: blue out of the west, gold out of
the east, low behind the roofs. Wet stone and pools show it; the camera does
not, for the sky is its own picture."""
import trailkit  # noqa: F401
import bpy
import kit
from coil_hours import STORM
from still_water import reflect_sky

AWAY, HALF, TOP = 70.0, 95.0, 34.0


def behind(west="#4f86ff", east="#f0a93c", power=0.9):
    """In place of the fill's even light, which would make a pool a grey slab:
    call it after the hour's own light is up."""
    bpy.context.scene.world.cycles_visibility.glossy = False
    for side, colour in ((-1, west), (1, east)):
        x0, x1 = sorted((side * 6.0, side * HALF))
        me = bpy.data.meshes.new("sheen")
        me.from_pydata([(x0, AWAY, 0), (x1, AWAY, 0), (x1, AWAY, TOP), (x0, AWAY, TOP)], [], [(0, 1, 2, 3)])
        m = bpy.data.materials.new("sheen")
        n = kit.Nodes(m)
        # In patches, as the clouds are lit, and less the higher.
        at = n.add("NewGeometry").outputs["Position"]
        cloud = n.add("TexNoise", {"Vector": n.add("Mapping", {"Vector": at, "Scale": (0.05, 0.0, 0.16)}).outputs[0], "Scale": 1.0, "Detail": 2}).outputs[0]
        patch = n.ramp(cloud, 0.46, 0.66, 0.05, 1.5)
        high = n.ramp(n.add("SeparateXYZ", {0: at}).outputs[2], 4.0, 24.0, 1.0, 0.15)
        glow = n.add("Emission", {"Color": kit.linear(colour), "Strength": n.math("MULTIPLY", n.math("MULTIPLY", patch, high), power)}).outputs[0]
        n.tree.links.new(glow, n.tree.nodes["Material Output"].inputs["Surface"])
        me.materials.append(m)
        o = bpy.data.objects.new("sheen", me)
        o.visible_camera = o.visible_shadow = False
        bpy.context.scene.collection.objects.link(o)


def under(hour, camera, power=1.5):
    """A place's light, and what its wet stone shows: the split storm's two
    colors, or once it is over the clear night's own sky."""
    hour.light()
    if hour is STORM:
        behind(power=power)
    else:
        reflect_sky(camera, hour.sky, 0.8)


def mirrored(build):
    """What `build` stands shows in the pools and the wet stone alone: it is
    the picture behind this one."""
    before = set(bpy.data.objects)
    build()
    for o in set(bpy.data.objects) - before:
        o.visible_camera = o.visible_shadow = False
