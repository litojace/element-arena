# The rim seen as the Plaza sees it: basin 126 x 80 on screen, so the camera looks down by asin(80/126).
import bpy, math
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as w2c
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
pitch=math.asin(80/126)
def mat(n,c,r=.6,m=0,t=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    b.inputs['Transmission Weight'].default_value=t; return M
stone=mat('stone',(.78,.7,.56)); bronze=mat('bronze',(.6,.36,.13),.35,1); glass=mat('glass',(.35,.25,.95),.08); water=mat('water',(.05,.4,.55),.2)
wallH=24/math.cos(pitch)
def cyl(r,z0,z1,m,v=96):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=z1-z0,location=(0,0,(z0+z1)/2)); o=bpy.context.object; o.data.materials.append(m); return o
cyl(126,-wallH,0,stone); cyl(111,-1,.4,water); bpy.ops.mesh.primitive_plane_add(size=900,location=(0,0,-wallH)); bpy.context.object.data.materials.append(stone)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=300; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
d=Vector((0,-math.cos(pitch),math.sin(pitch))); co.location=d*600; co.rotation_euler=(math.pi/2-pitch,0,0)
sc.render.resolution_x=1200; sc.render.resolution_y=800
bpy.context.view_layer.update()
def px(p):
    v=w2c(sc,co,Vector(p)); return ((v.x-.5)*300, (.5-v.y)*200)
def ang(n=8,END=.12):
    st=2000;f=math.pi-END;sp=math.pi-2*END;w=[0]
    at=lambda i:f-i/st*sp
    for i in range(1,st+1):
        a,b=at(i-1),at(i); w.append(w[-1]+math.hypot(111*(math.cos(b)-math.cos(a)),69*(math.sin(b)-math.sin(a))))
    return [at(next(i for i,x in enumerate(w) if x>=w[-1]*k/(n-1)-1e-9)) for k in range(n)]
R=118.5
for k,a in enumerate(ang()):
    x,y=R*math.cos(a),-R*math.sin(a)
    bpy.ops.mesh.primitive_cylinder_add(radius=10,depth=3,location=(x,y,1.5)); bpy.context.object.data.materials.append(bronze)
    bpy.ops.mesh.primitive_torus_add(major_radius=7.5,minor_radius=1.5,location=(x,y,6)); bpy.context.object.data.materials.append(bronze)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=11,location=(x,y,17)); bpy.context.object.data.materials.append(glass); bpy.ops.object.shade_smooth()
    print('note',k,'foot',[round(v,1) for v in px((x,y,0))],'orb middle',[round(v,1) for v in px((x,y,17))],'foot disc',round(px((x+10,y,0))[0]-px((x-10,y,0))[0],1),'x',round(px((x,y-10,0))[1]-px((x,y+10,0))[1],1))
print('pitch',round(math.degrees(pitch),1),'up 10 ->',round(px((0,0,0))[1]-px((0,0,10))[1],2),'floor ratio',round(80/126,3))
s=bpy.data.lights.new('s','SUN'); s.energy=3.2; s.angle=.2; so=bpy.data.objects.new('s',s); so.rotation_euler=(math.radians(8),math.radians(-10),0); sc.collection.objects.link(so)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=False; sc.view_settings.view_transform='Standard'
sc.render.filepath='//rim.png'; bpy.ops.render.render(write_still=True)
