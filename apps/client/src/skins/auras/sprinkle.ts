import { span } from "../fx-timing";
import {
  floorShade,
  glint,
  HALVES,
  holeShade,
  line,
  passing,
  spot,
  strip,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { still } from "./still-part";

/**
 * Sprinkle (Rare): the fighter stands in the hole of a thick doughnut, pink
 * glaze running down its sides and big rainbow sprinkles on top. It turns
 * under the light, which stays at the upper left.
 */
/** The doughnut: its middle line, half its width and height, and how high
 *  the middle lies. */
const RING = { r: 46, wide: 14.5, high: 10, up: 9 };
/** How tall it stands, 0 to 1. The menus look at it from low down, where a
 *  full one would hide the shoes: there it is flatter, so the top of its near
 *  side stays under them. */
const tall = (s: AuraStage) =>
  Math.min(1, (RING.r * s.flat) / (RING.up + RING.high));
const DOUGH = { ink: 0x6b3413, shade: 0xc07a35, base: 0xeab068, lit: 0xf9d9a0 };
const GLAZE = { ink: 0xb4306f, shade: 0xef63a2, base: 0xff86ba, lit: 0xffc3de };
const SUGAR = [0xffe14d, 0x57c8ff, 0xffffff, 0x7be36a, 0xb27bff, 0xff5a5a];
const SPRINKLES = 22;
/** Half a sprinkle's length along the ring, as a part of its turn: one that
 *  reaches the near half is drawn on it, or the dough there cuts it off. */
const REACH = 5 / RING.r;
const deg = Math.PI / 180;

/** A point on its skin: `a` round the fighter, `f` round the dough (0 the
 *  outer side, a quarter turn the top), `grow` past the skin. */
const skin = (s: AuraStage, a: number, f: number, grow = 0): Pt =>
  spot(
    s,
    a,
    RING.r + Math.cos(f) * (RING.wide + grow),
    RING.up * tall(s) + Math.sin(f) * (RING.high * tall(s) + grow),
  );
/** Where the skin turns away from the camera on the outer side; it does so
 *  again half a turn on, on the inner side. */
const edge = (s: AuraStage, a: number) =>
  -Math.atan((RING.high * tall(s) * Math.sin(a)) / (RING.wide * s.flat));
/** `f`, kept to what the camera sees. */
const seen = (s: AuraStage, a: number, f: number) => {
  const e = edge(s, a);
  return Math.min(e + Math.PI, Math.max(e, f));
};

/** How much of an outline the hole's rim takes: none toward the sides, where
 *  a flat view folds the rim under and a line would come out as a hook. */
const rim = (a: number) =>
  Math.min(1, Math.max(0, (Math.abs(Math.sin(a)) - 0.4) / 0.3));

/** How far down the outer side the glaze runs: drips of two lengths. */
const drip = (a: number) =>
  (4 - 13 * Math.sin(a * 7) - 9 * Math.sin(a * 11 + 1)) * deg;

function sprinkle(g: G, s: AuraStage, i: number, a: number) {
  // Scattered over the top and down the outer side, so the menus' low
  // camera sees them too; no two neighbors alike.
  const f = (30 + ((i * 37) % 108)) * deg,
    lean = i * 2.4,
    c = SUGAR[i % SUGAR.length],
    // Gone before it turns out of sight.
    past = f - edge(s, a),
    shown = span(Math.min(past, Math.PI - past), 0.1, 0.3);
  // Along the ring and across it, on the glaze.
  const end = (way: number, side: number): Pt => {
    const along = Math.cos(lean) * 4.6 * way - Math.sin(lean) * 1.9 * side,
      over = Math.sin(lean) * 4.6 * way + Math.cos(lean) * 1.9 * side;
    return skin(s, a + along / RING.r, f + over / RING.wide, 1.4);
  };
  // Two edges, not a shape: near the dough's own edge they cross.
  const sides = [-1, 1].map((side) => [end(-1, side), end(1, side)]),
    under = sides.map((of) => of.map((p) => ({ x: p.x + 0.7, y: p.y + 1.5 })));
  strip(g, under[0], under[1], GLAZE.ink, 0.55 * shown);
  strip(g, sides[0], sides[1], c, shown);
}

/** Where the dough turns from its lit side to its underside. */
const UNDER = -38 * deg;
/** Where the glaze, past its drips, curves from its side to its top. */
const CURVE = 34;
/** Past either edge of what the camera sees. */
const PAST = 9;

type Half = (typeof HALVES)[number];
type Line = number | ((a: number) => number);
/** A line along the half's ring, at `f` round the dough. */
const along = (
  s: AuraStage,
  [from, to]: readonly [number, number],
  f: Line,
  grow = 0,
  n = 12,
) =>
  line(
    (a) => skin(s, a, seen(s, a, typeof f === "number" ? f : f(a)), grow),
    from,
    to,
    n,
  );

/** The dough under the glaze. From the outer edge inward, each color beside
 *  the last. */
function drawDough(g: G, s: AuraStage, { near, from, to, ink }: Half) {
  const at = (f: Line, grow = 0) => along(s, [from, to], f, grow);
  strip(g, along(s, ink, -PAST, 1.7), along(s, ink, -PAST, -0.6), DOUGH.ink);
  // Its underside shows from low down only.
  if (near && s.flat < 0.5) strip(g, at(-PAST), at(UNDER), DOUGH.shade);
  // As far up as the shortest drip leaves it bare. On the far side only a
  // sliver of glaze shows.
  if (near) strip(g, at(UNDER), at(27 * deg), DOUGH.base);
  else strip(g, at(-PAST, 0.8), at(CURVE * deg, 1), GLAZE.base);
}
/** The glaze above its drips, and the hole's wall. */
function drawTop(g: G, s: AuraStage, { near, from, to, ink }: Half) {
  const at = (f: Line, grow = 0) => along(s, [from, to], f, grow);
  // In steps round the dough: one band from side to side would cut straight
  // through its crown and leave a hole where the two halves meet.
  for (const [low, high, tone] of [
    [CURVE - 1, 86, GLAZE.base],
    [84, 141, GLAZE.base],
    [139, 188, near ? GLAZE.base : GLAZE.shade],
  ])
    strip(g, at(low * deg, 1), at(high * deg, 1), tone);
  if (!near) {
    // Down the hole's far wall: the glaze's edge, then dough.
    strip(g, at(186 * deg, 0.8), at(197 * deg, 0.8), GLAZE.ink);
    strip(g, at(196 * deg), at(PAST), DOUGH.shade);
  }
  // The hole's own outline.
  const hole = (grow: number) =>
    line(
      (a) => skin(s, a, seen(s, a, PAST), grow * rim(a)),
      ink[0],
      ink[1],
      12,
    );
  strip(g, hole(1.7), hole(-0.4), DOUGH.ink);
  // Light along its crown.
  const crown = near
    ? ([0.62 * Math.PI, 0.95 * Math.PI] as const)
    : ([1.04 * Math.PI, 1.62 * Math.PI] as const);
  strip(
    g,
    along(s, crown, 74 * deg, 1.2, 6),
    along(s, crown, 98 * deg, 1.2, 6),
    GLAZE.lit,
  );
}

const floor = still((_, s) => {
  holeShade(s, RING.r - RING.wide * 0.7);
  floorShade(s, RING.r + RING.wide + 1, 0.4);
});
/** The two halves with what stays the same of each. */
const PARTS = HALVES.map((half) => ({
  ...half,
  dough: still((g, s) => drawDough(g, s, half)),
  top: still((g, s) => drawTop(g, s, half)),
}));

export function drawSprinkle(s: AuraStage) {
  const turn = turnAt(s);
  floor(s.back, s);
  for (const { near, from, to, dough, top } of PARTS) {
    const g = near ? s.front : s.back;
    dough(g, s);
    if (near) {
      // The drips go round with the doughnut.
      const drips = (more: number, grow: number) =>
        along(s, [from, to], (a) => drip(a - turn) + more * deg, grow, 20);
      strip(g, drips(-9, 0.8), drips(2, 0.8), GLAZE.ink);
      strip(
        g,
        drips(0, 1),
        along(s, [from, to], CURVE * deg, 1, 20),
        GLAZE.shade,
      );
    }
    top(g, s);
    for (let i = 0; i < SPRINKLES; i++) {
      const a = (((i / SPRINKLES) * TAU + turn) % TAU) + (i % 2) * 0.09;
      if (Math.sin(a) > -REACH === near) sprinkle(g, s, i, a);
    }
    if (s.lavish && !s.reduced && near) {
      // A gleam on the glaze, coming and going at the light's side.
      const k = passing(s.t / 3600, 0.22);
      glint(g, skin(s, 0.8 * Math.PI, 88 * deg, 3), 9, k);
    }
  }
}
