# Bring the real rasterize-once module into a measuring worktree, with scratch-only hooks:
#  __rasters (to draw from the SVG again: the "svg" variant), __freeze (hold the stage's clock).
import sys, shutil, re
wt=sys.argv[1]
main='/home/user/element-arena'
shutil.copy(f'{main}/apps/client/src/animation/rig-raster.ts', f'{wt}/apps/client/src/animation/rig-raster.ts')
p=f'{wt}/apps/client/src/animation/rig-raster.ts'
s=open(p).read()
old="    parts.set(key, part);\n    paint(part);\n"
new="    parts.set(key, part);\n    ((globalThis as any).__rasters ??= []).push({ source, svg, get canvas() { return part.pixels; } });\n    paint(part);\n"
assert old in s; s=s.replace(old,new,1)
# keep the "svg" variant sticky across the async hand-over
old="    part.pixels = source.image = bitmap;\n"
new="    part.pixels = bitmap;\n    source.image = ((globalThis as any).__off ?? {}).svg ? svg : bitmap;\n"
assert old in s; s=s.replace(old,new,1)
open(p,'w').write(s)
p=f'{wt}/apps/client/src/shop-preview.ts'
s=open(p).read()
if 'keepRigPartsAsPixels' not in s:
    old='import { loadRigTextures, setRigTextureScale } from "./animation/rig-textures";\n'
    assert old in s; s=s.replace(old, old+'import { keepRigPartsAsPixels } from "./animation/rig-raster";\n',1)
    old="      scene = this;\n      this.floor = this.add.graphics().setDepth(0);"
    assert old in s; s=s.replace(old,"      scene = this;\n      keepRigPartsAsPixels(this);\n      this.floor = this.add.graphics().setDepth(0);",1)
if '__freeze' not in s:
    old="      clock += paused ? 0 : previewFrameTime(delta, woke);\n"
    assert old in s
    s=s.replace(old, old+"      if ((globalThis as any).__freeze != null) clock = (globalThis as any).__freeze;\n      (globalThis as any).__clock = clock;\n",1)
open(p,'w').write(s)
# drop the earlier prototype from rig-textures.ts if present
p=f'{wt}/apps/client/src/animation/rig-textures.ts'
s=open(p).read()
i=s.find("      // PROTOTYPE:")
if i>=0:
    j=s.find("        });\n", i)+len("        });\n")
    s=s[:i]+s[j:]
    open(p,'w').write(s)
print('applied to', wt)
