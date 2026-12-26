import { hash, mix } from "../fx-timing";
import {
  blend,
  floorShade,
  glint,
  line,
  loop,
  passing,
  shape,
  spot,
  strip,
  swing,
  TAU,
  type AuraStage,
  type G,
  type Pt,
  type Tone,
} from "./aura-kit";
import { still } from "./still-part";

/**
 * Northern lights (Mythical): one unbroken curtain of light stands round the
 * fighter in deep folds, green at its hem and violet at its crest: tall
 * behind and beside, falling away to nothing in front. The fighter stands on a floe of
 * clear ice that holds the curtain's reflection.
 */
const LIGHT = {
  hem: 0xdcfff0,
  green: 0x2fe59a,
  teal: 0x25b8d8,
  violet: 0x9a5cff,
  pink: 0xff7fd8,
};
const ICE = {
  ink: 0x1d4668,
  side: 0x5fa6cc,
  base: 0xa9dcf0,
  lit: 0xe9fbff,
  heart: 0x6eaacb,
  dark: 0x51809f,
};
const FLOE = { r: 54, thick: 5 };

/** The curtain's folds: columns from one end to the other. */
const COLUMNS = 31;
/** Open in front: where its left end stands, and how far round it goes. */
const START = 0.66 * Math.PI,
  ROUND = 0.84 * TAU;

interface Column {
  a: number;
  /** Its foot on the ice. */
  foot: Pt;
  /** How tall it stands, and how far out its top leans. */
  tall: number;
  lean: number;
  /** Which it is along the cloth. */
  i: number;
  /** How edge-on the cloth is here, 0 to 1: light gathers in a fold. */
  fold: number;
}
function curtain(s: AuraStage): Column[] {
  const slow = (s.t / 9000) * TAU;
  return Array.from({ length: COLUMNS + 1 }, (_, i) => {
    const k = i / COLUMNS,
      a = START + k * ROUND,
      // Folds that travel along the cloth, two sizes of them.
      wave = Math.sin(k * TAU * 6 + slow),
      sway = Math.sin(k * TAU * 2 - slow * 2),
      bend = a + 0.1 * Math.cos(k * TAU * 6 + slow),
      far = Math.max(0, -Math.sin(a)),
      beside = Math.abs(Math.cos(a)),
      behind = Math.sin(a) < 0 ? 1 : 0,
      // Low in front; it climbs at the sides, stands tallest behind the
      // shoulders and dips behind the back, where nobody would see it.
      climb = behind
        ? 0.45 +
          0.55 * Math.min(1, far * 2.4) -
          0.3 * Math.max(0, (far - 0.6) / 0.4)
        : 0.12 + 0.33 * beside ** 3,
      // Both ends run out to nothing.
      ends = Math.min(1, Math.min(k, 1 - k) * 12),
      tall = 78 * climb * ends * (1 + 0.1 * sway + 0.09 * wave * behind);
    const foot = spot(s, bend, 52 + 5.5 * wave, FLOE.thick);
    return {
      a,
      i,
      foot,
      tall,
      // It opens outward as it rises, clear of the fighter's sides.
      lean: ((foot.x - s.x) * 0.17 * tall) / 78,
      fold: 0.5 + 0.5 * Math.cos(k * TAU * 6 + slow + 0.6),
    };
  });
}

/** The light from the ice up: at which share of the cloth's height it has
 *  which tone. Between them it blends, and it ends in nothing. */
const LAYERS: [number, Tone][] = [
  [0, [0x2fe59a, 0.92]],
  [0.34, [0x25bfd2, 0.76]],
  [0.64, [0x8658ff, 0.64]],
  [1.04, [0xe06cf0, 0.04]],
];

/** A place on the cloth, `h` of the way up. */
const up = (c: Column, h: number, side = 0): Pt => ({
  x: c.foot.x + c.lean * h + side,
  y: c.foot.y - c.tall * h,
});
/** A line along the cloth, `h` of the way up. The higher, the more it breaks
 *  into streaks, each line its own. */
const across = (cols: Column[], h: number, seed: number): Pt[] =>
  cols.map((c) => up(c, h * STREAKS[seed][c.i]));
const STREAKS = LAYERS.map((_, seed) =>
  Array.from({ length: COLUMNS + 1 }, (_, i) => {
    const k = (i / COLUMNS) * TAU;
    return (
      1 +
      0.12 * Math.sin(k * 5 + seed * 2.1) +
      0.08 * Math.sin(k * 9 - seed * 1.3)
    );
  }),
);

/** How thick the hem's thread is: it runs out with the cloth. */
const hem = (c: Column) => Math.min(1, c.tall / 24);

function light(g: G, cols: Column[], lavish: boolean) {
  if (cols.length < 2) return;
  blend(
    g,
    LAYERS.map(([h, tone], i) => [across(cols, h, i), tone]),
  );
  // Rays stand where the folds turn edge-on, brighter and taller.
  cols.forEach((c, i) => {
    if (c.fold < 0.72 || i === 0 || i === cols.length - 1) return;
    const k = (c.fold - 0.72) / 0.28,
      ray = (low: number, high: number, wide: number) =>
        shape(
          g,
          [up(c, low, -wide), up(c, low, wide), up(c, high)],
          low ? LIGHT.pink : LIGHT.hem,
          (low ? 0.42 : 0.6) * k,
        );
    ray(0, 0.72, 2.4);
    if (lavish) ray(0.66, 1.16, 1.9);
  });
  // The hem: a bright thread along the ice.
  strip(
    g,
    cols.map((c) => ({ x: c.foot.x, y: c.foot.y + 0.9 * hem(c) })),
    cols.map((c) => ({ x: c.foot.x, y: c.foot.y - 1.7 * hem(c) })),
    LIGHT.hem,
    0.95,
  );
}

const floe = still((g, s) => {
  const // A broken edge, the same every frame.
    edge = (a: number) =>
      FLOE.r + 3.4 * hash(Math.round((a / TAU) * 15) % 15) + 1;
  floorShade(s, FLOE.r + 4, 0.36);
  const at = (grow: number, h: number, from = 0, to = TAU, n = 15) =>
    line((a) => spot(s, a, edge(a) + grow, h), from, to, n);
  const near = [0, (8 / 15) * TAU, 8] as const;
  // Its thickness shows on the near side only.
  strip(g, at(1.4, -1.4, ...near), at(1, 0, ...near), ICE.ink);
  strip(g, at(0, -0.4, ...near), at(0, FLOE.thick, ...near), ICE.side);
  // From its bright rim inward.
  const far = [(7 / 15) * TAU, TAU, 8] as const;
  strip(g, at(1.6, FLOE.thick, ...far), at(0, FLOE.thick, ...far), ICE.ink);
  strip(g, at(0.4, FLOE.thick), at(-2.6, FLOE.thick), ICE.lit);
  strip(g, at(-2.4, FLOE.thick), at(-10, FLOE.thick), ICE.base);
  // The fighter's own shadow in it: a round one, its edge under the ice.
  shape(
    g,
    loop(s, () => FLOE.r - 25.5, 15, FLOE.thick),
    ICE.dark,
  );
  strip(g, at(-9.8, FLOE.thick), at(-31, FLOE.thick), ICE.heart);
});

export function drawNorthernLights(s: AuraStage) {
  const cols = curtain(s);
  floe(s.back, s);
  // Its reflection: the cloth again, upside down in the ice, kept inside.
  const glow = 0.5 + 0.08 * swing(s, 4500);
  const inside = (k: number) =>
    cols
      .filter((_, i) => i % 3 === 0)
      .map((c) => ({
        x: mix(c.foot.x, s.x, k),
        y: mix(c.foot.y, s.y - FLOE.thick, k),
      }));
  blend(s.back, [
    [inside(0), [LIGHT.green, 0.9 * glow]],
    [inside(0.3), [LIGHT.teal, 0]],
  ]);
  // A streak of light on the ice, and the fighter's shadow on it.
  shape(
    s.back,
    [
      spot(s, 0.86 * Math.PI, 40, FLOE.thick),
      spot(s, 0.8 * Math.PI, 42, FLOE.thick),
      spot(s, 0.62 * Math.PI, 30, FLOE.thick),
      spot(s, 0.7 * Math.PI, 28, FLOE.thick),
    ],
    ICE.lit,
    0.7,
  );
  // The curtain, cut where it comes past the fighter's sides.
  const left = cols.findIndex((c) => Math.sin(c.a) < 0),
    right = cols.findIndex((c, i) => i > left && Math.sin(c.a) > 0);
  light(s.back, cols.slice(left - 1, right + 1), s.lavish);
  light(s.front, cols.slice(0, left), s.lavish);
  light(s.front, cols.slice(right), s.lavish);
  if (s.lavish)
    // Stars over the crest, each swelling and fading in its own time.
    for (let i = 0; i < 5; i++) {
      const k = s.reduced ? 0.7 : passing(s.t / 4000 + i * 0.21, 0.3);
      glint(
        s.back,
        {
          x: s.x + (i - 2) * 25 + 6 * hash(i + 3),
          y: s.y - 74 - 16 * hash(i + 9),
        },
        5 + 3 * hash(i),
        k,
      );
    }
}
