import sys,time,numpy as np,cv2; sys.path.insert(0,'/tmp/claude-0/s/428528258689/scratchpad')
from fill import fill
S='/tmp/claude-0/s/428528258689/scratchpad/'; R='/home/user/element-arena/apps/client/src/art/'
def run(name,src,polys,sc,off,box):
    im=cv2.imread(R+src); m=np.zeros(im.shape[:2],'uint8')
    for p in polys: cv2.fillPoly(m,[(np.array(p)/sc+off).astype(int)],1)
    if name=='em': m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(35,35)))
    x0,y0,x1,y1=box; t=time.time(); c=im[y0:y1,x0:x1]; mm=m[y0:y1,x0:x1].astype(bool)
    out=fill(c,mm,np.ones(mm.shape,bool)); f=cv2.GaussianBlur(cv2.dilate(mm.astype(np.float32),np.ones((3,3))),(0,0),1.2)[...,None]
    im[y0:y1,x0:x1]=(out[:c.shape[0],:c.shape[1]]*f+c*(1-f)).astype('uint8'); cv2.imwrite(S+f'cut/plate-{name}.png',im); print(name,mm.sum(),round(time.time()-t,1),'s')
which=sys.argv[1]
if which=='au': run('au','loading-art/startup-art-rest-aurora.webp',[
 [(215,935),(195,900),(240,760),(215,680),(170,600),(160,480),(200,390),(155,270),(200,135),(280,160),(340,140),(415,90),(450,130),(600,155),(560,340),(640,380),(640,330),(645,170),(700,95),(720,190),(880,350),(960,190),(975,100),(1060,155),(1040,220),(1120,420),(1215,600),(1225,720),(1150,850),(1130,935),(560,945),(380,950)]],2,(100,200),(0,120,1100,800))
else: run('em','raid-splash/emberwing-lower.webp',[
 [(445,380),(480,300),(600,220),(735,195),(735,110),(830,50),(860,100),(840,200),(980,280),(1060,420),(1040,560),(995,640),(1050,640),(1130,760),(1290,690),(1370,790),(1300,840),(1200,760),(1090,810),(985,690),(960,810),(760,850),(760,900),(700,1010),(560,1020),(510,960),(560,900),(690,850),(510,790),(505,650),(300,680),(200,590),(200,530),(30,480),(60,440),(180,430),(270,570),(400,565),(490,570)]],1.5,(180,40),(60,0,1300,860))
