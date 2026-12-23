import { mix } from "../fx-timing";
import {
  glow,
  layerAt,
  nearness,
  PASSER,
  put,
  shape,
  spread,
  strip,
  swing,
  turnAt,
  type AuraStage,
  type Corner,
  type G,
  type Pt,
} from "./aura-kit";

/**
 * Lantern (Epic): four round silk lanterns with gold caps and long tassels
 * float round the fighter, each at its own height, swinging a little, and
 * throw a pool of warm light on the floor below.
 */
const SILK = [
  {
    ink: 0x5a0f1c,
    edge: 0xb01c2c,
    side: 0xdf3434,
    mid: 0xff7a3c,
    lit: 0xffd27a,
  },
  {
    ink: 0x6b3208,
    edge: 0xc97312,
    side: 0xf09a22,
    mid: 0xffc545,
    lit: 0xfff0a8,
  },
];
const GOLD = { ink: 0x5e3a08, shade: 0xc8891e, base: 0xffcf4d, lit: 0xfff2b8 };
const LIGHT = 0xffc861;
/** The silk's half width and half height. */
const BODY = { w: 11.5, h: 9.2 };

/** The silk's edge `k` of the way from its middle (0) to its side (1), from
 *  the top down: a rib, seen on the round. */
const rib = (k: number, grow = 0): Corner[] =>
  [-0.88, -0.5, 0, 0.5, 0.88].map((v) => [
    k * (BODY.w + grow) * Math.sqrt(1 - v * v * 0.86),
    v * (BODY.h + grow),
  ]);
/** Dark lines wide enough to stand out from a wooden court at this size. */
const LINE = 2.4;
const INK = [...rib(-1, LINE), ...rib(1, LINE).reverse()];
/** The panels between the ribs, from the left: darker toward the sides, the
 *  flame bright in the middle. */
const GORES = [
  { ribs: [rib(-1), rib(-0.72)], tone: "side" },
  { ribs: [rib(-0.66), rib(-0.3)], tone: "mid" },
  { ribs: [rib(-0.24), rib(0.24)], tone: "lit" },
  { ribs: [rib(0.3), rib(0.66)], tone: "mid" },
  { ribs: [rib(0.72), rib(1)], tone: "edge" },
] as const;
const box = (w: number, y0: number, y1: number, by = 0): Corner[] => [
  [-w - by, y0 - by],
  [w + by, y0 - by],
  [w + by, y1 + by],
  [-w - by, y1 + by],
];
const CAPS = [box(5.6, -10.6, -7.6), box(5.6, 7.6, 10.4)];
const CAPS_INK = [box(5.6, -10.6, -7.6, LINE), box(5.6, 7.6, 10.4, LINE)];
/** How far the tassel's end hangs under the lantern's middle. */
const HANG = 24;

function lantern(g: G, p: Pt, i: number, k: number, lean: number) {
  const c = SILK[i % 2],
    at = (corners: readonly Corner[], swung = lean) =>
      put(p, corners, k, k, swung);
  // The tassel, a beat behind.
  const tail = lean * 1.7;
  shape(
    g,
    at(
      [
        [-1.2, 10],
        [1.2, 10],
        [1.2, 15],
        [-1.2, 15],
      ],
      tail,
    ),
    GOLD.ink,
  );
  shape(
    g,
    at(
      [
        [-1.4 - LINE, 14],
        [1.4 + LINE, 14],
        [2.9 + LINE, HANG + LINE],
        [-2.9 - LINE, HANG + LINE],
      ],
      tail,
    ),
    GOLD.ink,
  );
  shape(
    g,
    at(
      [
        [-1.4, 14.6],
        [1.4, 14.6],
        [2.9, HANG],
        [-2.9, HANG],
      ],
      tail,
    ),
    GOLD.shade,
  );
  shape(
    g,
    at(
      [
        [-1.4, 14.6],
        [0, 14.6],
        [-0.6, HANG],
        [-2.9, HANG],
      ],
      tail,
    ),
    GOLD.base,
  );
  // The ring it hangs by.
  shape(
    g,
    at([
      [-1.6, -15],
      [1.6, -15],
      [2.2, -10],
      [-2.2, -10],
    ]),
    GOLD.ink,
  );
  shape(g, at(INK), c.ink);
  for (const { ribs, tone } of GORES)
    strip(g, at(ribs[0]), at(ribs[1]), c[tone]);
  CAPS.forEach((cap, n) => {
    shape(g, at(CAPS_INK[n]), GOLD.ink);
    shape(g, at(cap), GOLD.base);
    shape(
      g,
      at([cap[0], [-1.5, cap[0][1]], [-1.5, cap[2][1]], cap[3]]),
      GOLD.lit,
    );
  });
}

/** Their way round: wide at the sides, drawn in behind the fighter, where the
 *  floor would else carry them up under the chin. `h` over the floor. */
const OUT = 47;
const onWay = (s: AuraStage, a: number, h: number): Pt => {
  const near = nearness(a);
  return {
    x: s.x + Math.cos(a) * OUT,
    y: s.y + (0.65 * near + 0.35 * near * near) * OUT * s.flat - h,
  };
};

export function drawLantern(s: AuraStage) {
  const all = spread(4, turnAt(s) + 0.4).map(({ i, a }) => ({
    i,
    a,
    near: (nearness(a) + 1) / 2,
    flame: 0.9 + 0.1 * swing(s, 1900, i * 0.37),
  }));
  // Each one's light on the floor, under them all.
  for (const { a, flame } of all)
    glow(s.back, onWay(s, a, 0), 24, LIGHT, 0.95 * flame, s.flat);
  for (const { i, a, near, flame } of all) {
    // Just off the floor; at the sides, clear of every head, some rise.
    const k = mix(0.62, 0.86, near) * PASSER,
      up =
        1.7 +
        (i % 2 ? 11 : 5) * Math.cos(a) ** 8 +
        0.9 * swing(s, 3100, i * 0.29),
      p = onWay(s, a, up + HANG * k),
      g = layerAt(s, a);
    if (s.lavish) glow(g, p, 17, LIGHT, 0.4 * flame);
    lantern(g, p, i, k, 0.09 * swing(s, 2700, i * 0.21));
  }
}
