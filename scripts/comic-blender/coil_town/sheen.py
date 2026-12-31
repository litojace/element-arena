"""The split storm's own light on the town: blue out of the west, gold out of
the east, low behind the roofs. Wet stone and pools show it; the camera does
not, for the sky is its own picture."""
import trailkit  # noqa: F401
import bpy
import kit

AWAY, HALF, TOP = 70.0, 95.0, 34.0


def behind(west="#4f86ff", east="#f0a93c", power=0.9):
    for side, colour in ((-1, west), (1, east)):
        x0, x1 = sorted((side * 6.0, side * HALF))
        me = bpy.data.meshes.new("sheen")
        me.from_pydata([(x0, AWAY, 0), (x1, AWAY, 0), (x1, AWAY, TOP), (x0, AWAY, TOP)], [], [(0, 1, 2, 3)])
        m = bpy.data.materials.new("sheen")
        n = kit.Nodes(m)
        glow = n.add("Emission", {"Color": kit.linear(colour), "Strength": power}).outputs[0]
        m.node_tree.links.new(glow, n.add("OutputMaterial").inputs["Surface"])
        me.materials.append(m)
        o = bpy.data.objects.new("sheen", me)
        o.visible_camera = o.visible_shadow = False
        bpy.context.scene.collection.objects.link(o)
