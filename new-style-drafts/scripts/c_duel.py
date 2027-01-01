
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from stage import *
pct=int(sys.argv[1]); R="/home/user/element-arena/"; start(); random.seed(6)
def held(path,at,turn,tilt,scale):
    before=set(bpy.context.scene.objects); phone(path,10); new=[o for o in bpy.context.scene.objects if o not in before]; return group(at,turn,tilt,new,scale)

washed(0,(.12,.10,.28),.45)
figure("cindrake-reach",-4.3,-.6,3.3,z=.1,glow=.5,turn=6); figure("glacelle-guard",4.3,-.6,3.3,z=.25,glow=.5,turn=-6)
held(R+"app-store-screenshots/raw/iphone-medium/3-duel.png",(0,.1,1.5),0,76,.53)
sky((.22,.18,.5),.6); sun((.25,.5,-.9),1.3,(.9,.9,1),4); area((-7,1,4),(-1,0,1),3,800,(1,.34,.08)); area((7,1,4),(1,0,1),3,700,(.25,.6,1)); area((0,-8,6),(0,0,1),6,320)
halo(-4.4,.8,1.8,3.4,(1,.3,.06),.6); halo(4.4,.8,1.9,3.4,(.2,.55,1),.6)
words("1V1 ME, BESTIE",.0,2.4,4.05,1.7,align="CENTER")
cam=camera((0,-13.5,3.3),(0,.6,2.55),34,(0,-.4,1.5),2.8)
backdrop(["gardens-yard-far","gardens-yard"],(.03,.0,.58,1),1,cam,1.15)
render(sys.argv[2],pct=pct,samples=int(sys.argv[3]))
