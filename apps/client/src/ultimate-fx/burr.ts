import { mixColour } from "../animation/colour-cycle";
import { TAU, hash, type G } from "../fx-kits";
import { FIRE } from "../fire/tones";
import { hull } from "../skins/auras/solid";
import { rounded } from "./rounded";
import { SQ, type Pt } from "./solids";

/**
 * A roasting chestnut in its spiny burr, for Pyranda's ultimate: the burr
 * whole with fire in its seams, one quarter of its husk, and the glossy nut.
 * Light falls from the upper left. Tools only.
 */
const HUSK = {
  ink: 0x2b1408,
  shade: 0x5a3517,
  mid: 0x8f6126,
  lit: 0xd0a044,
  spine: 0xf0cf7a,
  lining: 0xf3dcae,
  liningShade: 0xc79a62,
};
const NUT = {
  ink: 0x2a1006,
  shade: 0x5d2611,
  mid: 0x96451c,
  lit: 0xd0762f,
  gloss: 0xffeccd,
  base: 0xe0bd8d,
};
const ASH = 0x4b4448;

/** The burr whole, turned by `turn`; `open` widens the fire in its seams. */
export function burr(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  open: number,
  alpha = 1,
) {
  const at = (a: number, d: number): Pt => ({
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d,
    }),
    spines = (count: number, from: number, long: number, shift: number) => {
      for (let i = 0; i < count; i++) {
        const a = turn + shift + (i / count) * TAU,
          tip = at(a + 0.08, r * (long + 0.12 * hash(i * 3.7 + shift))),
          one = at(a - 0.11, r * from),
          two = at(a + 0.11, r * from),
          // Those turned up to the light are pale.
          light = 0.5 - 0.5 * Math.sin(a + 0.75);
        g.lineStyle(3, HUSK.ink, alpha)
          .lineBetween(one.x, one.y, tip.x, tip.y)
          .lineBetween(two.x, two.y, tip.x, tip.y);
        g.fillStyle(mixColour(HUSK.mid, HUSK.spine, light), alpha).fillTriangle(
          one.x,
          one.y,
          two.x,
          two.y,
          tip.x,
          tip.y,
        );
      }
    };
  spines(22, 0.85, 1.34, 0);
  g.fillStyle(HUSK.ink, alpha).fillCircle(x, y, r + 1.8);
  g.fillStyle(HUSK.shade, alpha).fillCircle(x, y, r);
  g.fillStyle(HUSK.mid, alpha).fillCircle(x - r * 0.1, y - r * 0.12, r * 0.86);
  g.fillStyle(HUSK.lit, alpha).fillCircle(x - r * 0.28, y - r * 0.32, r * 0.48);
  // The four seams of the husk, with the fire showing through.
  for (const side of [0, Math.PI / 2]) {
    const a = turn + side,
      bend = 0.34,
      pts = Array.from({ length: 9 }, (_, i) => {
        const u = (i / 8) * 2 - 1,
          off = bend * r * (1 - u * u);
        return {
          x: x + Math.cos(a) * u * r * 0.96 - Math.sin(a) * off,
          y: y + Math.sin(a) * u * r * 0.96 + Math.cos(a) * off,
        };
      });
    for (const [width, tone] of [
      [0.2, HUSK.ink],
      [0.13, FIRE.body],
      [0.07, FIRE.pale],
    ])
      g.lineStyle(r * width * (0.7 + 1.5 * open), tone, alpha).strokePoints(
        pts,
        false,
      );
  }
  spines(9, 0.36, 0.78, 0.3);
}

/**
 * One quarter of the husk, its foot at (x, y), lying toward `angle` on the
 * floor and raised by `tilt`: spiny outside, pale inside. `ash` burns it.
 */
export function huskQuarter(
  g: G,
  x: number,
  y: number,
  long: number,
  angle: number,
  tilt: number,
  ash: number,
  alpha: number,
) {
  if (alpha <= 0 || long < 2) return;
  const flat = Math.cos(tilt),
    along: Pt = {
      x: Math.cos(angle) * long * flat,
      y: Math.sin(angle) * long * flat * SQ - Math.sin(tilt) * long,
    },
    half = long * 0.4,
    side: Pt = { x: -Math.sin(angle) * half, y: Math.cos(angle) * half * SQ },
    at = (u: number, v: number): Pt => ({
      x: x + along.x * u + side.x * v,
      y: y + along.y * u + side.y * v,
    }),
    burnt = (tone: number) => mixColour(tone, ASH, ash),
    rim = [
      at(0, -0.25),
      at(0.24, -0.86),
      at(0.62, -0.84),
      at(1, 0),
      at(0.62, 0.84),
      at(0.24, 0.86),
      at(0, 0.25),
    ],
    shell = rounded(rim, 2);
  // It is a bowl: raised, it shows its round back past its rim, so it never
  // thins to a line as it turns over.
  const middle = at(0.5, 0),
    raised = Math.sin(tilt),
    deep = 0.3 * long * raised,
    bulge = (k: number, out: number): Pt[] =>
      rim.map((p) => ({
        x: middle.x + (p.x - middle.x) * k + Math.cos(angle) * raised * out,
        y:
          middle.y +
          (p.y - middle.y) * k +
          (Math.sin(angle) * raised * SQ + flat) * out,
      })),
    away = along.x * side.y <= along.y * side.x,
    spines = (from: Pt[], count: number, long: number) => {
      for (let i = 0; i < count; i++) {
        const p = from[Math.floor(((i + 0.5) / count) * from.length)],
          dx = p.x - middle.x,
          dy = p.y - middle.y,
          d = Math.hypot(dx, dy) || 1,
          out = long * (1 + 0.5 * hash(i * 2.1)),
          tip = { x: p.x + (dx / d) * out, y: p.y + (dy / d) * out };
        g.lineStyle(4, HUSK.ink, alpha).lineBetween(p.x, p.y, tip.x, tip.y);
        g.lineStyle(1.8, burnt(HUSK.spine), alpha).lineBetween(
          p.x,
          p.y,
          tip.x,
          tip.y,
        );
      }
    },
    itsBack = () => {
      const outline = rounded(
        hull([...rim, ...bulge(0.86, deep * 0.6), ...bulge(0.5, deep)]),
        2,
      );
      g.lineStyle(4.4, HUSK.ink, alpha).strokePoints(outline, true, true);
      g.fillStyle(burnt(HUSK.shade), alpha).fillPoints(outline, true);
      if (raised < 0.3) return;
      const lit = rounded(
        hull([...bulge(0.7, deep * 0.35), ...bulge(0.4, deep * 0.8)]),
        2,
      );
      g.fillStyle(burnt(HUSK.mid), alpha).fillPoints(lit, true);
      spines(bulge(0.6, deep * 0.8), 5, 5);
    };
  // Its back to us, it hides its rim and its pale lining.
  if (away) {
    spines(shell, 13, 6);
    itsBack();
    return;
  }
  itsBack();
  spines(shell, 13, 6);
  g.lineStyle(4.4, HUSK.ink, alpha).strokePoints(shell, true, true);
  g.fillStyle(burnt(HUSK.mid), alpha).fillPoints(shell, true);
  const inner = (k: number, shift: number) =>
    rounded(
      rim.map((p) => {
        const c = at(0.5, 0);
        return { x: c.x + (p.x - c.x) * k, y: c.y + (p.y - c.y) * k + shift };
      }),
      2,
    );
  g.fillStyle(burnt(HUSK.liningShade), alpha).fillPoints(inner(0.78, 0), true);
  g.fillStyle(burnt(HUSK.lining), alpha).fillPoints(inner(0.6, 1.6), true);
}

const SHAPE: [number, number][] = [
  [0, -1.32],
  [0.32, -0.98],
  [0.98, -0.42],
  [1.06, 0.32],
  [0.62, 0.84],
  [-0.62, 0.84],
  [-1.06, 0.32],
  [-0.98, -0.42],
  [-0.32, -0.98],
];
/** The roasted nut: pointed, glossy, pale where it sat in its burr. */
export function roastedNut(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  const c = Math.cos(turn),
    s = Math.sin(turn),
    at = ([u, v]: [number, number]): Pt => ({
      x: x + (u * c - v * s) * r,
      y: y + (u * s + v * c) * r,
    }),
    shell = rounded(SHAPE.map(at), 2);
  g.lineStyle(4.4, NUT.ink, alpha).strokePoints(shell, true, true);
  g.fillStyle(NUT.shade, alpha).fillPoints(shell, true);
  // Its colour turns with the light, not with the nut.
  g.fillStyle(NUT.mid, alpha).fillCircle(x - r * 0.12, y - r * 0.1, r * 0.78);
  g.fillStyle(NUT.lit, alpha).fillCircle(x - r * 0.26, y - r * 0.22, r * 0.48);
  g.fillStyle(NUT.base, alpha).fillPoints(
    rounded(
      (
        [
          [-0.72, 0.52],
          [0.72, 0.52],
          [0.56, 0.84],
          [-0.56, 0.84],
        ] as [number, number][]
      ).map(at),
      1,
    ),
    true,
  );
  g.fillStyle(NUT.gloss, 0.95 * alpha).fillEllipse(
    x - r * 0.38,
    y - r * 0.42,
    r * 0.42,
    r * 0.26,
    10,
  );
}
