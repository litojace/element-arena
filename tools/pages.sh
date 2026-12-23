cd /home/user/element-arena; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
S=/tmp/claude-0/s/602880262297/scratchpad; mkdir -p $S/pages; for c in ${1//,/ }; do rm -f $S/pages/$c-*; done
COMIC=$1 npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-pages.spec.ts --trace off --workers=2 --reporter=line 2>&1 | sed 's/\x1b\[[0-9;]*[A-Za-z]//g' | grep -vE "redirector|^\s*$|^\[" | tail -${2:-12}
for c in ${1//,/ }; do python3 - "$c" <<'P'
import sys,glob
from PIL import Image,ImageDraw
S='/tmp/claude-0/s/602880262297/scratchpad/'; c=sys.argv[1]
for n in ('667x375','844x390'):
    f=sorted(glob.glob(f'{S}pages/{c}-*-{n}.png'))
    if not f: continue
    ims=[Image.open(x).convert('RGB') for x in f]; w=940; ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]
    h=ims[0].height; cols=2
    for part in range(0,len(ims),6):
        g=ims[part:part+6]; o=Image.new('RGB',(cols*w,((len(g)+1)//2)*h))
        for k,i in enumerate(g): o.paste(i,((k%2)*w,(k//2)*h))
        o.save(f'{S}pages/sheet-{c}-{n}-{part//6}.jpg',quality=88)
P
done; ls $S/pages | grep sheet
