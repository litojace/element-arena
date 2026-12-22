# whole.py prefix…: films with a missing, empty or cut frame
import sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
END=b'IEND\xaeB`\x82'
bad={}
for d in sorted(Path('.').iterdir()):
    if d.is_dir() and d.name.split('-')[0] in sys.argv[1:]:
        F=sorted((d/'frames').glob('*.png')) if (d/'frames').exists() else []
        def ok(f):
            with open(f,'rb') as h:
                h.seek(0,2)
                if h.tell()<1000: return False
                h.seek(-8,2); return h.read()==END
        n=[f.name for f in F if not ok(f)]
        if n or len(F)!=108: bad[d.name]=(len(F),len(n))
print('not whole:',bad)
