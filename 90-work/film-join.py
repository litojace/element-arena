"""film-join.py <gain dB>: film/clips -> film/whole/chapter-3-<lang>.mp4, every comic in reading order, one gain for all (its peaks held under -1 dB)."""
import subprocess as sp,sys,os
S='/tmp/claude-0/s/273782550769/scratchpad/film'
O='opening row gardener maze wick wick-lit teahouse workshop back-on hint roof gate gate-held yard shadow boat yawn'.split()
gain=float(sys.argv[1]); os.makedirs(S+'/whole',exist_ok=True)
for l in ('vi','en'):
    fs=[f'{S}/clips/ch3.{c}-{l}-844x390.mp4' for c in O]; f=''
    t=0
    for i,p in enumerate(fs):
        d=float(sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=duration','-of','csv=p=0',p]))
        print(l,O[i],f'{int(t//60)}:{t%60:04.1f}'); t+=d+.4
        # half a breath of black between comics; the sound as long as its pictures
        f+=f'[{i}:v]tpad=stop_duration=0.4:stop_mode=add,setsar=1,fps=30[v{i}];[{i}:a]aresample=48000,apad,atrim=0:{d+.4}[a{i}];'
    f+=''.join(f'[v{i}][a{i}]' for i in range(len(fs)))+f'concat=n={len(fs)}:v=1:a=1[v][m];[m]volume={gain}dB,alimiter=limit=0.89:level=0[a]'
    cmd=['ffmpeg','-y','-v','error']
    for p in fs: cmd+=['-i',p]
    sp.check_call(cmd+['-filter_complex',f,'-map','[v]','-map','[a]','-c:v','libx264','-crf','24','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',f'{S}/whole/chapter-3-{l}.mp4'])
