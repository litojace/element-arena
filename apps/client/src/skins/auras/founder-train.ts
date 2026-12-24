import { mix } from "../fx-timing";
import {
  cutAt,
  drawsTriangles,
  flatRing,
  floorShade,
  layerAt,
  line,
  nearness,
  PASSER,
  shape,
  spot,
  strip,
  TAU,
  turnAt,
  type AuraStage,
  type G,
} from "./aura-kit";
import { mark, toward } from "./critter";
import { heart, INDIGO, LAMP, PLATINUM } from "./founder-heart";
import { posed } from "./posed";
import { bead } from "./round";
import {
  loft,
  slab,
  solidFaces,
  solidInk,
  standAt,
  type Corner3,
  type Matter,
  type Solid,
  type Stand,
} from "./solid";
import { still } from "./still-part";

/**
 * The builders' train (Founder): a toy train rides a little railway round the
 * fighter, hauling the cut stones of something still being built: the
 * keystone, with its heart, on a wagon of its own.
 */
const BLUE: Matter = {
  ink: INDIGO.ink,
  shade: INDIGO.deep,
  base: INDIGO.shade,
  lit: INDIGO.main,
};
const SILVER: Matter = {
  ink: INDIGO.ink,
  shade: PLATINUM.shade,
  base: PLATINUM.base,
  lit: PLATINUM.gleam,
};
const DARK: Matter = {
  ink: INDIGO.ink,
  shade: 0x1b2050,
  base: 0x2a3168,
  lit: 0x4d58a8,
};
/** The bed it lies on: dark, so the train stands out. */
const BED_STONE = 0x323c86;
/** The railway: its middle, half its gauge, its sleepers. */
const RAIL = { r: 53, gauge: 4.4, sleepers: 22 };

/** A box: from `u0` to `u1` along the way, `half` wide, from `h0` to `h1`. */
const box = (u0: number, u1: number, half: number, h0: number, h1: number) =>
  slab(
    [
      [u0, h0],
      [u1, h0],
      [u1, h1],
      [u0, h1],
    ],
    half,
  );
/** A round barrel along the way, of eight staves. */
const barrel = (u0: number, u1: number, r: number, h: number) =>
  loft(
    ...[u0, u1].map((u) =>
      Array.from({ length: 8 }, (_, i): Corner3 => {
        const a = ((i + 0.5) / 8) * TAU;
        return [u, Math.cos(a) * r, h + Math.sin(a) * r];
      }),
    ),
  );
/** A round thing standing up, `r0` at its foot and `r1` on top. */
const cup = (u: number, h0: number, h1: number, r0: number, r1: number) =>
  loft(
    ...[
      [h0, r0],
      [h1, r1],
    ].map(([h, r]) =>
      Array.from({ length: 6 }, (_, i): Corner3 => {
        const a = (i / 6) * TAU;
        return [u + Math.cos(a) * r, Math.sin(a) * r, h];
      }),
    ),
  );

type Part = readonly [Solid, Matter];
const BED: Part = [box(-11, 11, 6, 4.4, 7.6), DARK];
const LOCO: Part[] = [
    [box(-13, 13, 5.4, 4.4, 7.4), DARK],
    [barrel(-3, 12, 6, 13), BLUE],
    [barrel(11.6, 14, 6.4, 13), SILVER],
  ],
  CHIMNEY: Part = [cup(8.6, 18, 26.5, 1.9, 3.4), SILVER],
  CAB: Part = [box(-13, -3, 6.2, 7.4, 21), BLUE],
  ROOF: Part = [box(-14.6, -1.4, 7.6, 21, 23.6), SILVER];
/** The keystone: wide on top, as it holds an arch. */
const KEY: Part = [
  slab(
    [
      [-6, 7.6],
      [6, 7.6],
      [9.6, 25],
      [-9.6, 25],
    ],
    5,
  ),
  SILVER,
];
const BLOCKS: Part[] = [
  [box(-10, -0.4, 5.4, 7.6, 15), SILVER],
  [box(0.4, 10, 5.4, 7.6, 15), BLUE],
  [box(-5, 5, 5, 15, 22), SILVER],
];

const paint = (g: G, on: Stand, parts: readonly Part[]) => {
  for (const [part, matter] of parts) solidFaces(g, on, part, matter);
};
const ink = (g: G, on: Stand, k: number, parts: readonly Part[]) => {
  for (const [part] of parts) solidInk(g, on, part, INDIGO.ink, 1.9 * k);
};
/** Wheels at `us` along each side: those on the side turned here. */
function wheels(g: G, on: Stand, a: number, k: number, us: readonly number[]) {
  for (const side of [-1, 1])
    for (const u of us) {
      const seen = toward(a, 0, side),
        p = on.at([u, side * 6.4, 3.6]);
      mark(g, p, 4.6 * k, INDIGO.ink, seen);
      mark(g, p, 3.1 * k, PLATINUM.base, seen);
      mark(g, p, 1.2 * k, INDIGO.shade, seen);
    }
}

const engine = posed((g, s, a, k) => {
  const on = standAt(s, a, k),
    all = [...LOCO, CHIMNEY, CAB, ROOF];
  ink(g, on, k, all);
  paint(g, on, LOCO);
  // Its chimney and its cab: the one farther off first.
  if (Math.cos(a) > 0) {
    paint(g, on, [CAB, ROOF, CHIMNEY]);
  } else {
    paint(g, on, [CHIMNEY, CAB, ROOF]);
  }
  for (const side of [-1, 1])
    mark(
      g,
      on.at([-8, side * 6.3, 15.4]),
      3 * k,
      LAMP.base,
      toward(a, 0, side),
    );
  // Its lamp, and the heart on its nose.
  mark(g, on.at([14.6, 0, 13]), 4 * k, INDIGO.shade, toward(a, 1, 0));
  mark(g, on.at([15, 0, 13]), 2.5 * k, LAMP.core, toward(a, 1, 0));
  wheels(g, on, a, k, [-8.6, 0, 8.6]);
});
/** A wagon and what it carries. */
const wagon = (
  load: readonly Part[],
  more?: (on: Stand, g: G, a: number, k: number) => void,
) =>
  posed((g, s, a, k) => {
    const on = standAt(s, a, k);
    ink(g, on, k, [BED, ...load]);
    paint(g, on, [BED, ...load]);
    more?.(on, g, a, k);
    wheels(g, on, a, k, [-6.6, 6.6]);
  });
const keystone = wagon([KEY], (on, g, a, k) => {
  for (const side of [-1, 1]) {
    const seen = Math.min(1, Math.max(0, toward(a, 0, side)) * 1.15);
    if (seen > 0.05)
      heart(g, on.at([0, side * 5.2, 17]), 5 * k, INDIGO.base, seen);
  }
});
const stones = wagon(BLOCKS);
/** The last one: cut gems, heaped on their wagon. */
const GEMS: readonly (readonly [
  u: number,
  h: number,
  light: number,
  dark: number,
])[] = [
  [-5.6, 12, INDIGO.lit, INDIGO.base],
  [5.6, 12, INDIGO.lit, INDIGO.base],
  [0, 16, PLATINUM.gleam, PLATINUM.base],
];
const gems = wagon([[box(-10, 10, 5.4, 7.6, 10.4), SILVER]], (on, g, _a, k) => {
  for (const grow of [1.7, 0])
    for (const [u, h, light, dark] of GEMS) {
      const p = on.at([u, 0, h]),
        at = (x: number, y: number) => ({ x: p.x + x * k, y: p.y - y * k }),
        [w, top, foot] = [5.4 + grow, 5 + grow, 6 + grow];
      if (grow)
        shape(
          g,
          [
            at(-w, 1),
            at(-w * 0.55, top),
            at(w * 0.55, top),
            at(w, 1),
            at(0, -foot),
          ],
          INDIGO.ink,
        );
      else {
        shape(
          g,
          [at(-w, 1), at(-w * 0.55, top), at(0.3, top), at(0, -foot)],
          light,
        );
        shape(g, [at(0, top), at(w * 0.55, top), at(w, 1), at(0, -foot)], dark);
      }
    }
});
const TRAIN = [engine, keystone, stones, gems];
/** From one wagon's middle to the next's. */
const APART = 0.47;

const railway = still((g, s) => {
  const { r, gauge, sleepers } = RAIL,
    fine = !drawsTriangles(g),
    n = fine ? 72 : 24;
  flatRing(g, s, [r - 9.5, r + 9.5], 0, INDIGO.ink, { n });
  flatRing(g, s, [r - 8.2, r + 8.2], 0.5, BED_STONE, { n });
  for (let i = 0; i < sleepers; i++) {
    const a = (i / sleepers) * TAU,
      half = 0.036,
      at = (b: number, out: number) => {
        const p = cutAt(b, out);
        return { x: s.x + p.x, y: s.y + p.y * s.flat - 1 };
      };
    shape(
      g,
      [
        at(a - half, r - 7),
        at(a + half, r - 7),
        at(a + half, r + 7),
        at(a - half, r + 7),
      ],
      INDIGO.base,
    );
  }
  for (const side of [-1, 1]) {
    const at = r + side * gauge;
    // A hair's width in a match.
    if (fine) flatRing(g, s, [at - 1.5, at + 1.5], 1.2, INDIGO.ink, { n });
    flatRing(g, s, [at - 0.9, at + 0.9], 2, PLATINUM.lit, { n });
  }
});

/** The arch the railway runs through, at the fighter's side, where the train
 *  comes straight at the camera or goes straight away: half its opening, its
 *  outer half, and how high each is. */
const ARCH = {
  a: Math.PI,
  open: 8.6,
  half: 12.4,
  spring: 9,
  crown: 17.6,
  top: 20.4,
  cap: 22.6,
};
const archway = still((g, s) => {
  const mid = spot(s, ARCH.a, RAIL.r),
    { open, half, spring, crown, top, cap } = ARCH,
    // Its two faces stand this far apart.
    deep = 7 * s.flat,
    at = (x: number, h: number, back = 0) => ({
      x: mid.x + x,
      y: mid.y + deep * (0.5 - back) - h,
    }),
    n = drawsTriangles(g) ? 8 : 24,
    /** The opening's edge, or that grown by \`by\`. */
    edge = (by: number) =>
      line(
        (b) =>
          at(
            -Math.cos(b) * (open + by),
            spring + Math.sin(b) * (crown - spring + by),
          ),
        0,
        Math.PI,
        n,
      ),
    block = (x0: number, x1: number, h0: number, h1: number, tone: number) =>
      strip(g, [at(x0, h0), at(x0, h1)], [at(x1, h0), at(x1, h1)], tone);
  for (const side of [-1, 1]) {
    const [p, q] = [side * open, side * half];
    // The side of its opening that is turned here, then the pier.
    strip(
      g,
      [at(p, 0), at(p, spring + 4)],
      [at(p, 0, 1), at(p, spring + 4, 1)],
      INDIGO.ink,
    );
    block(p - side * 1.2, q + side * 1.3, -1.3, spring, INDIGO.ink);
    block(p, q, 0, spring, INDIGO.base);
    block(p, q, 0, 2, PLATINUM.shade);
    // The wall over it, up to the cornice.
    shape(
      g,
      [at(q + side * 1.3, spring), at(p, spring), at(q + side * 1.3, top)],
      INDIGO.ink,
    );
    shape(g, [at(q, spring), at(p, spring), at(q, top)], INDIGO.base);
  }
  strip(
    g,
    edge(0),
    edge(0).map((_, i) => at(mix(-half, half, i / n), top)),
    INDIGO.base,
  );
  strip(g, edge(-1), edge(0.2), INDIGO.ink);
  strip(g, edge(0), edge(2.3), PLATINUM.lit);
  // The cornice: its outline, its top and its near edge.
  const out = half + 1.4;
  strip(
    g,
    [at(-out - 1.2, top - 1), at(-out - 1.2, cap + 1.2, 1)],
    [at(out + 1.2, top - 1), at(out + 1.2, cap + 1.2, 1)],
    INDIGO.ink,
  );
  strip(
    g,
    [at(-out, cap), at(-out, cap, 1)],
    [at(out, cap), at(out, cap, 1)],
    PLATINUM.lit,
  );
  block(-out, out, top, cap, PLATINUM.base);
  // The keystone that holds it, and its heart.
  const key = (grow: number) => [
    at(-2.6 - grow, crown - 1.4 - grow),
    at(2.6 + grow, crown - 1.4 - grow),
    at(4 + grow, cap + 1.6 + grow),
    at(-4 - grow, cap + 1.6 + grow),
  ];
  shape(g, key(1), INDIGO.ink);
  shape(g, key(0), PLATINUM.lit);
  heart(g, at(0, crown + 3), 2.4, INDIGO.base);
});

/** Its steam: small puffs that swell off the chimney and thin out to nothing. */
function steam(s: AuraStage, turn: number) {
  if (!s.lavish) return;
  for (let i = 0; i < 4; i++) {
    const k = s.reduced ? (i + 0.5) / 4 : (s.t / 2400 + i / 4) % 1,
      // It stays where the chimney was when it let this one go.
      a = turn + 0.1 - k * 0.55,
      p = spot(s, a, RAIL.r, 15 + 6 * k),
      r = 3.6 * Math.sin(Math.PI * k ** 0.7) ** 0.8;
    if (r < 0.1) continue;
    bead(layerAt(s, a), p, r, PLATINUM.shade, { few: 8 });
    bead(
      layerAt(s, a),
      { x: p.x - r * 0.12, y: p.y - r * 0.16 },
      r * 0.82,
      PLATINUM.gleam,
      { few: 8 },
    );
  }
}

export function drawFounderTrain(s: AuraStage) {
  const turn = turnAt(s) + 2.2;
  floorShade(s, RAIL.r + 8, 0.3);
  railway(s.back, s);
  const cars = TRAIN.map((draw, i) => ({ draw, a: turn - i * APART })).sort(
      (p, q) => nearness(p.a) - nearness(q.a),
    ),
    pass = (near: boolean) => {
      for (const { draw, a } of cars)
        if (nearness(a) > 0 === near)
          draw(
            layerAt(s, a),
            s,
            spot(s, a, RAIL.r, 1.6),
            a,
            mix(0.9, 0.89, (nearness(a) + 1) / 2) * PASSER,
          );
    };
  pass(false);
  // The train passes through it: what is behind it goes first.
  archway(s.back, s);
  pass(true);
  steam(s, turn);
}
