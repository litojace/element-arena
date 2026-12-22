/**
 * Small things of Coilworks that are held or thrown (chapter 7): the Twins'
 * ball of lightning, and the pair of socks that hold on
 * to each other because one is plus and the other minus.
 */
import { bloom, css, ink, mix, pen, rng, type Ctx, type RGB } from "./brush";
import { slab } from "./coilworks-form";
import { piece } from "./coilworks-frame";
import { COIL } from "./coilworks-palette";
import { sock } from "./coilworks-sock";
import { spark } from "./coilworks-spark";
import type { ScenerySet } from "./scene-picture";

const TAU = Math.PI * 2;
const BALL = { box: 320, r: 74 } as const;
const WHITE: RGB = [255, 255, 255];

/** Yellow toward Fizz, at the left, blue toward Crackle: each Twin's half. */
function facingTwins(paint: (c: Ctx) => void) {
  return (c: Ctx) => {
    c.translate(BALL.box, 0);
    c.scale(-1, 1);
    paint(c);
  };
}

/** Blue on one side of the middle, yellow on the other. */
const halfOf = (turn: number) =>
  Math.cos(turn) < 0
    ? { col: COIL.west, core: COIL.westCore }
    : { col: COIL.east, core: COIL.eastCore };

/** The light round it, gone before the picture's edge. */
function halo(c: Ctx, m: number, r: number) {
  bloom(c, m - r * 0.42, m, r * 1.5, r * 1.62, COIL.west, 0.62);
  bloom(c, m + r * 0.42, m, r * 1.5, r * 1.62, COIL.east, 0.56);
}

/** Forks from `r0` out to `r1` round the middle, each in its half's light. */
function arcs(
  c: Ctx,
  m: number,
  r0: number,
  r1: number,
  n: number,
  seed: number,
  w: number,
) {
  const r = rng(seed);
  for (let k = 0; k < n; k++) {
    const a = ((k + r() * 0.6) / n) * TAU;
    const b = a + (r() - 0.5) * 0.7,
      reach = r0 + (r1 - r0) * (0.75 + r() * 0.25);
    const { col, core } = halfOf(b);
    spark(
      c,
      seed + k * 7,
      [m + Math.cos(a) * r0, m + Math.sin(a) * r0],
      [m + Math.cos(b) * reach, m + Math.sin(b) * reach],
      { col, core, w },
    );
  }
}

/**
 * A knot of live lightning: no skin, a white heart and arcs wound round it.
 * Behind it a thin dusk of its own, so its yellow half reads on a gold sky
 * as well as on a night one.
 */
function ball(c: Ctx) {
  const m = BALL.box / 2,
    r = BALL.r;
  bloom(c, m, m, r * 1.45, r * 1.45, COIL.night, 0.5);
  halo(c, m, r);
  bloom(c, m, m, r * 1.02, r * 1.02, mix(COIL.night, COIL.west, 0.35), 0.72);
  const rr = rng(19);
  c.save();
  c.lineCap = "round";
  // Loops of current, each a tilted ring round the heart.
  for (let k = 0; k < 9; k++) {
    const turn = (k / 9) * Math.PI + rr() * 0.2,
      flat = 0.24 + rr() * 0.5,
      size = r * (0.82 + rr() * 0.2);
    const pts = Array.from({ length: 41 }, (_, i) => {
      const a = (i / 40) * TAU;
      const d = size * (1 + (rr() - 0.5) * 0.11);
      const x = Math.cos(a) * d,
        y = Math.sin(a) * d * flat;
      return [
        m + x * Math.cos(turn) - y * Math.sin(turn),
        m + x * Math.sin(turn) + y * Math.cos(turn),
      ] as const;
    });
    for (const [w, blur, a] of [
      [12, 6, 0.5],
      [3.2, 0, 0.95],
    ]) {
      c.filter = blur ? `blur(${blur}px)` : "none";
      c.lineWidth = pen(w);
      for (let i = 1; i < pts.length; i++) {
        const east = pts[i][0] > m;
        const col = blur
          ? east
            ? COIL.east
            : COIL.west
          : east
            ? COIL.eastCore
            : COIL.westCore;
        c.strokeStyle = css(col, a);
        c.beginPath();
        c.moveTo(...pts[i - 1]);
        c.lineTo(...pts[i]);
        c.stroke();
      }
    }
  }
  c.restore();
  bloom(c, m, m, r * 0.86, r * 0.84, WHITE, 0.85);
  bloom(c, m, m, r * 0.44, r * 0.44, WHITE, 1);
  arcs(c, m, r * 0.9, r * 1.42, 8, 61, 3.5);
}

const SOCKS = { w: 330, h: 330 } as const;

/**
 * One yellow, one blue: caught mid-cling, a spark or two between them, both
 * cuffs under one wooden peg, which whoever gives them holds.
 */
function sockPair(c: Ctx) {
  const lean = (x: number, y: number, turn: number, flip: 1 | -1, col: RGB) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.scale(flip, 1);
    sock(c, 0, 0, 232, col);
    c.restore();
  };
  bloom(c, 165, 176, 118, 128, COIL.eastCore, 0.2);
  lean(203, 42, 0.13, 1, COIL.east);
  lean(132, 42, -0.13, -1, COIL.west);
  for (const [seed, x0, y0, x1, y1] of [
    [5, 146, 96, 188, 108],
    [9, 148, 148, 186, 138],
    [13, 150, 188, 184, 200],
  ])
    spark(c, seed, [x0, y0], [x1, y1], {
      col: COIL.eastCore,
      core: WHITE,
      w: 2.9,
    });
  peg(c, 167, 4);
}

/** A split peg, its slot down, its top at (x, y). */
function peg(c: Ctx, x: number, y: number) {
  const w = 34,
    h = 86;
  slab(c, x - w / 2, y, w, h, COIL.wood, {
    line: 3,
    r: 11,
    grain: 0.8,
    round: 0.8,
    foot: 0.3,
    brushed: "upright",
  });
  c.beginPath();
  c.moveTo(x, y + h * 0.42);
  c.lineTo(x, y + h);
  ink(c, 5, 0.9);
  bloom(c, x - w * 0.22, y + 16, 5, 12, COIL.cream, 0.6);
}

const GRIP = { w: 320, h: 170 } as const;

/**
 * What holds Old Ampere's crown to the tram's roof: the plate under it
 * live, a short arc up from it to each of the crown's three points.
 */
function crownGrip(c: Ctx) {
  const m = GRIP.w / 2,
    y = 128;
  bloom(c, m, y, 156, 38, COIL.west, 0.85);
  bloom(c, m, y, 92, 18, COIL.westCore, 0.9);
  for (const [seed, x, lean] of [
    [3, m - 56, 16],
    [8, m, -6],
    [15, m + 62, -16],
  ])
    for (const [k, side] of [
      [0, 1],
      [1, -1],
    ])
      spark(
        c,
        seed + k * 31,
        [x + lean * side * 1.6, y + 6],
        [x + side * 5, 46],
        { col: COIL.west, core: COIL.westCore, w: 4 },
      );
}

export const COILWORKS_THINGS_SET = {
  id: "coilworks-things",
  pictures: {
    "lightning-ball": piece(BALL.box, BALL.box, facingTwins(ball)),
    "sock-pair": piece(SOCKS.w, SOCKS.h, sockPair),
    "crown-grip": piece(GRIP.w, GRIP.h, crownGrip),
  },
} satisfies ScenerySet;
