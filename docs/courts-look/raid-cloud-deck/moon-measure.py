"""Snoozaku as a plain solid, turned as far as his drawing is: where his eyes,
cheeks, mouth and cap's fold lie. python moon.py <out folder>"""
import bpy, math, sys, json
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from bpy_extras.object_utils import world_to_camera_view
OUT=sys.argv[1]
PITCH=float(sys.argv[2])
OY,OR,HY,HR=134,118,189.3,71.3
half=(OR+HR)/2; apart=(HY-OY)/2; across=math.sqrt(half**2-apart**2)
V=lambda x,y,z:Vector((x,-z,y))            # his x, up, toward us
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
def mat(n,c):
    m=bpy.data.materials.new(n); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=.8; return m
M={k:mat(k,c) for k,c in dict(moon=(.9,.72,.38),dark=(.06,.01,.03),far=(.02,.1,.5),pink=(.9,.2,.2),cap=(.08,.08,.6),fur=(.85,.8,.7),gold=(.8,.45,.05),net=(.8,.7,.55)).items()}
root=bpy.data.objects.new('moon_root',None); col.objects.link(root)
def add(name,me,m):
    o=bpy.data.objects.new(name,me); me.materials.append(M[m]); o.parent=root; col.objects.link(o); return o
def tube(name,pts,m,caps=True,seg=28):
    vs,fs=[],[]
    for p,n,b,r in pts:
        for j in range(seg):
            a=2*math.pi*j/seg; vs.append(p+(n*math.cos(a)+b*math.sin(a))*r)
    for i in range(len(pts)-1):
        for j in range(seg):
            k=(j+1)%seg; fs.append((i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j))
    fs+= [tuple(range(seg)),tuple(range((len(pts)-1)*seg,len(pts)*seg))]
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.polygons.foreach_set('use_smooth',[True]*len(fs)); return add(name,me,m)
ring=[]
for i in range(-88,89):
    a=i/40*math.pi/2; x=across*math.sin(a); y=OY+apart-half*math.cos(a); r=OR-math.hypot(x,y-OY)
    if r<2.6: continue
    n=Vector((x,0,y-(OY+apart))).normalized(); ring.append((V(x,y,0),n,Vector((0,1,0)),r+2.8))
moon=tube('moon',ring,'moon')
bvh=BVHTree.FromPolygons([v.co for v in moon.data.vertices],[p.vertices[:] for p in moon.data.polygons])
def skin(x,y):
    h=bvh.ray_cast(V(x,y,300),Vector((0,1,0))); return (h[0],h[1]) if h[0] else (None,None)
def rod(name,ps,r,m):
    out=[]
    for i,p in enumerate(ps):
        t=(ps[min(i+1,len(ps)-1)]-ps[max(i-1,0)]).normalized(); n=t.orthogonal().normalized(); out.append((p,n,t.cross(n),r))
    return tube(name,out,m,seg=10)
def ball(name,c,r,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=c); o=bpy.context.object; o.scale=s; o.data.materials.append(M[m]); o.parent=root; return o
def face(off):
    marks=[]
    for side,nm,mm in((-1,'near','dark'),(1,'far','far')):
        k=1.5; X=43*side+off
        arc=[(u,(1-t)**2*-5+2*t*(1-t)*19+t*t*-6) for t,u in((t,(1-t)**2*-17+t*t*18) for t in[i/16 for i in range(17)])]
        marks.append(rod(nm,[skin(X+u*k*side,100-v*k)[0]-Vector((0,1,0)) for u,v in arc],2.6,mm))
        p,_=skin(77*side+off,79)
        if p: marks.append(ball('cheek',p,9,'pink',(1,.25,.7)))
    marks.append(rod('mouth',[skin(23*u+off,66+9*abs(u)**1.8-5)[0]-Vector((0,1,0)) for u in[i/10 for i in range(-10,11)]],2.2,'dark'))
    return marks
# cap: brim on the left horn, a soft cone over its tip, folding out and back to its bob
b=V(72,218,0); tip=[V(72,214,0),V(70,240,0),V(66,266,0),V(74,286,0),V(96,284,-2),V(112,262,-3),V(116,240,-4)]
rr=[27,29,24,18,12,8,5]
def spl(ps,rs,n=8):
    o=[]
    for i in range(len(ps)-1):
        for j in range(n): t=j/n; o.append((ps[i].lerp(ps[i+1],t),rs[i]+(rs[i+1]-rs[i])*t))
    return o
c=spl(tip,rr); out=[]
for i,(p,r) in enumerate(c):
    t=(c[min(i+1,len(c)-1)][0]-c[max(i-1,0)][0]).normalized(); n=t.cross(Vector((0,1,0))).normalized(); out.append((p,n,t.cross(n),r))
tube('cap',out,'cap'); ball('bob',tip[-1],12,'fur')
bpy.ops.mesh.primitive_torus_add(major_radius=26,minor_radius=7,location=b); bpy.context.object.data.materials.append(M['fur']); bpy.context.object.parent=root
rod('arm',[V(*p) for p in((-69,229,0),(-84,256,-6),(-110,266,-15),(-137,252,-22),(-149,234,-24),(-149,205,-24))],4,'gold'); ball('lamp',V(-149,196,-24),15,'gold',(1,.45,1))
for d in(-22,0,22): rod('net',[V(66*u,196-46*(1-u*u)-(0 if d else 14),d*(1-u*u)) for u in[i/12 for i in range(-12,13)]],2.4,'net')
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); col.objects.link(cam); sc.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=330
d=Vector((0,-math.cos(PITCH),math.sin(PITCH))); cam.location=Vector((0,0,150))+d*900; cam.rotation_euler=(math.pi/2-PITCH,0,0); cam.data.clip_end=3000
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); sun.data.energy=3; sun.rotation_euler=(math.radians(35),math.radians(-25),0); col.objects.link(sun)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.36,.48,.58,1)
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.use_denoising=False; sc.render.resolution_x=sc.render.resolution_y=520; sc.view_settings.view_transform='Standard'
rep={}
for name,yaw,off in(('front',0,0),('little',36,-6),('half-as-drawn',64,-21),('half-true',64,0)):
    ms=face(off); root.rotation_euler=(0,0,math.radians(yaw)); bpy.context.view_layer.update()
    R=root.matrix_world.to_3x3(); I=R.inverted(); r={}
    def vis(p,n):
        pw=p; o=I@d; return bvh.ray_cast(p+o*3,o)[0] is None and n.dot(o)>0
    def sx(p): return round((R@p).x,1)
    for nm,x,y in(('nearEye',-43,100),('farEye',43,100),('farEyeInner',18,104),('farEyeOuter',70,106),('nearCheek',-77,79),('farCheek',77,79),('mouthNear',-23,66),('mouthFar',23,66)):
        p,n=skin(x+off,y); o=I@d; r[nm]=dict(x=sx(p),facing=round(n.dot(o),2),seen=vis(p,n))
    for y in(66,79,100): 
        xs=[sx(v.co) for v in moon.data.vertices if abs(v.co.z-y)<6]; r[f'edge{y}']=(min(xs),max(xs))
    rep[name]=r
    sc.render.filepath=f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
    for m in ms: bpy.data.objects.remove(m)
json.dump(rep,open(f'{OUT}/places.json','w'),indent=1)
for k,r in rep.items():
    print(k)
    for n,v in r.items(): print('  ',n,v)
