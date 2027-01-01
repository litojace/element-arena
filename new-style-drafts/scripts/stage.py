"""Scratch: a small Cycles stage for App Store directions. Figures are the game's own cut-outs, standing."""
import bpy, math, os, numpy as np, random
from mathutils import Vector
from PIL import Image
from scipy import ndimage as nd
CUT=os.path.join(os.path.dirname(__file__),"cut"); TMP=os.path.join(os.path.dirname(__file__),"tmp",str(os.getpid())); os.makedirs(TMP,exist_ok=True)
D=bpy.data
def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine="CYCLES"; s.cycles.device="CPU"
    s.view_settings.view_transform="Standard"; s.view_settings.look="None"
    s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.transparent_max_bounces=24
    return s
def mat(name,build):
    m=D.materials.new(name); m.use_nodes=True; n=m.node_tree; n.nodes.clear()
    out=n.nodes.new("ShaderNodeOutputMaterial"); sh=build(n); n.links.new(sh,out.inputs[0]); return m
def node(n,t,**k):
    x=n.nodes.new(t)
    for a,v in k.items(): setattr(x,a,v)
    return x
def put(n,a,b): n.links.new(a,b)
def principled(n,color=(1,1,1),rough=.6,metal=0,emit=None,strength=0,trans=0,ior=1.45,coat=0):
    p=node(n,"ShaderNodeBsdfPrincipled"); p.inputs["Base Color"].default_value=(*color,1); p.inputs["Roughness"].default_value=rough; p.inputs["Metallic"].default_value=metal
    p.inputs["Transmission Weight"].default_value=trans; p.inputs["IOR"].default_value=ior; p.inputs["Coat Weight"].default_value=coat
    if emit: p.inputs["Emission Color"].default_value=(*emit,1); p.inputs["Emission Strength"].default_value=strength
    return p
def solid(name,*a,**k): return mat(name,lambda n: principled(n,*a,**k).outputs[0])
def cutout(name):
    """The figure trimmed, and a normal map that puffs it up like a vinyl toy."""
    im=Image.open(f"{CUT}/{name}.png").convert("RGBA"); a=np.asarray(im)[...,3]
    ys,xs=np.where(a>100); box=(max(0,xs.min()-60),max(0,ys.min()-60),min(im.width,xs.max()+60),ys.max()+2); im=im.crop(box)
    if im.height>1500: im=im.resize((round(im.width*1500/im.height),1500),Image.LANCZOS)
    p=f"{TMP}/{name}.png"; im.save(p); al=np.asarray(im)[...,3]/255
    d=nd.distance_transform_edt(al>.5); R=min(im.size)*.16; h=np.sqrt(np.clip(1-(1-np.clip(d/R,0,1))**2,0,1))*R
    h=nd.gaussian_filter(h,im.height*.008); gy,gx=np.gradient(h); N=np.dstack([-gx,gy,np.ones_like(h)]); N/=np.linalg.norm(N,axis=2,keepdims=True)
    q=f"{TMP}/{name}-n.png"; Image.fromarray(((N*.5+.5)*255).astype("uint8")).save(q); return p,q,im.width/im.height
def img(n,path,data=False):
    i=node(n,"ShaderNodeTexImage"); i.image=D.images.load(path,check_existing=True); i.extension="CLIP"
    if data: i.image.colorspace_settings.name="Non-Color"
    return i
def plane(name,verts,m,uv=((0,0),(1,0),(1,1),(0,1))):
    me=D.meshes.new(name); me.from_pydata(verts,[],[(0,1,2,3)]); u=me.uv_layers.new(name="uv")
    for i,c in enumerate(uv): u.data[i].uv=c
    o=D.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(m); return o
def figure(name,x,y,h,z=0,glow=.5,turn=0,tilt=0,flip=False,puff=.9,lean=0):
    p,q,ratio=cutout(name); w=h*ratio
    def b(n):
        t=img(n,p); k=img(n,q,True); nm=node(n,"ShaderNodeNormalMap"); nm.inputs[0].default_value=puff; put(n,k.outputs[0],nm.inputs[1])
        d=node(n,"ShaderNodeBsdfDiffuse"); put(n,t.outputs[0],d.inputs[0]); put(n,nm.outputs[0],d.inputs[2])
        e=node(n,"ShaderNodeEmission"); put(n,t.outputs[0],e.inputs[0]); e.inputs[1].default_value=glow
        s=node(n,"ShaderNodeAddShader"); put(n,d.outputs[0],s.inputs[0]); put(n,e.outputs[0],s.inputs[1])
        g=node(n,"ShaderNodeBsdfTransparent"); m=node(n,"ShaderNodeMixShader"); put(n,t.outputs[1],m.inputs[0]); put(n,g.outputs[0],m.inputs[1]); put(n,s.outputs[0],m.inputs[2]); return m.outputs[0]
    a,c=(1,0) if flip else (0,1)
    o=plane("figure:"+name,[(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],mat(name,b),((a,0),(c,0),(c,1),(a,1)))
    o.location=(x,y,z); o.rotation_euler=(math.radians(tilt),math.radians(lean),math.radians(turn)); return o
def sun(way,strength,color=(1,1,1),soft=3):
    l=D.lights.new("sun","SUN"); l.energy=strength; l.color=color; l.angle=math.radians(soft); o=D.objects.new("sun",l); bpy.context.collection.objects.link(o); o.rotation_euler=Vector(way).to_track_quat("-Z","Y").to_euler(); return o
def area(at,to,size,watts,color=(1,1,1)):
    l=D.lights.new("area","AREA"); l.energy=watts; l.color=color; l.size=size; o=D.objects.new("area",l); bpy.context.collection.objects.link(o); o.location=at; o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat("-Z","Y").to_euler(); o.visible_camera=False; return o
def point(at,watts,color,r=.3):
    l=D.lights.new("p","POINT"); l.energy=watts; l.color=color; l.shadow_soft_size=r; o=D.objects.new("p",l); bpy.context.collection.objects.link(o); o.location=at; o.visible_camera=False
def sky(color,strength):
    w=D.worlds.new("w"); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes["Background"]; b.inputs[0].default_value=(*color,1); b.inputs[1].default_value=strength
def camera(at,to,lens,focus=None,f=2.0,shift=0):
    c=D.cameras.new("c"); o=D.objects.new("c",c); bpy.context.collection.objects.link(o); o.location=at; o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat("-Z","Y").to_euler(); c.lens=lens; c.shift_y=shift
    if focus: c.dof.use_dof=True; c.dof.focus_distance=(Vector(focus)-Vector(at)).length; c.dof.aperture_fstop=f
    bpy.context.scene.camera=o; return o
def rounded(w,d,r,z0,z1,m,bevel=.04,name="slab"):
    pts=[]
    for cx,cy,a0 in((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for k in range(13): a=math.radians(a0+k*7.5); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    n=len(pts); v=[(x,y,z0) for x,y in pts]+[(x,y,z1) for x,y in pts]; f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    me=D.meshes.new(name); me.from_pydata(v,[],f); uv=me.uv_layers.new(name="uv")
    for l in me.loops: x,y,_=v[l.vertex_index]; uv.data[l.index].uv=(x/w+.5,y/d+.5)
    o=D.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if bevel: b=o.modifiers.new("b","BEVEL"); b.width=bevel; b.segments=4; b.limit_method="ANGLE"
    return o
def screen_mat(path,strength=1.15,spec=.03):
    def b(n):
        t=img(n,path); p=principled(n,(0,0,0),.35); p.inputs["Specular IOR Level"].default_value=spec; put(n,t.outputs[0],p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value=strength*.75
        d=node(n,"ShaderNodeBsdfDiffuse"); put(n,t.outputs[0],d.inputs[0]); a=node(n,"ShaderNodeMixShader"); a.inputs[0].default_value=.35; put(n,p.outputs[0],a.inputs[1]); put(n,d.outputs[0],a.inputs[2]); return a.outputs[0]
    return mat("screen",b)
def phone(path,w=10,at=(0,0,0)):
    """A phone lying face up, its screen w wide with the capture on it; the glass is at z 0."""
    d=w*1206/2622; e=.16
    a=rounded(w+2*e,d+2*e,.72,-.38,-.012,solid("case",(.012,.012,.016),.25,.7,coat=1),.07); b=rounded(w,d,.58,-.011,0,screen_mat(path),0,"glass")
    for o in(a,b): o.location=at
    return d
def crystal(x,y,h,r,m,lean=(0,0),z=0):
    bm=6; v=[(r*.8*math.cos(k*math.tau/bm),r*.8*math.sin(k*math.tau/bm),0) for k in range(bm)]+[(r*math.cos(k*math.tau/bm),r*math.sin(k*math.tau/bm),h*.68) for k in range(bm)]+[(r*.1,0,h)]
    f=[(k,(k+1)%bm,bm+(k+1)%bm,bm+k) for k in range(bm)]+[(bm+k,bm+(k+1)%bm,2*bm) for k in range(bm)]
    me=D.meshes.new("cr"); me.from_pydata(v,[],f); o=D.objects.new("cr",me); bpy.context.collection.objects.link(o); me.materials.append(m); o.location=(x,y,z); o.rotation_euler=(math.radians(lean[0]),math.radians(lean[1]),random.random()*6)
    b=o.modifiers.new("b","BEVEL"); b.width=r*.09; b.segments=2; return o
def rock(x,y,z,s,m,seed=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=s,location=(x,y,z)); o=bpy.context.object; r=random.Random(seed)
    for v in o.data.vertices: v.co*=r.uniform(.78,1.15)
    o.data.materials.append(m); o.rotation_euler=(r.random()*6,r.random()*6,0); b=o.modifiers.new("b","BEVEL"); b.width=s*.08; b.segments=2; return o
def spark(x,y,z,s,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=s,location=(x,y,z)); bpy.context.object.data.materials.append(m)
def back(path,w,y,z,strength=1,ratio=None,flip=False):
    im=Image.open(path); r=ratio or im.height/im.width; p=f"{TMP}/{os.path.basename(path).rsplit('.',1)[0]}.png"; im.convert("RGBA").save(p)
    def b(n):
        t=img(n,p); e=node(n,"ShaderNodeEmission"); put(n,t.outputs[0],e.inputs[0]); e.inputs[1].default_value=strength; g=node(n,"ShaderNodeBsdfTransparent"); m=node(n,"ShaderNodeMixShader"); put(n,t.outputs[1],m.inputs[0]); put(n,g.outputs[0],m.inputs[1]); put(n,e.outputs[0],m.inputs[2]); return m.outputs[0]
    o=plane("back",[(-w/2,y,z),(w/2,y,z),(w/2,y,z+w*r),(-w/2,y,z+w*r)],mat("back",b)); o.visible_shadow=False; return o
def render(out,w=2622,h=1206,pct=40,samples=48):
    s=bpy.context.scene; s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=pct; s.cycles.samples=samples; s.render.filepath=out; s.render.image_settings.file_format="PNG"; bpy.ops.render.render(write_still=True)
def words(text,x,y,z,size,face=(1,.93,.8),side=(.07,.03,.05),depth=.16,turn=0,tilt=82,align="LEFT",gap=.92,glow=.62):
    """The headline as real letters standing in the scene, lit by it."""
    f=D.fonts.load(os.path.join(os.path.dirname(__file__),"anton.ttf"),check_existing=True)
    made=[]
    for grow,m,d in((0,solid("face",face,.45,emit=face,strength=glow),depth),(.022*size,solid("side",side,.5),depth*.8)):
        c=D.curves.new("t","FONT"); c.body=text; c.font=f; c.size=size; c.extrude=d; c.offset=grow; c.align_x=align; c.space_line=gap; c.space_character=1.05; c.bevel_depth=.006*size if not grow else 0; c.bevel_resolution=2
        o=D.objects.new("t",c); bpy.context.collection.objects.link(o); c.materials.append(m); o.location=(x,y+(.10 if grow else 0),z); o.rotation_euler=(math.radians(tilt),0,math.radians(turn)); made.append(o)
    return made
def fade_floor(name,near,far,y0,y1,size=90,z=-.4,rough=.5):
    """Ground that turns into the sky's haze with distance."""
    def b(n):
        g=node(n,"ShaderNodeNewGeometry"); s=node(n,"ShaderNodeSeparateXYZ"); put(n,g.outputs["Position"],s.inputs[0]); r=node(n,"ShaderNodeMapRange"); r.inputs[1].default_value=y0; r.inputs[2].default_value=y1; put(n,s.outputs[1],r.inputs[0])
        t=node(n,"ShaderNodeTexNoise"); t.inputs["Scale"].default_value=1.3; t.inputs["Detail"].default_value=8; bu=node(n,"ShaderNodeBump"); bu.inputs[0].default_value=.5; put(n,g.outputs["Position"],t.inputs[0]); put(n,t.outputs[0],bu.inputs["Height"])
        p=principled(n,near,rough); put(n,bu.outputs[0],p.inputs["Normal"]); e=node(n,"ShaderNodeBsdfTransparent"); m=node(n,"ShaderNodeMixShader"); put(n,r.outputs[0],m.inputs[0]); put(n,p.outputs[0],m.inputs[1]); put(n,e.outputs[0],m.inputs[2]); return m.outputs[0]
    return plane("floor",[(-size,-size,z),(size,-size,z),(size,size,z),(-size,size,z)],mat(name,b))

SC="/home/user/element-arena/apps/client/src/story/comic/scenery/painted/"
def backdrop(layers,crop,height,cam,strength=1,dist=60,w=2622,h=1206):
    """Painted layers, cropped (x0,y0,x1,y1 fractions), filling the camera's frame down to `height` of it."""
    im=None
    for l in layers:
        k=Image.open(SC+l+".webp").convert("RGBA") if "/" not in l else Image.open(l).convert("RGBA")
        k=k if im is None or k.size==im.size else None
        im=k if im is None else Image.alpha_composite(im,k)
    W,H=im.size; im=im.crop((int(crop[0]*W),int(crop[1]*H),int(crop[2]*W),int(crop[3]*H))).convert("RGB").resize((w,int(h*height)),Image.LANCZOS)
    full=Image.new("RGB",(w,h)); full.paste(im,(0,0)); full.paste(im.crop((0,im.height-1,w,im.height)).resize((w,h-im.height+1)),(0,im.height-1)) if height<1 else None
    p=f"{TMP}/backdrop.png"; full.save(p); lens=cam.data.lens; X=dist*18/lens; Y=X*h/w
    def b(n): t=img(n,p); e=node(n,"ShaderNodeEmission"); put(n,t.outputs[0],e.inputs[0]); e.inputs[1].default_value=strength; return e.outputs[0]
    o=plane("backdrop",[(-X,-Y,-dist),(X,-Y,-dist),(X,Y,-dist),(-X,Y,-dist)],mat("backdrop",b)); o.parent=cam; o.visible_shadow=False; o.visible_diffuse=False; o.visible_glossy=False; return o
def halo(x,y,z,r,color,strength):
    """Soft light in the air, no edge."""
    def b(n):
        g=node(n,"ShaderNodeTexGradient"); g.gradient_type="SPHERICAL"; tc=node(n,"ShaderNodeTexCoord"); put(n,tc.outputs["Object"],g.inputs[0]); pw=node(n,"ShaderNodeMath",operation="POWER"); pw.inputs[1].default_value=2.2; put(n,g.outputs[1],pw.inputs[0]); mu=node(n,"ShaderNodeMath",operation="MULTIPLY"); mu.inputs[1].default_value=strength; put(n,pw.outputs[0],mu.inputs[0])
        e=node(n,"ShaderNodeEmission"); e.inputs[0].default_value=(*color,1); put(n,mu.outputs[0],e.inputs[1]); t=node(n,"ShaderNodeBsdfTransparent"); a=node(n,"ShaderNodeAddShader"); put(n,e.outputs[0],a.inputs[0]); put(n,t.outputs[0],a.inputs[1]); return a.outputs[0]
    o=plane("halo",[(-1,0,-1),(1,0,-1),(1,0,1),(-1,0,1)],mat("halo",b)); o.location=(x,y,z); o.scale=(r,r,r); o.visible_shadow=False; o.visible_diffuse=False; return o

def inked(o,width):
    """The game's dark pen round a modeled thing: a hull seen only past its edge."""
    m=D.materials.get("ink")
    if not m:
        def b(n):
            g=node(n,"ShaderNodeNewGeometry"); e=node(n,"ShaderNodeEmission"); e.inputs[0].default_value=(.018,.008,.02,1); t=node(n,"ShaderNodeBsdfTransparent"); x=node(n,"ShaderNodeMixShader"); put(n,g.outputs["Backfacing"],x.inputs[0]); put(n,t.outputs[0],x.inputs[1]); put(n,e.outputs[0],x.inputs[2])
            l=node(n,"ShaderNodeLightPath"); y=node(n,"ShaderNodeMixShader"); put(n,l.outputs["Is Camera Ray"],y.inputs[0]); t2=node(n,"ShaderNodeBsdfTransparent"); put(n,t2.outputs[0],y.inputs[1]); put(n,x.outputs[0],y.inputs[2]); return y.outputs[0]
        m=mat("ink",b)
    h=o.copy(); h.data=o.data.copy(); h.data.materials.clear(); h.data.materials.append(m); bpy.context.collection.objects.link(h)
    s=h.modifiers.new("hull","DISPLACE"); s.strength=width; s.mid_level=0; return o
def boulder(x,y,z,s,m,seed=0,ink=.03):
    """A rounded, chipped stone in the dens' manner, not a low-poly one."""
    from mathutils import noise
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1,location=(x,y,z)); o=bpy.context.object; r=random.Random(seed); cuts=[Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-.3,1))).normalized() for _ in range(11)]
    for v in o.data.vertices:
        p=v.co.copy(); k=min([1]+[.80/max(p.dot(c),.01) for c in cuts]); v.co=p*min(1,k)*(1+.05*noise.noise(p*2.3+Vector((seed,0,0))))
    for f in o.data.polygons: f.use_smooth=True
    o.scale=(s*r.uniform(.9,1.3),s*r.uniform(.8,1.1),s*r.uniform(.7,1.05)); o.rotation_euler[2]=r.random()*6; o.data.materials.append(m); return inked(o,ink/s)
def rocky(name,low,high):
    """Stone with cracks, grain, and lighter tops."""
    def b(n):
        g=node(n,"ShaderNodeNewGeometry"); sp=node(n,"ShaderNodeSeparateXYZ"); put(n,g.outputs["Normal"],sp.inputs[0]); t=node(n,"ShaderNodeTexNoise"); t.inputs["Scale"].default_value=5; t.inputs["Detail"].default_value=9; put(n,g.outputs["Position"],t.inputs[0])
        a=node(n,"ShaderNodeMath",operation="MULTIPLY_ADD"); a.inputs[1].default_value=.45; put(n,sp.outputs[2],a.inputs[0]); put(n,t.outputs[0],a.inputs[2]); r=node(n,"ShaderNodeMapRange"); r.inputs[1].default_value=.35; r.inputs[2].default_value=.95; put(n,a.outputs[0],r.inputs[0])
        m=node(n,"ShaderNodeMixRGB"); m.inputs[1].default_value=(*low,1); m.inputs[2].default_value=(*high,1); put(n,r.outputs[0],m.inputs[0]); p=principled(n,rough=.8); put(n,m.outputs[0],p.inputs[0]); bu=node(n,"ShaderNodeBump"); bu.inputs[0].default_value=.5; bu.inputs[1].default_value=.15; put(n,t.outputs[0],bu.inputs["Height"]); put(n,bu.outputs[0],p.inputs["Normal"]); return p.outputs[0]
    return mat(name,b)
def washed(z,color,share=.3,size=60,rough=.4):
    """A painted floor's own ground: nearly clear, but it takes shade and a little shine."""
    def b(n): p=principled(n,color,rough); t=node(n,"ShaderNodeBsdfTransparent"); m=node(n,"ShaderNodeMixShader"); m.inputs[0].default_value=share; put(n,t.outputs[0],m.inputs[1]); put(n,p.outputs[0],m.inputs[2]); return m.outputs[0]
    return plane("washed",[(-size,-size,z),(size,-size,z),(size,2.5,z),(-size,2.5,z)],mat("washed",b))
def crop_shot(path,box,out):
    im=Image.open(path).convert("RGB"); W,H=im.size; im=im.crop((int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H))); c=Image.new("RGB",(2622,1206),(13,13,15)); k=min(2622/im.width,1206/im.height); im=im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS); c.paste(im,((2622-im.width)//2,(1206-im.height)//2)); p=f"{TMP}/{out}.png"; c.save(p); return p
def group(at,turn,tilt,objs,scale=1):
    e=D.objects.new("g",None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent=e
    e.location=at; e.rotation_euler=(math.radians(tilt),0,math.radians(turn)); e.scale=(scale,)*3; return e

def raised(path,tilt,scale,y=-1.6,z=-.05):
    """The phone propped up toward us, standing on its near edge, a stone behind it."""
    before=set(bpy.context.scene.objects); d=phone(path,10); new=[o for o in bpy.context.scene.objects if o not in before]
    for o in new: o.location.y+=d/2
    return group((0,y,z),0,tilt,new,scale)

def contact(x,y,r,z=-.385,dark=.75):
    """The soft dark patch right under a pair of feet."""
    def b(n):
        g=node(n,"ShaderNodeTexGradient"); g.gradient_type="SPHERICAL"; tc=node(n,"ShaderNodeTexCoord"); put(n,tc.outputs["Object"],g.inputs[0]); mu=node(n,"ShaderNodeMath",operation="MULTIPLY"); mu.inputs[1].default_value=dark*1.6; mu.use_clamp=True; put(n,g.outputs[1],mu.inputs[0])
        t=node(n,"ShaderNodeBsdfTransparent"); e=node(n,"ShaderNodeEmission"); e.inputs[0].default_value=(.02,.01,.03,1); m=node(n,"ShaderNodeMixShader"); put(n,mu.outputs[0],m.inputs[0]); put(n,t.outputs[0],m.inputs[1]); put(n,e.outputs[0],m.inputs[2]); return m.outputs[0]
    o=plane("contact",[(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)],mat("contact",b)); o.location=(x,y,z); o.scale=(r,r*.55,1); o.visible_shadow=False
def standing(name,x,y,h,**k):
    """A figure on the ground (z -.4), its patch of shade under it."""
    contact(x,y-.02,h*.33); return figure(name,x,y,h,z=-.44,**k)

def face_us(cam):
    """Every figure parallel to the picture, so the camera neither squashes nor leans it. Prints the proof."""
    from bpy_extras.object_utils import world_to_camera_view as see
    from mathutils import Matrix
    bpy.context.view_layer.update(); sc=bpy.context.scene; sc.render.resolution_x=2622; sc.render.resolution_y=1206
    turn=cam.matrix_world.to_3x3()@Matrix.Rotation(-math.pi/2,3,"X")
    for o in bpy.context.scene.objects:
        if not o.name.startswith("figure:"): continue
        def shape():
            bpy.context.view_layer.update(); p=[see(sc,cam,o.matrix_world@v.co) for v in o.data.vertices]; p=[(q.x*2622,q.y*1206) for q in p]
            wide=math.dist(p[0],p[1]); tall=math.dist(p[0],p[3]); lean=math.degrees(math.atan2(p[3][0]-p[0][0],p[3][1]-p[0][1])); return tall/wide, lean, wide/math.dist(p[2],p[3])
        own=(o.data.vertices[3].co.z)/(o.data.vertices[1].co.x*2); was=shape(); o.rotation_euler=turn.to_euler(); now=shape()
        print(f"CHECK {o.name}: height/width {was[0]/own:.3f} -> {now[0]/own:.3f} of its own, left edge leans {was[1]:.1f} -> {now[1]:.1f} deg, bottom/top width {was[2]:.3f} -> {now[2]:.3f}")
