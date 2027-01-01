import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from stage import *
pct=int(sys.argv[1]); R="/home/user/element-arena/"; P=R+"apps/client/src/story/comic/scenery/painted/"; start(); random.seed(7)
raised(R+"app-store-screenshots/raw/iphone-medium/3-duel.png",68,.76,y=-1.9,z=-.2)
sky((.30,.24,.42),.6); fade_floor("ground",(.10,.07,.16),(.42,.25,.40),7,13)
ice=solid("ice",(.55,.85,1),.12,trans=.55,ior=1.3,emit=(.12,.4,1),strength=.18,coat=.5); lava=solid("lava",(1,.3,.05),.5,emit=(1,.24,.03),strength=1.5); stone=rocky("stone",(.07,.025,.025),(.42,.17,.12))
for k in range(30):
    x=random.uniform(1.2,8.5); y=random.uniform(2.6,5.5) if x<5.6 else random.uniform(-3.4,5); crystal(x,y,random.uniform(.7,2.6)*(1 if y>2 else .55),random.uniform(.16,.42),ice,(random.uniform(-16,16),random.uniform(-4,24)),-.4)
for k in range(0): crystal(random.uniform(3.4,5),random.uniform(-.2,2),random.uniform(.35,1.1),random.uniform(.08,.18),ice,(random.uniform(-16,16),random.uniform(-4,24)))
for k in range(36):
    x=-random.uniform(1.2,9); y=random.uniform(2.6,6) if x>-5.7 else random.uniform(-3.6,6); boulder(x,y,-.35,random.uniform(.25,.85),stone,k)
[inked(o,.03) for o in list(bpy.context.scene.objects) if o.name.startswith('cr')]
for k in range(60): spark(-random.uniform(.5,7),random.uniform(-2,5),random.uniform(.2,5),random.choice([.012,.02,.03]),lava)
snow=solid("snow",(1,1,1),.5,emit=(.8,.93,1),strength=2)
for k in range(60): spark(random.uniform(.5,7),random.uniform(-2,5),random.uniform(.2,5),random.choice([.012,.02,.03]),snow)
standing("cindrake-reach",-5.35,-2.3,3.3,glow=.45,turn=6); contact(5.35,-2.3,.8,dark=.5); figure("glacelle-guard",5.35,-2.3,3.3,z=-.12,glow=.48,turn=-6)
words("1V1 ME, BESTIE",0,2.6,3.4,1.75,align="CENTER",depth=.05,glow=.5)
sun((.25,.5,-.9),1.5,(1,.95,.9),4); area((-7,2,5),(-1,0,1),3,900,(1,.34,.08)); area((7,2,5),(1,0,1),3,800,(.25,.6,1)); area((0,-8,6),(0,0,1),6,380)
halo(-4.5,2.6,1.6,4,(1,.3,.06),.5); [point((x,y,.3),150,(1,.32,.05),.3) for x,y in((-6.6,2.6),(-5,3.6),(-7.2,.3),(-3,3.9))]; halo(4.5,2.6,1.6,4,(.2,.55,1),.5)
cam=camera((0,-14.6,5.9),(0,-.9,1.62),33,(0,-2,1),4)
face_us(cam)
backdrop(["gardens-yard-far"],(.32,0,1,.5),.47,cam)
render(sys.argv[2],pct=pct,samples=int(sys.argv[3]))
