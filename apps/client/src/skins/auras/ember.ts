import {
  floorShade,
  glow,
  loop,
  nearness,
  shape,
  spot,
  strip,
  swing,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bar } from "./critter";
import { bead, corners } from "./round";
import { still } from "./still-part";

/**
 * Ember (Legendary, Lumiwick's raid): a ring of fat little candles that have
 * melted into one pool of wax, their flames swaying.
 */
const WAX = {
  ink: 0x7d4a1f,
  shade: 0xe9bf85,
  base: 0xfff0d2,
  lit: 0xfffcf0,
  /** Lit from inside, round the wick. */
  warm: 0xffd27a,
};
const FLAME = { ink: 0xd9781c, base: 0xffb63d, core: 0xfff6c9, wick: 0x5a3018 };
/** Each candle: where, how tall and how wide. Tall ones only behind, their
 *  flames short of every chin; those in front have burned down to stubs. */
interface Candle {
  a: number;
  high: number;
  wide: number;
  wax: { shade: number; base: number };
}
const HONEY = { shade: 0xdb9a4c, base: 0xffcf86 },
  PEACH = { shade: 0xe3a079, base: 0xffd6b4 };
const CANDLES: Candle[] = (
  [
    [262, 16, 7.7, PEACH],
    [203, 15, 7.7, WAX],
    [337, 16, 7.7, WAX],
    [174, 10, 7.3, HONEY],
    [9, 9.5, 7.5, PEACH],
    [142, 7.5, 7.7, WAX],
    [42, 7, 7.7, HONEY],
    [106, 5.5, 7.1, PEACH],
  ] as const
)
  .map(([deg, high, wide, wax]) => ({
    a: (deg / 180) * Math.PI,
    high,
    wide,
    wax,
  }))
  .sort((p, q) => nearness(p.a) - nearness(q.a));
const R = 48,
  POOL = 3;

/** The pool of wax they stand in, run out in lobes. */
const pool = still((g, s) => {
  const n = corners(g, 24),
    out = (by: number) => (a: number) =>
      58 + by + 3.4 * Math.sin(7 * a + 0.6) + 1.8 * Math.sin(4 * a),
    ring = (r: (a: number) => number, h: number) => {
      const pts = loop(s, r, n, h);
      return [...pts, pts[0]];
    };
  floorShade(s, 59, 0.36);
  strip(g, ring(out(1.4), -1.2), ring(out(-1.6), -1), WAX.ink);
  strip(g, ring(out(0), 0), ring(out(-5), POOL - 1), WAX.shade);
  strip(
    g,
    ring(() => 36, 1.4),
    ring(() => 34, 0.6),
    WAX.ink,
  );
  strip(
    g,
    ring(out(-0.6), POOL),
    ring(() => 38, POOL - 1),
    WAX.base,
  );
});

function candle(g: G, s: AuraStage, { a, high, wide, wax }: Candle) {
  const foot = spot(s, a, R, POOL - 1),
    top = { x: foot.x, y: foot.y - high },
    low = wide * Math.max(0.3, s.flat * 0.8),
    round = (p: Pt, w: number, color: number, few = 8) =>
      bead(g, p, w, color, { few, high: low * (w / wide) }),
    /** A stripe down its side, `x` from its middle. */
    side = (x: number, w: number, color: number) =>
      bar(
        g,
        { x: foot.x + x, y: foot.y + low * 0.3 },
        { x: foot.x + x, y: top.y },
        [w, w],
        color,
      );
  // The wax that ran down round its foot, then the candle.
  round(foot, wide + 3.2, wax.shade, 10);
  round(top, wide + 1.3, WAX.ink);
  bar(g, foot, top, [wide, wide], wax.base);
  round(foot, wide, wax.base, 6);
  for (const edge of [-1, 1]) side(edge * (wide + 0.4), 0.9, WAX.ink);
  // Its shaded side is away from the light.
  side(wide * 0.68, wide * 0.3, wax.shade);
  side(wide * -0.62, wide * 0.13, WAX.lit);
  round(top, wide, WAX.lit);
  round({ x: top.x, y: top.y + low * 0.1 }, wide * 0.66, WAX.warm, 6);
  // A drip over its edge.
  const drip = { x: top.x - wide * 0.25, y: top.y + low * 0.8 };
  bar(g, drip, { x: drip.x, y: drip.y + high * 0.4 }, [1.9, 1.2], WAX.lit);
}
const [behind, before] = [false, true].map((near) =>
  still((g, s) => {
    for (const one of CANDLES)
      if (nearness(one.a) > 0.01 === near) candle(g, s, one);
  }),
);

/** A flame: a round foot and a tip that leans as the air moves. */
function flame(g: G, s: AuraStage, { a, high, wide }: Candle, i: number) {
  const p = spot(s, a, R, POOL - 1 + high),
    size = wide * 0.5 * (1 + 0.07 * swing(s, 1300, i * 0.31)),
    lean = 0.24 * swing(s, 2300, i * 0.23),
    drop = (k: number, up: number, color: number) => {
      const r = size * k,
        c = { x: p.x + lean * size * 0.2, y: p.y - 1.4 - size - up },
        tip = { x: c.x + lean * r, y: c.y - r * 2.6 };
      shape(
        g,
        [
          { x: c.x - r * 0.62, y: c.y + r * 0.78 },
          { x: c.x - r, y: c.y },
          { x: c.x - r * 0.74, y: c.y - r * 0.9 },
          tip,
          { x: c.x + r * 0.74, y: c.y - r * 0.9 },
          { x: c.x + r, y: c.y },
          { x: c.x + r * 0.62, y: c.y + r * 0.78 },
        ],
        color,
      );
    };
  bar(g, p, { x: p.x, y: p.y - 3 }, [0.7, 0.6], FLAME.wick);
  drop(1.3, 0, FLAME.ink);
  drop(1, 0, FLAME.base);
  drop(0.55, -size * 0.35, FLAME.core);
}

export function drawEmber(s: AuraStage) {
  pool(s.back, s);
  behind(s.back, s);
  before(s.front, s);
  for (const [i, one] of CANDLES.entries()) {
    const near = nearness(one.a) > 0.01,
      g = near ? s.front : s.back;
    // Soft light round the tall ones.
    if (s.lavish && one.high > 12)
      glow(g, spot(s, one.a, R, one.high + 7), 11, FLAME.base, 0.3);
    flame(g, s, one, i);
  }
}
