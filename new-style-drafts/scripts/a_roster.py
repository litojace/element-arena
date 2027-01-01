
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from stage import *
pct=int(sys.argv[1]); R="/home/user/element-arena/"; start(); random.seed(5)
phone(R+"app-store-screenshots/raw/iphone-medium/4-roster.png",10)
sky((.72,.66,.95),.5)
rowB=["mossloth","halcyra","coilemur","duskveil","auralynx","shadopus","pangrove","sunbara"]
for k,n in enumerate(rowB): figure("r-"+n,-4.55+k*1.3,2.7+.25*abs(k-3.5)*-.3,1.72,z=.15 if n!="duskveil" else .35,glow=.45)
side=[("mystowl",-6.1,2.1),("glacelle",6.1,2.1),("astrabun",-7.65,1.4),("terradon",7.65,1.4),("lumoth",-6.15,0),("cindrake",6.15,0)]
for n,x,y in side: figure("r-"+n,x,y,1.72,z=.0 if n!="glacelle" else .2,glow=.45)
for n,x,y in(("voltkit",-7.45,-.9),("tidefin",-6.0,-2.15),("pyranda",6.0,-2.15),("wombolder",7.45,-.9)): figure("r-"+n,x,y,1.72,z=-.1,glow=.45)
words("18 FIGHTERS. 9 ELEMENTS.",0,3.8,3.0,1.6,align="CENTER",face=(.05,.012,.11),side=(1,.95,.98),glow=.3)
sun((.5,.45,-.8),1.25,(1,.9,.75),3); area((-7,-6,6),(0,0,1),5,200,(.85,.85,1))
def cloud(n): p=principled(n,(.95,.84,.97),.95); return p.outputs[0]
cm=mat("cloud",cloud)
for k in range(210):
    a=random.uniform(0,6.28); d=random.uniform(6.3,13); x,y=d*math.cos(a),d*math.sin(a)*.62+.3
    if abs(x)<5.4 and abs(y)<2.9: continue
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=random.uniform(.6,1.3),location=(x,y,-1.1)); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.scale=(1.3,1,.8); o.data.materials.append(cm)
for k in range(26):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=random.uniform(.5,1.0),location=(-6.5+k*.52,-3.9-random.random()*.9,-1.3)); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.scale=(1.3,1,.8); o.data.materials.append(cm)
cam=camera((0,-13.2,7.9),(0,.25,1.35),30,(0,-.3,1),3.6)
backdrop(["heights-dawn"],(.16,.0,.84,1),1,cam)
render(sys.argv[2],pct=pct,samples=int(sys.argv[3]))
