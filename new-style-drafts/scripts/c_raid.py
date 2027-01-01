
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from stage import *
pct=int(sys.argv[1]); R="/home/user/element-arena/"; start(); random.seed(6)
def held(path,at,turn,tilt,scale):
    before=set(bpy.context.scene.objects); phone(path,10); new=[o for o in bpy.context.scene.objects if o not in before]; return group(at,turn,tilt,new,scale)

washed(0,(.20,.10,.10),.45)
figure("lumiwick",-.15,1.6,4.9,z=.5,glow=.6,puff=.7)
figure("wombolder-stomp",-5.6,-.6,1.9,glow=.45); figure("tidefin-point",-3.9,-1.3,1.9,glow=.45); figure("lumoth-wave",-2.35,-.5,1.8,glow=.45)
held(R+"app-store-screenshots/raw/iphone-medium/1-raid.png",(4.45,.1,1.7),-14,74,.46)
sky((.45,.22,.28),.6); sun((.3,.55,-.8),1.6,(1,.72,.5),4); point((0,1,1.5),300,(1,.45,.12),.5); area((-5,-8,6),(-3,0,1),5,420,(1,.82,.7)); area((6,-7,5),(4,0,1.5),4,120,(1,.85,.75))
halo(0,2.2,2.7,4.6,(1,.45,.12),.5)
words("SQUAD UP.\nBOSS DOWN.",-7.0,2.4,4.3,1.42,gap=.72,turn=5)
cam=camera((-.1,-13.5,3.3),(-.1,.6,2.55),34,(0,-.4,1.5),2.8)
backdrop(["hearthhollow-far","hearthhollow-mid"],(.24,.0,.79,1),1,cam)
render(sys.argv[2],pct=pct,samples=int(sys.argv[3]))
