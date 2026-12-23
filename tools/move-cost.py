"""move-cost.py A.json [B.json]: each move's cost a frame over its own frames (those that draw at least 60 vertices more than the scene alone): ms mean, 95th and worst; vertices; screens covered."""
import json,sys
F=[json.load(open(f)) for f in sys.argv[1:]]; SCREEN=844*2*390*2
def row(fr):
    on=[x for x in fr if x['vertices']>60]
    if not on: return (0,)*7
    ms=sorted(x['ms'] for x in on); m=lambda k:sum(x[k] for x in on)/len(on)
    return len(on),sum(ms)/len(ms),ms[int(.95*(len(ms)-1))],ms[-1],m('vertices'),max(x['vertices'] for x in on),m('pixels')/SCREEN
print(f"{'':18}{'frames':>6}{'mean':>7}{'p95':>7}{'worst':>7}{'verts':>8}{'most':>8}{'screens':>8}")
for k in F[-1]:
    for i,f in enumerate(F):
        r=row(f[k]) if k in f else (0,)*7; print(f"{k if not i else '':16}{'AB'[i]:2}{r[0]:6}{r[1]:7.2f}{r[2]:7.2f}{r[3]:7.2f}{r[4]:8.0f}{r[5]:8}{r[6]:8.3f}")
