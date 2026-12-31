import sys, os, json, time
sys.path.insert(0,"/home/user/element-arena/scripts/welcome-blender")
import comickit, bpy, kit, model, numpy as np
from dataclasses import replace
from heights_hours import SUNRISE
from panel_camera import WIDE
from measure import DeckCamera
import fog, fog_sea
scale=float(sys.argv[1]); spp=int(sys.argv[2]); seed=int(sys.argv[3]); calm=float(sys.argv[4]); name=sys.argv[5]
way=tuple(float(v) for v in sys.argv[6].split(","))
eye=float(sys.argv[7]); tall=float(sys.argv[8])
LOOP,OVER=3600,700
cam=DeckCamera(eye=eye)
win=(WIDE/2-(LOOP+OVER)/2, WIDE/2+(LOOP+OVER)/2, 404, 820)
t=time.time(); kit.start()
fog_sea.lay(replace(cam,focal=cam.focal*WIDE/(LOOP+OVER)/1.04), seed=seed, calm=calm, room=replace(fog_sea.OPEN,tall=tall))
replace(SUNRISE,sun=(way,*SUNRISE.sun[1:])).light()
cam.set_up(win,scale); model.engine(spp); fog.alone()
stem=f"/tmp/claude-0/s/058019329073/scratchpad/seawork/{name}"
np.save(stem+"-fog.npy",model.shot(stem+"-tmp","RGBA").astype(np.float16))
json.dump(dict(window=win,scale=scale,eye=eye),open(stem+"-meta.json","w")); print(name,round(time.time()-t),"s")
