import {
  hop,
  layerAt,
  nearness,
  passerSize,
  put,
  shape,
  spot,
  spread,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
  SHADE,
} from "./aura-kit";

/**
 * Pixel-heart (Rare): six chunky hearts off an old game's life bar, thick
 * blocks with a lit top, hop round the fighter one after another over a
 * dotted line of cyan pixels.
 */
const HEARTS = 6;
const OUT = 47;
/** A heart's pixel, and how deep the block is. */
const PIXEL = 2.75,
  DEEP = 5;
const RED = {
  ink: 0x4f0a24,
  shade: 0xc91d48,
  base: 0xff3a5a,
  lit: 0xffb9c6,
  top: 0xff8ba0,
};
const CYAN = { ink: 0x0d5a74, base: 0x2fdff0 };

/** Rows of pixels: from column to column, from row to row. The heart is seven
 *  wide and six high, its tip on the floor. */
type Block = readonly [x0: number, x1: number, y0: number, y1: number];
const HEART: Block[] = [
  [1, 3, 0, 1],
  [4, 6, 0, 1],
  [0, 7, 1, 3],
  [1, 6, 3, 4],
  [2, 5, 4, 5],
  [3, 4, 5, 6],
];
const LIT: Block[] = [
  [1, 3, 1, 2],
  [1, 2, 2, 3],
];
const SHADED: Block[] = [
  [6, 7, 1, 3],
  [5, 6, 2, 4],
  [4, 5, 3, 5],
  [3, 4, 4, 6],
];
/** Where a top shows, seen from above: columns, and the row it lies on. */
const TOPS: Block[] = [
  [1, 3, 0, 0],
  [4, 6, 0, 0],
  [0, 1, 1, 1],
  [3, 4, 1, 1],
  [6, 7, 1, 1],
];
/** How far past the pixels the ink goes. */
const EDGE = 0.55;

function heart(g: G, p: Pt, k: number, deep: number, squash: number) {
  const u = PIXEL * k,
    /** Grown by `by` pixels, and `up` pixels taller. */
    block = ([x0, x1, y0, y1]: Block, color: number, by = 0, up = 0) =>
      shape(
        g,
        put(
          p,
          [
            [x0 - 3.5 - by, y0 - 6 - by - up],
            [x1 - 3.5 + by, y0 - 6 - by - up],
            [x1 - 3.5 + by, y1 - 6 + by],
            [x0 - 3.5 - by, y1 - 6 + by],
          ],
          u * squash,
          u / Math.sqrt(squash),
        ),
        color,
      );
  for (const b of HEART) block(b, RED.ink, EDGE, b[2] < 2 ? deep : 0);
  for (const b of TOPS) block(b, RED.top, 0, deep);
  for (const b of HEART) block(b, RED.base);
  for (const b of SHADED) block(b, RED.shade);
  for (const b of LIT) block(b, RED.lit);
}
/** A square lying on the floor, `w` to each side. */
const tile = (s: AuraStage, p: Pt, w: number): Pt[] => {
  const h = w * Math.max(0.35, s.flat);
  return put(
    p,
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ],
    h,
    w,
  );
};

export function drawPixelHeart(s: AuraStage) {
  const turn = turnAt(s);
  // Two pixels lie between one heart and the next.
  if (s.lavish)
    for (const { i, a } of spread(HEARTS * 3, turn)) {
      if (i % 3 === 0) continue;
      const p = spot(s, a, OUT);
      shape(s.back, tile(s, { x: p.x, y: p.y + 0.9 }, 2.7), CYAN.ink);
      shape(s.back, tile(s, p, 1.9), CYAN.base);
    }
  for (const { i, a } of spread(HEARTS, turn)) {
    const up = hop(s, 2400, -i / HEARTS, 0.3),
      k = (1 + 0.07 * nearness(a)) * passerSize(s),
      p = spot(s, a, OUT);
    // Its shadow draws in as it leaves the floor.
    const w = (7.6 - 2.4 * up) * k;
    shape(
      s.back,
      tile(s, { x: p.x, y: p.y + 0.5 }, w),
      SHADE,
      0.34 - 0.12 * up,
    );
    heart(
      layerAt(s, a),
      { x: p.x, y: p.y + 1.5 - up * 6 },
      k,
      (DEEP * Math.max(0.3, s.flat)) / PIXEL,
      0.95 + 0.08 * up,
    );
  }
}
