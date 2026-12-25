import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, hash, mix, span } from "../fx-timing";
import { aboveFloor, belowTop, faded } from "../signature/pens";
import {
  contactShadow,
  cutStar,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { MythicScene } from "./scene";
import type { VoidTone } from "./void-tone";

/** Black steel, lit from the upper left. */
const STEEL = { ink: 0x07070d, base: 0x3a4159, lit: 0x8c97b8, shade: 0x1f2436 };
const STONE = { ink: 0x0e0d16, base: 0x4d4a61, lit: 0x7f7b99, shade: 0x2e2b3e };
/** How long the sword is, tip to pommel. */
const LONG = 104;

type Place = (u: number, v: number) => Pt;
/** A sword's own space: its tip at `tip`, `turn` from upright, `v` up it. */
export const swordAt =
  (s: Stage, tip: Pt, turn: number): Place =>
  (u, v) =>
    s.at({
      x: tip.x + u * Math.cos(turn) + v * Math.sin(turn),
      y: tip.y + u * Math.sin(turn) - v * Math.cos(turn),
    });

type Half = [number, number][];
/** The guard, by the knight's own crest: half of it, mirrored. */
function guard(kind: VoidTone["crest"]): Half {
  switch (kind) {
    case "flames":
      return [
        [0, 62],
        [10, 60],
        [17, 64],
        [23, 60],
        [29, 70],
        [21, 69],
        [24, 80],
        [15, 72],
        [12, 78],
        [8, 71],
        [0, 72],
      ];
    case "fins":
      return [
        [0, 61],
        [12, 58],
        [25, 49],
        [21, 60],
        [29, 62],
        [20, 67],
        [23, 75],
        [11, 71],
        [0, 72],
      ];
    case "bolts":
      return [
        [0, 61],
        [13, 63],
        [11, 57],
        [25, 62],
        [22, 56],
        [32, 66],
        [18, 68],
        [20, 74],
        [8, 71],
        [0, 72],
      ];
    case "ice":
    case "crystals":
      return [
        [0, 60],
        [9, 57],
        [15, 62],
        [24, 54],
        [27, 66],
        [20, 68],
        [22, 78],
        [12, 71],
        [0, 73],
      ];
    case "eclipse":
      return [
        [0, 61],
        [10, 57],
        [19, 58],
        [26, 65],
        [28, 76],
        [22, 68],
        [12, 66],
        [0, 72],
      ];
    case "iron":
      return [
        [0, 58],
        [24, 58],
        [28, 62],
        [28, 70],
        [24, 74],
        [0, 74],
      ];
    default:
      return [
        [0, 52],
        [6, 55],
        [14, 52],
        [24, 60],
        [31, 76],
        [20, 68],
        [9, 71],
        [0, 72],
      ];
  }
}

/** The greatsword: a broad black blade, its runes lit `lit` of the way up. */
export function sword(
  g: G,
  s: Stage,
  at: Place,
  tone: VoidTone,
  lit: number,
  t: number,
  plain: boolean,
) {
  const line = 1.7 * s.u,
    pts = (l: Half) => l.map(([u, v]) => at(u, v)),
    both = (l: Half) =>
      pts([...l, ...[...l].reverse().map(([u, v]): Half[number] => [-u, v])]);
  // A breath of its light, so black steel reads on a dark floor.
  g.lineStyle(7 * s.u, tone.rune, 0.32).strokePoints(
    both([
      [0, 0],
      [10, 14],
      [9, 58],
    ]),
    true,
    true,
  );
  // The blade.
  solidShape(
    g,
    both([
      [0, 0],
      [10, 14],
      [8, 30],
      [9, 62],
    ]),
    STEEL.base,
    STEEL.ink,
    line,
  );
  g.fillStyle(STEEL.lit).fillPoints(
    pts([
      [0, 2],
      [-9.4, 14],
      [-7.4, 30],
      [-8.4, 62],
      [-4, 62],
      [-3.4, 16],
    ]),
    true,
  );
  g.fillStyle(STEEL.shade).fillPoints(
    pts([
      [0, 2],
      [9.4, 14],
      [7.4, 30],
      [8.4, 62],
      [4, 62],
      [3.4, 16],
    ]),
    true,
  );
  // The fuller, a channel of light with the runes in it.
  const up = mix(12, 60, lit);
  g.fillStyle(STEEL.ink).fillPoints(
    pts([
      [0, 9],
      [-3, 15],
      [-3, 62],
      [3, 62],
      [3, 15],
    ]),
    true,
  );
  if (lit > 0.02) {
    g.fillStyle(tone.rune).fillPoints(
      pts([
        [0, 11],
        [-2, 15],
        [-2, up],
        [2, up],
        [2, 15],
      ]),
      true,
    );
    g.fillStyle(tone.hot).fillPoints(
      pts([
        [0, 14],
        [-0.8, 17],
        [-0.8, up - 1],
        [0.8, up - 1],
        [0.8, 17],
      ]),
      true,
    );
    if (!plain)
      for (const [i, v] of [21, 31, 41, 51].entries())
        if (up > v)
          for (const k of [-1, 1])
            g.lineStyle(1.5 * s.u, tone.hot, 0.95).strokePoints(
              pts([
                [k * 1.5, v],
                [k * 6, v + (i % 2 ? 4 : 0)],
                [k * 6, v + (i % 2 ? 0 : 5)],
              ]),
            );
  }
  // Guard, grip, pommel.
  const half = guard(tone.crest);
  solidShape(g, both(half), STEEL.base, STEEL.ink, line);
  g.fillStyle(STEEL.lit, 0.9).fillPoints(
    pts(half.map(([u, v]) => [-u * 0.86, v * 0.4 + 42])),
    true,
  );
  g.lineStyle(1.1 * s.u, tone.rune, 0.9).strokePoints(
    both(half.slice(1, -1).map(([u, v]) => [u * 0.96, v])),
    true,
    true,
  );
  solidShape(
    g,
    both([
      [2.8, 72],
      [2.4, 92],
    ]),
    STEEL.shade,
    STEEL.ink,
    line,
  );
  if (!plain)
    for (const v of [75, 80, 85, 90])
      g.lineStyle(1.3 * s.u, tone.rune, 0.85).strokePoints(
        pts([
          [-2.6, v - 1.4],
          [2.6, v + 1.4],
        ]),
      );
  solidShape(
    g,
    pts([
      [0, 90],
      [6, 97],
      [0, LONG],
      [-6, 97],
    ]),
    tone.rune,
    STEEL.ink,
    line,
  );
  g.fillStyle(tone.hot).fillPoints(
    pts([
      [0, 93],
      [-4, 97],
      [0, 101],
    ]),
    true,
  );
  // The stone in the guard.
  const c = at(0, 67);
  disc(g.fillStyle(STEEL.ink), c.x, c.y, 6.4 * s.u);
  disc(g.fillStyle(tone.rune), c.x, c.y, 5 * s.u);
  disc(
    g.fillStyle(tone.hot),
    c.x - 1.2 * s.u,
    c.y - 1.4 * s.u,
    (2.2 + 0.5 * Math.sin(t * 7)) * s.u,
  );
}

/** The slab it stands in, `up` of the way out of the floor; once `split` its
 *  cracks run and fill with light, and rubble lies round it. */
function slab(
  g: G,
  s: Stage,
  up: number,
  split: number,
  tone: VoidTone,
  lit: number,
  plain: boolean,
) {
  const at = (u: number, y: number) =>
    s.at({ x: AT + u * SLAB, y: y * SLAB * up });
  contactShadow(g, s, { x: AT, y: 2, w: 62 * SLAB }, up);
  solidShape(
    g,
    [
      at(-31, 1),
      at(-27, -9),
      at(-13, -14),
      at(-3, -12),
      at(5, -15),
      at(20, -12),
      at(30, -5),
      at(31, 2),
      at(12, 5),
      at(-14, 5),
    ],
    STONE.base,
    STONE.ink,
    1.5 * s.u,
  );
  g.fillStyle(STONE.lit).fillPoints(
    [
      at(-26, -8),
      at(-13, -13),
      at(-3, -11),
      at(5, -14),
      at(20, -11),
      at(27, -6),
      at(8, -6),
      at(-12, -5),
    ],
    true,
  );
  g.fillStyle(STONE.shade).fillPoints(
    [at(-31, 1), at(-22, -3), at(4, -2), at(31, 1), at(12, 5), at(-14, 5)],
    true,
  );
  if (split <= 0) return;
  for (const crack of CRACKS) {
    const [from, ...rest] = crack.map(([u, y]) => at(u, y)),
      c = [
        from,
        ...rest.map((p) => ({
          x: mix(from.x, p.x, split),
          y: mix(from.y, p.y, split),
        })),
      ];
    g.lineStyle(2.6 * s.u, STONE.ink).strokePoints(c);
    g.lineStyle(1.4 * s.u, tone.rune, lit).strokePoints(c);
  }
  // Rubble hops up round it and lies there.
  for (const [i, u] of (plain ? [-37, 38] : [-41, -27, 30, 42]).entries()) {
    const r = 3.4 + 2.4 * hash(i + 3),
      x = mix(u * 0.5, u, split),
      y = 3 - (10 + 8 * hash(i)) * Math.sin(Math.PI * split);
    solidShape(
      g,
      [
        at(x - r, y),
        at(x - r * 0.5, y - r * 1.5),
        at(x + r * 0.7, y - r * 1.2),
        at(x + r, y),
      ],
      STONE.base,
      STONE.ink,
      1.1 * s.u,
    );
  }
}
const CRACKS = [
  [
    [-2, -9],
    [-10, -5],
    [-14, 1],
    [-20, 3],
  ],
  [
    [2, -9],
    [8, -4],
    [16, -3],
    [21, 2],
  ],
  [
    [0, -8],
    [-1, -1],
    [4, 4],
  ],
];

/** The way through in the air it drops out of, `open` wide. */
function portal(g: G, s: Stage, open: number, tone: VoidTone) {
  const c = s.at({ x: AT, y: TOP }),
    oval = (color: number, w: number, h: number) =>
      g
        .fillStyle(color)
        .fillEllipse(c.x, c.y, w * open * s.u, h * open * s.u, 28);
  oval(STEEL.ink, 66, 13);
  oval(tone.rune, 61, 10.4);
  oval(tone.hot, 56, 8);
  oval(0x0b0813, 51, 6.2);
}
/** What the falling blade leaves in the air: light, tapering up from it. */
function wake(g: G, s: Stage, from: number, a: number, tone: VoidTone) {
  for (const [u, wide] of [
    [-13, 2.4],
    [0, 4],
    [14, 2.4],
  ])
    g.fillStyle(tone.hot, 0.75 * a).fillPoints(
      limb(
        [
          { x: AT + u, y: from },
          { x: AT + u, y: (from + TOP) / 2 },
          { x: AT + u, y: TOP },
        ].map(s.at),
        (k) => wide * (1 - k) * s.u + 0.2,
        4,
      ),
      true,
    );
}

/** Where it stands: beside the winner, clear of their own ring. */
const AT = 78;
const SIZE = 0.9;
const SLAB = 0.64;
/** The portal's height, a little under the bar (`CEILING`). */
const TOP = -107;
/** How deep its tip is in the stone. */
const DEEP = -5;
const LENGTH = 2;
/** It falls from `DROP` and lands at `HIT`. */
const DROP = 0.13,
  HIT = 0.34;

/**
 * The Void Knights' victory: a slab shoves up beside the knight, a way
 * through opens over it, and a greatsword drops out and splits the stone.
 * Its guard is cut by the knight's crest, its runes lit in their colour.
 *
 * Seconds: slab and portal up by 0.13; the sword lands at 0.34, its runes
 * climb to 0.95; all of it fades from 1.6.
 */
export const VOID_SWORD: MythicScene<VoidTone> = {
  length: LENGTH,
  still: 1.05,
  reach: { w: 246, h: 136, feet: 0.71 },
  draw(under, _front, x, y, sc, t, flat, plain, tone) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.6, LENGTH, t),
      g = faded(under, a),
      fall = easeIn(span(t, DROP, HIT)),
      lit = easeOut(span(t, HIT, 0.95)),
      split = easeOut(span(t, HIT, HIT + 0.2)),
      open = easeOut(span(t, 0, DROP)) * (1 - easeIn(span(t, HIT, HIT + 0.2)));
    softPool(
      under,
      s,
      { x: AT, y: 1, w: 84, flat },
      tone.rune,
      0.5 * lit * a,
      plain ? 4 : 8,
    );
    slab(
      faded(g, smoothstep(0, 0.08, t)),
      s,
      easeOut(span(t, 0, 0.15)),
      split,
      tone,
      lit,
      plain,
    );
    if (open > 0.02) portal(faded(g, Math.min(1, open * 1.6)), s, open, tone);
    if (fall > 0) {
      const shake =
          1.6 *
          Math.sin(t * 60) *
          (1 - span(t, HIT, 0.56)) *
          Math.min(1, split * 8),
        tip = { x: AT + shake, y: mix(TOP, DEEP, fall) },
        own: Stage = {
          ...s,
          u: s.u * SIZE,
          at: (p) => s.at({ x: tip.x + p.x * SIZE, y: tip.y + p.y * SIZE }),
        },
        pen = belowTop(
          aboveFloor(g, s.at({ x: 0, y: DEEP - 3 }).y),
          s.at({ x: 0, y: TOP }).y,
        );
      if (fall < 1 || split < 1)
        wake(pen, s, Math.max(TOP, tip.y - 60), 1 - split, tone);
      sword(
        pen,
        own,
        swordAt(own, { x: 0, y: 0 }, 0.05 * fall),
        tone,
        lit,
        t,
        plain,
      );
    }
    // The blow.
    const blow = Math.sin(Math.PI * span(t, HIT - 0.03, HIT + 0.24)),
      p = s.at({ x: AT, y: -19 });
    cutStar(
      under,
      p.x,
      p.y,
      22 * blow * s.u,
      { ink: tone.rune, lit: 0xffffff, shade: tone.hot },
      blow,
    );
  },
};
