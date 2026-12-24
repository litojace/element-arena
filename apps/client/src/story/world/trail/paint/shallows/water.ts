/**
 * Water lying on the Flats beside the road: the lily pans under Driftdock,
 * a pool the current runs through, and the pool Glacelle froze over. Each
 * is a low shape on the ground, its foot the near bank, in the comic's
 * water and ice.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import {
  iceLines,
  poolIce,
} from "../../../../comic/scenery/paint/shallows-reeds";
import type { Stand } from "../stand";
import { SHALLOWS_SHAPES } from "./shapes";

interface Pool {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  seed: number;
  /** How broken its bank is: 0 for a pool the tide has worn smooth. */
  rough: number;
}

const poolOf = (s: Stand, kind: "lilyPan" | "tidePool" | "frostPool"): Pool => {
  const { w, h } = SHALLOWS_SHAPES[kind];
  const ry = (h * s.k) / 2;
  return {
    cx: s.x,
    cy: s.y - ry,
    rx: (w * s.k) / 2,
    ry,
    seed: s.seed,
    // Frozen as it ran, in tongues and bays.
    rough: kind === "frostPool" ? 0.75 : 0,
  };
};

/** How far the bank reaches at angle `a`, against the pool's own radii. */
const bank = (p: Pool, a: number) =>
  0.8 +
  0.2 * fbm(Math.cos(a) * 1.4 + 3, Math.sin(a) * 1.4 + 3, p.seed, 2) * 1.6 -
  0.06 +
  p.rough *
    (fbm(Math.cos(a) * 2.6 + 9, Math.sin(a) * 2.6 + 9, p.seed + 2, 3) - 0.5);

/** How deep (x, y) lies in the pool: 1 at its middle, 0 at the bank. */
const depthIn = (p: Pool, x: number, y: number) => {
  const dx = (x - p.cx) / p.rx,
    dy = (y - p.cy) / p.ry;
  return 1 - Math.hypot(dx, dy) / bank(p, Math.atan2(dy, dx));
};

/** Points round a pool's bank. */
const EDGE = 96;

function outline(c: Ctx, p: Pool, grow = 1) {
  const pts = Array.from({ length: EDGE }, (_, i) => {
    const a = (i / EDGE) * Math.PI * 2;
    const r = bank(p, a) * grow;
    return [
      p.cx + Math.cos(a) * p.rx * r,
      p.cy + Math.sin(a) * p.ry * r,
    ] as const;
  });
  trace(c, pts);
}

const boxOf = (p: Pool) => ({
  x: p.cx - p.rx * 1.1,
  y: p.cy - p.ry * 1.1,
  w: p.rx * 2.2,
  h: p.ry * 2.2,
});

/** The damp sand round it, then the water, `at` colouring each texel. */
function water(
  c: Ctx,
  p: Pool,
  at: (deep: number, x: number, y: number) => RGB,
) {
  outline(c, p, 1.07);
  c.fillStyle = css(SHALLOWS.sandDeep, 0.45);
  c.fill();
  outline(c, p);
  c.fillStyle = css(SHALLOWS.lagoon);
  c.fill();
  outline(c, p);
  grain(c, boxOf(p), 1, (x, y) => at(clamp01(depthIn(p, x, y)), x, y));
  outline(c, p);
  ink(c, 1.2, 0.4);
}

/** Still, clear water: shoal at the bank, the sky in its middle. */
const still = (p: Pool) => (deep: number, x: number, y: number) => {
  let col = mix(
    mix(SHALLOWS.sandWet, SHALLOWS.shoal, 0.6),
    mix(SHALLOWS.lagoon, SHALLOWS.skyHigh, 0.35),
    clamp01(deep * 2.6),
  );
  col = tone(col, (fbm(x / 26, y / 2.4, p.seed + 1, 2) - 0.5) * 0.3);
  if (deep < 0.05) col = mix(col, SHALLOWS.foam, 0.55);
  return col;
};

const PAD_GREEN = mix(SHALLOWS.moss, SHALLOWS.lagoon, 0.18);
const PETAL = mix(SHALLOWS.corals[0], SHALLOWS.pearl, 0.5);

/** A lily pad floating at (x, y): round, foreshortened, one slit cut in. */
function pad(c: Ctx, x: number, y: number, r: number, turn: number) {
  const shape = (dy: number) => {
    c.beginPath();
    c.moveTo(x, y + dy);
    c.ellipse(x, y + dy, r, r * 0.42, 0, turn + 0.3, turn + Math.PI * 2 - 0.3);
    c.closePath();
  };
  shape(r * 0.12);
  c.fillStyle = css(SHALLOWS.seaDeep, 0.45);
  c.fill();
  shape(0);
  c.fillStyle = css(tone(PAD_GREEN, 0.08));
  c.fill();
  ink(c, 1.1, 0.55);
  c.save();
  shape(0);
  c.clip();
  c.beginPath();
  c.ellipse(x - r * 0.2, y - r * 0.12, r * 0.66, r * 0.22, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(PAD_GREEN, 0.3), 0.75);
  c.fill();
  c.restore();
}

/** A lily open on the water: a back row of petals, a front one, gold. */
function lily(c: Ctx, x: number, y: number, r: number) {
  for (const [n, len, light] of [
    [5, 1, -0.04],
    [4, 0.78, 0.16],
  ] as const)
    for (let i = 0; i < n; i++) {
      const lean = (i - (n - 1) / 2) * (n === 5 ? 0.62 : 0.56);
      const tx = x + Math.sin(lean) * r * len * 1.1,
        ty = y - Math.cos(lean) * r * len;
      const nx = Math.cos(lean) * r * 0.32,
        ny = Math.sin(lean) * r * 0.32;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo((x + tx) / 2 - nx, (y + ty) / 2 - ny, tx, ty);
      c.quadraticCurveTo((x + tx) / 2 + nx, (y + ty) / 2 + ny, x, y);
      c.closePath();
      c.fillStyle = css(tone(PETAL, light));
      c.fill();
      ink(c, 0.9, 0.5);
    }
  c.beginPath();
  c.arc(x, y - r * 0.3, r * 0.2, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.paintSun);
  c.fill();
}

/** Where the pads lie in a pan, as shares of its radii: far ones first. */
const PADS = [
  [-0.3, -0.5, 7],
  [0.28, -0.46, 8],
  [-0.6, -0.08, 9],
  [0.02, -0.12, 8],
  [0.6, 0.02, 10],
  [-0.28, 0.28, 11],
  [0.24, 0.4, 10],
] as const;

export function lilyPan(c: Ctx, s: Stand) {
  const p = poolOf(s, "lilyPan");
  water(c, p, still(p));
  floatingPads(c, s);
}

/** The pan's pads and lilies by themselves, on whatever water is there. */
export function floatingPads(c: Ctx, s: Stand) {
  const p = poolOf(s, "lilyPan");
  const r = rng(s.seed);
  PADS.forEach(([u, v, size], i) => {
    const x = p.cx + u * p.rx,
      y = p.cy + v * p.ry;
    pad(c, x, y, size * s.k, r() * Math.PI * 2);
    if (i % 3 === 1) lily(c, x + size * 0.2 * s.k, y - 1.5 * s.k, 9 * s.k);
  });
}

/** The current's lines across a pool: along and down it in shares of its
 * half width and height, and how long each is. */
const FLOW = [
  [-0.3, -0.42, 0.34],
  [0.34, -0.2, 0.42],
  [-0.12, 0.08, 0.5],
  [0.42, 0.34, 0.3],
  [-0.4, 0.46, 0.26],
] as const;

/**
 * The tide running through a pool. The pool is the Flats' own water
 * (land.ts, FOOTING), so only its flow is drawn here: thin lines of foam
 * bending with it, faint at both ends.
 */
export function tidePool(c: Ctx, s: Stand) {
  const { cx, cy, rx, ry } = poolOf(s, "tidePool");
  c.lineCap = "round";
  c.lineWidth = pen(2.2);
  for (const [u, v, half] of FLOW) {
    const x = cx + u * rx,
      y = cy + v * ry,
      long = half * rx;
    const g = c.createLinearGradient(x - long, 0, x + long, 0);
    g.addColorStop(0, css(SHALLOWS.foam, 0));
    g.addColorStop(0.45, css(SHALLOWS.foam, 0.8));
    g.addColorStop(1, css(SHALLOWS.foam, 0));
    c.strokeStyle = g;
    c.beginPath();
    c.moveTo(x - long, y + 1.2 * s.k);
    c.bezierCurveTo(
      x - long * 0.4,
      y - 1.6 * s.k,
      x + long * 0.3,
      y + 2 * s.k,
      x + long,
      y - 0.8 * s.k,
    );
    c.stroke();
  }
}

/** The pool Glacelle froze over, rime along its bank. */
export function frostPool(c: Ctx, s: Stand) {
  const p = poolOf(s, "frostPool");
  outline(c, p, 1.07);
  c.fillStyle = css(SHALLOWS.foam, 0.8);
  c.fill();
  c.save();
  outline(c, p);
  c.clip();
  poolIce(c, boxOf(p), (x, y) => depthIn(p, x, y) + 0.02);
  c.save();
  // The comic's cracks are its pool's size: brought down to this one.
  c.translate(p.cx, p.cy);
  c.scale(0.24 * s.k, 0.24 * s.k);
  iceLines(c, [
    [-60, 10, 0.4],
    [40, -20, 2.8],
    [90, 30, 0.1],
  ]);
  c.restore();
  c.restore();
  outline(c, p);
  c.lineWidth = pen(1.3);
  c.strokeStyle = css(SHALLOWS.iceDeep, 0.7);
  c.stroke();
}
