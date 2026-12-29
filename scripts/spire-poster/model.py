"""The Spire's poster, step 2 of 3: the tower, modeled and rendered in Blender.

Run it from the work folder (docs/raid-boss-splash.md, "The Spire's poster"):
    python model.py [scale 1.0] [samples 24] [noclouds | front | passes]
noclouds: keep the clouds already rendered. front: only the clouds in front.
passes: only the line passes and feet.json (where the climbers stand).
Writes beauty, normal, ids and cl_*.png, and feet.json, to the current folder.
"""
import bpy, bmesh, math, random, sys, time
from mathutils import Matrix, Euler
T0=time.time()
from mathutils import Vector
S=float(sys.argv[1]) if len(sys.argv)>1 else .5
SP=int(sys.argv[2]) if len(sys.argv)>2 else 24
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; D=bpy.data
def hexc(h,a=1):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(((x/12.92) if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)
M={}
def mat(n,col,rough=.65,metal=0,emit=0,ec=None,brick=None,mottle=.18,trans=0):
    if n in M: return M[n]
    m=D.materials.new(n); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if trans: b.inputs['Transmission Weight'].default_value=trans
    if emit:
        b.inputs['Emission Color'].default_value=hexc(ec or col); b.inputs['Emission Strength'].default_value=emit
    g=N.new('ShaderNodeNewGeometry'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=5
    L.new(g.outputs['Position'],no.inputs['Vector'])
    base=None
    if brick:
        c2,mor,bw,bh=brick
        s=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],s.inputs[0])
        a=N.new('ShaderNodeMath'); a.operation='ARCTAN2'; L.new(s.outputs['Y'],a.inputs[0]); L.new(s.outputs['X'],a.inputs[1])
        k=N.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=2.0; L.new(a.outputs[0],k.inputs[0])
        co=N.new('ShaderNodeCombineXYZ'); L.new(k.outputs[0],co.inputs[0]); L.new(s.outputs['Z'],co.inputs[1])
        br=N.new('ShaderNodeTexBrick'); L.new(co.outputs[0],br.inputs['Vector'])
        br.inputs['Color1'].default_value=hexc(col); br.inputs['Color2'].default_value=hexc(c2); br.inputs['Mortar'].default_value=hexc(mor)
        br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.013; br.inputs['Mortar Smooth'].default_value=.3
        br.inputs['Brick Width'].default_value=bw; br.inputs['Row Height'].default_value=bh; base=br.outputs['Color']
        bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.03; bu.invert=True; L.new(br.outputs['Fac'],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal'])
    fine=N.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value=16; fine.inputs['Detail'].default_value=6; L.new(g.outputs['Position'],fine.inputs['Vector'])
    fb=N.new('ShaderNodeBump'); fb.inputs['Strength'].default_value=.16 if not metal else .05; fb.inputs['Distance'].default_value=.05; L.new(fine.outputs[0],fb.inputs['Height'])
    if brick: L.new(bu.outputs[0],fb.inputs['Normal'])
    if not emit: L.new(fb.outputs[0],b.inputs['Normal'])
    hs=N.new('ShaderNodeHueSaturation'); mr=N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.3; mr.inputs['From Max'].default_value=.7
    mr.inputs['To Min'].default_value=1-mottle; mr.inputs['To Max'].default_value=1+mottle
    L.new(no.outputs[0],mr.inputs[0]); L.new(mr.outputs[0],hs.inputs['Value'])
    if base: L.new(base,hs.inputs['Color'])
    else: hs.inputs['Color'].default_value=hexc(col)
    if emit or n.startswith('t') and n[1:].isdigit() or n.startswith('lf'): L.new(hs.outputs[0],b.inputs['Base Color'])
    else:
        bv=N.new('ShaderNodeBevel'); bv.samples=4; bv.inputs['Radius'].default_value=.05
        dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; L.new(bv.outputs[0],dt.inputs[0]); L.new(g.outputs['Normal'],dt.inputs[1])
        er=N.new('ShaderNodeMapRange'); er.inputs[1].default_value=.985; er.inputs[2].default_value=.86; er.inputs[3].default_value=0; er.inputs[4].default_value=.55; L.new(dt.outputs['Value'],er.inputs[0])
        lt=N.new('ShaderNodeMix'); lt.data_type='RGBA'; L.new(er.outputs[0],lt.inputs[0]); L.new(hs.outputs[0],lt.inputs[6]); lt.inputs[7].default_value=hexc('#fff1d6')
        ao=N.new('ShaderNodeAmbientOcclusion'); ao.samples=6; ao.inputs['Distance'].default_value=.55; L.new(lt.outputs[2],ao.inputs[0])
        ar=N.new('ShaderNodeMapRange'); ar.inputs[1].default_value=.25; ar.inputs[2].default_value=.95; ar.inputs[3].default_value=.42; ar.inputs[4].default_value=1; L.new(ao.outputs['AO'],ar.inputs[0])
        mu=N.new('ShaderNodeVectorMath'); mu.operation='SCALE'; L.new(lt.outputs[2],mu.inputs[0]); L.new(ar.outputs[0],mu.inputs['Scale']); L.new(mu.outputs[0],b.inputs['Base Color'])
    M[n]=m; return m
def fin(o,m,bev=0,smooth=False):
    o.data.materials.clear(); o.data.materials.append(m)
    if bev:
        x=o.modifiers.new('b','BEVEL'); x.width=bev; x.segments=2; x.limit_method='ANGLE'
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    return o
def link(bm,l=(0,0,0),rot=(0,0,0)):
    me=D.meshes.new('m'); bm.to_mesh(me); bm.free(); o=D.objects.new('m',me); sc.collection.objects.link(o); o.location=l; o.rotation_euler=rot; return o
def cyl(r,h,z,m,r2=None,n=96,bev=.03,loc=(0,0)):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
    o=link(bm,(loc[0],loc[1],z+h/2)); fin(o,m,bev)
    for p in o.data.polygons:
        if abs(p.normal.z)<.9: p.use_smooth=True
    return o
def tor(R,r,z,m,loc=(0,0),rot=(0,0,0)):
    A,B=96,12; v=[((R+r*math.cos(j*math.tau/B))*math.cos(i*math.tau/A),(R+r*math.cos(j*math.tau/B))*math.sin(i*math.tau/A),r*math.sin(j*math.tau/B)) for i in range(A) for j in range(B)]
    f=[(i*B+j,((i+1)%A)*B+j,((i+1)%A)*B+(j+1)%B,i*B+(j+1)%B) for i in range(A) for j in range(B)]
    me=D.meshes.new('to'); me.from_pydata(v,[],f); o=D.objects.new('to',me); sc.collection.objects.link(o); o.location=(loc[0],loc[1],z); o.rotation_euler=rot; o.pass_index=1 if m.name=='halo' else 0; return fin(o,m,0,True)
def box(l,s,m,rot=(0,0,0),bev=.03):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=s,verts=bm.verts); o=link(bm,l,rot); return fin(o,m,bev)
def sph(l,r,m,sq=1,n=3):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=n,radius=r); o=link(bm,l); o.scale=(1,1,sq); return fin(o,m,0,True)
def gem(l,r,h,m,rot=(0,0,0),n=6):
    v=[(0,0,h*.62),(0,0,-h*.38)]+[(r*math.cos(i*math.tau/n),r*math.sin(i*math.tau/n),0) for i in range(n)]
    f=[(0,2+i,2+(i+1)%n) for i in range(n)]+[(1,2+(i+1)%n,2+i) for i in range(n)]
    me=D.meshes.new('gem'); me.from_pydata(v,[],f); o=D.objects.new('gem',me); sc.collection.objects.link(o); o.location=l; o.rotation_euler=rot; me.materials.append(m); return o
def tube(pts,r,m,cyc=False):
    c=D.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3
    s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=cyc
    for p,q in zip(s.points,pts): p.co=(*q,1)
    o=D.objects.new('t',c); sc.collection.objects.link(o); o.pass_index=1 if m.name in('bolt','water','foam') else 0; c.materials.append(m); return o
def pol(a,r,z): return (r*math.cos(a),r*math.sin(a),z)
FR=-math.pi/2
def arcade(r,z,h,n,w,m,trim,glow,off=0):
    """a round wall with n arched windows, lit from inside"""
    wall=cyl(r,h,z,m,bev=0); zb=z+h*.13; sp=h*.42
    cut=[]
    for i in range(n):
        a=FR+(i+off)*math.tau/n
        v=[];f=[];K=12
        prof=[(-w/2,0),(w/2,0),(w/2,sp)]+[(w/2*math.cos(t*math.pi/K),sp+w/2*math.sin(t*math.pi/K)*1.12) for t in range(1,K)]+[(-w/2,sp)]
        t=Vector((-math.sin(a),math.cos(a),0)); u=Vector((math.cos(a),math.sin(a),0)); q=len(prof)
        for d in (r-.32,r+.3):
            for x,y in prof: v.append(tuple(t*x+u*d+Vector((0,0,zb+y))))
        f=[tuple(range(q-1,-1,-1)),tuple(range(q,2*q))]+[(j,(j+1)%q,q+(j+1)%q,q+j) for j in range(q)]
        cut.append((v,f))
        rr=math.sqrt(max(r*r-(w/2)**2,0))+.035
        tube([tuple(t*x+u*rr+Vector((0,0,zb+y))) for x,y in prof[2:]+prof[:0]] ,.045,trim)
        for sg in(-1,1):
            p=t*(sg*w/2)+u*rr; tube([(p.x,p.y,zb),(p.x,p.y,zb+sp)],.05,trim)
        p=u*(r+.05)+Vector((0,0,zb-.03)); box(p,(.16,w*1.35,.09),trim,(0,0,a))
        p=u*(rr+.03)+Vector((0,0,zb+sp+w/2*1.12+.02)); box(p,(.12,.13,.2),trim,(0,0,a),.02)
    v=[];f=[]
    for vv,ff in cut:
        k=len(v); v+=vv; f+=[tuple(i+k for i in q) for q in ff]
    me=D.meshes.new('cut'); me.from_pydata(v,[],f); me.update(); co=D.objects.new('cut',me); sc.collection.objects.link(co)
    bm=wall.modifiers.new('x','BOOLEAN'); bm.object=co; bm.operation='DIFFERENCE'; bm.solver='EXACT'
    dg=bpy.context.evaluated_depsgraph_get(); nm=D.meshes.new_from_object(wall.evaluated_get(dg)); wall.modifiers.clear(); wall.data=nm; D.objects.remove(co)
    cyl(r-.3,h*.96,z+.01,glow,bev=0)
    return wall
def glowm(n,lo,hi,z0,z1,st=1.0):
    m=D.materials.new(n); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; N.clear()
    o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); L.new(e.outputs[0],o.inputs[0]); e.inputs[1].default_value=st
    g=N.new('ShaderNodeNewGeometry'); x=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],x.inputs[0])
    r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=z0; r.inputs[2].default_value=z1; L.new(x.outputs[2],r.inputs[0])
    c=N.new('ShaderNodeValToRGB'); L.new(r.outputs[0],c.inputs[0]); c.color_ramp.elements[0].color=hexc(lo); c.color_ramp.elements[1].color=hexc(hi)
    L.new(c.outputs[0],e.inputs[0]); return m
# ---- materials
gold=mat('gold','#f0b23c',.28,.75); goldM=mat('goldm','#d9952f',.4,.5)
warm=mat('warm','#ffb347',emit=2.6,ec='#ff9a3a'); vio=mat('vio','#b98cff',.2,emit=1.6,ec='#a86bff')
sand=mat('sand','#e2b878',brick=('#cf9f60','#8d6238',.55,.27)); sandT=mat('sandT','#f3d6a0'); moss=mat('moss','#6f9a3d',.9,mottle=.35)
teal=mat('teal','#5fb0a6',brick=('#4a9893','#25605f',.5,.25)); shell=mat('shell','#fff0dc',.45); water=mat('water','#58dce0',.12,emit=.25,ec='#3fd0dc'); foam=mat('foam','#f4ffff',.7,emit=.15)
wood=mat('wood','#54386e',brick=('#48305f','#241536',.36,1.4)); woodT=mat('woodT','#8a4a5f'); roof=mat('roof','#3f3a86',.5); lan=mat('lan','#ff7a4a',emit=2.2,ec='#ff6a35')
moon=mat('moon','#f7e6b4',brick=('#efd89c','#c9a868',.62,.3)); cloud=mat('cloud','#fbf6ff',.95,mottle=.05,emit=.22,ec='#c9b2f2'); blue=mat('blue','#6f86df',.5)
pink=mat('pink','#e263b8',.35,brick=('#c04aa6','#7a2a78',.4,.22)); glass=mat('glass','#ffd6f4',.15,emit=1.5,ec='#ff8fd8')
ember=mat('ember','#c9583b',brick=('#b04a35','#6b2420',.4,.2)); fire=mat('fire','#ff9a35',emit=.9,ec='#ff7a1e'); fire2=mat('fire2','#ffe680',emit=1.0,ec='#ffd84a'); cream=mat('cream','#ffe9c4',.5)
steel=mat('steel','#4a5486',.45,.25,brick=('#3f4878','#232a4e',.4,.2)); copper=mat('copper','#e0834a',.3,.7); bolt=mat('bolt','#bff3ff',emit=7,ec='#8fe4ff'); cer=mat('cer','#f1ece4',.3)
rock=mat('rock','#8a6fae',.9,mottle=.3); grass=mat('grass','#7fa84f',.95,mottle=.3); step=mat('step','#f1ddc6',.6,mottle=.12)
def flmat():
    m=D.materials.new('flm'); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); e=N.new('ShaderNodeEmission'); L.new(e.outputs[0],o.inputs[0])
    u=N.new('ShaderNodeAttribute'); u.attribute_name='fh'; lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.45; ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L.new(lw.outputs['Facing'],ad.inputs[0]); ad.inputs[1].default_value=.55; L.new(u.outputs['Fac'],ad.inputs[2])
    c=N.new('ShaderNodeValToRGB'); q=c.color_ramp.elements; q[0].position=.12; q[0].color=hexc('#fff6c0'); q[1].position=1; q[1].color=hexc('#f0521a'); w=q.new(.45); w.color=hexc('#ffc83a'); w=q.new(.75); w.color=hexc('#ff8a24'); L.new(ad.outputs[0],c.inputs[0]); L.new(c.outputs[0],e.inputs[0]); return m
FLM=flmat()
def flame(l,h):
    sd=random.uniform(0,9)
    for dx,hh,w in((0,1,.25),(-.13,.62,.17),(.14,.72,.17)):
        v=[];f=[];A=[];R=14;K=16
        for j in range(R):
            u=j/(R-1); rr=w*h*(math.sin(math.pi*u**.5)**.8 if 0<u<1 else 0)
            for i in range(K):
                q=i*math.tau/K; v.append((l[0]+dx*h*(1+.3*u)+rr*math.cos(q)+.09*h*math.sin(u*5+sd+dx*9)*u,l[1]-.02+rr*math.sin(q),l[2]+u*h*hh)); A.append(u)
        f=[(j*K+i,j*K+(i+1)%K,(j+1)*K+(i+1)%K,(j+1)*K+i) for j in range(R-1) for i in range(K)]
        me=D.meshes.new('fl'); me.from_pydata(v,[],f); at=me.attributes.new('fh','FLOAT','POINT')
        for k,q in enumerate(A): at.data[k].value=q
        o=D.objects.new('fl',me); sc.collection.objects.link(o); fin(o,FLM,0,True); o.pass_index=1
z=0; T=[]
def ledge(r,z,m,t2=None,th=.16):
    cyl(r,th,z,m,bev=.05); tor(r-.03,.05,z+th*.5,t2 or gold)
# island: broken rock hanging in points
from mathutils import noise
def crag(cx,cy,zt,R,H,seed,n=40,rows=12):
    v=[];f=[]
    for j in range(rows):
        u=j/(rows-1); 
        for i in range(n):
            a=i*math.tau/n; q=noise.noise(Vector((math.cos(a)*1.6+seed,math.sin(a)*1.6,u*2.2))); q2=noise.noise(Vector((math.cos(a)*4+seed,math.sin(a)*4,u*5)))
            rr=R*((1-u)**.72)*(1+.34*q*min(1,u*4)+.16*q2*min(1,u*5))+.02; 
            v.append((cx+rr*math.cos(a),cy+rr*math.sin(a),zt-H*u*(1+.35*noise.noise(Vector((math.cos(a)*2.2,math.sin(a)*2.2,seed)))*u)))
    f=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(rows-1) for i in range(n)]+[tuple(range(n))]
    me=D.meshes.new('cr'); me.from_pydata(v,[],f); o=D.objects.new('cr',me); sc.collection.objects.link(o); return fin(o,rock)
crag(0,0,-.05,4.3,3.1,3)
for a,R,H in((-.5,1.3,1.7),(-2.7,1.4,1.9),(-1.3,1.2,2.6),(-2.0,1.1,2.4)): crag(*pol(a,2.7,0)[:2],-.35,R,H,a*3,18,7)
cyl(4.28,.12,-.02,grass,n=60,bev=.05)
# 1 coliseum
ledge(3.0,.08,sandT,sandT,.2); arcade(2.75,.28,1.55,12,.72,sand,sandT,glowm('w1','#fff0a8','#f08a2c',.4,1.7)); ledge(2.95,1.83,sandT,goldM)
for i in range(24):
    a=FR+(i+.5)*math.tau/24; h=random.choice([.3,.3,.22,.12]); box(pol(a,2.72,1.99+h/2),(.3,.4,h),sand,(0,0,a))
for a,h in ((-.72,1),(-2.42,1),(-.25,.8)):
    for d,k in((0,.75),(.13,.5),(-.13,.45)): gem(pol(a+d,2.98,.3+.2*k),.13*k+.05,.95*k*h,mat('amb','#ffab2e',.15,emit=.7,ec='#ff9a1e'),(random.uniform(-.2,.2),random.uniform(-.3,.3),0))
leaf=[mat('lf%d'%i,c,.9,mottle=.2) for i,c in enumerate(['#6f9a3d','#8cb84a','#57832f'])]
for i in range(20):
    a=FR+random.uniform(-1.45,1.45)
    if abs(a-FR)<.3: continue
    L=random.randint(3,10)
    for q in range(L):
        for _ in range(2): sph(pol(a+random.uniform(-.045,.045)*(1-q/L*.6),2.98+random.uniform(0,.05),2.0-q*.1),random.uniform(.05,.1)*(1.15-q/L*.6),random.choice(leaf),.8,2)
# 2 lagoon
ledge(2.62,2.0,teal,shell,.2); arcade(2.25,2.2,1.4,10,.62,teal,shell,glowm('w2','#dcfff2','#2fb9b8',2.4,3.5),.5); ledge(2.45,3.6,shell,gold)
tor(2.5,.12,2.2,shell); cyl(2.47,.05,2.2,water,bev=0)
def streak():
    m=D.materials.new('fall'); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; b.inputs['Roughness'].default_value=.25
    u=N.new('ShaderNodeAttribute'); u.attribute_name='uvw'; mp=N.new('ShaderNodeVectorMath'); mp.operation='MULTIPLY'; mp.inputs[1].default_value=(9,.9,1); L.new(u.outputs['Vector'],mp.inputs[0])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1; n.inputs['Detail'].default_value=4; L.new(mp.outputs[0],n.inputs['Vector'])
    c=N.new('ShaderNodeValToRGB'); e=c.color_ramp.elements; e[0].position=.36; e[0].color=hexc('#1f9fb6'); e[1].position=.62; e[1].color=hexc('#f4ffff'); q=e.new(.48); q.color=hexc('#5fd6e0'); L.new(n.outputs[0],c.inputs[0])
    L.new(c.outputs[0],b.inputs['Base Color']); L.new(c.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.18; return m
fall=streak()
def sheet(a,w,seed):
    r=random.Random(seed); K=14;R=26; v=[];f=[];uv=[]
    for j in range(R):
        t=j/(R-1)
        if t<.16: q=t/.16; rr=2.45+.62*math.sin(q*1.57); zz=2.27-.1*(1-math.cos(q*1.57))
        else: rr=3.07+.05*(t-.16); zz=2.17-(t-.16)/.84*2.06
        for i in range(K):
            x=(i/(K-1)-.5)*w*(1+.18*t+.05*math.sin(t*9+seed)); rq=rr+.035*math.sin(i*1.9+seed)*(t>.1)
            v.append(pol(a+x/rq,rq,zz)); uv.append((i/(K-1)+seed,t*2,0))
    f=[(j*K+i,j*K+i+1,(j+1)*K+i+1,(j+1)*K+i) for j in range(R-1) for i in range(K-1)]
    me=D.meshes.new('fall'); me.from_pydata(v,[],f); at=me.attributes.new('uvw','FLOAT_VECTOR','POINT')
    for k,q in enumerate(uv): at.data[k].vector=q
    o=D.objects.new('fall',me); sc.collection.objects.link(o); fin(o,fall,0,True); o.pass_index=1; o.modifiers.new('s','SOLIDIFY').thickness=.05
    p=pol(a,3.32,0); cyl(.46,.05,.07,sandT,n=26,bev=.02,loc=p[:2]); cyl(.39,.03,.105,water,n=26,bev=0,loc=p[:2])
    for q in range(16):
        aa=r.uniform(0,math.tau); d=r.uniform(.03,.3); sph((p[0]+d*math.cos(aa),p[1]+d*math.sin(aa)*.6+.03,.15+r.uniform(0,.13)*(1-d*2)),r.uniform(.04,.11),foam,.85,2).pass_index=1
for q,a in enumerate((FR+.785,FR-.785,FR-1.31,FR+1.31)): sheet(a,.42 if q<2 else .32,q*3.7)
for i in range(10):
    a=FR+i*math.tau/10; 
    for j in range(5): 
        b=(j-2)*.32; p=Vector(pol(a,2.31,3.0)); t=Vector((-math.sin(a),math.cos(a),0)); q=p+t*math.sin(b)*.2+Vector((0,0,math.cos(b)*.24)); tube([tuple(p-Vector((0,0,.06))),tuple(q)],.04,shell)
# 3 lantern yard
ledge(2.15,3.76,woodT,gold,.14); arcade(1.88,3.9,1.2,8,.62,wood,woodT,glowm('w3','#ffe9a0','#ff7a3c',4.05,5.0)); 
def eave(r,z,h,m,lift=.22,n=8):
    v=[];f=[];K=48;R=7
    for j in range(R):
        u=j/(R-1); rr=r*.62+(r*.38+.0)*0+ (r-r*.6)*u*1.0
        for i in range(K):
            a=FR+math.pi/n+i*math.tau/K; c=abs(((i/K*n)%1)-.5)*2; c=c**3
            rad=(r*.6+(r*.4)*u)*(1+.09*c*u); zz=z+h*(1-u)**1.7+lift*c*u**2
            v.append((rad*math.cos(a),rad*math.sin(a),zz))
    f=[(j*K+i,(j+1)*K+i,(j+1)*K+(i+1)%K,j*K+(i+1)%K) for j in range(R-1) for i in range(K)]
    me=D.meshes.new('eave'); me.from_pydata(v,[],f); o=D.objects.new('eave',me); sc.collection.objects.link(o); fin(o,m,0,True)
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.09
    tube([v[(R-1)*K+i] for i in range(K)],.045,gold,True)
    for i in range(n):
        idx=[k for k in range(K) if abs((((k/K*n)%1)-0))<1e-6][i]
        tube([tuple(Vector(v[j*K+idx])+Vector((0,0,.05))) for j in range(R)],.045,gold)
        e=v[(R-1)*K+idx]; tube([e,(e[0],e[1],e[2]-.2)],.015,goldM); sph((e[0],e[1],e[2]-.33),.13,lan,1.15); cyl(.07,.04,e[2]-.2,gold,n=16,bev=0,loc=e[:2]); cyl(.06,.04,e[2]-.51,gold,n=16,bev=0,loc=e[:2])
eave(2.55,5.0,.55,roof)
# 4 cloud deck
ledge(1.72,5.5,blue,gold,.14); arcade(1.5,5.64,1.12,8,.52,moon,shell,glowm('w4','#e6e2ff','#5a63dd',5.8,6.7),.5); ledge(1.66,6.76,moon,gold,.12)
for i in range(40):
    a=random.uniform(0,math.tau); sph(pol(a,1.78+random.uniform(-.08,.16),5.52+random.uniform(-.06,.12)),random.uniform(.16,.3),cloud,.8)
for a in(-1.57,-.55,-2.6):
    c=Vector(pol(a,1.62,6.55)); t=Vector((-math.sin(a),math.cos(a),0)); 
    o=sph(tuple(c),.01,gold)
    # crescent moons over the windows
    v=[];K=14
    out=[(.24*math.cos(q),.24*math.sin(q)) for q in [math.radians(50+260*i/K) for i in range(K+1)]]
    inn=[(.07+.19*math.cos(q),.0+.19*math.sin(q)) for q in [math.radians(300-240*i/K) for i in range(K+1)]]
    pr=out+inn; u=Vector((math.cos(a),math.sin(a),0)); q=len(pr)
    vv=[tuple(c+t*x+Vector((0,0,y))+u*d) for d in(-.05,.07) for x,y in pr]
    me=D.meshes.new('cr'); me.from_pydata(vv,[],[tuple(range(q-1,-1,-1)),tuple(range(q,2*q))]+[(j,(j+1)%q,q+(j+1)%q,q+j) for j in range(q)]); ob=D.objects.new('cr',me); sc.collection.objects.link(ob); me.materials.append(gold)
# 5 sun atrium: a glass dome drum with gold ribs, mirror tiles
ledge(1.5,6.88,pink,gold,.13); arcade(1.27,7.01,.98,8,.46,pink,gold,glowm('w5','#fff0fb','#ff6fc8',7.1,7.9)); ledge(1.44,7.99,gold,pink,.11)
tiles=[mat('t%d'%i,c,.12,.55,emit=.12) for i,c in enumerate(['#ffc6ef','#c9b6ff','#a9e6ff','#fff2c4','#f48fd6'])]
for rw in range(4):
    zz=8.12+rw*.115; R=1.3*math.cos((rw+.5)/4*.62)
    n=int(math.tau*R/.13)
    for i in range(n):
        a=i*math.tau/n+rw*.05; box(pol(a,R,zz+.05),(.05,.112,.1),random.choice(tiles),(0,-.12-rw*.14,a),.012)
cyl(1.24,.4,8.1,mat('dk','#5c2360'),r2=1.0,bev=0)
# 6 sky terrace
ledge(1.24,8.56,cream,gold,.12); arcade(1.02,8.68,.95,7,.44,ember,cream,glowm('w6','#fff3b0','#ff8a2e',8.8,9.6),0); ledge(1.3,9.63,cream,gold,.12)
for i in range(7):
    a=FR+(i+.5)*math.tau/7; p=pol(a,1.2,9.75); cyl(.05,.12,9.75,goldM,n=16,bev=0,loc=p[:2]); cyl(.09,.12,9.87,gold,r2=.16,n=20,bev=.01,loc=p[:2])
    flame((p[0],p[1],9.95),.52); 
# 7 conductor ring
arcade(.8,9.75,.92,6,.38,steel,copper,glowm('w7','#f0ffff','#4fb8ff',9.85,10.6),0); ledge(1.02,10.67,steel,copper,.13)
for i in range(4):
    a=FR+math.pi/4+i*math.pi/2; p=pol(a,.86,10.8); cyl(.1,.75,10.8,steel,n=20,bev=.01,loc=p[:2])
    for j in range(4): tor(.13,.04,10.9+j*.15,copper if j%2 else cer,p[:2])
    sph((p[0],p[1],11.66),.13,copper)
# crown: horned cradle + crystal
cyl(.62,.3,10.8,gold,r2=.36,bev=.03)
for i in range(4):
    a=FR+math.pi/4+i*math.pi/2; tube([pol(a,.34+.26*math.sin(t/8*2.4),11.05+t*.07) for t in range(9)],.055,gold)
gem((0,0,11.95),.4,1.75,mat('core','#b98aff',.08,emit=.55,ec='#9a55ff'),(0,0,.26),6).pass_index=3
for r,tl in((.95,.22),): tor(r,.035,12.0,mat('halo','#f0e2ff',emit=.9,ec='#d9b8ff'),rot=(tl,.1,0))
for i in range(4):
    a=FR+math.pi/4+i*math.pi/2; p=Vector(pol(a,.86,11.72)); q=Vector((0,0,12.0)); pts=[p]
    for t in range(1,6): pts.append(p.lerp(q,t/7)+Vector([random.uniform(-.1,.1) for _ in range(3)]))
    tube([tuple(x) for x in pts],.032,bolt)
# the stair that winds to the top
prof=[(0,3.35),(1.9,3.25),(2.0,3.0),(3.6,2.85),(3.8,2.8),(5.2,2.45),(5.6,2.2),(6.8,1.98),(8,1.7),(8.6,1.55),(9.7,1.45),(10.2,1.2)]
def rad(z):
    for (a,b),(c,d) in zip(prof,prof[1:]):
        if a<=z<=c: return b+(d-b)*(z-a)/(c-a)
    return prof[-1][1]
turn=3.3; H=9.7; n=250; rail=[]; feet=[]
for i in range(n):
    u=i/n; zz=.14+u*H; a=FR+.42+u*turn*math.tau; r=rad(zz)
    box(pol(a,r-.02,zz),(.4,r*turn*math.tau/n*1.35+.02,.11),step,(0,0,a),.012)
    rail.append(pol(a,r+.2,zz+.27))
    if i%3==0: cyl(.026,.24,zz+.04,goldM,n=8,bev=0,loc=pol(a,r+.2,0)[:2]).pass_index=2
    if i%14==5: sph(pol(a,r+.2,zz+.36),.065,vio).pass_index=2
    feet.append((a,pol(a,r-.02,zz+.055)))
tube(rail,.045,mat('railg','#ffcf5c',.35,.2,emit=.18,ec='#ffb23a')).pass_index=2
for off,zt,zb in((.215,.075,-.17),(-.2,.06,-.17)):
    v=[];f=[]
    for i,(a,p) in enumerate(feet):
        r=rad(p[2]-.055)-.02+off
        for d in(0,.045):
            for zq in(zb,zt-.055): v.append(pol(a,r+d,p[2]+zq))
    for i in range(len(feet)-1):
        k=i*4; f+=[(k,k+1,k+5,k+4),(k+3,k+2,k+6,k+7),(k+1,k+3,k+7,k+5),(k+2,k,k+4,k+6)]
    me=D.meshes.new('str'); me.from_pydata(v,[],f); o=D.objects.new('str',me); sc.collection.objects.link(o); fin(o,sandT if off>0 else step,0,False); o.pass_index=2 if off>0 else 0
walls=[(.28,1.83,2.75),(2.2,3.6,2.25),(3.9,5.1,1.88),(5.64,6.76,1.5),(7.01,7.99,1.27),(8.1,8.5,1.2),(8.68,9.63,1.02),(9.75,10.6,.8)]
for i in range(4,n,5):
    a,p=feet[i]; z0=p[2]-.16; r1=rad(p[2]-.055)+.15
    for lo,hi,wr in walls:
        if lo+.1<z0<hi+.35:
            r0=wr-.05; L_=r1-r0; t=Vector((-math.sin(a),math.cos(a),0))*.055; v=[]
            pr=[(r0,z0+.03),(r1,z0+.03),(r1,z0-.07)]+[(r0+L_*(1-q/6)**1.6,z0-.07-min(.55,L_*.75)*(q/6)) for q in range(1,7)]
            for sg in(-1,1): v+=[tuple(Vector(pol(a,rr,zz))+t*sg) for rr,zz in pr]
            q=len(pr); me=D.meshes.new('br'); me.from_pydata(v,[],[tuple(range(q)),tuple(range(2*q-1,q-1,-1))]+[(k,(k+1)%q,q+(k+1)%q,q+k) for k in range(q)]); o=D.objects.new('br',me); sc.collection.objects.link(o); fin(o,sandT); break
def flag(x,y,z,c,h=.55,sg=1):
    tube([(x,y,z),(x,y,z+h)],.022,goldM); sph((x,y,z+h),.04,gold,1,2); K=9; v=[];f=[]
    for i in range(K):
        q=i/(K-1)
        for d in(0,1): v.append((x+sg*q*.42,y-.03+.05*math.sin(q*6),z+h-.04-d*.24*(1-.15*q)+.03*math.sin(q*6+1)))
    f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(K-1)]; me=D.meshes.new('fg'); me.from_pydata(v,[],f); o=D.objects.new('fg',me); sc.collection.objects.link(o); fin(o,c,0,True); o.modifiers.new('s','SOLIDIFY').thickness=.02
# 1 Cragmuff's curled horns on the gate
hornm=mat('horn','#ffb02e',.32,.05,mottle=.12)
def ttube(pts,rad_,m,K=18,idx=0):
    P_=[Vector(p) for p in pts]; v=[];f=[]; up=Vector((0,1,0))
    for i,p in enumerate(P_):
        t=(P_[min(i+1,len(P_)-1)]-P_[max(i-1,0)]).normalized(); a=t.cross(up).normalized(); b=a.cross(t)
        for k in range(K): q=k*math.tau/K; v.append(p+(a*math.cos(q)+b*math.sin(q))*rad_[i])
    f=[(i*K+k,i*K+(k+1)%K,(i+1)*K+(k+1)%K,(i+1)*K+k) for i in range(len(P_)-1) for k in range(K)]+[tuple(range(K)),tuple(range(len(P_)*K-1,(len(P_)-1)*K-1,-1))]
    me=D.meshes.new('tt'); me.from_pydata([tuple(q) for q in v],[],f); o=D.objects.new('tt',me); sc.collection.objects.link(o); fin(o,m,0,True); o.pass_index=idx; return o
for sg in(-1,1):
    pts=[];rr=[]; n_=170
    for t in range(n_):
        q=t/(n_-1); an=2.5-q*10.6; th=.205*(1-q)**.85+.012; R_=.36*(1-q)**1.05+.02
        pts.append((sg*(1.12-math.cos(an)*R_*-1*-1),-3.1-.16*q,1.86+math.sin(an)*R_)); rr.append(th*(1+.10*abs(math.sin(q*46))**.6-.05))
    ttube(pts,rr,hornm)
# 2 Crabalot's sandcastle turrets and flags
sandy=mat('sandy','#f0cd8a',.95,mottle=.22); green=mat('green','#3fb877',.6)
for a in(FR-1.02,FR+1.02):
    p=pol(a,2.36,0); cyl(.27,1.0,2.55,sandy,r2=.24,n=30,loc=p[:2]); cyl(.31,.1,3.5,sandy,n=30,loc=p[:2])
    for i in range(7): q=i*math.tau/7; box((p[0]+.25*math.cos(q),p[1]+.25*math.sin(q),3.66),(.11,.12,.14),sandy,(0,0,q),.015)
    flag(p[0],p[1],3.6,green,.72,1 if p[0]>0 else -1)
# 3 Inkpurr: ears on the roof and a moon between them
ink=mat('inkm','#3a1f63',.18); pinkin=mat('pin','#c06ad0',.5); lem=mat('lem','#ffd84f',.35,emit=.35,ec='#ffc72e')
mp=[];mr=[]
for t in range(40):
    q=t/39; an=.75+q*4.3; mp.append((.05+.23*math.cos(an),-3.02,4.72+.23*math.sin(an))); mr.append(.012+.1*math.sin(math.pi*q)**.8)
ttube(mp,mr,lem); tube([(.05,-3.02,5.12),(.05,-3.02,4.93)],.018,goldM)
# 5 Prismell's heart over the disco
hv=[];K=36
for i in range(K):
    t=i*math.tau/K; hv.append((16*math.sin(t)**3,13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)))
for sc_,yy,mm in((.021,-1.46,gold),(.0155,-1.53,mat('hrt','#ff5fae',.15,.1,emit=.25,ec='#ff4fa6'))):
    me=D.meshes.new('h'); me.from_pydata([(x*sc_,yy+d,8.2+z*sc_) for d in(-.05,.05) for x,z in hv],[],[tuple(range(K)),tuple(range(2*K-1,K-1,-1))]+[(i,(i+1)%K,K+(i+1)%K,K+i) for i in range(K)]); o=D.objects.new('h',me); sc.collection.objects.link(o); fin(o,mm,.02)
# 6 Lumiwick: striped balloon tethered to its terrace
def balloon(x,y,z,R):
    cs=[mat('bo','#ff8a3c',.45),mat('bc','#fff0d2',.45)]; nseg=48;rw=18; v=[];f=[]
    for j in range(rw):
        u=j/(rw-1); th=u*math.pi*.86; rr=R*math.sin(th)*(1 if th<1.57 else 1-.12*(th-1.57)); zz=R*1.12*math.cos(th)*(1 if th<1.57 else 1.18)
        for i in range(nseg): q=i*math.tau/nseg; g_=1+.035*abs(math.sin(q*4)); v.append((x+rr*g_*math.cos(q),y+rr*g_*math.sin(q),z+zz))
    f=[(j*nseg+i,(j+1)*nseg+i,(j+1)*nseg+(i+1)%nseg,j*nseg+(i+1)%nseg) for j in range(rw-1) for i in range(nseg)]
    me=D.meshes.new('ba'); me.from_pydata(v,[],f); o=D.objects.new('ba',me); sc.collection.objects.link(o); me.materials.append(cs[0]); me.materials.append(cs[1])
    for k,p in enumerate(me.polygons): p.material_index=((k%nseg)//6)%2; p.use_smooth=True
    zb=z-R*1.2; cyl(R*.3,R*.09,zb-R*.03,gold,n=24,bev=0,loc=(x,y)); 
    for q in range(4): a=q*math.pi/2+.6; tube([(x+R*.28*math.cos(a),y+R*.28*math.sin(a),zb),(x+R*.24*math.cos(a),y+R*.24*math.sin(a),zb-R*.55)],.014,goldM)
    cyl(R*.22,R*.3,zb-R*.82,woodT,r2=R*.29,n=24,bev=.01,loc=(x,y)); tor(R*.29,R*.045,zb-R*.52,gold,(x,y)); flame((x,y-.02,zb-R*.5),R*.42)
    return (x,y,zb-R*.82)
bk=balloon(-2.75,-.3,9.75,.72)
tube([tuple(Vector(bk).lerp(Vector((-1.18,-.45,9.72)),t/12)-Vector((0,0,.35*math.sin(math.pi*t/12)))) for t in range(13)],.02,goldM)
# 7 the Twins' umbrellas, one gold, one blue, on the conductor ring
def brolly(x,y,z,c,tl,R=.62):
    n8=8; v=[];f=[];rw=9;K=48; M_=Matrix.Translation((x,y,z))@Euler((.18,tl,0)).to_matrix().to_4x4()
    for j in range(rw):
        u=j/(rw-1); th=u*1.35
        for i in range(K):
            q=i*math.tau/K; s_=abs(math.sin(q*n8/2)); rr=R*math.sin(th)*(1-.05*(1-s_)*0); v.append(M_@Vector((rr*math.cos(q),rr*math.sin(q),R*.78*math.cos(th)+.10*R*s_*u**3)))
    f=[(j*K+i,(j+1)*K+i,(j+1)*K+(i+1)%K,j*K+(i+1)%K) for j in range(rw-1) for i in range(K)]
    me=D.meshes.new('um'); me.from_pydata(v,[],f); o=D.objects.new('um',me); sc.collection.objects.link(o); fin(o,c,0,True); o.modifiers.new('s','SOLIDIFY').thickness=.03
    for i in range(n8): 
        k=[q for q in range(K) if abs(q*n8/K-i)<1e-6][0]; tube([tuple(v[j*K+k]) for j in range(rw)],.016,goldM); sph(tuple(v[(rw-1)*K+k]),.035,gold,1,2)
    tube([tuple(M_@Vector((0,0,-.62*R))),tuple(M_@Vector((0,0,R*1.02)))],.035,goldM); sph(tuple(M_@Vector((0,0,R*1.05))),.07,gold,1,2)
brolly(-1.02,-.35,11.05,mat('uy','#ffc236',.4),-.5); brolly(1.02,-.35,11.05,mat('ub','#3f6df0',.4),.5)
# grass: flowers, tufts and stones to the gate
flw=[mat('f%s'%c,c,.7,mottle=.05) for c in('#fff3e0','#ffb0d8','#c9a0ff','#ffd75a')]; blade=mat('blade','#9cc455',.9)
for i in range(150):
    a=random.uniform(math.pi,math.tau); r=random.uniform(3.2,4.12); x,y=r*math.cos(a),r*math.sin(a)
    if abs(x)<1.0: continue
    if i%3: 
        for q in range(3): bm=bmesh.new(); bmesh.ops.create_cone(bm,segments=4,radius1=.022,radius2=0,depth=.17); o=link(bm,(x+q*.04-.04,y,.16),(0,(q-1)*.35,0)); fin(o,blade); o.pass_index=1
    else: sph((x,y,.2),.05,random.choice(flw),.7,2); 
for i in range(5):
    cyl(.24-.01*i,.05,.085,sandT,n=9,bev=.015,loc=(random.uniform(-.22,.22),-3.98-i*.06*0-i*.0)) if i<1 else None
# the gate: a grand porch with the way in
u=.0
for sx in(-1,1):
    cyl(.17,1.25,.28,sandT,n=28,loc=(sx*.62,-3.0)); cyl(.23,.12,.28,sandT,n=28,loc=(sx*.62,-3.0)); cyl(.23,.12,1.5,gold,n=28,loc=(sx*.62,-3.0)); gem((sx*.62,-3.0,1.86),.12,.4,vio)
tube([(.62*math.cos(t*math.pi/16),-3.0,1.62+.5*math.sin(t*math.pi/16)) for t in range(17)],.12,sandT)
tube([(.62*math.cos(t*math.pi/16),-3.12,1.62+.5*math.sin(t*math.pi/16)) for t in range(17)],.045,gold)
gem((0,-3.12,2.2),.16,.5,vio)
# front steps and path
for i in range(5): box((0,-3.1-i*.2,.16-i*.045),(1.5+i*.16,.24,.1),step)
for s in(-1,1):
    cyl(.17,.42,.05,sandT,n=24,loc=(s*1.15,-3.72)); cyl(.12,.14,.47,gold,r2=.24,n=24,bev=.01,loc=(s*1.15,-3.72)); flame((s*1.15,-3.72,.54),.72)
for i in range(46):
    a=random.uniform(0,math.tau); r=random.uniform(3.75,4.2); 
    if abs(a-math.tau*.75)<.5: continue
    sph(pol(a,r,.1),random.uniform(.12,.3),moss,.8,2)
# floating bits
def isl(x,y,zz,s): crag(x,y,zz,s,s*1.6,x,22,9); cyl(s,.08,zz-.02,grass,n=22,bev=.02,loc=(x,y))
isl(-4.35,0,3.1,.62)   # a broken arch
for sx,h in((-.3,.85),(.24,.85)): cyl(.085,h,3.16,sandT,n=16,loc=(-4.35+sx,0)); cyl(.12,.07,3.16+h,sandT,n=16,loc=(-4.35+sx,0))
box((-4.38,0,4.13),(.74,.2,.13),sand); box((-4.52,0,4.25),(.34,.18,.12),sand)
for q in range(9): sph((-4.7+q*.03,-.1,4.18-q*.07),.05,random.choice(leaf),.8,2)
isl(4.25,.5,4.75,.56)  # a pine
cyl(.05,.3,4.8,woodT,n=10,bev=0,loc=(4.2,.5))
for q in range(3): cyl(.36-q*.09,.42,5.02+q*.27,moss,r2=.02,n=20,bev=0,loc=(4.2,.5))
sph((4.55,.3,4.86),.13,moss,.8,2)
isl(4.0,.5,8.0,.4)    # a lamp post
tube([(4.0,.4,8.05),(4.0,.4,8.62),(3.86,.4,8.7)],.028,goldM); sph((3.84,.4,8.56),.1,lan,1.2)
for x,y,zz,r in((-3.7,.4,6.6,.15),(-3.42,.4,6.35,.08),(3.6,.2,6.9,.1),(-4.9,.3,2.1,.12),(4.9,.3,3.7,.14)):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=r)
    for q in bm.verts: q.co*=.75+.5*random.random()
    fin(link(bm,(x,y,zz)),rock,.02)
print('built',time.time()-T0,len(D.objects),flush=True)
# ---- camera, lights
cam=D.cameras.new('c'); co=D.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(0,-17.5,2.6); tgt=Vector((0,0,5.62)); co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens=33.5; cam.sensor_fit='VERTICAL'; cam.sensor_height=32
def area(l,t,e,c,s):
    d=D.lights.new('a','AREA'); d.energy=e; d.color=hexc(c)[:3]; d.size=s; o=D.objects.new('a',d); sc.collection.objects.link(o); o.location=l; o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
s=D.lights.new('s','SUN'); s.energy=4.0; s.angle=.12; s.color=hexc('#ffe3bd')[:3]; so=D.objects.new('s',s); sc.collection.objects.link(so); so.rotation_euler=Vector((.62,.62,-.75)).to_track_quat('-Z','Y').to_euler()
area((9,4,8),(0,0,6),1700,'#a77bff',6); area((0,-4,15),(0,0,11),260,'#c79bff',2)
import json; from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update(); sc.render.resolution_x=900; sc.render.resolution_y=1350
def px(p): q=wv(sc,co,Vector(p)); return (q.x*900,(1-q.y)*1350)
json.dump(dict(stair=[(a-FR,)+px(p) for a,p in feet if math.cos(a-FR)>.55],ground=[px(p) for p in((-.45,-3.75,.05),(.3,-3.95,.04),(-1.9,-3.6,.04),(1.9,-3.7,.04),(0,-3.72,.16))]),open('feet.json','w'))
w=D.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=hexc('#9a86dc'); w.node_tree.nodes['Background'].inputs[1].default_value=.5
sc.render.engine='CYCLES'; sc.cycles.samples=SP; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.render.film_transparent=True
sc.render.resolution_x=900; sc.render.resolution_y=1350; sc.render.resolution_percentage=int(S*100)
sc.view_settings.view_transform='Standard'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
sc.render.threads_mode='FIXED'; sc.render.threads=3
import time; t0=time.time()
sc.render.filepath='//'; import os; P=os.path.abspath('.')
sc.render.filepath=P+'/beauty.png'; ('front' in sys.argv or 'passes' in sys.argv) or bpy.ops.render.render(write_still=True); print('beauty',time.time()-t0,flush=True)
if 'noclouds' not in sys.argv:
    body=[o for o in sc.objects if o.type in('MESH','CURVE')]
    for o in body: o.hide_render=True
    cm=D.materials.new('cum'); cm.use_nodes=True; t=cm.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=hexc('#fff4f2'); b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=0
    b.inputs['Subsurface Weight'].default_value=1; b.inputs['Subsurface Radius'].default_value=(1,.7,.8); b.inputs['Subsurface Scale'].default_value=.35; b.inputs['Emission Color'].default_value=hexc('#b48be0'); b.inputs['Emission Strength'].default_value=.16
    tx=D.textures.new('cl','CLOUDS'); tx.noise_scale=.55; tx.noise_depth=4
    def cum(x,y,z,w,h,seed):
        r=random.Random(seed); bm=bmesh.new()
        for i in range(34):
            q=r.gauss(0,.36); q=max(-1,min(1,q)); top=1-abs(q)**1.5; R=h*(.2+.32*top*r.uniform(.6,1)); zz=r.uniform(0,1)*h*top*.85
            bmesh.ops.create_icosphere(bm,subdivisions=2,radius=R,matrix=Matrix.Translation((q*w,r.uniform(-.35,.35)*h,zz)))
        o=link(bm,(x,y,z)); fin(o,cm); rm=o.modifiers.new('r','REMESH'); rm.mode='VOXEL'; rm.voxel_size=max(.045,h*.045); sm=o.modifiers.new('s','SMOOTH'); sm.iterations=5; sm.factor=.6
        dp=o.modifiers.new('d','DISPLACE'); dp.texture=tx; dp.strength=h*.26; dp.mid_level=.5; dp.texture_coords='GLOBAL'; o.modifiers.new('s2','SMOOTH').iterations=1; rm.use_smooth_shade=True; return o
    def shot(name,specs):
        os_=[cum(*q) for q in specs]; sc.cycles.samples=20; sc.render.filepath=P+'/'+name+'.png'; bpy.ops.render.render(write_still=True); [setattr(o,'hide_render',True) for o in os_]
    if 'front' not in sys.argv: shot('cl_far',[(-11,17,5.2,5.5,2.4,1),(11.5,17,6.6,5.5,2.6,2),(-9,20,9.6,3.2,1.2,3),(12,20,12.5,3.0,1.0,4),(1,22,3.0,7,2.2,14)])
    if 'front' not in sys.argv: shot('cl_mid',[(-6.8,6,-.4,3.4,2.5,5),(7.0,6,.2,3.6,2.8,6),(-3.2,9,-1.6,4,2.4,7),(3.6,9,-1.6,4,2.3,8)])
    shot('cl_front',[(-3.5,-5.0,-2.35,2.4,1.9,9),(3.5,-5.0,-2.3,2.4,2.0,10),(-.8,-5.4,-2.55,2.6,1.25,12),(1.3,-5.8,-2.6,2.4,1.15,13)])
    for o in body: o.hide_render=False
    if 'front' in sys.argv: raise SystemExit
    print('clouds',time.time()-t0,flush=True)
# line passes
def over(name,build):
    m=D.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); e=t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0],o.inputs[0]); build(t,e)
    bpy.context.view_layer.material_override=m
    sc.view_settings.view_transform='Raw'; sc.cycles.samples=1; sc.cycles.use_denoising=False; sc.cycles.filter_width=.01; sc.render.image_settings.color_depth='16'; sc.render.resolution_percentage=int(S*200)
    sc.render.filepath=P+'/'+name+'.png'; bpy.ops.render.render(write_still=True)
def nb(t,e):
    g=t.nodes.new('ShaderNodeNewGeometry'); v=t.nodes.new('ShaderNodeVectorMath'); v.operation='MULTIPLY_ADD'; v.inputs[1].default_value=(.5,.5,.5); v.inputs[2].default_value=(.5,.5,.5); t.links.new(g.outputs['Normal'],v.inputs[0]); t.links.new(v.outputs[0],e.inputs[0])
def ib(t,e):
    oi=t.nodes.new('ShaderNodeObjectInfo'); c=t.nodes.new('ShaderNodeCameraData'); m=t.nodes.new('ShaderNodeMapRange'); m.inputs[1].default_value=8; m.inputs[2].default_value=32; t.links.new(c.outputs['View Z Depth'],m.inputs[0]); k=t.nodes.new('ShaderNodeCombineXYZ'); t.links.new(oi.outputs['Random'],k.inputs[0]); t.links.new(m.outputs[0],k.inputs[1]); mm=t.nodes.new('ShaderNodeMath'); mm.operation='MULTIPLY'; mm.inputs[1].default_value=.1; t.links.new(oi.outputs['Object Index'],mm.inputs[0]); t.links.new(mm.outputs[0],k.inputs[2]); t.links.new(k.outputs[0],e.inputs[0])
over('normal',nb); over('ids',ib); print('all',time.time()-t0)
