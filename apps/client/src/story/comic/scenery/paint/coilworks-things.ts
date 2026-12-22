/**
 * Small things of Coilworks that are held or thrown (chapter 7): the Twins'
 * ball of lightning, and the pair of socks that hold on
 * to each other because one is plus and the other minus.
 */
import { bloom, css, ink, mix, pen, rng, type Ctx, type RGB } from "./brush";
import { form, slab } from "./coilworks-form";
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

/** One sock, clinging by its charge to whatever is over it. */
function sockStuck(c: Ctx) {
  bloom(c, 98, 56, 56, 44, COIL.eastCore, 0.35);
  c.save();
  c.translate(96, 30);
  c.rotate(0.16);
  sock(c, 0, 0, 170, COIL.east);
  c.restore();
  for (const [seed, x0, x1] of [
    [4, 78, 62],
    [12, 116, 132],
  ])
    spark(c, seed, [x0, 36], [x1, 8], {
      col: COIL.eastCore,
      core: WHITE,
      w: 2.6,
    });
}

const GRIP = { w: 320, h: 170 } as const;

const CUP = { w: 150, h: 130 } as const;

/** Mystowl's tea at dawn: an enamel cup, a dark tea with the sky in it. */
function dawnTea(c: Ctx) {
  const m = 66,
    top = 34,
    foot = 112,
    r = 46;
  const enamel = mix(COIL.cream, COIL.west, 0.16);
  // The handle, behind the cup's side.
  c.beginPath();
  c.ellipse(m + r - 2, top + 32, 24, 22, 0, 0, TAU);
  ink(c, 15, 0.95);
  c.lineWidth = pen(11);
  c.strokeStyle = css(mix(enamel, COIL.night, 0.12));
  c.stroke();
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(m - r, top);
      p.bezierCurveTo(m - r, foot - 26, m - 30, foot, m - 24, foot);
      p.lineTo(m + 24, foot);
      p.bezierCurveTo(m + 30, foot, m + r, foot - 26, m + r, top);
      p.closePath();
    },
    { x: m - r, y: top, w: r * 2, h: foot - top },
    enamel,
    { line: 2.6, grain: 0.2, foot: 0.45 },
  );
  // The rim, and the tea inside it.
  c.beginPath();
  c.ellipse(m, top, r, 13, 0, 0, TAU);
  c.fillStyle = css(mix(COIL.cream, [255, 255, 255], 0.4));
  c.fill();
  ink(c, 2.4);
  c.beginPath();
  c.ellipse(m, top + 2, r - 7, 8.5, 0, 0, TAU);
  const tea = c.createLinearGradient(m - r, top, m + r, top + 8);
  tea.addColorStop(0, css(mix(COIL.wood, COIL.night, 0.35)));
  tea.addColorStop(0.7, css(COIL.woodLit));
  tea.addColorStop(1, css(COIL.glassLit));
  c.fillStyle = tea;
  c.fill();
  ink(c, 1.8);
  // One blue line round it, and the dawn down its lit side.
  c.beginPath();
  c.ellipse(m, top + 22, r - 3, 11, 0, 0.12, Math.PI - 0.12);
  c.lineWidth = pen(6);
  c.strokeStyle = css(COIL.west, 0.8);
  c.stroke();
  c.beginPath();
  c.moveTo(m + r - 13, top + 20);
  c.quadraticCurveTo(m + r - 15, foot - 36, m + 24, foot - 14);
  c.lineCap = "round";
  c.lineWidth = pen(6);
  c.strokeStyle = css(COIL.glassLit, 0.7);
  c.stroke();
}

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

const REST = { w: 520, h: 64 };

/**
 * The dark under Old Ampere's upturned shell: closest where the shell meets
 * the roof, off to one side of the figure's own middle, so the player's
 * shadow (always under the middle) can't be it.
 */
function shellRest(c: Ctx) {
  for (const [wide, dark] of [
    [1, 0.5],
    [0.62, 0.55],
  ]) {
    c.save();
    c.translate(REST.w / 2, REST.h / 2);
    c.scale((REST.w / 2) * wide, (REST.h / 2) * wide);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(9,10,20,${dark})`);
    g.addColorStop(0.55, `rgba(9,10,20,${dark * 0.7})`);
    g.addColorStop(1, "rgba(9,10,20,0)");
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
}

export const COILWORKS_THINGS_SET = {
  id: "coilworks-things",
  pictures: {
    "lightning-ball": piece(BALL.box, BALL.box, facingTwins(ball)),
    "sock-pair": piece(SOCKS.w, SOCKS.h, sockPair),
    "dawn-tea": piece(CUP.w, CUP.h, dawnTea),
    "sock-stuck": piece(230, 230, sockStuck),
    "crown-grip": piece(GRIP.w, GRIP.h, crownGrip),
    "shell-rest": piece(REST.w, REST.h, shellRest),
  },
} satisfies ScenerySet;
