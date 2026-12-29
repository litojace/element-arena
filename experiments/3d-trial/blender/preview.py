"""A quick look at a model from several sides with Blender's own renderer."""
import bpy, sys, numpy as np

def look(objects, path, views, size=700, ortho=1.75, mid=(0,0,.78), tex=None):
    sc=bpy.context.scene
    sc.render.engine="CYCLES"; sc.cycles.samples=12; sc.cycles.use_denoising=False
    sc.render.resolution_x=sc.render.resolution_y=size
    sc.view_settings.view_transform="Standard"
    w=bpy.data.worlds.new("w"); sc.world=w; w.color=(.55,.6,.7)
    l=bpy.data.objects.new("sun",bpy.data.lights.new("sun","SUN")); l.data.energy=2.4; l.rotation_euler=(.7,.25,-.5); l.data.angle=.2; sc.collection.objects.link(l)
    cam=bpy.data.objects.new("cam",bpy.data.cameras.new("cam")); cam.data.type="ORTHO"; cam.data.ortho_scale=ortho; sc.collection.objects.link(cam); sc.camera=cam
    from mathutils import Vector
    for name,(x,y,z) in views.items():
        d=Vector((x,y,z)).normalized(); cam.location=Vector(mid)+d*6
        cam.rotation_euler=d.to_track_quat("Z","Y").to_euler()
        sc.render.filepath=f"{path}-{name}.png"; bpy.ops.render.render(write_still=True)
