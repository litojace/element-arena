import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { hash, span } from "../fx-timing";
import { contactShadow, softPool, stageAt, type G, type Stage } from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Level Up (Arcade's finale), all in square pixels as an old game draws: the
 * bar at the winner's left fills cell by cell under LEVEL, and when it is
 * full a chunky arrow block at the right punches up with UP! on it. The two
 * words stand at the winner's sides, never over the name plate.
 *
 * Seconds: the bar in by 0.2 and full at 0.7, the arrow up at 0.72–0.9 with
 * three hops after; all sinks into the floor 2.4–2.86.
 */
const LENGTH = 3;
const FULL = 0.7;
/** A pixel's side; everything sits and moves on this grid. */
const PX = 2.4;

const INK = 0x1a0b3d;
const LETTERS: Record<string, string[]> = {
  L: ["11000", "11000", "11000", "11000", "11000", "11111", "11111"],
  E: ["11111", "11111", "11000", "11110", "11000", "11111", "11111"],
  V: ["11011", "11011", "11011", "11011", "11011", "01110", "00100"],
  U: ["11011", "11011", "11011", "11011", "11011", "11111", "01110"],
  P: ["11110", "11111", "11011", "11111", "11110", "11000", "11000"],
  "!": ["11", "11", "11", "11", "00", "11", "11"],
};
/** A word as rows of pixels, one empty column between its letters. */
const wordOf = (text: string) =>
  Array.from({ length: 7 }, (_, r) =>
    [...text].map((c) => LETTERS[c][r]).join("0"),
  );
const LEVEL = wordOf("LEVEL");
const UP = wordOf("UP!");
/** The arrow: `1` its body, `2` where light falls, `3` its shaded side. */
const ARROW = [
  "00000000200000000",
  "00000002230000000",
  "00000022133000000",
  "00000221113300000",
  "00002211111330000",
  "00022111111133000",
  "00221111111113300",
  "02211111111111330",
  "22222111111133333",
  "00002111111130000",
  "00002111111130000",
  "00002111111130000",
  "00002111111130000",
  "00002111111130000",
  "00002333333330000",
];
const ARROW_TONES: Record<string, number> = {
  "1": 0x2fd06b,
  "2": 0xb6ffb0,
  "3": 0x138a5a,
};
const CELLS = 10;
/** The bar's cells run from red to green. */
const CELL_TONES = [0xff4b5c, 0xff7a3d, 0xffb52e, 0xffe04a, 0x9be84a];

/** Paints rows of pixels with their left bottom corner at (x, up) in pixels. */
class Pixels {
  constructor(
    private readonly g: G,
    private readonly s: Stage,
    /** Whole pixels it has sunk into the floor. */
    private readonly sunk: number,
    /** How strongly it shows. */
    private readonly shown: number,
  ) {}
  /** A block `w` by `h` pixels, its lower left corner at (x, up). */
  block(x: number, up: number, w: number, h: number, tone: number, alpha = 1) {
    const low = Math.max(up - this.sunk, 0),
      top = up + h - this.sunk;
    if (top <= low) return;
    const p = this.s.at({ x: x * PX, y: 6 - top * PX }),
      u = PX * this.s.u;
    this.g
      .fillStyle(tone, alpha * this.shown)
      .fillRect(p.x, p.y, w * u + 0.3, (top - low) * u + 0.3);
  }
  /** A picture's rows, runs of one tone in one block. */
  rows(
    rows: string[],
    x: number,
    up: number,
    tone: (ch: string, row: number) => number,
    grow = 0,
    alpha = 1,
  ) {
    rows.forEach((row, r) => {
      for (let c = 0; c < row.length;) {
        let n = 1;
        while (row[c + n] === row[c]) n++;
        if (row[c] !== "0")
          this.block(
            x + c - grow,
            up + rows.length - 1 - r - grow,
            n + grow * 2,
            1 + grow * 2,
            tone(row[c], r),
            alpha,
          );
        c += n;
      }
    });
  }
}

/** Whole pixels up, for a hop of `high` that lasts `[a, b]`. */
const hop = (t: number, a: number, b: number, high: number) =>
  Math.round(high * Math.sin(Math.PI * span(t, a, b)));

function word(
  p: Pixels,
  rows: string[],
  x: number,
  up: number,
  tones: [number, number, number],
  alpha = 1,
) {
  // The ink's blocks lie about four deep: each takes its share of the fade.
  const ink = 1 - (1 - alpha) ** 0.25;
  p.rows(rows, x, up - 1, () => INK, 1, ink);
  p.rows(rows, x, up, () => INK, 1, ink);
  p.rows(rows, x, up, (_, r) => tones[r === 0 ? 0 : r < 4 ? 1 : 2], 0, alpha);
}

/** LEVEL over its bar, on two posts. */
function meter(p: Pixels, t: number, plain: boolean) {
  const x = -54,
    lit = Math.floor(span(t, 0.14, FULL) * CELLS + 1e-6),
    // Its cells shine in turn once it is full.
    shine = t > FULL ? Math.floor((t - FULL) * 14) % 20 : -1;
  for (const post of [x + 3, x + 23]) {
    p.block(post - 1, 0, 5, 9, INK);
    p.block(post, 1, 3, 8, 0x8d86b8);
    p.block(post, 1, 1, 8, 0xd9d4f2);
  }
  p.block(x + 1, 7, 27, 10, INK);
  p.block(x, 8, 29, 8, INK);
  p.block(x + 1, 8, 27, 8, 0xcfc9ee);
  p.block(x + 1, 8, 27, 1, 0x8d86b8);
  p.block(x + 2, 9, 25, 6, INK);
  for (let i = 0; i < CELLS; i++) {
    const cx = x + 2.5 + i * 2.42,
      on = i < lit,
      tone = i === shine ? 0xffffff : CELL_TONES[Math.floor(i / 2)];
    p.block(cx, 10, 2, 4, on ? tone : 0x3b2a6b);
    if (on && !plain) p.block(cx, 13, 2, 1, 0xffffff, 0.55);
  }
  const up = 20 + hop(t, 0.08, 0.3, 5) + hop(t, FULL, FULL + 0.24, 4);
  word(p, LEVEL, x, up, [0xffffff, 0x7df5ff, 0x20b8f0]);
}

/** The arrow block, UP! over it. */
function lift(p: Pixels, t: number, plain: boolean) {
  const out = span(t, FULL + 0.02, FULL + 0.2);
  if (out <= 0) return;
  const x = 29,
    tall = ARROW.length + 1,
    // It punches up out of the floor, then hops on.
    up =
      Math.round((1 - (1 - out) ** 2) * tall) -
      tall +
      1 +
      [FULL + 0.12, 1.24, 1.62, 2].reduce(
        (h, at) => h + hop(t, at, at + 0.26, 5),
        0,
      );
  p.rows(ARROW, x, up, () => INK, 1);
  p.rows(ARROW, x, up, (ch) => ARROW_TONES[ch]);
  if (!plain) p.block(x + 6, up + 3, 1, 6, 0xeaffdf, 0.8);
  // The word comes in as the arrow slows, never all at once.
  const seen = smoothstep(FULL + 0.06, FULL + 0.2, t);
  if (seen <= 0) return;
  const over = up + tall + 2 + hop(t, FULL + 0.14, FULL + 0.4, 4);
  word(p, UP, x + 1.5, over, [0xffffff, 0xffe04a, 0xff9d2e], seen);
}

/** Square sparks thrown up behind the words as the bar fills. */
function sparks(p: Pixels, t: number, plain: boolean) {
  const k = span(t, FULL, FULL + 0.62);
  if (k <= 0 || k >= 1) return;
  const seen = smoothstep(0, 0.14, k);
  for (let i = 0; i < (plain ? 8 : 18); i++) {
    const left = i % 2 === 0,
      a = Math.PI * (0.08 + 0.84 * hash(i)),
      far = (11 + 9 * hash(i + 9)) * (1 - (1 - k) ** 2),
      x = Math.round((left ? -40 : 38) + Math.cos(a) * far),
      up = Math.round((left ? 24 : 22) + Math.sin(a) * far - 10 * k * k),
      size = k < 0.55 ? 2 : 1;
    if (Math.abs(x) > 54 || (Math.abs(x) < 31 && up > 38)) continue;
    p.block(x - 0.5, up - 0.5, size + 1, size + 1, INK, 0.9 * seen * (1 - k));
    p.block(
      x,
      up,
      size,
      size,
      [0xff4fd8, 0x7df5ff, 0xffe04a][i % 3],
      seen * (1 - k ** 3),
    );
  }
}

export const LEVEL_UP: DrawnVictory = {
  length: LENGTH,
  still: 1.0,
  reach: { w: 272, h: 108, feet: 0.565 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      shown = smoothstep(0, 0.14, t) * (1 - smoothstep(2.5, 2.94, t)),
      // In from the floor, and down into it, a whole pixel at a time.
      down = 42 * span(t, 2.4, 2.86) ** 2,
      // The words fade as the floor takes them, so no lone line is left.
      kept = 1 - smoothstep(18, 28, down),
      left = new Pixels(
        under,
        s,
        Math.round(down + 30 * (1 - span(t, 0, 0.16))),
        kept,
      ),
      right = new Pixels(under, s, Math.round(down), kept);
    softPool(
      under,
      s,
      { x: -92, y: 8, w: 84, flat },
      0x20b8f0,
      0.5 * shown,
      plain ? 3 : 6,
    );
    for (const post of [-118.8, -70.8])
      contactShadow(under, s, { x: post, y: 5, w: 14 }, shown);
    const up = smoothstep(FULL, FULL + 0.2, t) * shown;
    softPool(
      under,
      s,
      { x: 90, y: 8, w: 84, flat },
      0x2fd06b,
      0.5 * up,
      plain ? 3 : 6,
    );
    contactShadow(under, s, { x: 90, y: 5, w: 26 }, up);
    sparks(right, t, plain);
    meter(left, t, plain);
    lift(right, t, plain);
  },
};
