import { hash, mix } from "../fx-timing";
import {
  floorShade,
  glint,
  loop,
  passing,
  shape,
  spot,
  standingShade,
  swing,
  TAU,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";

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
  deep: 0x3d7fae,
};
const FLOE = { r: 55, thick: 5 };

/** The curtain's folds: columns from one end to the other. */
const COLUMNS = 52;
/** Open in front: where its left end stands, and how far round it goes. */
const START = 0.66 * Math.PI,
  ROUND = 0.84 * TAU;

interface Column {
  a: number;
  /** Its foot on the ice. */
  foot: Pt;
  /** How tall it stands. */
  tall: number;
  /** How far along the cloth it is, 0 to 1. */
  k: number;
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
      // Low in front; it climbs at the sides to its full height behind.
      climb = behind
        ? 0.45 + 0.55 * Math.min(1, far * 2.2)
        : 0.12 + 0.33 * beside ** 3,
      // Both ends run out to nothing.
      ends = Math.min(1, Math.min(k, 1 - k) * 12),
      tall = 80 * climb * ends * (1 + 0.1 * sway + 0.09 * wave * behind);
    return {
      a,
      k,
      foot: spot(s, bend, 52 + 5.5 * wave, FLOE.thick),
      tall,
      fold: 0.5 + 0.5 * Math.cos(k * TAU * 6 + slow + 0.6),
    };
  });
}

/** The cloth between two heights (shares of each column's own). Its upper
 *  edge breaks into streaks, each layer's its own, so the light thins out
 *  upward instead of ending in lines. */
const cloth = (cols: Column[], low: number, high: number, seed: number) => {
  const at = (c: Column, h: number): Pt => ({
    x: c.foot.x,
    y: c.foot.y - c.tall * h,
  });
  return [
    ...cols.map((c) => at(c, low)),
    ...cols
      .map((c) =>
        at(
          c,
          high *
            (0.92 +
              0.09 * Math.sin(c.k * TAU * 5 + seed * 2.1) +
              0.06 * Math.sin(c.k * TAU * 9 - seed * 1.3)),
        ),
      )
      .reverse(),
  ];
};

/** Each layer of light: from `low` up to `high`, its color and strength. */
const LAYERS: [number, number, keyof typeof LIGHT, number][] = [
  [0.4, 1.12, "pink", 0.14],
  [0.32, 1.02, "violet", 0.22],
  [0.26, 0.92, "violet", 0.24],
  [0.18, 0.81, "violet", 0.26],
  [0.1, 0.69, "teal", 0.34],
  [0.04, 0.56, "teal", 0.34],
  [0, 0.42, "green", 0.44],
  [0, 0.24, "green", 0.5],
];

/** How thick the hem's thread is: it runs out with the cloth. */
const hem = (c: Column) => Math.min(1, c.tall / 24);

function light(g: G, cols: Column[], lavish: boolean) {
  if (cols.length < 2) return;
  LAYERS.forEach(([low, high, tone, alpha], i) => {
    if (i || lavish) shape(g, cloth(cols, low, high, i), LIGHT[tone], alpha);
  });
  // Rays stand where the folds turn edge-on, brighter and taller.
  cols.forEach((c, i) => {
    if (c.fold < 0.72 || i === 0 || i === cols.length - 1) return;
    const k = (c.fold - 0.72) / 0.28,
      w = 2.4,
      { x, y } = c.foot;
    g.fillStyle(LIGHT.hem, 0.6 * k).fillTriangle(
      x - w,
      y,
      x + w,
      y,
      x,
      y - c.tall * 0.72,
    );
    if (lavish)
      g.fillStyle(LIGHT.pink, 0.42 * k).fillTriangle(
        x - w * 0.8,
        y - c.tall * 0.66,
        x + w * 0.8,
        y - c.tall * 0.66,
        x,
        y - c.tall * 1.16,
      );
  });
  // The hem: a bright thread along the ice.
  shape(
    g,
    [
      ...cols.map((c) => ({ x: c.foot.x, y: c.foot.y + 0.9 * hem(c) })),
      ...cols
        .map((c) => ({ x: c.foot.x, y: c.foot.y - 1.7 * hem(c) }))
        .reverse(),
    ],
    LIGHT.hem,
    0.95,
  );
}

function floe(s: AuraStage) {
  const g = s.back,
    // A broken edge, the same every frame.
    edge = (a: number) => FLOE.r + 3.4 * hash(Math.round((a / TAU) * 15)) + 1;
  floorShade(s, FLOE.r + 4, 0.36);
  shape(
    g,
    loop(s, (a) => edge(a) + 1.4, 15, -1),
    ICE.ink,
  );
  shape(g, loop(s, edge, 15, 0), ICE.side);
  shape(
    g,
    loop(s, (a) => edge(a) + 0.4, 15, FLOE.thick),
    ICE.lit,
  );
  shape(
    g,
    loop(s, (a) => edge(a) - 2.6, 15, FLOE.thick),
    ICE.base,
  );
  shape(
    g,
    loop(s, (a) => edge(a) - 10, 15, FLOE.thick),
    ICE.deep,
    0.55,
  );
}

export function drawNorthernLights(s: AuraStage) {
  const cols = curtain(s);
  floe(s);
  // Its reflection: the cloth again, upside down in the ice, kept inside.
  const glow = 0.5 + 0.08 * swing(s, 4500);
  const inside = (k: number) => (c: Column) => ({
    x: mix(c.foot.x, s.x, k),
    y: mix(c.foot.y, s.y - FLOE.thick, k),
  });
  for (const [k, tone, alpha] of [
    [0.44, LIGHT.violet, 0.22],
    [0.3, LIGHT.teal, 0.26],
    [0.16, LIGHT.green, 0.4],
  ] as const)
    shape(
      s.back,
      [...cols.map(inside(0)), ...cols.map(inside(k)).reverse()],
      tone,
      alpha * glow * 1.6,
    );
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
  standingShade(s, 60, 0.34);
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
