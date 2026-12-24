import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  contactShadow,
  softPool,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Player One (Retro): an arcade cabinet in big square pixels builds itself
 * beside the fighter from the floor up, block row by block row. A coin drops
 * in, its screen lights, a pixel hero hops there, and a tiled floor spreads
 * in its light under the fighter's feet: player one has entered.
 *
 * Seconds: built 0.02–0.6, the coin in at 0.8, the screen on by 1.0, tiles
 * 0.95–1.3; it leaves row by row from the top 1.7–2.25.
 */
const LENGTH = 2.35;
/** One pixel, in effect units, and where the cabinet stands (its left foot). */
const PX = 3.5;
const FOOT: Pt = { x: 29, y: -4 };

const TONE: Record<string, number> = {
  K: 0x1b1238, // ink
  L: 0xff9be8, // its body, lit
  M: 0xff4fd8,
  m: 0xb52a9c, // in shade
  D: 0x7a1b70,
  C: 0x2ff3ff, // the sign
  c: 0x18a9d6,
  W: 0xffffff,
  S: 0x16203f, // the screen, off
  Y: 0xffd65b,
  O: 0xe08a1e,
  R: 0xff4a5e,
  G: 0x8fe06a,
};
/** The cabinet, a letter a pixel (`.` nothing), top row first. */
const CABINET = [
  "..KKKKKKKKKKKK..",
  ".KLLLLLLLLLLLmK.",
  "KLCCCCCCCCCCCCmK",
  "KLCCCWWWCCWWCcmK",
  "KMCCCWCWCCCWCcmK",
  "KMCCCWWWCCCWCcmK",
  "KMCCCWCCCCCWCcmK",
  "KMCCCWCCCCWWWcmK",
  "KMccccccccccccmK",
  "KMKKKKKKKKKKKKmK",
  "KMKSSSSSSSSSSKmK",
  "KMKSSSSSSSSSSKmK",
  "KMKSSSSSSSSSSKmK",
  "KMKSSSSSSSSSSKmK",
  "KMKSSSSSSSSSSKmK",
  "KMKSSSSSSSSSSKmK",
  "KMKSSSSSSSSSSKmK",
  "KMKRKKKKKKKKKKmK",
  "KLRRRLLLLLLLLLLK",
  "KLLKLLLLYLLGLLmK",
  "KLKKKLLLOLLcLLmK",
  "KKKKKKKKKKKKKKKK",
  ".KMMMMMMMMMMMmK.",
  ".KMMMMKKKKMMMmK.",
  ".KMMMMKYKKMMMmK.",
  ".KMMMMKKKKMMMmK.",
  ".KDDDDDDDDDDDDK.",
  ".KKKKKKKKKKKKKK.",
];
const ROWS = CABINET.length;
/** The screen: where it starts in the cabinet, and its size, in pixels. */
const SCREEN = { col: 3, row: 10, w: 10, h: 7 };
/** The hero on it, in two steps of its hop. */
const HERO = ["..YY..", ".YYYY.", ".KYKY.", "YYYYYY", ".Y..Y."];
const COIN = ["KKKKK", "KYWYK", "KYWYK", "KYOYK", "KYOYK", "KKKKK"];

type Rect = (x: number, y: number, w: number, h: number) => void;
/** A pixel picture, each row in runs of one colour. */
function runs(
  row: string,
  draw: (tone: number, from: number, long: number) => void,
) {
  for (let i = 0; i < row.length;) {
    let j = i + 1;
    while (j < row.length && row[j] === row[i]) j++;
    if (row[i] !== ".") draw(TONE[row[i]], i, j - i);
    i = j;
  }
}
/** Squares in effect units, a hair wide so rows meet without a seam. */
const rects =
  (g: G, s: Stage): Rect =>
  (x, y, w, h) => {
    const a = s.at({ x, y }),
      b = s.at({ x: x + w + 0.12, y: y + h + 0.12 });
    g.fillPoints([a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }], true);
  };
const rowY = (row: number) => FOOT.y - (ROWS - row) * PX;

/** How each row stands: how far over its place it still is, and how strong. */
function rowAt(row: number, t: number) {
  const up = ROWS - 1 - row,
    inn = span(t, 0.02 + up * 0.0145, 0.17 + up * 0.0145),
    out = span(t, 1.7 + row * 0.014, 1.88 + row * 0.014);
  return {
    lift: 26 * (1 - inn) ** 2 + 18 * out * out,
    // Its blocks slide in from both sides in turn, and out the same way.
    slide:
      (row % 2 ? 1 : -1) * PX * Math.round(3 * ((1 - inn) ** 2 + out ** 2)),
    a:
      Math.min(1, inn * 2.5) *
      (1 - smoothstep(0.1, 0.75, out)) *
      // The last rows fade together: none is left alone.
      (1 - smoothstep(1.98, 2.12, t)),
  };
}

function cabinet(g: G, s: Stage, t: number) {
  const box = rects(g, s);
  CABINET.forEach((row, r) => {
    const { lift, slide, a } = rowAt(r, t);
    if (a <= 0.01) return;
    runs(row, (tone, from, long) => {
      g.fillStyle(tone, a);
      box(FOOT.x + from * PX + slide, rowY(r) - lift, long * PX, PX);
    });
  });
}

/** The game on its screen: a sky, a floor, the hero hopping, one star. */
function screen(g: G, s: Stage, t: number, plain: boolean) {
  const on = smoothstep(0.84, 1.02, t);
  if (on <= 0) return;
  const box = rects(g, s),
    x0 = FOOT.x + SCREEN.col * PX,
    at = (row: number) => rowAt(SCREEN.row + row, t),
    line = (tone: number, row: number, from: number, long: number) => {
      const { lift, slide, a } = at(row);
      if (a * on <= 0.01) return;
      g.fillStyle(tone, a * on);
      box(x0 + from * PX + slide, rowY(SCREEN.row + row) - lift, long * PX, PX);
    };
  for (let r = 0; r < SCREEN.h; r++)
    line(r < 5 ? 0x2a4bd8 : r === 5 ? 0x8fe06a : 0x3f9a4a, r, 0, SCREEN.w);
  if (!plain) {
    line(TONE.W, 0, 8, 1);
    line(TONE.W, 1, 1, 1);
    line(0x5a7bff, 2, 7, 2);
  }
  // One hop every 0.6 s, a whole pixel at a time.
  const hop = Math.round(1.4 * Math.abs(Math.sin(t * 5.2)));
  HERO.forEach((row, r) =>
    runs(row, (tone, from, long) => line(tone, r + 1 - hop, from + 2, long)),
  );
}

/** The coin: tossed up in front of the cabinet and down into its slot. */
function coin(g: G, s: Stage, t: number) {
  const k = span(t, 0.46, 0.8);
  if (k <= 0 || k >= 1) return;
  const box = rects(g, s),
    size = 2.6,
    to = { x: FOOT.x + 6.5 * PX, y: FOOT.y - 5 * PX },
    // It turns: how wide we see it.
    wide = Math.max(0.35, Math.abs(Math.cos(k * 9))),
    x = mix(82, to.x, k),
    y = mix(-34, to.y, k * k) - 40 * 4 * k * (1 - k),
    a = Math.min(1, k * 8) * (1 - smoothstep(0.92, 1, k));
  COIN.forEach((row, r) =>
    runs(row, (tone, from, long) => {
      g.fillStyle(tone, a);
      box(
        x + (from - 2.5) * size * wide,
        y + (r - 3) * size,
        long * size * wide,
        size,
      );
    }),
  );
}

/** Tiles of light on the floor, from the cabinet to under the fighter. */
function tiles(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const wide = 15,
    deep = wide * Math.max(0.4, flat);
  for (let r = -1; r <= 2; r++)
    for (let c = -4; c <= 2; c++) {
      const far = Math.hypot(c + 0.5, (r - 0.5) * 1.4);
      if (far > 4.1 || (plain && (r + c) % 2 === 0)) continue;
      const born = 0.94 + 0.05 * (2 - c) + 0.02 * hash(c * 7 + r),
        a =
          easeOut(span(t, born, born + 0.2)) *
          (1 - smoothstep(1.7, 2.1, t + 0.05 * far));
      if (a <= 0.01) continue;
      const lean = 0.18 * deep,
        x = c * wide,
        y = r * deep - 2,
        k = 0.9,
        corner = (px: number, py: number) =>
          s.at({ x: px + (y + py) * -lean * 0.04 * px * 0.1, y: y + py }),
        shape = (m: number) => [
          corner(x + m, m * 0.6),
          corner(x + wide - m, m * 0.6),
          corner(x + wide - m, deep - m * 0.6),
          corner(x + m, deep - m * 0.6),
        ];
      const odd = (r + c) % 2 !== 0;
      g.fillStyle(TONE.K, 0.55 * a * k).fillPoints(shape(0.3), true);
      g.fillStyle(odd ? TONE.C : TONE.M, 0.8 * a).fillPoints(shape(1.3), true);
      if (!plain)
        g.fillStyle(TONE.W, 0.5 * a).fillPoints(
          [
            corner(x + 1.3, 0.8),
            corner(x + wide - 1.3, 0.8),
            corner(x + wide - 1.3, 2),
            corner(x + 1.3, 2),
          ],
          true,
        );
    }
}

export const ARCADE_CABINET: DrawnEntrance = {
  length: LENGTH,
  still: 1.35,
  reach: { w: 190, h: 160, feet: 0.72 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, 0.97),
      steps = plain ? 4 : 8,
      mid = FOOT.x + 8 * PX,
      here = smoothstep(0, 0.2, t) * (1 - smoothstep(1.95, 2.3, t)),
      on = smoothstep(0.84, 1.02, t) * (1 - smoothstep(1.65, 1.95, t));
    softPool(
      under,
      s,
      { x: mid, y: FOOT.y + 2, w: 76, flat },
      0x17132b,
      0.5 * here,
      steps,
    );
    tiles(under, s, t, flat, plain);
    softPool(
      under,
      s,
      { x: mid - 26, y: FOOT.y + 8, w: 96, flat },
      TONE.C,
      0.42 * on,
      steps,
    );
    contactShadow(under, s, { x: mid, y: FOOT.y, w: 46 }, here);
    cabinet(under, s, t);
    screen(under, s, t, plain);
    coin(under, s, t);
  },
};
