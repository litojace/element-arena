/**
 * The Roots' own brush: a root, as thick as a door or as thin as a string,
 * along a curve: round, barked along its length, lit on the side that faces
 * the light, moss where it is flat on top, a warm thin line round it.
 */
import { ROOTS } from "./roots-palette";
import { HALL } from "../roots-frame";
import { lit, toLight } from "./roots-light";
import {
  bloom,
  clamp01,
  css,
  fbm,
  INK_WARM,
  mix,
  pen,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";

export type Point = readonly [number, number];

export interface Spine {
  x: number;
  y: number;
  /** The way across it, a unit vector. */
  nx: number;
  ny: number;
  /** Half its thickness here. */
  r: number;
  /** How far along it is (px). */
  at: number;
  /** Between which of the points it was given: 2.5, halfway from the third. */
  part: number;
}

/** A smooth curve through `points` (Catmull-Rom), a step every `step` px. */
function smooth(points: readonly Point[], step: number) {
  const out: { x: number; y: number; part: number }[] = [];
  const p = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const n = Math.max(
      2,
      Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step),
    );
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const at = (j: 0 | 1) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push({ x: at(0), y: at(1), part: i + t });
    }
  }
  const [x, y] = points[points.length - 1];
  out.push({ x, y, part: points.length - 1 });
  return out;
}

export interface RootLook {
  /** Its thickness at its start and its end (px). */
  from: number;
  to: number;
  seed: number;
  /** Moss on its upper side, 0 to 1. */
  moss?: number;
  /** Paled into the dark at the back, 0 to 1. */
  far?: number;
  /** A path worn along its top, 0 to 1: the Long Root. */
  worn?: number;
  /** How much it swells at its start and at its end, where it grows out of something. */
  flare?: readonly [number, number];
  /** Over how many px it grows from nothing at its start: a toe, a branch. */
  grows?: number;
  /** How long it keeps its first thickness: 1 thins evenly, 3 only late. */
  holds?: number;
  /** How long a step of it is (px): 5, or shorter where it is seen up close. */
  step?: number;
}

/** Its spine: the curve, with swellings and knuckles on its thickness. */
export function spineOf(points: readonly Point[], look: RootLook): Spine[] {
  const line = smooth(points, look.step ?? 5);
  const [swells, spreads] = look.flare ?? [0, 0];
  const along = [0];
  for (let i = 1; i < line.length; i++)
    along.push(
      along[i - 1] +
        Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y),
    );
  const whole = along[along.length - 1];
  const spine = line.map(({ x, y, part }, i) => {
    const p = line[Math.max(0, i - 1)],
      q = line[Math.min(line.length - 1, i + 1)];
    const at = along[i],
      d = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      thick =
        look.from + (look.to - look.from) * (at / whole) ** (look.holds ?? 1);
    const swell =
      1 +
      (fbm(at / 170, look.seed * 3.1, look.seed, 3) - 0.5) * 0.5 +
      swells * Math.exp(-at / (look.from * 0.9)) +
      spreads * Math.exp(-(whole - at) / (look.to * 0.9));
    return {
      x,
      y,
      nx: -(q.y - p.y) / d,
      ny: (q.x - p.x) / d,
      r:
        (thick / 2) *
        swell *
        (look.grows ? Math.min(1, Math.sqrt(at / look.grows)) : 1),
      at,
      part,
    };
  });
  return [...spine, ...roundEnd(spine)];
}

/** Its end seen from a little above: a flat round, not a straight cut. */
function roundEnd(spine: readonly Spine[]): Spine[] {
  const end = spine[spine.length - 1];
  const out = { x: end.ny, y: -end.nx },
    deep = end.r * 0.24;
  if (deep < 1) return [];
  return [0.4, 0.7, 0.87, 0.96, 1].map((t) => ({
    ...end,
    x: end.x + out.x * deep * t,
    y: end.y + out.y * deep * t,
    r: end.r * Math.sqrt(1 - t * t),
    at: end.at + deep * t,
  }));
}

/** Whether a round of its thickness here stays inside it: not by an end. */
const isInside = (spine: readonly Spine[], i: number) =>
  spine[i].at > spine[i].r &&
  spine[spine.length - 1].at - spine[i].at > spine[i].r;

/** The spine as one fat stroke, `more` px past its sides; its ends are cut. */
function body(
  c: Ctx,
  { spine, only: [from, to] = [0, spine.length - 1] }: Limb,
  more: number,
  col: string,
) {
  c.fillStyle = col;
  for (let i = from; i < to; i++) {
    const s = spine[i],
      e = spine[i + 1];
    if (isInside(spine, i)) {
      c.beginPath();
      c.arc(s.x, s.y, s.r + more, 0, Math.PI * 2);
      c.fill();
    }
    trace(c, [
      [s.x + s.nx * (s.r + more), s.y + s.ny * (s.r + more)],
      [e.x + e.nx * (e.r + more), e.y + e.ny * (e.r + more)],
      [e.x - e.nx * (e.r + more), e.y - e.ny * (e.r + more)],
      [s.x - s.nx * (s.r + more), s.y - s.ny * (s.r + more)],
    ]);
    c.fill();
  }
}

/** The outline of a band `wide` px wide along `points`: a body, not a line. */
export function band(c: Ctx, points: readonly Point[], wide: number) {
  const sides = points.map(([x, y], i) => {
    const [px, py] = points[Math.max(0, i - 1)],
      [qx, qy] = points[Math.min(points.length - 1, i + 1)];
    const d = Math.hypot(qx - px, qy - py) || 1;
    const nx = (-(qy - py) / d) * (wide / 2),
      ny = ((qx - px) / d) * (wide / 2);
    return { a: [x + nx, y + ny] as const, b: [x - nx, y - ny] as const };
  });
  trace(c, [...sides.map((s) => s.a), ...sides.map((s) => s.b).reverse()]);
}

/** A ridge of noise: near 1 along thin wandering lines (bark's furrows). */
const furrow = (x: number, y: number, seed: number) =>
  1 - Math.abs(2 * fbm(x, y, seed, 3) - 1);

function barkAt(s: Spine, v: number, look: RootLook): RGB {
  const x = s.x + s.nx * s.r * v,
    y = s.y + s.ny * s.r * v;
  const across = v * s.r;
  // Round: the way this strip faces, against the way to the light; a root
  // stands out of the wall, so its middle always gets some.
  const to = toLight(x, y);
  const side = (s.nx * to.x + s.ny * to.y) * v;
  const face = Math.sqrt(Math.max(0, 1 - v * v));
  const grooves = clamp01(
    (furrow(s.at / 120, across / 11, look.seed + 5) - 0.86) * 7,
  );
  const fibre = fbm(s.at / 46, across / 4, look.seed + 9, 3) - 0.5;
  const patch = fbm(s.at / 210, across / 60, look.seed + 13, 2) - 0.5;
  let k = side * 0.75 + face * 0.55 - 0.42 + fibre * 0.5 + patch * 0.4;
  k -= grooves * 0.75;
  // Up is -y: how much this strip is on top.
  const top = clamp01(-(s.ny * v) * 1.15);
  let col = lit(
    ROOTS.bark,
    ROOTS.barkLit,
    ROOTS.barkDeep,
    Math.max(-1, Math.min(1, k)),
    x,
    y,
  );
  // The path along it shows where we look down on it: scuffed, earthy.
  const path =
    (look.worn ?? 0) *
    clamp01((top - 0.12) * 5) *
    clamp01((1 - top) * 6) *
    clamp01((y - HALL.eye) / 90);
  if (path) {
    const scuffs = fbm(s.at / 22, across / 9, look.seed + 31, 3) - 0.5;
    const earth = lit(
      ROOTS.earthLit,
      ROOTS.barkLit,
      ROOTS.earth,
      0.35 + scuffs,
      x,
      y,
    );
    col = mix(col, earth, path * 0.75);
  }
  const moss = path ? 0 : (look.moss ?? 0);
  if (moss) {
    const grows =
      clamp01((top - 0.2) * 2.2) *
      clamp01(
        (fbm(s.at / 70, across / 24, look.seed + 21, 4) - 0.62 + moss * 0.3) *
          6,
      );
    const green = lit(ROOTS.moss, ROOTS.mossLit, ROOTS.barkDeep, k * 0.8, x, y);
    col = mix(col, green, grows * 0.85);
  }
  return mix(col, ROOTS.dusk, look.far ?? 0);
}

/** A root ready to paint: its spine and its look. */
export interface Limb {
  spine: readonly Spine[];
  look: RootLook;
  /** Only this stretch of its steps, from and to (what lies in front). */
  only?: readonly [number, number];
}
export const limb = (points: readonly Point[], look: RootLook): Limb => ({
  spine: spineOf(points, look),
  look,
});

/**
 * Paint limbs that grow out of each other as one: one line round them all,
 * then the bark of each, so none is cut off from the next.
 */
export function drawLimbs(c: Ctx, limbs: readonly Limb[]) {
  for (const one of limbs) {
    const { look } = one;
    const far = look.far ?? 0;
    const widest = Math.max(look.from, look.to) / 2;
    const line = pen(Math.min(3.6, 1.3 + widest * 0.035)) * (1 - far * 0.5);
    body(c, one, line, css(mix(INK_WARM, ROOTS.dusk, far * 0.8)));
  }
  for (const one of limbs) bark(c, one);
}

/**
 * Paint only the steps `from` to `to` of a limb already painted whole, over
 * what now hides it: the same strokes, cut to that stretch, so neither end
 * shows where it stops.
 */
export function drawAgain(c: Ctx, one: Limb, from: number, to: number) {
  const room = 5;
  c.save();
  c.beginPath();
  for (let i = from; i < to; i++) {
    const s = one.spine[i],
      e = one.spine[i + 1];
    const side = (p: Spine, way: number): Point => [
      p.x + p.nx * (p.r + room) * way,
      p.y + p.ny * (p.r + room) * way,
    ];
    const quad = [side(s, 1), side(e, 1), side(e, -1), side(s, -1)];
    quad.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  }
  c.clip();
  drawLimbs(c, [{ ...one, only: [from, to] }]);
  c.restore();
}

function bark(
  c: Ctx,
  { spine, look, only: [from, to] = [0, spine.length - 1] }: Limb,
) {
  // Under the strips, so a bend's outside has no gaps.
  for (let i = from; i < to; i++) {
    const s = spine[i];
    if (!isInside(spine, i)) continue;
    c.fillStyle = css(barkAt(s, 0, look));
    c.beginPath();
    c.arc(s.x, s.y, Math.max(0, s.r - 0.6), 0, Math.PI * 2);
    c.fill();
  }
  const strips = Math.max(
    5,
    Math.ceil((Math.max(...spine.map((s) => s.r)) * 2) / 2.4),
  );
  for (let i = from; i < to; i++) {
    const s = spine[i],
      e = spine[i + 1];
    const thick = (s.r * 2) / strips;
    for (let j = 0; j < strips; j++) {
      // Its outermost strips stay inside its line.
      const v = (((j + 0.5) / strips) * 2 - 1) * (1 - 0.4 / Math.max(1, s.r));
      band(
        c,
        [
          [s.x + s.nx * s.r * v, s.y + s.ny * s.r * v],
          // A little into the next step, so no seam shows between them.
          [
            e.x + e.nx * e.r * v + (e.x - s.x) * 0.25,
            e.y + e.ny * e.r * v + (e.y - s.y) * 0.25,
          ],
        ],
        thick + 0.9,
      );
      c.fillStyle = css(barkAt(s, v, look));
      c.fill();
    }
  }
}

/** Paint a root along `points`; what it returns places things on it. */
export function root(c: Ctx, points: readonly Point[], look: RootLook) {
  const one = limb(points, look);
  drawLimbs(c, [one]);
  return one.spine;
}

/** Where a root goes into the floor, or into the roof. */
export interface Foot {
  x: number;
  y: number;
  /** How thick it is there. */
  thick: number;
  /** 1 on a floor, -1 in a roof. */
  way: 1 | -1;
}

/**
 * A root never just stops at a floor or a roof: it spreads into toes that
 * run on over the ground, thinner and thinner, and go in.
 */
function toes({ x, y, thick, way }: Foot, look: RootLook, trunk: Limb) {
  const r = rng(look.seed * 7 + Math.round(y));
  const many = 8;
  /** The trunk's own middle at a height: a leaning one's toes leave it there. */
  const middle = (at: number) =>
    trunk.spine.reduce((best, s) =>
      Math.abs(s.y - at) < Math.abs(best.y - at) ? s : best,
    ).x;
  return Array.from({ length: many }, (_, i) => {
    const a = (i / many) * Math.PI * 2 + 0.3 + (r() - 0.5) * 0.45;
    const cos = Math.cos(a),
      sin = Math.sin(a);
    const long = thick * (0.9 + r() ** 2 * 1.9);
    const out = cos * (thick * 0.42 + long);
    // Flat on the ground, and the ground runs back from us.
    const down = sin * long * 0.2 * way;
    const leaves = thick * (1.1 + r() * 0.7) * way;
    const points: Point[] = [
      [middle(y - leaves) + cos * thick * 0.14, y - leaves],
      [middle(y - leaves * 0.42) + cos * thick * 0.32, y - leaves * 0.42],
      [x + out * 0.56, y + down * 0.55 - thick * 0.09 * way],
      [x + out * 0.8 + (r() - 0.5) * thick * 0.2, y + down * 0.85],
      [x + out, y + down + thick * 0.03 * way],
    ];
    const width = thick * (0.4 + r() * 0.16);
    return {
      behind: sin < 0,
      sin,
      limb: limb(points, {
        ...look,
        from: width,
        to: 2,
        flare: undefined,
        worn: 0,
        grows: Math.abs(leaves) * 0.9,
        seed: look.seed * 3 + i,
      }),
    };
  }).sort((p, q) => p.sin - q.sin);
}

/** Paint a trunk with its feet: toes behind it, then it and the rest as one. */
export function drawPlanted(
  c: Ctx,
  trunk: readonly Limb[],
  look: RootLook,
  feet: readonly Foot[],
) {
  const all = feet.flatMap((foot) => toes(foot, look, trunk[0]));
  const of = (behind: boolean) =>
    all.filter((toe) => toe.behind === behind).map((toe) => toe.limb);
  drawLimbs(c, of(true));
  drawLimbs(c, [...trunk, ...of(false)]);
}

/** A root along `points` that stands in the floor, in the roof, or in both. */
export function plantedRoot(
  c: Ctx,
  points: readonly Point[],
  look: RootLook,
  set: { roof?: boolean; floor?: boolean },
) {
  const one = limb(points, look);
  const [x0, y0] = points[0],
    [x1, y1] = points[points.length - 1];
  const feet: Foot[] = [];
  if (set.roof) feet.push({ x: x0, y: y0, thick: look.from, way: -1 });
  if (set.floor) feet.push({ x: x1, y: y1, thick: look.to, way: 1 });
  drawPlanted(c, [one], look, feet);
  return one.spine;
}

/**
 * Thin rootlets off a root, each from its lower or outer side, hanging.
 * Painted before the root, which covers where they leave it.
 */
export function rootlets(
  c: Ctx,
  spine: readonly Spine[],
  many: number,
  long: number,
  seed: number,
  far = 0,
) {
  const r = rng(seed);
  const onIt = (x: number, y: number) =>
    spine.some((s) => Math.hypot(s.x - x, s.y - y) < s.r + 3);
  for (let i = 0; i < many; i++) {
    const s = spine[Math.floor((0.06 + r() * 0.88) * (spine.length - 1))];
    const v = s.ny >= 0 ? 1 : -1;
    const x = s.x + s.nx * s.r * v * 0.5,
      y = s.y + s.ny * s.r * v * 0.5;
    const len = long * (0.4 + r() * 0.8);
    const thick = 2.5 + r() * 4;
    // Off an upright root it leans out before it hangs.
    const out = s.nx * v * (s.r * 0.6 + len * 0.3) + (r() - 0.5) * len * 0.3;
    // None lies over the root itself (inside a bend).
    if (onIt(x + out * 0.8, y + len * 0.6)) continue;
    root(
      c,
      [
        [x, y],
        [x + out * 0.55, y + len * 0.22],
        [x + out * 0.85, y + len * 0.6],
        [x + out, y + len],
      ],
      { from: thick, to: 1, seed: seed + i, far },
    );
  }
}

/** Where a root's tip goes into the floor: the earth it pushed up over it. */
export function goesIn(c: Ctx, x: number, y: number, s: number) {
  bloom(
    c,
    x,
    y,
    s,
    s * 0.34,
    lit(ROOTS.earth, ROOTS.earthLit, ROOTS.earthDeep, 0.1, x, y),
    0.95,
  );
}
