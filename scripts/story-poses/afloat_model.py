"""Sunbara on its back in still water, from the cameras of the pond's shots."""
import bpy, math, sys
out = sys.argv[-1]  # the folder the pictures go to
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def mat(name, rgb, alpha=1):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = .8
    b.inputs["Alpha"].default_value = alpha
    return m
FUR, CREAM, NOSE = mat("fur", (.85,.45,.18)), mat("cream", (1,.85,.6)), mat("nose", (.35,.17,.08))
YUZU, WATER, PAD, INK = mat("yuzu", (1,.45,.02)), mat("water", (.1,.45,.55), .6), mat("pad", (.12,.35,.08)), mat("ink", (.02,.01,.05))
UP = .62  # its middle over the water, so a quarter of it is under
def ball(c, r, m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=(c[0], c[1], c[2] + UP)); o = bpy.context.object
    o.scale = r; o.data.materials.append(m); bpy.ops.object.shade_smooth()
# x along the body (crown to the left), y across it, z up: its front.
ball((0,0,0), (1.25,1.5,1.35), FUR); ball((.25,0,.95), (.75,.95,1.0), CREAM); ball((-.1,0,1.75), (.32,.5,.25), NOSE)
for s in (-1, 1):
    ball((-.25,s*1.12,.85), (.3,.12,.16), INK)
    ball((-1.1,s*.95,-.35), (.3,.32,.15), FUR)
    ball((1.75,s*.95,.35), (.55,.2,.24), FUR); ball((2.75,s*.45,.45), (.2,.35,.5), FUR)
ball((1.9,0,-.1), (.85,1.05,.95), FUR); ball((1.9,0,.2), (.7,.8,.8), CREAM); ball((-1.75,0,.0), (.5,.5,.5), YUZU)
def disc(loc, r, m):
    bpy.ops.mesh.primitive_circle_add(vertices=64, radius=r, fill_type="NGON", location=loc); bpy.context.object.data.materials.append(m)
disc((0,0,0), 40, WATER); disc((4.6,1.5,.02), 1, PAD); disc((-4,2.5,.02), 1, PAD)
bpy.ops.object.light_add(type="SUN", rotation=(.5,-.4,0)); bpy.context.object.data.energy = 3
sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs[0].default_value = (.7,.8,.9,1)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = 12
sc.render.engine = "CYCLES"; sc.cycles.samples = 12; sc.cycles.device = "CPU"; sc.render.threads_mode = "FIXED"; sc.render.threads = 1
sc.render.resolution_x, sc.render.resolution_y = 540, 340; sc.view_settings.view_transform = "Standard"
for deg in (28, 18, 90):
    a = math.radians(deg)
    cam.location = (.5, -30*math.cos(a), 30*math.sin(a) + .4); cam.rotation_euler = (math.pi/2 - a, 0, 0)
    sc.render.filepath = f"{out}/afloat-{deg}.png"; bpy.ops.render.render(write_still=True)
