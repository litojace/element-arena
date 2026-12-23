"""Each spare take against its part's other takes, as played, through a phone's range
(skill_sheet.phone_db, the measure the game's levels are set by)."""
import re,subprocess,sys,numpy as np
sys.path.insert(0,'/home/user/element-arena/scripts/sounds')
import skill_sheet as K
R='/home/user/element-arena/apps/client/src/sounds/'
exec(re.search(r'^G=.*$',open('/tmp/claude-0/s/942005895929/scratchpad/spare.py').read(),re.M).group(0))
for f,names in G.items():
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',R+f+'.m4a','-f','f32le','-ac','1','-ar',str(K.SR),'-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    ts=open(R+f+'.ts').read()
    for n in names:
        o=[float(K.phone_db(y[int(float(a)*K.SR):int((float(a)+float(l))*K.SR)])-float(d)) for a,l,d in re.findall(rf'"?{n}-\d"?: \{{ at: ([\d.]+), length: ([\d.]+), db: (-?[\d.]+)',ts)]
        print(f'{f} {n}: takes {[round(v,2) for v in o]}, apart {max(o)-min(o):.2f} dB')
