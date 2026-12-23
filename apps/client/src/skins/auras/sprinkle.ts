import {
  band,
  floorShade,
  glint,
  HALVES,
  passing,
  shape,
  spot,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";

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
const GLAZE = { ink: 0xb4306f, shade: 0xe9579a, base: 0xff86ba, lit: 0xffc3de };
const SUGAR = [0xffe14d, 0x57c8ff, 0xffffff, 0x7be36a, 0xb27bff, 0xff5a5a];
const SPRINKLES = 22;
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
    c = SUGAR[i % SUGAR.length];
  if (f < edge(s, a) + 0.12 || f > edge(s, a) + Math.PI - 0.12) return;
  // Along the ring and across it, on the glaze.
  const end = (way: number, side: number): Pt => {
    const along = Math.cos(lean) * 4.6 * way - Math.sin(lean) * 1.9 * side,
      over = Math.sin(lean) * 4.6 * way + Math.cos(lean) * 1.9 * side;
    return skin(s, a + along / RING.r, f + over / RING.wide, 1.4);
  };
  const quad = [end(-1, -1), end(1, -1), end(1, 1), end(-1, 1)];
  shape(
    g,
    quad.map((p) => ({ x: p.x + 0.7, y: p.y + 1.5 })),
    GLAZE.ink,
    0.55,
  );
  shape(g, quad, c);
}

export function drawSprinkle(s: AuraStage) {
  const turn = turnAt(s);
  floorShade(s, RING.r + RING.wide + 1, 0.4);
  for (const { near, from, to, ink } of HALVES) {
    const g = near ? s.front : s.back,
      n = 18,
      part = (
        outer: (a: number) => number,
        inner: (a: number) => number,
        grow = 0,
        [a0, a1]: readonly [number, number] = [from, to],
        steps = n,
      ) =>
        band(
          (a) => skin(s, a, seen(s, a, outer(a)), grow),
          (a) => skin(s, a, seen(s, a, inner(a)), grow * rim(a)),
          a0,
          a1,
          steps,
        );
    const all = 9;
    shape(
      g,
      part(
        () => -all,
        () => all,
        1.7,
        ink,
      ),
      DOUGH.ink,
    );
    shape(
      g,
      part(
        () => -all,
        () => all,
      ),
      DOUGH.base,
    );
    if (near)
      shape(
        g,
        part(
          () => -all,
          () => -38 * deg,
        ),
        DOUGH.shade,
      );
    // The glaze, its thick edge dark under it.
    const outer = (a: number) => drip(a - turn);
    shape(
      g,
      part(
        (a) => outer(a) - 9 * deg,
        () => 196 * deg,
        0.6,
        ink,
        30,
      ),
      GLAZE.ink,
    );
    shape(
      g,
      part(outer, () => 188 * deg, 1, [from, to], 30),
      GLAZE.base,
    );
    // Shade where it curves down, and light along its crown.
    if (near)
      shape(
        g,
        part(
          (a) => outer(a) + 2 * deg,
          () => 34 * deg,
          1,
        ),
        GLAZE.shade,
        0.75,
      );
    else
      shape(
        g,
        part(
          () => 140 * deg,
          () => 186 * deg,
          1,
        ),
        GLAZE.shade,
        0.75,
      );
    const crown = near
      ? ([0.62 * Math.PI, 0.95 * Math.PI] as const)
      : ([1.04 * Math.PI, 1.62 * Math.PI] as const);
    shape(
      g,
      part(
        () => 74 * deg,
        () => 98 * deg,
        1.2,
        crown,
        9,
      ),
      GLAZE.lit,
      0.95,
    );
    for (let i = 0; i < SPRINKLES; i++) {
      const a = (((i / SPRINKLES) * TAU + turn) % TAU) + (i % 2) * 0.09;
      if (Math.sin(a) > 0 === near) sprinkle(g, s, i, a);
    }
    if (s.lavish && !s.reduced && near) {
      // A gleam on the glaze, coming and going at the light's side.
      const k = passing(s.t / 3600, 0.22);
      glint(g, skin(s, 0.8 * Math.PI, 88 * deg, 3), 9, k);
    }
  }
}
