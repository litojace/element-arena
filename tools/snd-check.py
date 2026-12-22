import json,subprocess,sys,glob,array,math,os
for f in sorted(glob.glob('*.mp4')):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','s16le','-'],capture_output=True).stdout
    a=array.array('h');a.frombytes(raw)
    n=480 # 10 ms
    r=[max(abs(v) for v in a[i:i+n])/32768 for i in range(0,len(a)-n,n)]
    db=lambda x:20*math.log10(max(x,1e-5))
    heard=json.load(open(f[:-4]+'-sounds.json'))
    print('==',f,'%.1fs'%(len(a)/48000),'peak %.1f'%db(max(r)))
    for h in heard:
        i=h['at']//10
        w=r[max(0,i-3):i+30]; pre=max(r[max(0,i-8):max(1,i-2)] or [0])
        w2=r[i:i+200]
        print('  %6.2f %-22s v%.2f p%.2f %s before %.0f first300 %.0f max2s %.0f'%(h['at']/1000,h['sound'],h['volume'],h['pitch'],'cut%.1f'%h['cut'] if h.get('cut') else '',db(pre),db(max(w or [0])),db(max(w2 or [0]))))
