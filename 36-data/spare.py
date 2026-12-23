# Loudest 50 ms of each take as played (its part's level is applied by gainFor from "db")
import re,subprocess,numpy as np
R='/home/user/element-arena/apps/client/src/sounds/'
G={'game/fight':['land'],'game/courts':['pond','rails','gust'],'game/cragmuff':['debris-hit'],'game/inkpurr':['lunge-hit','copy','pounce-hit'],'game/snoozaku':['ring','pop'],'game/twins':['chain-hit'],'skills/mossloth':['seed-snap'],'skills/wombolder':['rush-bump']}
for f,names in G.items():
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',R+f+'.m4a','-f','f32le','-ac','1','-ar','32000','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    ts=open(R+f+'.ts').read()
    for n in names:
        o=[]
        for i,at,l,db in re.findall(rf'"?{n}-(\d)"?: \{{ at: ([\d.]+), length: ([\d.]+), db: (-?[\d.]+)',ts):
            c=y[int(float(at)*32000):int((float(at)+float(l))*32000)]; w=1600
            e=np.convolve(c**2,np.ones(w)/w,'valid') if len(c)>w else np.array([(c**2).mean()])
            K=np.fft.rfft(c); h=np.fft.rfftfreq(len(c),1/32000); 
            o.append((i,round(10*np.log10(e.max()+1e-12)-float(db),1),round(10*np.log10((c**2).sum()/32000+1e-12)-float(db),1)))
        print(f,n,'take, loudest 50ms, energy (relative to its level):',o,'spread',round(max(x[1] for x in o)-min(x[1] for x in o),1),round(max(x[2] for x in o)-min(x[2] for x in o),1))
