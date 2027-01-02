/**
 * The Conductor Ring's great stair seen from its foot (chapter 7): steel
 * steps between copper hands, climbing the Ring's terraces to its deck. It is
 * drawn in true perspective, so below the eye a step shows its tread and
 * above it only its riser. Dark until switch three is thrown; then it lights
 * from the foot up, a flight at a time.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { bloom, css, ink, mix, trace, type Ctx, type RGB } from "./brush";
import { plate, slab, stormShade } from "./coilworks-form";
import { hazardBand } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";

const { h: H } = FRAME;
const HY = H * HORIZON;
type Pt = [number, number];

/** Where the eye stands: `f` units on the picture for a metre a metre away. */
export interface StairView {
  /** The stair's middle in the frame, and the eye's height in metres. */
  x: number;
  eye: number;
  f: number;
  /** How far off its first riser is, in metres. */
  from: number;
}

/** The stair itself, in metres. */
const STEP = { rise: 0.25, going: 0.36, half: 3.9 } as const;
const STEPS = 22;
const TOP = STEPS * STEP.rise;
/** The Ring's terraces beside it: each one's face, how far in, how high. */
const TERRACES = [
  { at: 6, from: 0, to: 2 },
  { at: 13, from: 2, to: 3.9 },
  { at: STEPS, from: 3.9, to: TOP },
] as const;
/** The flights it lights in, as steps from the foot. */
export const FLIGHTS = [
  [0, 6],
  [6, 11],
  [11, 16],
  [16, STEPS],
] as const;

export const pointOf =
  ({ x, eye, f, from }: StairView) =>
  /** A point `across`, `up` and `into` the stair, on the picture. */
  (across: number, up: number, into: number): Pt => {
    const z = from + into;
    return [x + (across * f) / z, HY + ((eye - up) * f) / z];
  };

const STEEL_DARK = mix(COIL.steelDeep, COIL.night, 0.25);

/** Step `i`: its riser, and the tread behind it if the eye is over it. */
function step(c: Ctx, view: StairView, i: number) {
  const at = pointOf(view);
  const { rise, going, half } = STEP;
  const into = i * going,
    foot = i * rise,
    head = foot + rise;
  if (head < view.eye)
    plate(
      c,
      [
        at(-half, head, into),
        at(half, head, into),
        at(half, head, into + going),
        at(-half, head, into + going),
      ],
      mix(COIL.steel, COIL.steelLit, 0.25),
      { line: 1.6, brushed: "along", foot: 0.2, round: 0.4 },
    );
  const [x0, y0] = at(-half, head, into),
    [x1, y1] = at(half, foot, into);
  slab(c, x0, y0, x1 - x0, y1 - y0, STEEL_DARK, {
    line: 1.7,
    grain: 0.5,
    brushed: "along",
    foot: 0.55,
    round: 0.6,
    pattern: (p) => {
      // Pressed studs along the riser, so its plate reads as steel.
      for (let m = -half + 0.3; m < half; m += 0.42) {
        const [sx, sy] = at(m, foot + rise * 0.42, into);
        p.beginPath();
        p.ellipse(sx, sy, 3.4, 2, 0, 0, Math.PI * 2);
        p.fillStyle = css(COIL.steelLit, 0.22);
        p.fill();
      }
    },
  });
  // The worn edge a foot lands on.
  const edge = (y1 - y0) * 0.24;
  slab(c, x0 - 2, y0 - edge * 0.4, x1 - x0 + 4, edge, COIL.steelLit, {
    line: 1.6,
    brushed: "along",
    foot: 0.3,
    round: 0.6,
    r: edge * 0.3,
  });
}

/** Lamp posts on every fourth step, and the copper hand they carry. */
const POST = { every: 4, tall: 1.05, out: STEP.half + 0.22 } as const;
export const postAt = (view: StairView, k: number, side: 1 | -1) => {
  const i = 1 + k * POST.every;
  const at = pointOf(view);
  const into = (i + 0.5) * STEP.going,
    foot = (i + 1) * STEP.rise;
  return {
    foot: at(side * POST.out, foot, into),
    head: at(side * POST.out, foot + POST.tall, into),
    size: view.f / (view.from + into),
  };
};
const POSTS = Math.floor((STEPS - 1) / POST.every);

function hands(c: Ctx, view: StairView) {
  const at = pointOf(view);
  for (const side of [-1, 1] as const) {
    // The stringer the steps stand between.
    const line = (across: number, lift: number): Pt[] => [
      at(side * across, lift, 0),
      at(side * across, TOP + lift, STEPS * STEP.going),
    ];
    const [a, b] = line(STEP.half, 0.1),
      [d, e] = line(STEP.half + 0.42, 0.1);
    const ground = at(side * (STEP.half + 0.42), 0, 0),
      inner = at(side * STEP.half, 0, 0);
    plate(c, [inner, a, b, e, d, ground], COIL.steel, {
      line: 2.4,
      grain: 0.5,
      foot: 0.4,
      brushed: "along",
    });
    for (let k = POSTS; k >= 0; k--) {
      const { foot, head, size } = postAt(view, k, side);
      const w = size * 0.09;
      slab(c, foot[0] - w / 2, head[1], w, foot[1] - head[1], COIL.steel, {
        line: 2,
        brushed: "upright",
      });
      slab(c, foot[0] - w, foot[1] - w * 0.7, w * 2, w * 0.8, COIL.iron, {
        line: 1.8,
        r: 2,
      });
    }
    const first = postAt(view, 0, side),
      last = postAt(view, POSTS, side);
    const t0 = first.size * 0.055,
      t1 = last.size * 0.055;
    plate(
      c,
      [
        [first.head[0], first.head[1] - t0],
        [last.head[0], last.head[1] - t1],
        [last.head[0], last.head[1] + t1],
        [first.head[0], first.head[1] + t0],
      ],
      COIL.copper,
      { line: 2.2, foot: 0.3, round: 0.6 },
    );
    for (let k = POSTS; k >= 0; k--) postLamp(c, view, k, side, false);
  }
}

/** The globe on a post's head: dark glass, or lit from within. */
export function postLamp(
  c: Ctx,
  view: StairView,
  k: number,
  side: 1 | -1,
  lit: boolean,
) {
  const { head, size } = postAt(view, k, side);
  const r = size * 0.1,
    [x, hy] = head,
    y = hy - r * 1.35;
  slab(c, x - r * 0.62, hy - r * 0.62, r * 1.24, r * 0.7, COIL.iron, {
    line: 1.8,
    r: 2,
  });
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r);
  g.addColorStop(
    0,
    css(lit ? [255, 255, 255] : mix(COIL.glassDark, COIL.steelLit, 0.7)),
  );
  g.addColorStop(
    lit ? 0.5 : 0.35,
    css(lit ? COIL.glassCore : mix(COIL.glassDark, COIL.haze, 0.4)),
  );
  g.addColorStop(1, css(lit ? COIL.glassLit : COIL.glassDark));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.9);
}

/** The stair, its lights still out, and its shade on the ground beside it. */
export function darkStair(c: Ctx, view: StairView) {
  const at = pointOf(view);
  const out = STEP.half + 0.42;
  stormShade(c, (s) => {
    trace(s, [
      at(-out - 0.5, 0, TERRACES[0].at * STEP.going),
      at(-out - 0.25, 0, -0.25),
      at(out + 0.25, 0, -0.25),
      at(out + 0.5, 0, TERRACES[0].at * STEP.going),
    ]);
    s.fill();
  });
  for (let i = STEPS - 1; i >= 0; i--) step(c, view, i);
  hands(c, view);
  hazardAcross(c, view);
}

/** The striped plate at the stair's foot. */
function hazardAcross(c: Ctx, view: StairView) {
  const at = pointOf(view);
  const [x0, y0] = at(-STEP.half - 0.4, 0, 0),
    [x1] = at(STEP.half + 0.4, 0, 0);
  hazardBand(c, x0, y0 - 2, x1 - x0, 16);
}

/** One flight's light, over the dark stair. */
export function flightLight(c: Ctx, view: StairView, flight: number) {
  const [from, to] = FLIGHTS[flight];
  const at = pointOf(view);
  const depth = STEPS * STEP.going;
  // It falls on the steps only, never on the stringers' faces beside them.
  c.save();
  trace(c, [
    at(-STEP.half, 0, 0),
    at(-STEP.half, 0.1, 0),
    at(-STEP.half, TOP + 0.1, depth),
    at(STEP.half, TOP + 0.1, depth),
    at(STEP.half, 0.1, 0),
    at(STEP.half, 0, 0),
  ]);
  c.clip();
  for (let i = to - 1; i >= from; i--) {
    const into = i * STEP.going;
    const [x0, y0] = at(-STEP.half, (i + 1) * STEP.rise, into),
      [x1, y1] = at(STEP.half, i * STEP.rise, into);
    lightRiser(c, x0, y0, x1, y1, 0.42);
  }
  lampPools(c, view, from, to);
  c.restore();
  if (flight === 0) {
    const [x, y] = at(0, 0, -0.5);
    bloom(c, x, y, 760, 70, COIL.glassLit, 0.26);
  }
  for (const { k, side } of lampsOn(from, to)) {
    const { head, foot, size } = postAt(view, k, side);
    bloom(
      c,
      foot[0] - side * size * 1.1,
      foot[1],
      size * 2.3,
      size * 0.55,
      COIL.glassLit,
      0.5,
    );
    postLamp(c, view, k, side, true);
    const y = head[1] - size * 0.135;
    bloom(c, head[0], y, size * 0.62, size * 0.6, COIL.glassLit, 0.55);
    bloom(c, head[0], y, size * 0.2, size * 0.2, COIL.glassCore, 0.9);
  }
}

/** The lamps of the steps `from` to `to`, far ones first. */
function lampsOn(from: number, to: number) {
  const on: { k: number; side: 1 | -1 }[] = [];
  for (let k = POSTS; k >= 0; k--) {
    const i = 1 + k * POST.every;
    if (i >= from && i < to) on.push({ k, side: -1 }, { k, side: 1 });
  }
  return on;
}

/**
 * What the lamps from step `from` to `to` throw on the steps: each pair's
 * pools reach past the middle and meet there, so the way up is lit all the
 * way across.
 */
function lampPools(c: Ctx, view: StairView, from: number, to: number) {
  for (const { k, side } of lampsOn(from, to)) {
    const { foot, size } = postAt(view, k, side);
    bloom(
      c,
      foot[0] - side * size * 0.9,
      foot[1],
      size * 3,
      size * 0.75,
      COIL.glassLit,
      0.42,
    );
    if (side > 0)
      bloom(c, view.x, foot[1], size * 3.4, size * 0.95, COIL.glassLit, 0.4);
  }
}

/** Warm light down one riser, brightest under the step's edge. */
function lightRiser(
  c: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  a: number,
  col: RGB = COIL.glassLit,
) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, css(col, a));
  g.addColorStop(1, css(col, a * 0.12));
  c.fillStyle = g;
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
}
