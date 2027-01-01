"""A scholar's rock: limestone the water hollowed out, wider at its crown than
at its foot, with holes one sees through."""
import courtkit  # noqa: F401
import bpy
import kit
from built import Built, at
from kinds import THING

from .looks import limestone

# Its lumps, from the foot up: across from its middle and up (of its height),
# half as wide, high (px at 55 px tall) and deep.
LUMPS = ((-1, 0.04, 17, 8, 9), (-6, 0.20, 11, 9, 7.5), (-3, 0.40, 14, 9, 8), (11, 0.52, 11, 9, 7), (-11, 0.62, 11, 9, 7), (3, 0.76, 17, 10, 8.5), (14, 0.90, 9, 7, 6), (-6, 0.96, 10, 6, 6))
# And its holes: across, up, how wide.
HOLES = ((1.5, 0.53, 4.6), (7, 0.29, 5.5), (-15, 0.40, 5.0), (-3, 0.79, 3.3), (10, 0.75, 2.8))
GRAIN = 0.022   # how fine the lumps melt into each other (units)


def _applied(o, **modifiers):
    for kind, how in modifiers.items():
        m = o.modifiers.new(kind, kind)
        for k, v in how.items():
            setattr(m, k, v)
    return bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))


def worn(name, x, y, foot, tall, way, seed):
    """Standing at (x, y), `tall` drawn px from `foot` up, leaning to `way`."""
    k, s = tall / 55, Built(name + "-lumps", seed)
    for a, up, wide, high, deep in LUMPS:
        s.ball(at(x + way * a, y, foot + up * tall), 0.01, (wide, deep, high * k * 100 / 76), n=3, rough=0.30)
    body = bpy.data.objects.new(name + "-body", s.mesh())
    h = Built(name + "-holes", seed)
    for a, up, wide in HOLES:
        # Level through it: what one looks through goes the way one looks.
        h.tube([at(x + way * a, y + 40, foot + up * tall + 40), at(x + way * a, y - 40, foot + up * tall - 40)], wide / 100, 14)
    holes = bpy.data.objects.new(name + "-holes", h.mesh())
    for o in (body, holes):
        bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    body.data = _applied(body, REMESH=dict(mode="VOXEL", voxel_size=GRAIN))
    body.modifiers.clear()
    me = _applied(body, BOOLEAN=dict(operation="DIFFERENCE", object=holes), REMESH=dict(mode="VOXEL", voxel_size=GRAIN), SMOOTH=dict(factor=0.5, iterations=3))
    for o in (body, holes):
        bpy.data.objects.remove(o)
    me.materials.clear()
    me.materials.append(limestone())
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return kit.stand(me, (0, 0, 0), index=THING)
