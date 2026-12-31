import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  billow,
  contactShadow,
  cutStar,
  outOf,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pen,
  type Pt,
  type Stage,
} from "./shapes";
import { faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Rockslide Flex (Cragmuff's feat): the floor breaks and slabs of rock shove
 * up under the winner and at both sides, leaning outward, amber crystals
 * growing in the cracks between them. The winner stands on top (rig.ts lifts
 * the body by `pileHeight` and flexes; its pebbles bounce away).
 *
 * Seconds: the pile up at 0.35, the outer slabs by 0.6, crystals by 0.8;
 * all of it sinks 2.6–3.
 */
const LENGTH = 3;

/** The pile's height once it is up. */
const PILE_HIGH = 24;
/** How high the pile lifts the winner's feet at `t`, in effect units. */
export const pileHeight = (t: number) =>
  t <= 0 || t >= LENGTH
    ? 0
    : PILE_HIGH * easeOut(span(t, 0, 0.35)) * (1 - span(t, 2.6, LENGTH));

const ROCK = {
  ink: 0x2f2620,
  shade: 0x5d4e42,
  base: 0x8b7864,
  lit: 0xbda88d,
  top: 0xd8c6a8,
};
const AMBER = { ink: 0x6b360c, shade: 0xc8691c, base: 0xf39a2f, lit: 0xffd889 };

/** A slab: where it stands, how wide and tall, its lean out, when it comes. */
interface Slab {
  x: number;
  y: number;
  w: number;
  h: number;
  lean: number;
  at: number;
  seed: number;
}
const SIDES: Slab[] = [
  { x: -52, y: -14, w: 30, h: 78, lean: -0.3, at: 0.1, seed: 1 },
  { x: 50, y: -14, w: 32, h: 70, lean: 0.32, at: 0.13, seed: 2 },
  { x: -84, y: -6, w: 28, h: 52, lean: -0.55, at: 0.2, seed: 3 },
  { x: 82, y: -6, w: 28, h: 56, lean: 0.52, at: 0.23, seed: 4 },
  { x: -104, y: 1, w: 20, h: 27, lean: -0.75, at: 0.28, seed: 5 },
  { x: 103, y: 1, w: 21, h: 29, lean: 0.75, at: 0.3, seed: 6 },
];
/** The crystals: in the cracks between the slabs. */
const CRYSTALS: Slab[] = [
  { x: -68, y: -7, w: 9, h: 52, lean: -0.42, at: 0.42, seed: 1 },
  { x: 67, y: -7, w: 9, h: 48, lean: 0.4, at: 0.46, seed: 2 },
  { x: -58, y: -3, w: 7, h: 30, lean: -0.12, at: 0.5, seed: 3 },
  { x: 58, y: -3, w: 7, h: 33, lean: 0.1, at: 0.53, seed: 4 },
  { x: -92, y: 0, w: 6.5, h: 27, lean: -0.66, at: 0.56, seed: 5 },
  { x: 91, y: 0, w: 6.5, h: 25, lean: 0.64, at: 0.58, seed: 6 },
];

/** How much of a thing that comes at `at` stands over the floor. */
const outAt = (t: number, at: number) => {
  const k = span(t, at, at + 0.2);
  return (
    (easeOut(k) + 0.07 * Math.sin(k * Math.PI * 2) * (1 - k)) *
    (1 - smoothstep(2.6, 2.97, t) ** 1.3)
  );
};
/** Its own space: `u` across (-1 to 1), `v` up it; it slides out whole. */
const placer = (s: Stage, o: Slab, out: number) => {
  const c = Math.cos(o.lean),
    n = Math.sin(o.lean),
    down = (1 - out) * (o.h + 6);
  return (u: number, v: number): Pt => {
    const up = v * o.h - down;
    return s.at({
      x: o.x + (u * o.w * c) / 2 + n * up,
      y: o.y + (u * o.w * n) / 2 - c * up,
    });
  };
};

function slab(pen: Pen, s: Stage, o: Slab, t: number, plain: boolean) {
  const out = outAt(t, o.at);
  if (out <= 0.03) return;
  const at = placer(s, o, out),
    j = (i: number) => (hash(i + o.seed * 7) - 0.5) * 0.2,
    rim: Pt[] = [
      at(-1, -0.2),
      at(-1.02 + j(1), 0.5),
      at(-0.72, 0.86 + j(2)),
      at(-0.18, 1),
      at(0.62, 0.92 + j(3)),
      at(1.02, 0.66 + j(4)),
      at(1 + j(5), 0.2),
      at(1, -0.2),
    ];
  pen.solid(rim, ROCK.base, ROCK.ink, 2 * s.u);
  // Broken top to the light, the lit side, and the side in shade.
  pen.fill(
    [rim[2], rim[3], rim[4], rim[5], at(0.42, 0.68), at(-0.4, 0.74)],
    ROCK.top,
  );
  pen.fill(
    [rim[0], rim[1], rim[2], at(-0.4, 0.74), at(-0.52, 0.3), at(-0.46, -0.2)],
    ROCK.lit,
  );
  pen.fill([rim[5], rim[6], rim[7], at(0.3, -0.2), at(0.42, 0.68)], ROCK.shade);
  if (plain) return;
  // Layers in the stone, and a crack.
  for (const v of [0.24, 0.47])
    pen.line(
      [at(-0.94, v), at(-0.3, v - 0.05), at(0.3, v + 0.02), at(0.95, v - 0.06)],
      1.3 * s.u,
      ROCK.ink,
      0.5,
    );
  pen.line(
    [at(-0.1, 0.72), at(0.06, 0.52), at(-0.12, 0.36), at(0.02, 0.18)],
    1.6 * s.u,
    ROCK.ink,
    0.8,
  );
}

function amber(g: G, pen: Pen, s: Stage, o: Slab, t: number, plain: boolean) {
  const out = outAt(t, o.at);
  if (out <= 0.03) return;
  const at = placer(s, o, out),
    rim = [at(-1, -0.2), at(-1, 0.68), at(-0.1, 1), at(1, 0.6), at(1, -0.2)];
  pen.solid(rim, AMBER.base, AMBER.ink, 1.7 * s.u);
  pen.fill(
    [rim[0], rim[1], rim[2], at(-0.15, 0.58), at(-0.2, -0.2)],
    AMBER.lit,
  );
  pen.fill([at(0.45, -0.2), at(0.4, 0.5), rim[2], rim[3], rim[4]], AMBER.shade);
  if (plain) return;
  pen.line([at(-0.2, 0.02), at(-0.15, 0.58), rim[2]], 1 * s.u, 0xffffff, 0.8);
  // Glints, one after another, never two at once.
  const k = ((t * 0.9 + o.seed / 6) % 1) * 3,
    glint = k < 1 ? Math.sin(Math.PI * k) * smoothstep(0.75, 1, t) * out : 0;
  if (glint > 0.05)
    cutStar(
      g,
      rim[2].x,
      rim[2].y,
      9 * glint * s.u,
      { ink: AMBER.ink, lit: 0xffffff, shade: AMBER.lit },
      glint,
    );
}

/** The pile itself, block on block, its top slab under the feet. */
const PILE = [
  // x, foot (0 floor, 1 the top), half width, height, lean of its top
  [-30, 0, 17, 0.62, -2],
  [31, 0, 17, 0.56, 2],
  [0, -0.06, 19, 0.6, 1],
  [-17, 0.44, 19, 0.44, 1],
  [19, 0.42, 17, 0.42, -1],
  [0, 0.76, 33, 0.3, 0],
] as const;
/** Where the blocks meet: x, and how high (0 the floor, 1 the top). */
const SEAMS = [
  [
    [-13, 0.7],
    [-15, 0.56],
    [-14, 0.36],
    [-17, 0.14],
  ],
  [
    [15, 0.52],
    [16, 0.36],
    [15, 0.18],
  ],
] as const;
/** The outline of an ellipse, `rx` by `ry`. */
const ovalAt = (c: Pt, rx: number, ry: number): Pt[] =>
  Array.from({ length: 18 }, (_, i) => ({
    x: c.x + rx * Math.cos((i / 18) * TAU),
    y: c.y + ry * Math.sin((i / 18) * TAU),
  }));
function pile(pen: Pen, s: Stage, t: number, plain: boolean) {
  const h = pileHeight(t);
  if (h <= 0.6) return;
  // It comes up whole and goes down whole: the floor hides what is under it.
  const under = PILE_HIGH - h,
    upTo = (share: number) => 6 + under - share * (PILE_HIGH + 6);
  for (const [i, [x, foot, w, tall, lean]] of PILE.entries()) {
    const low = upTo(foot),
      high = upTo(foot + tall),
      at = (u: number, v: number) =>
        s.at({ x: x + u * w + v * lean, y: mix(low, high, v) }),
      j = (n: number) => 0.12 * (hash(i * 5 + n) - 0.5),
      rim = [
        at(-0.94, 0),
        at(-1, 0.55 + j(1)),
        at(-0.8, 0.95),
        at(0.1, 1),
        at(0.84, 0.94),
        at(1, 0.5 + j(2)),
        at(0.92, 0),
      ];
    pen.solid(rim, ROCK.base, ROCK.ink, 1.9 * s.u);
    pen.fill(
      [rim[1], rim[2], rim[3], rim[4], rim[5], at(0.7, 0.7), at(-0.7, 0.72)],
      i === 5 ? ROCK.top : ROCK.lit,
    );
    pen.fill([rim[5], rim[6], at(0.4, 0), at(0.7, 0.7)], ROCK.shade);
    if (!plain)
      pen.line(
        [at(-0.3, 0.7), at(-0.18, 0.4), at(-0.34, 0.1)],
        1.2 * s.u,
        ROCK.ink,
        0.7,
      );
  }
  // Amber light in the seams between the blocks, running down into them.
  const glow = smoothstep(0.35, 0.7, t) * (1 - smoothstep(2.4, 2.7, t));
  for (const seam of SEAMS)
    for (const [tone, wide] of [
      [AMBER.base, 3],
      [AMBER.lit, 1.2],
    ])
      pen.line(
        seam.map(([x, y]) => s.at({ x, y: upTo(y) })),
        wide * s.u,
        tone,
        glow,
      );
  // The feet's own shadow on the top slab.
  pen.fill(
    ovalAt({ x: 0, y: -h + 1.2 }, 21, 2.6).map(s.at),
    ROCK.ink,
    0.42 * smoothstep(8, 20, h),
  );
}

/** Dust rolling out low as it breaks through, and again as it sinks. */
function dust(g: G, s: Stage, t: number, plain: boolean) {
  for (const [from, to] of [
    [0.08, 1.05],
    [2.55, 2.98],
  ]) {
    const k = span(t, from, to);
    if (k <= 0 || k >= 1) continue;
    const a = Math.min(1, k * 7) * (1 - k),
      n = plain ? 3 : 5;
    for (const way of [-1, 1])
      for (let i = 0; i < n; i++) {
        const seed = i * 3 + (way > 0 ? 40 : 0),
          x =
            way *
            Math.min(120, 22 + 88 * ((i + hash(seed)) / n) + 32 * easeOut(k)),
          y = 5 - 10 * hash(seed + 1) - 9 * k,
          r = mix(9, 19, hash(seed + 2)) * (0.6 + 0.6 * easeOut(k)),
          puff = billow(r, r * 0.62, seed, { n: 18, puffs: 4, roll: k * 2 });
        for (const [tone, size, up, share] of [
          [0xa08a70, 1, 0, 0.62],
          [0xeadcc2, 0.72, 0.16, 0.6],
        ])
          g.fillStyle(tone, share * a).fillPoints(
            puff.map((p) =>
              s.at({ x: x + p.x * size, y: y + p.y * size - r * up }),
            ),
            true,
          );
      }
  }
}

export const ROCKSLIDE: DrawnVictory = {
  length: LENGTH,
  still: 1,
  reach: { w: 288, h: 150, feet: 0.49 },
  lift: pileHeight,
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc);
    const stands = (o: Slab) => outAt(t, o.at);
    softPool(
      under,
      s,
      { x: 0, y: 4, w: 244, flat },
      ROCK.ink,
      0.5 * Math.max(0, stands(SIDES[2])),
      plain ? 5 : 11,
    );
    for (const o of [...SIDES, ...CRYSTALS]) {
      const out = stands(o);
      if (out <= 0.03) continue;
      // Nothing of it shows under the floor it comes out of.
      // Its tip fades as it goes under, so no crumbs are left.
      const seen = faded(under, smoothstep(0.08, 0.42, out)),
        pen = outOf(seen, s.at({ x: 0, y: o.y + 3 }).y);
      if (SIDES.includes(o)) {
        contactShadow(
          under,
          s,
          { x: o.x, y: o.y + 3, w: o.w * 1.1 },
          Math.min(1, out),
        );
        slab(pen, s, o, t, plain);
      } else amber(seen, pen, s, o, t, plain);
    }
    const high = pileHeight(t);
    contactShadow(under, s, { x: 0, y: 6, w: 92 }, high / PILE_HIGH);
    pile(
      outOf(faded(under, smoothstep(1, 8, high)), s.at({ x: 0, y: 7 }).y),
      s,
      t,
      plain,
    );
    dust(under, s, t, plain);
  },
};
