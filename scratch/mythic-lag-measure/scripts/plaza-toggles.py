import sys
OFF='((globalThis as any).__off ?? {})'
def sub(path, old, new):
    s=open(path).read(); assert old in s, (path, old[:60]); open(path,'w').write(s.replace(old,new,1))
p='apps/client/src/plaza/plaza-scene.ts'
sub(p,"    if (move) {\n      // A pair steps toward each other","    if (%s.fighter) {\n    } else if (move) {\n      // A pair steps toward each other"%OFF)
c='apps/client/src/plaza/plaza-cosmetics.ts'
sub(c,"  if (art)\n    drawSkinFx(","  if (art && !%s.skinfx)\n    drawSkinFx("%OFF)
sub(c,"  for (const p of s.particles)\n    if (p.behind) drawAnyParticle(s.back, p, 1 - p.age / p.life);","  for (const p of s.particles)\n    if (p.behind && !%s.particles) drawAnyParticle(s.back, p, 1 - p.age / p.life);"%OFF)
sub(c,"  for (const p of s.particles)\n    if (!p.behind) drawAnyParticle(G, p, 1 - p.age / p.life);","  for (const p of s.particles)\n    if (!p.behind && !%s.particles) drawAnyParticle(G, p, 1 - p.age / p.life);"%OFF)
q='apps/client/src/plaza/plaza-pets.ts'
sub(q,"    const still = reduced || !rig,\n      fxLift = (lift * 100) / s;\n    if (this.fx) {","    const still = reduced || !rig,\n      fxLift = (lift * 100) / s;\n    const off = %s;\n    if (off.pet) return;\n    if (this.fx && !off.petGlow) {"%OFF)
sub(q,"      if (reduced) this.sprites.length = 0;","      if (reduced || off.petMythic) this.sprites.length = 0;")
sub(q,"    g.restore();\n    if (this.fx) {\n      g.save();\n      g.translate(this.x, this.y);\n      g.scale(s / 100, s / 100);\n      g.translate(-50, -92);\n      drawPetParticles(","    g.restore();\n    if (this.fx && !off.petParticles) {\n      g.save();\n      g.translate(this.x, this.y);\n      g.scale(s / 100, s / 100);\n      g.translate(-50, -92);\n      drawPetParticles(")
