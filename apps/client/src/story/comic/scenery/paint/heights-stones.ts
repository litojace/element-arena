/**
 * Dozy Heights' ground: stones that float in the sea of cloud (a top of
 * sage turf over lavender rock that tapers to hanging points, as the Cloud
 * Deck's islets are: world-art/cloud-deck-parts.ts), the rope bridges
 * between them, and the marble stepping stones up to the Nest.
 *
 * A stone's top shows as a flat ellipse only under the horizon (we look down
 * on it); a step above the horizon shows its underside alone.
 */
import {
  blob,
  clamp01,
  css,
  fbm,
  ink,
  mix,
  pen,
  rng,
  texture,
  trace,
  type Ctx,
} from "./brush";
import { form } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";
import {
  frontRim,
  hang,
  onTurf,
  rockFoot,
  rockUnder,
  topRim,
} from "./heights-outline";
import { cracks, rockFace, root } from "./heights-rock";

export interface Stone {
  /** The middle of its top, and the top's half width and half depth. */
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** How far its rock hangs under the front edge. */
  depth: number;
  seed: number;
  crystals?: readonly Crystal[];
  /** A stretch of the front edge (0..1, and how far to each side) no root goes over: one right under a thing standing there reads as its tail. */
  bare?: { at: number; wide: number };
  /** How square its top is: 1 (none said) an ellipse, less a fuller one, broad at its ends. */
  full?: number;
  /** Its east half runs straight, then rounds off over this far. */
  cap?: number;
  /**
   * Seen whole, both ends of it: its rock follows the lip right out to them,
   * roots hang only where there is rock behind them, and the grass over the
   * lip runs on as one edge. (A picture's stones run out of the picture.)
   */
  whole?: boolean;
}
/** A cluster of amethysts in a stone's rock. */
export interface Crystal {
  /** Where: along the front (0..1), and down the rock there (0..1). */
  at: number;
  down: number;
  shards: number;
  size: number;
  /** Which way it grows, from upright, in radians. */
  lean: number;
}
/** A spot on a stone's top: `u`, `v` from -1 to 1 across and back to front. */
export const on = (s: Stone, u: number, v: number): [number, number] => [
  s.x + u * s.rx,
  s.y + v * s.ry,
];

/** The stone: its rock, its turf, tufts over the lip, a crystal seam. */
export function floatingStone(c: Ctx, s: Stone, light: HeightsLight) {
  const front = frontRim(s);
  const x0 = front[0][0],
    x1 = front[front.length - 1][0];
  const under = rockFoot(s, front);
  const rock = [...front, ...under];
  const top = s.y - s.ry,
    bottom = s.y + s.ry + s.depth * 1.3;
  c.save();
  trace(c, rock);
  c.clip();
  rockFace(c, { x: x0, y: top, w: x1 - x0, h: bottom - top }, light, {
    seed: s.seed,
    // The points pale into the cloud's own violet air.
    sink: { into: light.cloudShade, from: 0.5, most: 0.75 },
  });
  const along = (t: number) => front[Math.round(t * (front.length - 1))];
  const r = rng(s.seed + 40);
  cracks(
    c,
    Array.from({ length: Math.round(s.rx / 48) }, () => {
      const t = 0.1 + r() * 0.8;
      const [x, y] = along(t);
      return [x, y + 6 + hang(s, t) * r() * 0.4] as const;
    }),
    s.depth * 0.45,
    s.seed,
  );
  // Shade under the turf's lip.
  c.beginPath();
  front.forEach(([x, y], i) => (i ? c.lineTo(x, y + 7) : c.moveTo(x, y + 7)));
  c.lineWidth = pen(16);
  c.strokeStyle = css(HEIGHTS.rockDeep, 0.5);
  c.stroke();
  c.restore();
  c.beginPath();
  under.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  ink(c, 2.2, 0.42);
  crystals(c, s, front, light);
  turf(c, s, light);
  // Roots that found their way over the edge.
  for (const { x, y, long, seed } of rootsOf(s, front, under, r))
    root(c, x, y + 3, long, seed, light);
}

/** How far down the rock behind it a root may reach, and the shortest one. */
const ROOT_REACH = 0.7;
const ROOT_LEAST = 18;

/** The roots over its lip, a whole stone's only where rock is behind them. */
export function rootsOf(
  s: Stone,
  front: readonly [number, number][],
  foot: readonly [number, number][],
  r: () => number,
) {
  const count = Math.max(2, Math.round(s.rx / 75));
  return Array.from({ length: count }, (_, i) => {
    const t = 0.16 + ((i + r() * 0.7) / count) * 0.7;
    const [x, y] = front[Math.round(rootAt(s, t) * (front.length - 1))];
    const long = 26 + hang(s, t) * (0.2 + r() * 0.3);
    const most = s.whole ? rockUnder(foot, x, y) * ROOT_REACH : Infinity;
    return { x, y, long: Math.min(long, most), seed: s.seed * 31 + i * 7 };
  }).filter(({ long }) => long >= ROOT_LEAST);
}

/** Where a root goes over the edge: `t` along it, or well to the side of what stands there. */
function rootAt(s: Stone, t: number) {
  const { bare } = s;
  if (!bare || Math.abs(t - bare.at) >= bare.wide) return t;
  return bare.at + (t < bare.at ? -bare.wide : bare.wide);
}

/**
 * Amethysts on the rock's face, with their own faint light. No two clusters
 * are alike (LEAD, 22 Dec: one shape, twice on every stone, read as a
 * stamp): each grows its own number of shards, its own size and lean, and
 * many a stone has only one.
 */
function crystals(
  c: Ctx,
  s: Stone,
  front: [number, number][],
  light: HeightsLight,
) {
  for (const { at, down, shards, size, lean } of s.crystals ?? []) {
    const [x, y] = front[Math.round(at * (front.length - 1))];
    const cy = y + 16 + hang(s, at) * down;
    const r = rng(s.seed + Math.round(at * 100));
    blob(c, x, cy, 50 * size, 36 * size, HEIGHTS.crystal, 0.34);
    // Tall by its middle, shorter to the sides; the outer ones first.
    const grown = Array.from({ length: shards }, (_, i) => {
      const k = i - (shards - 1) / 2;
      return {
        k,
        a: lean + k * (0.26 + r() * 0.16),
        h: size * (31 - Math.abs(k) * 6 - r() * 9),
        w: size * (3.6 + r() * 2.2),
      };
    }).sort((p, q) => Math.abs(q.k) - Math.abs(p.k));
    for (const { k, a, h, w } of grown) {
      const bx = x + k * 5.5 * size;
      const dir = [Math.sin(a), -Math.cos(a)],
        across = [dir[1], -dir[0]];
      const p = (d: number, v: number): [number, number] => [
        bx + dir[0] * d + across[0] * v,
        cy + 10 + dir[1] * d + across[1] * v,
      ];
      const shape = [
        p(0, -w * 0.7),
        p(h * 0.72, -w),
        p(h, 0),
        p(h * 0.72, w),
        p(0, w * 0.7),
      ];
      trace(c, shape);
      c.fillStyle = css(HEIGHTS.crystal);
      c.fill();
      // Its side away from the sun.
      const v = light.side < 0 ? -1 : 1;
      trace(c, [p(0, 0), p(h, 0), p(h * 0.72, v * w), p(0, v * w * 0.7)]);
      c.fillStyle = css(HEIGHTS.plum, 0.55);
      c.fill();
      trace(c, shape);
      ink(c, 1.4, 0.55);
    }
  }
}

function turf(c: Ctx, s: Stone, light: HeightsLight) {
  const rim = topRim(s);
  c.save();
  trace(c, rim);
  c.fillStyle = css(HEIGHTS.turf);
  c.fill();
  trace(c, rim);
  c.clip();
  texture(
    c,
    s.x - s.rx * 1.15,
    s.y - s.ry * 1.15,
    s.rx * 2.3,
    s.ry * 2.3,
    2,
    (x, y) => {
      const n = 0.5 + (fbm(x / 90, y / 16, s.seed + 11, 3) - 0.5) * 0.7;
      const f = fbm(x / 5, y / 3, s.seed + 12, 2) - 0.5;
      let col = mix(HEIGHTS.turfDeep, HEIGHTS.turf, clamp01(n * 1.9 - 0.3));
      col = mix(col, HEIGHTS.turfLit, clamp01(n * 2.2 - 1.05));
      col = lit(
        col,
        light.side * ((x - s.x) / s.rx) * 0.55 + 0.12 + f * 0.7,
        light,
      );
      return [col[0], col[1], col[2], 255];
    },
  );
  c.restore();
  trace(c, rim);
  ink(c, 2, 0.4);
  // Tufts hanging over the lip.
  const r = rng(s.seed + 13);
  for (const { x, y, hangs, slope } of lipSpots(s, r)) {
    const h = (5 + r() * 10) * hangs,
      lean = (r() - 0.5) * 7 * hangs;
    c.beginPath();
    c.moveTo(x - 4, y - 2 - 4 * slope);
    c.quadraticCurveTo(x - 2 + lean, y + h * 0.5, x + lean, y + h);
    c.quadraticCurveTo(
      x + 3 + lean * 0.5,
      y + h * 0.5,
      x + 4,
      y - 2 + 4 * slope,
    );
    c.closePath();
    const u = (x - s.x) / s.rx;
    c.fillStyle = css(
      lit(r() < 0.5 ? HEIGHTS.turf : HEIGHTS.turfDeep, light.side * u, light),
    );
    c.fill();
  }
}

/** Between two blades over a whole stone's lip, in units along it. */
const BLADE = 5.4;

/**
 * Where the grass hangs over the lip, how freely (0..1), and how the lip
 * slopes there. Round a whole stone's ends it shortens to nothing as the
 * edge turns away: grass hangs down, not out from a side.
 */
function* lipSpots(s: Stone, r: () => number) {
  const front = frontRim(s);
  for (let i = 1; i < front.length - 1; i++) {
    const [ax, ay] = front[i],
      [bx, by] = front[i + 1];
    const long = Math.hypot(bx - ax, by - ay);
    const level = clamp01(((bx - ax) / long - 0.2) / 0.6);
    const n = s.whole ? Math.floor(long / BLADE + r()) : Math.ceil(s.rx / 60);
    if (s.whole && level < 0.35) continue;
    for (let k = 0; k < n; k++) {
      const t = r();
      yield {
        x: ax + (bx - ax) * t,
        y: ay + (by - ay) * t,
        hangs: s.whole ? level : 1,
        slope: s.whole ? Math.max(-1, Math.min(1, (by - ay) / (bx - ax))) : 0,
      };
    }
  }
}

/** Paint only on a stone's top: a shade that reaches its edge stops there. */
export function onTop(c: Ctx, s: Stone, draw: () => void) {
  c.save();
  trace(c, topRim(s));
  c.clip();
  draw();
  c.restore();
}

/** How far inside a whole stone's rim its tufts and flowers have their feet. */
export const FOOT_IN = 6;

/** Where the meadow's tufts grow: every foot on the turf of a whole stone. */
export function meadowSpots(s: Stone, n: number, r: () => number) {
  return Array.from({ length: n }, () => {
    if (s.whole) return on(s, r() * 2 - 1, r() * 2 - 1);
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r()) * 0.9;
    return on(s, Math.cos(a) * d, Math.sin(a) * d);
  }).filter(([x, y]) => !s.whole || onTurf(s, x, y, FOOT_IN));
}

/** Small tufts and pale flowers over a stone's top, clear of `keep`. */
export function meadow(
  c: Ctx,
  s: Stone,
  n: number,
  light: HeightsLight,
  keep: (x: number, y: number) => boolean = () => true,
) {
  const r = rng(s.seed + 21);
  const spots = meadowSpots(s, n, r).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of spots) {
    const flower = r() < 0.2;
    const h = 5 + r() * 6,
      k = r();
    if (!keep(x, y)) continue;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(x + i * 2, y);
      c.quadraticCurveTo(x + i * 3, y - h * 0.6, x + i * 5, y - h);
      c.lineWidth = pen(1.8);
      c.strokeStyle = css(
        lit(
          k < 0.5 ? HEIGHTS.turfLit : HEIGHTS.turfDeep,
          light.side * i * 0.4,
          light,
        ),
        0.8,
      );
      c.lineCap = "round";
      c.stroke();
    }
    if (flower) {
      c.beginPath();
      c.arc(x, y - h, 2.2, 0, Math.PI * 2);
      c.fillStyle = css(k < 0.5 ? HEIGHTS.cream : HEIGHTS.cloth.lilac);
      c.fill();
    }
  }
}

/** A path of pale flagstones along `pts` over a stone's top. */
export function flagPath(
  c: Ctx,
  pts: readonly (readonly [number, number])[],
  width: number,
  light: HeightsLight,
  seed: number,
) {
  const r = rng(seed);
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i],
      [bx, by] = pts[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, (by - ay) * 3) / 24));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      for (const row of [-0.5, 0.5]) {
        const x = ax + (bx - ax) * t + (r() - 0.5) * 8 + row * width * 0.4,
          y = ay + (by - ay) * t + row * width * 0.24 + (r() - 0.5) * 2;
        c.beginPath();
        c.ellipse(x, y, 11 + r() * 5, 3.4 + r() * 1.4, 0, 0, Math.PI * 2);
        c.fillStyle = css(
          lit(mix(HEIGHTS.path, HEIGHTS.pathDeep, r() * 0.5), 0.1, light),
        );
        c.fill();
        ink(c, 1.2, 0.3);
      }
    }
  }
}

/** A rope bridge that hangs from (x0, y0) to (x1, y1), sagging by `sag`. */
export function ropeBridge(
  c: Ctx,
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
  sag: number,
  light: HeightsLight,
  k = 1,
) {
  const at = (t: number): [number, number] => [
    x0 + (x1 - x0) * t,
    y0 + (y1 - y0) * t + sag * 4 * t * (1 - t),
  ];
  const rail = 30 * k,
    deep = 9 * k;
  const rope = (dy: number, w: number, a: number, extra = 0) => {
    c.beginPath();
    for (let i = 0; i <= 30; i++) {
      const [x, y] = at(i / 30);
      const droop = extra * 4 * (i / 30) * (1 - i / 30);
      if (i) c.lineTo(x, y + dy + droop);
      else c.moveTo(x, y + dy + droop);
    }
    ink(c, w + 1.4, a);
    c.lineWidth = pen(w);
    c.strokeStyle = css(lit(HEIGHTS.rope, 0.1, light));
    c.stroke();
  };
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (13 * k));
  // The far rail, the planks, then the near rail over them.
  rope(-rail - deep, 1.6, 0.5, 6 * k);
  for (let i = 0; i <= n; i += 3) {
    const [x, y] = at(i / n);
    c.beginPath();
    c.moveTo(x, y - deep);
    c.lineTo(x, y - rail - deep + 4);
    ink(c, 1.4, 0.4);
  }
  const r = rng(Math.round(x0));
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at((i + 0.08) / n),
      [bx, by] = at((i + 0.9) / n);
    trace(c, [
      [ax, ay - deep],
      [bx, by - deep],
      [bx, by],
      [ax, ay],
    ]);
    c.fillStyle = css(
      lit(mix(HEIGHTS.wood, HEIGHTS.woodLit, r() * 0.6), 0.15, light),
    );
    c.fill();
    ink(c, 1.3, 0.55);
    trace(c, [
      [ax, ay],
      [bx, by],
      [bx, by + 3.5 * k],
      [ax, ay + 3.5 * k],
    ]);
    c.fillStyle = css(HEIGHTS.woodDeep);
    c.fill();
  }
  for (let i = 0; i <= n; i += 3) {
    const [x, y] = at(i / n);
    c.beginPath();
    c.moveTo(x, y + 2);
    c.lineTo(x, y - rail + 5);
    ink(c, 1.6, 0.6);
  }
  rope(-rail, 2.4, 0.7, 7 * k);
  for (const [x, y] of [at(0), at(1)]) {
    bridgePost(c, x, y - deep, 44 * k, light);
    bridgePost(c, x, y + 2, 48 * k, light);
  }
}
function bridgePost(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  light: HeightsLight,
) {
  const w = h * 0.17;
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - w / 2, y - h, w, h, [w * 0.4, w * 0.4, 0, 0]);
    },
    { x: x - w / 2, y: y - h, w, h },
    HEIGHTS.wood,
    light,
    { grain: 0.5, line: 1.8, seed: 7 },
  );
}

/**
 * A marble stepping stone floating at (x, y), `w` wide. `under` when it is
 * over our eyes: then only its rim and its carved belly show.
 */
export function step(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  light: HeightsLight,
  { under = false, far = 0 } = {},
) {
  const h = w * 0.13,
    ry = w * 0.11;
  // Its belly: broken rock, no two alike.
  const r = rng(Math.round(x * 7 + y));
  const teeth = 7;
  const belly: [number, number][] = [
    [x + w * 0.47, y],
    [x - w * 0.47, y],
  ];
  for (let i = 0; i <= teeth; i++) {
    const t = i / teeth;
    const body = Math.sin(Math.PI * (0.06 + t * 0.88));
    belly.push([
      x + (t - 0.5) * w * 0.88 + (r() - 0.5) * w * 0.05,
      y + h * (0.8 + body * (i % 2 ? 1.1 + r() * 0.9 : 2 + r() * 1.3)),
    ]);
  }
  c.save();
  trace(c, belly);
  c.clip();
  rockFace(c, { x: x - w / 2, y, w, h: h * 4.4 }, light, {
    seed: Math.round(x),
    k: w / 150,
    far,
  });
  c.restore();
  trace(c, belly);
  ink(c, 1.8, 0.5 * (1 - far));
  form(
    c,
    (p) => {
      p.beginPath();
      if (under) p.roundRect(x - w * 0.53, y - h * 0.5, w * 1.06, h, h * 0.4);
      else p.ellipse(x, y, w * 0.53, ry, 0, 0, Math.PI * 2);
    },
    { x: x - w * 0.53, y: y - ry, w: w * 1.06, h: ry * 2 },
    HEIGHTS.marble,
    light,
    { far, line: 1.8, seed: 5 },
  );
}
