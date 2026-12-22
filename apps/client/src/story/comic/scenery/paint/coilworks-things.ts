/**
 * Small things of Coilworks that are held or thrown (chapter 7): the Twins'
 * ball of lightning, in two directions, and the pair of socks that hold on
 * to each other because one is plus and the other minus.
 */
import { bloom, css, mix, pen, rng, type Ctx, type RGB } from "./brush";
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

/**
 * A ball of glass-clear charge: a round body lit from inside, two storms
 * turning in it, a bright rim, and a highlight where the sky lies on it.
 */
function orb(c: Ctx) {
  const m = BALL.box / 2,
    r = BALL.r;
  halo(c, m, r);
  c.save();
  c.beginPath();
  c.arc(m, m, r, 0, TAU);
  c.clip();
  // Night glass, with a storm in each half: they curl round each other.
  c.fillStyle = css(mix(COIL.west, COIL.night, 0.62));
  c.fillRect(m - r, m - r, r * 2, r * 2);
  c.filter = `blur(${r * 0.07}px)`;
  c.beginPath();
  c.arc(m, m, r * 1.2, -Math.PI / 2, Math.PI / 2);
  c.arc(m, m + r * 0.6, r * 0.6, Math.PI / 2, -Math.PI / 2, true);
  c.arc(m, m - r * 0.6, r * 0.6, Math.PI / 2, -Math.PI / 2);
  c.closePath();
  c.fillStyle = css(mix(COIL.east, COIL.copper, 0.55));
  c.fill();
  c.filter = "none";
  // Lit from its heart: each half brightest there, dark by the glass.
  const lit = c.createRadialGradient(m, m, 0, m, m, r);
  lit.addColorStop(0, css(WHITE));
  lit.addColorStop(0.2, css(WHITE, 0.94));
  lit.addColorStop(0.42, css(mix(COIL.westCore, COIL.eastCore, 0.5), 0.5));
  lit.addColorStop(0.75, css(WHITE, 0.06));
  lit.addColorStop(1, css(WHITE, 0));
  c.fillStyle = lit;
  c.fillRect(m - r, m - r, r * 2, r * 2);
  arcs(c, m, r * 0.2, r * 0.93, 9, 41, 4.5);
  // Over the arcs' own light, or their glow would dull it.
  bloom(c, m, m, r * 0.62, r * 0.62, WHITE, 0.9);
  bloom(c, m, m, r * 0.36, r * 0.36, WHITE, 1);
  c.restore();
  // Its rim, then the sky on its shoulder.
  for (const [from, to, col] of [
    [Math.PI / 2, Math.PI * 1.5, COIL.westCore],
    [-Math.PI / 2, Math.PI / 2, COIL.eastCore],
  ] as const) {
    c.beginPath();
    c.arc(m, m, r - 1, from, to);
    c.lineWidth = pen(4.5);
    c.strokeStyle = css(col, 0.92);
    c.stroke();
  }
  c.save();
  c.translate(m + r * 0.36, m - r * 0.56);
  c.rotate(0.55);
  bloom(c, 0, 0, r * 0.3, r * 0.13, WHITE, 0.95);
  c.restore();
  arcs(c, m, r * 0.98, r * 1.42, 7, 87, 3.2);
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

/** A knot of live lightning: no skin, a white heart and arcs wound round it. */
function knot(c: Ctx) {
  const m = BALL.box / 2,
    r = BALL.r;
  halo(c, m, r);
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

/** One yellow, one blue: caught mid-cling, a spark or two between them. */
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
}

export const COILWORKS_THINGS_SET = {
  id: "coilworks-things",
  pictures: {
    "lightning-orb": piece(BALL.box, BALL.box, facingTwins(orb)),
    "lightning-knot": piece(BALL.box, BALL.box, facingTwins(knot)),
    "sock-pair": piece(SOCKS.w, SOCKS.h, sockPair),
  },
} satisfies ScenerySet;
