"""Cloud made of fog, not of balls: a Blender volume the light goes through,
dense in its middle and thinning out at its edge.

A cloud is a map of how high it stands, bulging all over in rounds of a few
sizes and frayed by a little noise. `Room` says how the map lies in the world.
Render.py renders the fog by itself, whatever stands before it cut out, and
fog_brush.py paints it.

How to use it, for a sea of cloud:
  1. In the layer's build(): fog_sea.lay(camera), then the hour's own light
     (hour.light()). The sun may come from anywhere, also from behind.
  2. Render with `render.py ... --clouds fog`: it leaves <layer>-fog.npy beside
     the layer's other files, and paint_scene.py finds it there.
  3. Colors come from the layer's Air: `sea` (shade, body, light), `haze` and
     `near`, `far`, `most` for how soon the distance swallows it. SHINE in the
     place's air.py adds a low light on the tops; UPRIGHT names a layer whose
     fog stands facing us (no distance in it).
  4. Options of fog_sea.lay, each with a default: `seed` another sea, `calm`
     how much lies quiet, `room` how large and how tall the clouds are, `bands`
     from where to where and how fine, `soft` how wide the edges, `clear` until how
     far they are firmer than that, `much` how
     strongly they bulge, `vapor` how thick the fog is and how far light shines
     on through it (more `forward` for a sun behind the cloud), `fine` for
     clouds seen close.
For clouds that stand in a sky see trails_end/cumulus.py. For any other, draw
its map of heights and give it to fog.stand (heights_edge/whirl.py).
"""
from dataclasses import dataclass

import trailkit  # noqa: F401
import bpy
import numpy as np

F = np.float32
FRAY = ((1.2, 0.35, 1.0), (7.0, 0.22, 2.0))  # how fine, how much, how many octaves
BULGES = ((1.1, 0.85), (2.4, 0.48), (5.5, 0.20))
BOUNCES = 6
QUIET = 0.55  # what a flat stretch keeps of the bulges
MADE = "fog"  # the collection they stand in


@dataclass(frozen=True)
class Room:
    """The map covers `reach` cloud lengths, its middle at x 0, its foot at y
    0. A cloud is `long` units at one unit away and grows with distance to
    the power `grow`: great near us in the picture, small far out."""
    long: float = 1.0
    grow: float = 0.0
    reach: float = 110.0
    tall: float = 1.0  # what the map's 1 stands for, in cloud lengths

    def length(self, y):
        return self.long * y ** self.grow

    def along(self, y):
        return y ** (1 - self.grow) / (1 - self.grow) / self.long


@dataclass(frozen=True)
class Vapor:
    """What the fog is: how thick, how far light goes on through it the way
    it came (0 all ways alike, 0.8 a bright rim toward the sun), its color.
    `fine`: for clouds seen close, whose grid would show as straight little
    edges; several times slower."""
    thick: float = 45.0
    forward: float = 0.45
    color: tuple = (0.985, 0.985, 0.985)
    fine: bool = False


class Sums:
    """A node tree one writes sums in."""

    def __init__(self, tree):
        self.tree = tree

    def node(self, kind, **set_):
        n = self.tree.nodes.new(kind)
        for k, v in set_.items():
            setattr(n, k, v)
        return n

    def put(self, socket, v):
        if isinstance(v, bpy.types.NodeSocket):
            self.tree.links.new(v, socket)
        else:
            socket.default_value = v

    def sum(self, op, *v):
        n = self.node("ShaderNodeMath", operation=op)
        for i, one in enumerate(v):
            self.put(n.inputs[i], one)
        return n.outputs[0]

    def vector(self, *v):
        n = self.node("ShaderNodeCombineXYZ")
        for i, one in enumerate(v):
            self.put(n.inputs[i], one)
        return n.outputs[0]

    def eased(self, v, a, b):
        n = self.node("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP")
        for i, one in enumerate((v, a, b, 0.0, 1.0)):
            self.put(n.inputs[i], one)
        return n.outputs[0]


def picture(name, a):
    im = bpy.data.images.new(name, a.shape[1], a.shape[0], float_buffer=True, is_data=True)
    im.pixels.foreach_set(np.repeat(a[..., None], 4, -1).astype(F).ravel())
    im.pack()
    return im


def bulged(f, at):
    """How far the cloud's skin stands out or in there."""
    out = 0.0
    for fine, much, octaves in FRAY:
        n = f.node("ShaderNodeTexNoise", noise_dimensions="3D")
        f.put(n.inputs["Vector"], at)
        n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = fine, octaves
        out = f.sum("ADD", out, f.sum("MULTIPLY", f.sum("SUBTRACT", n.outputs[0], 0.5), much))
    for fine, much in BULGES:
        n = f.node("ShaderNodeTexVoronoi", voronoi_dimensions="3D", feature="SMOOTH_F1")
        f.put(n.inputs["Vector"], at)
        n.inputs["Scale"].default_value, n.inputs["Smoothness"].default_value = fine, 0.35
        out = f.sum("ADD", out, f.sum("MULTIPLY", f.sum("SUBTRACT", 0.48, n.outputs["Distance"]), much))
    return out


def body(image, room, box, across, soft, much, vapor=Vapor(), clear=0.0):
    """The volume inside `box` (x0, y0, z0, x1, y1, z1), `across` voxels wide;
    it thins out over `soft` cloud lengths and bulges `much`. Nearer than
    `clear` its edges are firmer, down to 0.45 of that."""
    g = bpy.data.node_groups.new("fog", "GeometryNodeTree")
    g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    f = Sums(g)
    place = f.node("ShaderNodeSeparateXYZ")
    f.put(place.inputs[0], f.node("GeometryNodeInputPosition").outputs[0])
    x, y, z = place.outputs
    if room.grow:
        far = f.sum("MAXIMUM", y, 0.5)
        length = f.sum("MULTIPLY", f.sum("POWER", far, room.grow), room.long)
        v = f.sum("DIVIDE", f.sum("POWER", far, 1 - room.grow), (1 - room.grow) * room.long)
    else:
        length, v = room.long, f.sum("DIVIDE", y, room.long)
    u, w = f.sum("DIVIDE", x, length), f.sum("DIVIDE", z, length)
    im = f.node("GeometryNodeImageTexture", interpolation="Cubic", extension="EXTEND")
    im.inputs["Image"].default_value = image
    f.put(im.inputs["Vector"], f.vector(f.sum("ADD", f.sum("DIVIDE", u, room.reach), 0.5), f.sum("DIVIDE", v, room.reach), 0.0))
    shade = f.node("ShaderNodeSeparateXYZ")
    f.put(shade.inputs[0], im.outputs[0])
    high = shade.outputs[0]
    heaped = f.sum("ADD", f.sum("MULTIPLY", f.eased(high, 0.10, 0.45), 1 - QUIET), QUIET)
    skin = f.sum("MULTIPLY", f.sum("MULTIPLY", bulged(f, f.vector(u, v, w)), much), heaped)
    deep = f.sum("ADD", f.sum("SUBTRACT", f.sum("MULTIPLY", high, room.tall), w), skin)
    wide = f.sum("MULTIPLY", f.sum("MINIMUM", f.sum("MAXIMUM", f.sum("DIVIDE", y, clear), 0.45), 1.0), soft) if clear else soft
    there = f.eased(deep, -0.02, wide)
    cube = f.node("GeometryNodeVolumeCube")
    f.put(cube.inputs["Density"], f.sum("DIVIDE", f.sum("MULTIPLY", there, there), length))
    cube.inputs["Min"].default_value, cube.inputs["Max"].default_value = box[:3], box[3:]
    step = (box[3] - box[0]) / across
    for i, side in enumerate("XYZ"):
        finer = 2.2 if side == "Z" else 1.0
        cube.inputs["Resolution " + side].default_value = max(24, round((box[3 + i] - box[i]) / step * finer))
    made = f.node("GeometryNodeSetMaterial")
    f.put(made.inputs[0], cube.outputs[0])
    made.inputs["Material"].default_value = stuff(vapor)
    f.put(f.node("NodeGroupOutput").inputs[0], made.outputs[0])
    return g


def stuff(vapor):
    name = f"{MADE}-{vapor}"[:60]
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes.clear()
    f = Sums(m.node_tree)
    v = f.node("ShaderNodeVolumePrincipled")
    v.inputs["Color"].default_value = (*vapor.color, 1)
    v.inputs["Density Attribute"].default_value = ""
    v.inputs["Anisotropy"].default_value = vapor.forward
    f.put(v.inputs["Density"], f.sum("MULTIPLY", f.node("ShaderNodeAttribute", attribute_name="density").outputs["Fac"], vapor.thick))
    f.put(f.node("ShaderNodeOutputMaterial").inputs["Volume"], v.outputs[0])
    m.cycles.volume_interpolation = "CUBIC" if vapor.fine else "LINEAR"
    return m


def stand(name, *args):
    """One body of fog; hidden until the fog's own render."""
    home = bpy.data.collections.get(MADE)
    if not home:
        home = bpy.data.collections.new(MADE)
        home.hide_render = True
        bpy.context.scene.collection.children.link(home)
    o = bpy.data.objects.new(name, bpy.data.meshes.new(name))
    home.objects.link(o)
    m = o.modifiers.new(MADE, "NODES")
    m.node_group, m.show_render, m.show_viewport = body(*args), False, False  # nothing to work out before its own render
    return o


def alone():
    """Shows the fog and cuts everything else out of the picture. False when
    there is none."""
    home = bpy.data.collections.get(MADE)
    if not home:
        return False
    home.hide_render = False
    for o in home.objects:
        o.modifiers[MADE].show_render = True
    for o in bpy.context.scene.objects:
        o.is_holdout = o.name not in home.objects
    c = bpy.context.scene.cycles
    c.volume_bounces = c.max_bounces = BOUNCES
    return True
