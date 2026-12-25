import {
  dot,
  flatRing,
  layerAt,
  loop,
  put,
  shape,
  spot,
  spread,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type Corner,
  type Pt,
  SHADE,
} from "./aura-kit";
import { still, stillThing } from "./still-part";

/**
 * Seashell (Rare): the fighter stands in the last of a wave, clear and
 * shallow. Scalloped foam washes in and out at its edge, and a big scallop, a
 * spiral shell and a starfish ride round on it.
 */
const WATER = { deep: 0x4fb9c4, base: 0x7fdcd8, lit: 0xd2fbf2 };
const FOAM = { base: 0xffffff, shade: 0x9fd6dc };
const CORAL = { ink: 0x8a3b2b, base: 0xff9a7c, lit: 0xffd9ca, shade: 0xe77560 };
const SPIRAL = {
  ink: 0x6f4220,
  base: 0xf6dba8,
  lit: 0xfff5da,
  shade: 0xc98a4c,
};
const STAR = { ink: 0x8c3a14, base: 0xff9448, lit: 0xffc489, shade: 0xe8702c };
const PEARL = { ink: 0x7d6f8c, base: 0xf3e9f7 };
/** How deep the water is. */
const WET = 1.4;
/** Where the foam starts, half way through its wash. */
const POOL = 48;

/** Still water, with light on its floor. */
const pool = still((g, s) => {
  flatRing(g, s, [30, POOL - 3], WET, WATER.base, { n: 22 });
  shape(
    g,
    loop(s, () => 30.5, 16, WET),
    WATER.deep,
  );
  for (const [r, from, to] of [
    [37, 0.2, 1],
    [34, 1.5, 2.2],
    [39, 2.7, 3.5],
    [36, 4, 4.7],
    [38, 5.2, 5.8],
  ])
    flatRing(g, s, [r, r + 1.8], WET, WATER.lit, {
      from,
      to,
      n: 4,
      alpha: 0.8,
    });
});

/** The foam's scallops, and corners to each. */
const SCALLOPS = 12,
  CORNERS = 4;
/** Its way round, worked out once: each corner's direction, how far its
 *  scallop bulges there, and the ripple of its inner edge. */
const ROUND = Array.from({ length: SCALLOPS * CORNERS + 1 }, (_, i) => {
  const a = (i / (SCALLOPS * CORNERS)) * TAU,
    bulge = Math.abs(Math.sin((a * SCALLOPS) / 2));
  return {
    x: Math.cos(a),
    y: Math.sin(a),
    bulge: 7 * Math.sqrt(bulge),
    ripple: bulge * 2.4 - 1.2,
  };
});
const NEAR = ROUND.slice(0, ROUND.length / 2 + 1);
type Way = (typeof ROUND)[number];
function foam(s: AuraStage) {
  const wash = 2.8 * swing(s, 5200),
    { x, y, flat } = s,
    edge = (r: (w: Way) => number, h: number, way = ROUND) =>
      way.map((w): Pt => {
        const out = r(w);
        return { x: x + w.x * out, y: y + w.y * out * flat - h };
      }),
    // Under the white, so no floor shows between the two.
    inner = POOL + wash - 1,
    outer = (w: Way) => POOL + wash + w.bulge;
  // The floor it has wet, then the foam's own thickness.
  strip(
    s.back,
    edge((w) => outer(w) + 3.2, -1),
    edge(outer, 0),
    SHADE,
    0.26,
  );
  strip(
    s.back,
    edge((w) => outer(w) + 0.5, 0, NEAR),
    edge(() => inner, 0, NEAR),
    FOAM.shade,
  );
  // The water follows it in and out.
  strip(
    s.back,
    edge(() => inner, WET),
    edge(() => POOL - 5, WET),
    WATER.base,
  );
  strip(
    s.back,
    edge(outer, WET + 0.8),
    edge((w) => inner - 1 - w.ripple, WET + 0.8),
    FOAM.base,
  );
  if (s.lavish) {
    // The last wave's foam, thinning out behind it.
    const old = (out: number) =>
      edge((w) => POOL - out + wash * 0.4 + w.ripple, WET);
    strip(s.back, old(6.5), old(8.3), FOAM.base, 0.6);
  }
}

/** `r` from a thing's middle, `d` degrees round from straight up. */
const from = (d: number, r: number): Corner => [
  Math.sin((d * Math.PI) / 180) * r,
  -Math.cos((d * Math.PI) / 180) * r,
];
const RIBS = [-3, -2, -1, 0, 1, 2, 3];
const RIB = 23;
const rib = (i: number, r: number, wide = 0.5): Corner[] => [
  [0, 0],
  from((i - wide) * RIB, r * 0.92),
  from(i * RIB, r),
  from((i + wide) * RIB, r * 0.92),
];
const scallop = stillThing((g, p) => {
  const base = { x: p.x, y: p.y - 2 };
  for (const i of RIBS)
    shape(g, put({ x: p.x, y: p.y - 0.8 }, rib(i, 18.2, 0.56)), CORAL.ink);
  const ears = (by: number): Corner[] => [
    [-6.5 - by, -5 - by],
    [6.5 + by, -5 - by],
    [4 + by, 1 + by],
    [-4 - by, 1 + by],
  ];
  shape(g, put(base, ears(1.2)), CORAL.ink);
  shape(g, put(base, ears(0)), CORAL.shade);
  for (const i of RIBS) {
    shape(g, put(base, rib(i, 15.6)), i > 1 ? CORAL.shade : CORAL.base);
    shape(g, put(base, rib(i, 15.6, 0.24)), CORAL.lit);
  }
});

/** The spiral's turns: from where to where along it, and how wide. */
const TURNS = [
  [-11, -5, 6.6],
  [-5.6, 0.4, 5.4],
  [-0.2, 5, 4.1],
  [4.4, 8.8, 2.9],
  [8.2, 12.8, 1.7],
] as const;
const SLANT = -0.42;
const slant = (x: number, y: number): Corner => [
  x * Math.cos(SLANT) - y * Math.sin(SLANT),
  x * Math.sin(SLANT) + y * Math.cos(SLANT) - 7,
];
const spiral = stillThing((g, p) => {
  const barrel = (
    [x0, x1, w]: (typeof TURNS)[number],
    top: number,
    low: number,
    by = 0,
  ) => [
    slant(x0 - by, w * top * 0.8 - by),
    slant((x0 + x1) / 2, w * top - by),
    slant(x1 + by, w * top * 0.72 - by),
    slant(x1 + by, w * low * 0.72 + by),
    slant((x0 + x1) / 2, w * low + by),
    slant(x0 - by, w * low * 0.8 + by),
  ];
  for (const t of TURNS) shape(g, put(p, barrel(t, -1, 1, 1.3)), SPIRAL.ink);
  for (const t of TURNS) {
    const [x0, x1, w] = t,
      body = [x0 + 0.5, x1 - 0.5, w] as unknown as (typeof TURNS)[number];
    shape(g, put(p, barrel(body, -1, 1)), SPIRAL.base);
    // Bands that follow its curve: edge to edge, as they aren't convex.
    for (const [top, low, tone] of [
      [-0.92, -0.35, SPIRAL.lit],
      [0.4, 1, SPIRAL.shade],
    ]) {
      const round = put(p, barrel(body, top, low));
      strip(g, round.slice(0, 3), round.slice(3).reverse(), tone);
    }
  }
  // Its mouth.
  const mouth = (by: number): Corner[] =>
    [
      [-11.5, -4.5],
      [-7, -3.4],
      [-5.6, 1],
      [-7.4, 5],
      [-11, 5.4],
      [-13, 0.5],
    ].map(([x, y]) => slant(-9.4 + (x + 9.4) * by, y * by));
  shape(g, put(p, mouth(1.12)), SPIRAL.ink);
  shape(g, put(p, mouth(0.94)), 0xffc7a8);
  shape(g, put(p, mouth(0.6)), 0x9a4f33);
});

const ARMS = [0, 72, 144, 216, 288];
const starfish = stillThing((g, p) => {
  const o = { x: p.x, y: p.y - 8.5 },
    arm = (d: number, r: number, side: -1 | 0 | 1): Corner[] => [
      [0, 0],
      ...(side > 0 ? [] : [from(d - 34, r * 0.46)]),
      from(d, r),
      ...(side < 0 ? [] : [from(d + 34, r * 0.46)]),
    ],
    at = (corners: Corner[]) => put(o, corners, 0.86, 1);
  for (const d of ARMS) shape(g, at(arm(d, 13.6, 0)), STAR.ink);
  for (const d of ARMS) {
    const lit = d > 180 || d === 0;
    shape(g, at(arm(d, 11.2, -1)), lit ? STAR.lit : STAR.base);
    shape(g, at(arm(d, 11.2, 1)), lit ? STAR.base : STAR.shade);
  }
  for (const d of ARMS) {
    const [x, y] = from(d, 5.4);
    dot(g, { x: o.x + x, y: o.y + y * 0.86 }, 0.9, 0xfff0d6);
  }
});
const pearl = stillThing((g, p) => {
  const o = { x: p.x, y: p.y - 3 };
  dot(g, o, 4.1, PEARL.ink);
  dot(g, o, 3, PEARL.base);
  dot(g, { x: o.x - 1, y: o.y - 1 }, 1.1, 0xffffff);
});

const THINGS = [scallop, spiral, starfish];

export function drawSeashell(s: AuraStage) {
  pool(s.back, s);
  foam(s);
  for (const { i, a } of spread(6, turnAt(s))) {
    if (i % 2 && !s.lavish) continue;
    // They rock on the foam.
    const p = spot(s, a, 50, 1.6 + 0.9 * swing(s, 2600, i / 6)),
      thing = i % 2 ? pearl : THINGS[i / 2];
    thing(layerAt(s, a), s, p);
  }
}
