import {
  flatRing,
  floorShade,
  hop,
  layerAt,
  line,
  loop,
  passerSize,
  put,
  shape,
  spot,
  spread,
  strip,
  TAU,
  turnAt,
  type AuraStage,
  type Corner,
  type G,
  type Pt,
  SHADE,
} from "./aura-kit";
import { still } from "./still-part";

/**
 * Music (Rare): the fighter stands on a big vinyl record turning under a
 * still light, and three big notes hop round on it, one on each beat.
 */
const VINYL = {
  edge: 0x5d5877,
  base: 0x2a2738,
  groove: 0x45415a,
  sheen: 0x8b86a8,
};
const LABEL = { ink: 0x17141f, base: 0xff7fae, pale: 0xffe3ec, dark: 0xb95a80 };
const NOTES = [
  { ink: 0x7c1f4a, side: 0xc63f7c, base: 0xff6fa8, lit: 0xffc4dc },
  { ink: 0x174f76, side: 0x2f93c8, base: 0x6fd6ff, lit: 0xd6f5ff },
  { ink: 0x7a4b0a, side: 0xc98a1c, base: 0xffd65b, lit: 0xfff3bd },
];
const DISC = { r: 56, thick: 3.4, label: 25 };
/** One beat, and the bar of three the notes share. */
const BEAT_MS = 620;

const record = still((g, s) => {
  const h = DISC.thick,
    side = (y: number) => line((a) => spot(s, a, DISC.r, y), 0, Math.PI, 12);
  floorShade(s, DISC.r, 0.4);
  strip(g, side(-1), side(h), 0x14121c);
  flatRing(g, s, [DISC.label, DISC.r], h, VINYL.base, { n: 24 });
  flatRing(g, s, [DISC.r - 1.8, DISC.r], h, VINYL.edge, { n: 24 });
  for (const r of [50, 44, 38, 32])
    flatRing(g, s, [r - 0.6, r + 0.6], h, VINYL.groove, { n: 20 });
  // The light lies across it from the upper left, and stays there.
  for (const [a, w, k] of [
    [1.24 * Math.PI, 0.2, 0.55],
    [1.24 * Math.PI, 0.1, 0.6],
    [0.24 * Math.PI, 0.16, 0.4],
    [0.24 * Math.PI, 0.07, 0.5],
  ])
    flatRing(g, s, [DISC.label + 2, DISC.r - 2], h, VINYL.sheen, {
      from: a - w,
      to: a + w,
      n: 3,
      alpha: k,
    });
});
/** The paper label turns with the record: two pale fields, two pink. */
function label(s: AuraStage, turn: number) {
  const h = DISC.thick;
  shape(
    s.back,
    loop(s, () => DISC.label + 1.2, 20, h),
    LABEL.ink,
  );
  for (let i = 0; i < 4; i++)
    flatRing(s.back, s, [9, DISC.label], h, i % 2 ? LABEL.pale : LABEL.base, {
      from: turn + (i / 4) * TAU,
      to: turn + ((i + 1) / 4) * TAU,
      n: 5,
    });
  shape(
    s.back,
    loop(s, () => 9.2, 12, h),
    LABEL.dark,
  );
}

/** A note's head, leaning as printed ones do. */
const head = (x: number, by = 0): Corner[] =>
  Array.from({ length: 9 }, (_, i) => {
    const b = (i / 9) * TAU,
      [u, v] = [Math.cos(b) * (5.6 + by), Math.sin(b) * (4 + by)];
    return [x + u * 0.94 + v * 0.3, -4.2 - u * 0.3 + v * 0.94] as const;
  });
const bar = (
  x0: number,
  x1: number,
  top0: number,
  top1: number,
  deep: number,
  by = 0,
): Corner[] => [
  [x0 - by, top0 - by],
  [x1 + by, top1 - by],
  [x1 + by, top1 + deep + by],
  [x0 - by, top0 + deep + by],
];
/** Each note's pieces, `by` past their edges: an eighth, a pair, a sixteenth. */
const PIECES: ((by: number) => Corner[][])[] = [
  (by) => [
    head(-2.5, by),
    bar(1.4, 3.9, -23, -23, 18.6, by),
    [
      [3.2 - by, -23 - by],
      [10.4 + by, -16.4 - by * 0.4],
      [9.6 + by, -9.6 + by],
      [3.2 - by, -16.6 + by],
    ],
  ],
  (by) => [
    head(-7.6, by),
    head(5.8, by),
    bar(-3.8, -1.4, -20, -20.4, 15.6, by),
    bar(9.6, 12, -22.4, -22.8, 18, by),
    bar(-3.8, 12, -20.4, -23.4, 5, by),
  ],
  (by) => [
    head(-2.5, by),
    bar(1.4, 3.9, -23, -23, 18.6, by),
    bar(3.2, 10.6, -23, -19.4, 3.4, by),
    bar(3.2, 10.6, -16.8, -13.2, 3.4, by),
  ],
];
const CUT = PIECES.map((p) => ({ ink: p(1.3), face: p(0) }));
/** Light on a head's upper left. */
const SHINE: Corner[] = [
  [-3.4, -4.4],
  [-2.4, -6.6],
  [0.4, -7],
  [-0.8, -5.2],
];
const HEADS = [[-2.5], [-7.6, 5.8], [-2.5]];

function note(g: G, p: Pt, i: number, up: number, size: number) {
  const c = NOTES[i],
    { ink, face } = CUT[i],
    // It gives a little as it lands.
    k = (0.96 + 0.06 * up) * size,
    kx = (1.02 - 0.05 * up) * size,
    back = { x: p.x + 1.8, y: p.y - 1.1 };
  for (const o of [back, p])
    for (const piece of ink) shape(g, put(o, piece, k, kx), c.ink);
  for (const piece of face) shape(g, put(back, piece, k, kx), c.side);
  for (const piece of face) shape(g, put(p, piece, k, kx), c.base);
  for (const x of HEADS[i])
    shape(g, put({ x: p.x + x * kx, y: p.y }, SHINE, k, kx), c.lit);
}

export function drawMusic(s: AuraStage) {
  const turn = turnAt(s);
  record(s.back, s);
  label(s, turn);
  for (const { i, a } of spread(NOTES.length, turn + 0.9)) {
    const up = hop(s, BEAT_MS * 3, -i / 3, 0.34),
      p = spot(s, a, 45, DISC.thick);
    shape(
      s.back,
      put(
        p,
        [
          [-7, 0],
          [-4, -3],
          [4, -3],
          [7, 0],
          [4, 3],
          [-4, 3],
        ],
        Math.max(0.4, s.flat),
        1 - 0.25 * up,
      ),
      SHADE,
      0.5 - 0.15 * up,
    );
    note(layerAt(s, a), { x: p.x, y: p.y + 1 - up * 5 }, i, up, passerSize(s));
  }
}
