B='apps/client/src/'
def ed(f,*subs):
    s=open(B+f).read()
    for a,b,*n in subs:
        n=n[0] if n else 1
        assert s.count(a)==n,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('ultimate-fx/thunderstorm.ts',
('''/** Points round a billow: with Low's, its edge is within half a pixel. */
const roundness = (fx: Fx) => (fx.lavish ? 26 : 18);
''','''/** Points round a billow. */
const BILLOW = 26;
'''),
('points: roundness(fx),','points: roundness(fx, BILLOW),',2),
('import { floorEdge } from "./floor-edge";','import { roundness } from "../fx-bits/roundness";\nimport { floorEdge } from "./floor-edge";'))
ed('ultimate-fx/floor-edge.ts',
('import { SQ } from "./solids";','import { roundness } from "../fx-bits/roundness";\nimport { SQ } from "./solids";'),
('  fx.floorSolid\n    .lineStyle(width + 3','  const corners = roundness(fx, CORNERS);\n  fx.floorSolid\n    .lineStyle(width + 3'),
('r * 2 * SQ, CORNERS)','r * 2 * SQ, corners)',2))
s=open(B+'ultimate-fx/solids.ts').read()
a='.fillEllipse(x + w * 0.06, y + 1, w * k, w * 0.42 * k, w > 60 ? 40 : 18);'
assert s.count(a)==1
s=s.replace(a,'.fillEllipse(x + w * 0.06, y + 1, w * k, w * 0.42 * k, points);')
b='''  if (alpha <= 0 || w <= 0) return;
  for (const [k, share] of [
    [1.35, 0.16],'''
assert s.count(b)==1
s=s.replace(b,'''  if (alpha <= 0 || w <= 0) return;
  const points = roundness(fx, w > 60 ? 40 : 18);
  for (const [k, share] of [
    [1.35, 0.16],''')
i=s.index('import '); s=s[:i]+'import { roundness } from "../fx-bits/roundness";\n'+s[i:]
open(B+'ultimate-fx/solids.ts','w').write(s)
ed('ultimate-fx/breaking-wave.ts',
('import { WATER } from','import { roundness } from "../fx-bits/roundness";\nimport { WATER } from'),
('lipFoam(g, a, b, i, pose, alpha);','lipFoam(g, a, b, i, pose, alpha, round);'),
('    tones = STRIPS.map((tone) => tone(color));','    tones = STRIPS.map((tone) => tone(color)),\n    round = roundness(fx, HEAD);'),
('''  pose: WavePose,
  alpha: number,
) {
  const size =''','''  pose: WavePose,
  alpha: number,
  /** Points round each head. */
  round: number,
) {
  const size ='''),
('''  for (const h of heads)
    g.fillStyle(WATER.ink, alpha).fillCircle(h.x, h.y, h.r + 1.8);
  for (const h of heads)
    g.fillStyle(mixColour(WATER.foam, WATER.glass, 0.45), alpha).fillCircle(
      h.x,
      h.y,
      h.r,
    );
  for (const h of heads)
    g.fillStyle(WATER.white, alpha).fillCircle(
      h.x - h.r * 0.2,
      h.y - h.r * 0.25,
      h.r * 0.72,
    );''','''  const heap = (tone: number, off: number, grow: number, share = 1) => {
    g.fillStyle(tone, alpha);
    for (const h of heads) {
      const wide = (h.r * share + grow) * 2;
      g.fillEllipse(h.x - h.r * off, h.y - h.r * off * 1.25, wide, wide, round);
    }
  };
  heap(WATER.ink, 0, 1.8);
  heap(mixColour(WATER.foam, WATER.glass, 0.45), 0, 0);
  heap(WATER.white, 0.2, 0, 0.72);'''),
('/** The lip breaks into foam','/** Points round a head of foam. */\nconst HEAD = 20;\n/** The lip breaks into foam'))
ed('ultimate-fx/riptide-wave.ts',
('    ).fillEllipse(p.x, p.y, r * 2.2, r * 1.5, 10);','    ).fillEllipse(p.x, p.y, r * 2.2, r * 1.5, round);'),
('  const n = fx.lavish ? 96 : 40;','  const n = fx.lavish ? 96 : 30,\n    round = roundness(fx, 10);'),
('        14,\n','        round,\n'),
('    n = fx.lavish ? 24 : 12,\n','    n = fx.lavish ? 24 : 12,\n    round = roundness(fx, 14),\n'),
('import { WATER, crown }','import { roundness } from "../fx-bits/roundness";\nimport { WATER, crown }'))
ed('skill-fx/cindrake/heat-cracks.ts',
('        for (const p of bends) g.fillCircle(p.x, p.y, (across * wide) / 2);','''        if (fx.lavish || across * wide > UNROUNDED)
          for (const p of bends) g.fillCircle(p.x, p.y, (across * wide) / 2);'''),
('/** How the floor is cracked inside a reach. */','/** A seam no wider than this shows no notch at a bend on Low. */\nconst UNROUNDED = 5;\n\n/** How the floor is cracked inside a reach. */'))
ed('skill-fx/voltkit/static-glide.ts',
('  for (const [wide, tone, light] of [\n    [26, tones.body, 0.16],\n','  for (const [wide, tone, light] of [\n    // Its outer glow, not on Low.\n    ...(fx.lavish ? ([[26, tones.body, 0.16]] as const) : []),\n'),
('reach * 2 * SQ, 56);','reach * 2 * SQ, roundness(fx, 56));'))
W='skill-fx/mystowl/wing-cloak.ts'
ed(W,
('/** How many steps a shape is drawn in along its middle line. */','/** How many steps a shape is drawn in along its middle line (`roundness`). */'),
('function spineOf([root, bend, tip]: Curve): Spine {\n  const line = Array.from({ length: STEPS + 1 }','function spineOf([root, bend, tip]: Curve, steps: number): Spine {\n  const line = Array.from({ length: steps + 1 }'),
('along(i / STEPS),\n      v','along(i / steps),\n      v'),
('Math.min(STEPS, i + 1)','Math.min(steps, i + 1)'),
('  band.begin();\n','  const steps = spine.length - 1;\n  band.begin();\n'),
('wide(along(i / STEPS))','wide(along(i / steps))'),
('  alpha: number,\n) {\n  const wide: Profile','  alpha: number,\n  steps: number,\n) {\n  const wide: Profile'),
('spine = spineOf(curve);\n  g.fillStyle(MIND.ink','spine = spineOf(curve, steps);\n  g.fillStyle(MIND.ink'),
('function covert(g: G, curve: Curve, half: number, tone: number, alpha: number) {\n  const spine = spineOf(curve),','function covert(\n  g: G,\n  curve: Curve,\n  half: number,\n  tone: number,\n  alpha: number,\n  steps: number,\n) {\n  const spine = spineOf(curve, steps),'),
('function eyespot(g: G, at: Pt, r: number, color: number, alpha: number) {','function eyespot(\n  g: G,\n  at: Pt,\n  r: number,\n  color: number,\n  alpha: number,\n  round: number,\n) {'),
('      r * 2 * k,\n      20,\n','      r * 2 * k,\n      round,\n'),
('        mixColour(color, MIND.violet, 0.62 - 0.12 * i),\n        alpha,\n','        mixColour(color, MIND.violet, 0.62 - 0.12 * i),\n        alpha,\n        steps,\n'),
('          alpha * smoothstep(0.35, 0.8, shut),\n','          alpha * smoothstep(0.35, 0.8, shut),\n          steps,\n'),
('    eyespot(g, on(pt(30, -11), pt(12, 8)), 4.6 * clamp01(grown), color, alpha);','    const eye = on(pt(30, -11), pt(12, 8));\n    eyespot(g, eye, 4.6 * clamp01(grown), color, alpha, roundness(fx, 20));'),
('    breath = fx.reduced','    steps = roundness(fx, STEPS),\n    breath = fx.reduced'))
ed('ultimate-fx/moth-wings.ts',
('  light: number;\n  gold: number;\n}','''  light: number;
  gold: number;
  /** Without what is too fine to see on a small one: its veins, and the
   * rings of its eyespots. */
  plain?: boolean;
}
/** An eyespot's rings, outermost first: how wide, and in what colour. */
const eyeRings = (look: WingLook): [k: number, color: number][] =>
  look.plain
    ? [[1, look.ink]]
    : [
        [1, look.ink],
        [0.78, look.gold],
        [0.5, look.ink],
      ];'''),
('for (const k of [0.36, 0.72]) {','for (const k of look.plain ? [] : [0.36, 0.72]) {'),
('''      for (const [k, color] of [
        [1, look.ink],
        [0.78, look.gold],
        [0.5, look.ink],
      ] as const)
''','''      for (const [k, color] of eyeRings(look))
'''),
('''          tiny ? 10 : 32,
        );
''','''          tiny ? 10 : 32,
        );
      if (look.plain) continue;
'''))
ed('ultimate-fx/radiant-flare.ts',
('      Math.sin(tick / 55 + i * 2),\n      look,','      Math.sin(tick / 55 + i * 2),\n      small,'),
('    look = wingLook(z.color),\n','    look = wingLook(z.color),\n    small = { ...look, plain: !fx.lavish },\n'))
for f in('skill-fx/voltkit/static-glide.ts',W):
    s=open(B+f).read(); i=s.index('import ')
    s=s[:i]+'import { roundness } from "../../fx-bits/roundness";\n'+s[i:]; open(B+f,'w').write(s)
