import { hash, lerpColor, span } from "../fx-timing";
import {
  cutAt,
  glint,
  laid,
  layerAt,
  nearness,
  passing,
  put,
  shape,
  SHADE,
  spot,
  spread,
  swing,
  TAU,
  tipped,
  turnAt,
  type AuraStage,
  type Corner,
  type G,
  type Pt,
} from "./aura-kit";

/**
 * Snowflake (Epic): one great six-armed crystal of ice lies under the
 * fighter, cut in facets that catch the light in turn as it creeps round, and
 * small flakes circle over it.
 */
const ICE = {
  ink: 0x1f5c8c,
  deep: 0x2c76ab,
  shade: 0x8fd0ee,
  base: 0xc4ecfb,
  lit: 0xffffff,
  heart: 0x7cc3e6,
};
const THICK = 4;
const ARMS = 6;

/** One arm along the x axis: its shaft and its side needles, each cut into
 *  two facets along its middle. `grow` past their edges. */
type Facet = { at: Pt[]; way: number };
const needle = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  half: number,
  grow = 0,
) => {
  const long = Math.hypot(x1 - x0, y1 - y0),
    [ux, uy] = [(x1 - x0) / long, (y1 - y0) / long],
    at = (d: number, w: number): Pt => ({
      x: x0 + ux * d - uy * w,
      y: y0 + uy * d + ux * w,
    }),
    end = long + grow * 1.6,
    wide = half + grow;
  return {
    whole: [
      at(-grow, wide * 0.7),
      at(long * 0.74, wide),
      at(end, 0),
      at(long * 0.74, -wide),
      at(-grow, -wide * 0.7),
    ],
    halves: [1, -1].map((side) => ({
      at: [
        at(0, 0),
        at(0, half * 0.7 * side),
        at(long * 0.74, half * side),
        at(long, 0),
      ],
      way: Math.atan2(uy, ux) + (side * Math.PI) / 2,
    })),
  };
};
type Needle = readonly [number, number, number, number, number];
const NEEDLES: Needle[] = [
  [27, 0, 41, 15, 3],
  [27, 0, 41, -15, 3],
  [40, 0, 51, 11, 2.7],
  [40, 0, 51, -11, 2.7],
  [14, 0, 59, 0, 4.4],
];
const grown = (by: number) =>
  Array.from({ length: ARMS }, (_, i) => {
    const turn = (i / ARMS) * TAU;
    return NEEDLES.map((n) =>
      needle(...n, by).whole.map((p) =>
        cutAt(Math.atan2(p.y, p.x) + turn, Math.hypot(p.x, p.y)),
      ),
    );
  }).flat();
const INK = grown(1.4);
/** The shafts alone, the last of each arm's: their shadow is all that shows. */
const SHAFTS = INK.filter((_, i) => i % NEEDLES.length === NEEDLES.length - 1);
const FACETS: Facet[] = Array.from({ length: ARMS }, (_, i) => {
  const turn = (i / ARMS) * TAU;
  return NEEDLES.flatMap((n) =>
    needle(...n).halves.map(({ at, way }) => ({
      at: at.map((p) =>
        cutAt(Math.atan2(p.y, p.x) + turn, Math.hypot(p.x, p.y)),
      ),
      way: way + turn,
    })),
  );
}).flat();
/** The plate in its middle: six facets round a flat heart. */
const hexagon = (r: number, turn = TAU / 12) =>
  Array.from({ length: 6 }, (_, i) => cutAt(turn + (i / 6) * TAU, r));
const PLATE = { ink: hexagon(24.6), heart: hexagon(14) };
const RIM: Facet[] = Array.from({ length: 6 }, (_, i) => {
  const [a, b] = [i, i + 1].map((k) => TAU / 12 + (k / 6) * TAU);
  return {
    at: [cutAt(a, 23), cutAt(b, 23), cutAt(b, 14), cutAt(a, 14)],
    way: (a + b) / 2,
  };
});
/** Where the light comes from, on the floor. */
const LIGHT = 1.25 * Math.PI;
function flake(s: AuraStage, turn: number) {
  const g = s.back,
    top = laid(s, turn, THICK),
    foot = laid(s, turn, -1),
    shade = laid(s, turn, -3.4);
  const facet = ({ at, way }: Facet) => {
    // Full light where it faces the light, its own shade where it turns away.
    const k = Math.cos(way + turn - LIGHT);
    shape(
      g,
      at.map(top),
      k > 0
        ? lerpColor(ICE.base, ICE.lit, k)
        : lerpColor(ICE.base, ICE.shade, -k),
    );
  };
  for (const n of SHAFTS) shape(g, n.map(shade), SHADE, 0.24);
  // Its thickness, dark as deep ice is.
  for (const n of INK) shape(g, n.map(foot), ICE.deep);
  shape(g, PLATE.ink.map(foot), ICE.deep);
  FACETS.forEach(facet);
  RIM.forEach(facet);
  shape(g, PLATE.heart.map(top), ICE.heart);
}

/** A small flake's three bars, `half` thick. */
const bars = (r: number, half: number): Corner[][] =>
  [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI + Math.PI / 6,
      [c, n] = [Math.cos(a), Math.sin(a)];
    return [
      [c * r - n * half, n * r + c * half],
      [c * r + n * half, n * r - c * half],
      [-c * r + n * half, -n * r - c * half],
      [-c * r - n * half, -n * r + c * half],
    ];
  });
const SMALL = { ink: bars(7.2, 2.2), white: bars(6, 1.1) };
/** The little cross pieces near each bar's ends. */
const TIPS: Corner[][] = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * TAU + Math.PI / 6,
    at = (r: number, d: number): Corner => [
      Math.cos(a + d) * r,
      Math.sin(a + d) * r,
    ];
  return [at(2.6, 0), at(5.6, -0.52), at(3.9, 0), at(5.6, 0.52)];
});
function small(g: G, p: Pt, k: number, wide: number) {
  for (const b of SMALL.ink) shape(g, put(p, b, k, k * wide), ICE.ink);
  for (const b of SMALL.white) shape(g, put(p, b, k, k * wide), ICE.lit);
  for (const [heart, left, inner, right] of TIPS) {
    shape(g, put(p, [heart, left, inner], k, k * wide), ICE.lit);
    shape(g, put(p, [heart, inner, right], k, k * wide), ICE.lit);
  }
}

export function drawSnowflake(stage: AuraStage) {
  const s = tipped(stage);
  const turn = turnAt(s);
  // It creeps against the little ones.
  flake(s, -turn / 6 + 0.12);
  for (const { i, a } of spread(5, turn)) {
    const behind = (1 - nearness(a)) / 2,
      h = 11 + 22 * behind + 2.5 * swing(s, 2900, i * 0.23),
      // It turns on its own axis, never quite edge-on.
      wide = 0.66 + 0.34 * swing(s, 3400, i * 0.31);
    small(layerAt(s, a), spot(s, a, 53, h), i % 2 ? 0.86 : 1.12, wide);
  }
  if (!s.lavish || s.reduced) return;
  // Snow so fine that it is gone before it lands.
  for (let i = 0; i < 6; i++) {
    const k = (s.t / 4200 + hash(i + 4)) % 1,
      a = i * 2.1 + 0.4,
      p = spot(s, a, 36 + 18 * hash(i), (Math.sin(a) > 0 ? 16 : 52) * (1 - k));
    shape(
      layerAt(s, a),
      put(p, [
        [-1.5, 0],
        [0, -1.5],
        [1.5, 0],
        [0, 1.5],
      ]),
      ICE.lit,
      0.9 * span(k, 0, 0.2) * (1 - span(k, 0.7, 1)),
    );
  }
  for (const [i, a] of [0.86, 1.4, 0.3].entries())
    glint(
      s.back,
      spot(s, a * Math.PI, 38, THICK),
      8,
      passing(s.t / 4500 + i / 3, 0.14),
    );
}
