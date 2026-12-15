OFF='((globalThis as any).__off ?? {})'
def sub(path, old, new, must=True):
    s=open(path).read()
    if old not in s:
        if must: raise SystemExit(f'MISSING in {path}: {old[:70]!r}')
        print('skip', path, old[:40]); return
    open(path,'w').write(s.replace(old,new,1))
r='apps/client/src/animation/rig.ts'
sub(r,"    this.syncGlow(now, pose.ambient !== false, reduced);","    if (%s.fighter) for (const image of this.images.values()) image.setVisible(false);\n    this.syncGlow(now, pose.ambient !== false && !%s.lume, reduced);"%(OFF,OFF))
sub(r,"    if (art) {\n      const top = at(\"head\", 100, 55);","    if (art && !%s.skinfx) {\n      const top = at(\"head\", 100, 55);"%OFF)
sub(r,"      drawAnyParticle(p.behind ? this.under : g, p, fade);","      if (!%s.particles) drawAnyParticle(p.behind ? this.under : g, p, fade);"%OFF, must=False)
g='apps/client/src/skins/goldmend-fx.ts'
sub(g,"  if (alpha <= 0.01) return;\n  // Every size in it follows HALO_SCALE: one scale for the whole.","  if (alpha <= 0.01 || %s.halo) return;\n  // Every size in it follows HALO_SCALE: one scale for the whole."%OFF)
sub(g,"function haloTurning(f: HaloFrame, color: number, hot: number) {\n","function haloTurning(f: HaloFrame, color: number, hot: number) {\n  if (%s.haloOrn) return;\n"%OFF)
sub(g,"function haloLight(f: HaloFrame, color: number) {\n","function haloLight(f: HaloFrame, color: number) {\n  if (%s.haloLight) return;\n"%OFF)
sub(g,"function haloBands(f: HaloFrame, color: number, hot: number) {\n","function haloBands(f: HaloFrame, color: number, hot: number) {\n  if (%s.haloRings) return;\n"%OFF)
sub(g,"  if (ctx.ambient && ctx.chance(stage >= 3 ? 6 : 4, ctx.dt))","  if (!%s.motes && ctx.ambient && ctx.chance(stage >= 3 ? 6 : 4, ctx.dt))"%OFF)
sub(g,"  if (stage >= 2) {\n    // A ring of gold on the floor","  if (stage >= 2 && !%s.gring) {\n    // A ring of gold on the floor"%OFF)
b='apps/client/src/skins/ring-bake.ts'
sub(b,"export const ringPicturesOn = () => picturesOn;","export const ringPicturesOn = () => picturesOn && !%s.noRingPics;"%OFF)
p='apps/client/src/pets/lobby-pet-rig.ts'
sub(p,"    if (!g || !canvas || !skin) return;\n    const c = g;","    if (!g || !canvas || !skin) return;\n    const c = g;\n    const off = %s;\n    if (off.pet) { if (!(c as any).__cleared) { (c as any).__cleared = 1; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); } return; }\n    (c as any).__cleared = 0;"%OFF)
sub(p,"    drawPetGlow(c, skin, fx, clock, !live, lift);","    if (!off.petGlow) drawPetGlow(c, skin, fx, clock, !live, lift);")
sub(p,"        sprites,\n      );\n      drawWithMythic(","        sprites,\n      );\n      if (off.petMythic) sprites.length = 0;\n      drawWithMythic(")
sub(p,"    // ...and its particles round it, in front.\n    drawPetParticles(","    // ...and its particles round it, in front.\n    if (!off.petParticles) drawPetParticles(")
print('ok')
