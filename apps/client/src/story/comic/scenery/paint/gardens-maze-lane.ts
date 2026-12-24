/**
 * Inside Inkwell Gardens' hedge maze at night (chapter 3, "The Gardener"),
 * seen down one of its lanes: two tall hedges that lean in overhead, a turn
 * at the far end, eyes in the leaves, and only Duskveil's lantern to see
 * by. One opaque picture with that light painted in, as the teahouse has
 * its lamp's.
 */
import { FRAME } from "../vale-frame";
import {
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  rng,
  texture,
  tone,
  trace,
  valueNoise,
  type Ctx,
} from "./brush";
import type { Pt } from "./gardens-build";
import { leaf, leafGreen } from "./gardens-leaves";
import { GARDEN } from "./gardens-palette";
import { catEyes, tuft } from "./gardens-plants";
import { nightSky } from "./gardens-sky";
import { paintMoonlit, type Lamps, type NightScene } from "./night";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** The eye's level, and how far the ground is under it at depth 1. */
const EYE = 350,
  DOWN = 540;
/** The lane's half width at its foot and, leaning in, at its hedges' tops. */
const HALF = 600,
  LEAN = 380,
  TALL = 1240;
/** Where the hedges start (behind the eye's shoulders) and the lane turns. */
const NEAR = 0.4,
  TURN = 4.6;
/** World units a step of depth is. */
const DEEP = 900;

/** Across from the middle and up from the ground, at depth `z`. */
const at = (x: number, up: number, z: number): Pt => [
  W / 2 + x / z,
  EYE + (DOWN - up) / z,
];
/** On the hedge at `side`, `v` from its foot (0) to its top (1). */
const onHedge = (side: 1 | -1, v: number, z: number): Pt =>
  at(side * (HALF - (HALF - LEAN) * v * v), v * TALL, z);

/** Trodden earth and moss, with what fell off the hedges. */
function path(c: Ctx) {
  const top = EYE + DOWN / TURN;
  texture(c, 0, top - 2, W, H - top + 2, 1, (px, py) => {
    const z = DOWN / Math.max(1, py - EYE),
      x = (px - W / 2) * z,
      d = z * DEEP;
    const trod = clamp01(1 - Math.abs(x) / 440);
    let col = mix(GARDEN.grassDeep, GARDEN.cobble, 0.2 + trod * 0.55);
    col = tone(col, (fbm(x / 120, d / 120, 5, 4) - 0.5) * 0.5);
    col = tone(col, (valueNoise(x / 9, d / 9, 8) - 0.5) * 0.24);
    if (fbm(x / 70, d / 90, 15, 3) > 0.58) col = mix(col, GARDEN.moss, 0.5);
    // Into the hedges' own shade.
    return [...tone(col, -0.55 * clamp01((Math.abs(x) - 380) / 220)), 255];
  });
}

/** Leaves over a face, far ones first; `place` maps (along, up) to the eye. */
function leaves(
  c: Ctx,
  seed: number,
  spots: readonly { p: Pt; size: number; light: number }[],
) {
  const r = rng(seed);
  for (const [coat, dim] of [
    [0, -0.45],
    [1, -0.16],
    [2, 0],
  ] as const)
    for (const { p, size, light } of spots) {
      if (coat === 2 && r() < 0.2) continue;
      const x = p[0] + (r() - 0.5) * size * 1.5,
        y = p[1] + (r() - 0.5) * size * 1.5;
      if (x < -80 || x > W + 80 || y < -80 || y > H + 80) continue;
      const clump = fbm(x / (size * 5), y / (size * 4), seed + 3, 3) - 0.5;
      const l = clamp01(light + clump * 0.9 + (r() - 0.5) * 0.24);
      leaf(
        c,
        x,
        y,
        size * (0.8 + r() * 0.5),
        -0.9 + (r() - 0.5) * 2.6,
        tone(leafGreen(l), dim),
      );
    }
}

/** A leaf's size in the world, near enough to count at depth 1. */
const LEAF = 30;

function hedge(c: Ctx, side: 1 | -1) {
  const edge = Array.from({ length: 9 }, (_, i) => i / 8);
  trace(c, [
    ...edge.map((v) => onHedge(side, v, NEAR)),
    ...edge.map((v) => onHedge(side, 1 - v, TURN)),
  ]);
  c.fillStyle = css(tone(GARDEN.hedgeDeep, -0.55));
  c.fill();
  const spots: { p: Pt; size: number; light: number }[] = [];
  for (let z = TURN; z > NEAR; z -= (LEAF * 0.75 * Math.sqrt(z)) / DEEP)
    for (let v = 0; v < 1.02; v += (LEAF * 0.7 * Math.sqrt(z)) / TALL)
      spots.push({
        p: onHedge(side, v, z),
        size: LEAF / z,
        light: 0.5 + v * 0.25,
      });
  leaves(c, side > 0 ? 3 : 7, spots);
}

/** The hedge across the far end, where the lane turns. */
function farEnd(c: Ctx) {
  const wide = HALF + 40;
  const [x0, y0] = at(-wide, TALL * 0.92, TURN),
    [x1, y1] = at(wide, 0, TURN);
  c.fillStyle = css(tone(GARDEN.hedgeDeep, -0.6));
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const spots: { p: Pt; size: number; light: number }[] = [];
  for (let y = y0; y < y1; y += 7)
    for (let x = x0; x < x1; x += 7)
      spots.push({ p: [x, y], size: 11, light: 0.34 });
  leaves(c, 13, spots);
}

/**
 * Eyes in the leaves: side, how far up, how deep, how big, how tilted.
 * Clear of Shadopus and what it says (chapter-3-gardener.ts), on the right.
 */
const EYES: readonly [1 | -1, number, number, number, number][] = [
  [-1, 0.42, 1.05, 24, 0.1],
  [-1, 0.6, 1.7, 18, -0.12],
  [-1, 0.28, 2.5, 12, 0],
  [1, 0.45, 0.64, 17, -0.08],
  [1, 0.36, 0.94, 14, 0.12],
  [1, 0.52, 2.7, 11, 0.05],
];

function daylight(c: Ctx, lamps: Lamps<"lantern" | "eyes">) {
  nightSky(c, 420, 31);
  path(c);
  farEnd(c);
  hedge(c, -1);
  hedge(c, 1);
  const r = rng(41);
  for (let i = 0; i < 190; i++) {
    const z = 0.75 + r() ** 2 * 3.4,
      x = (r() - 0.5) * 2 * (HALF - 40);
    const [px, py] = at(x, 0, z);
    if (Math.abs(x) > 380) tuft(c, px, py, (34 + r() * 22) / z, i);
    else
      leaf(c, px, py, (20 + r() * 12) / z, r() * 3, leafGreen(0.3 + r() * 0.6));
  }
  for (const [i, [side, v, z, s, tilt]] of EYES.entries()) {
    const [x, y] = onHedge(side, v, z);
    lamps.add("eyes", catEyes(c, x, y, s, tilt + hash01(i, 2) * 0.06));
  }
  lamps.add("lantern", {
    ...LANTERN,
    pool: { x: LANTERN.x, y: 812, rx: 560, ry: 120 },
    reach: 1050,
    power: 1.5,
    halo: 0,
    shine: () => {},
  });
}

/** Duskveil's lantern, in its paw (chapter-3-gardener.ts stands it there). */
const LANTERN = { x: 1800, y: 640 };

const SCENE: NightScene<"lantern" | "eyes"> = {
  w: W,
  h: H,
  daylight,
  always: ["lantern", "eyes"],
  // Hardly any moon gets down here.
  moon: (x, y) =>
    0.5 *
    clamp01(1.25 - Math.hypot((x - LANTERN.x) / 1500, (y - LANTERN.y) / 900)),
};

export const LANE: Record<string, ScenePicture> = {
  "gardens-lane": {
    w: W,
    h: H,
    scale: DEN_SCALE,
    opaque: true,
    paint: (c) => paintMoonlit(c, SCENE),
  },
};
