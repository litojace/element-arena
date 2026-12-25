"""ultsync.py <champion>...: each hit's sound against the picture: when the pixels round the fighter hit first jump, and when the hit's clip starts (timing.json, whole seconds of the match)"""
import json,subprocess,sys
import numpy as np
S='/tmp/claude-0/s/994232672153/scratchpad/ult/'; W,H=760,720
for c in sys.argv[1:]:
    D=S+c+'/'; d=json.load(open(D+'dump.json')); k=d['skills'][0]; cam=json.load(open(D+'phone-60fps-camera.json')); clips=json.load(open(D+'timing.json'))['clips']
    F=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',D+'phone-60fps.mp4','-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W,3).astype(np.int16); w0=round(k['from']*60); seen=set(); out=[]
    for i,s in enumerate(d['snaps']):
        for e in s['events']:
            if e['id'] in seen: continue
            seen.add(e['id'])
            if e['kind']!='hit' or i/30<k['pressed']: continue
            f=round(i*2)-w0
            if f>=len(F)-10: continue
            v=cam[min(f+w0,len(cam)-1)]; x=int((e['x']-v[0])/v[2]*W); y=int((e['y']-v[1])/v[3]*H); z=W/v[2]
            box=slice(max(0,int(y-60*z)),int(y+25*z)),slice(max(0,int(x-40*z)),int(x+40*z))
            j=[int((np.abs(F[q][box]-F[q-1][box]).max(2)>60).sum()) for q in range(max(1,f-4),f+8)]
            pic=(max(1,f-4)+int(np.argmax(j))+w0)/60; near=min(clips,key=lambda q:abs(q['at']-i/30)); out.append((round(i/30-k['from'],2),round((near['at']+near['delayMs']/1000-pic)*1000)))
    print(c,'hit at s, sound minus picture ms:',out)
