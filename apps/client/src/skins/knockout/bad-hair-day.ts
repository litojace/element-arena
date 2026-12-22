/* The Storm Twins' knockout finish: Bad Hair Day (the key moment, for approval). */

import { hash } from "../fx-timing";
import {
  EDGE_STEPS,
  TAU,
  USUAL,
  type Fallen,
  type G,
  type KnockoutFinish,
  type Pt,
} from "./finish";
import {
  arcOf,
  band,
  cloud,
  form,
  groundShadow,
  limb,
  smoothLine,
  type Ball,
  type Tone,
} from "./shapes";

const FIZZ: Tone = {
  ink: 0x5d3208,
  dark: 0xe48c1d,
  base: 0xffc24a,
  light: 0xfff0b4,
};
const CRACKLE: Tone = {
  ink: 0x1a2a63,
  dark: 0x2f78d0,
  base: 0x63b6fb,
  light: 0xd8f3ff,
};
/** Nothing rises past here: the name and the health bar are above. */
const CEILING = -92;

/** One of the raid's two jellies, small: cloud top, bell, curled arms. */
function twin(g: G, x: number, y: number, c: Tone, laughs: boolean) {
  const side = laughs ? 1 : -1;
  groundShadow(g, x, 3, 46, 1.3);
  // Curled arms, the outer ones longest.
  for (const [u, len, curl] of [
    [-12, 21, -1],
    [12, 21, 1],
    [-6, 24, -1],
    [6, 24, 1],
    [0, 20, side],
  ])
    limb(
      g,
      smoothLine(
        [
          { x: x + u, y: y + 1 },
          { x: x + u * 1.25, y: y + len * 0.5 },
          { x: x + u * 1.3 + curl * 2, y: y + len * 0.86 },
          { x: x + u * 1.3 + curl * 6.5, y: y + len },
          { x: x + u * 1.3 + curl * 9, y: y + len * 0.8 },
          { x: x + u * 1.3 + curl * 6.4, y: y + len * 0.68 },
        ],
        5,
      ),
      (k) => 5.4 - 2.8 * k,
      c,
      1.6,
    );
  // Its thundercloud of hair.
  const hair: Ball[] = [
    [x - 6, y - 26, 6.4],
    [x + 6, y - 26, 6.2],
    [x + 1, y - 31, 6.6],
    [x + side * 7, y - 34, 4.4],
  ];
  cloud(g, hair, c, 1, 1.9);
  // The bell, scalloped at its rim.
  const bell = [
    ...arcOf(x, y - 1, 21, 25, Math.PI, TAU, 22),
    ...[1, 0, -1].flatMap((n) => arcOf(x + n * 14, y - 1, 7, 6, 0, Math.PI, 6)),
  ];
  form(g, bell, c, 2.2);
  // The charge in it.
  g.lineStyle(1.3, 0xffffff, 0.75);
  g.strokePoints([
    { x: x - side * 15, y: y - 5 },
    { x: x - side * 11, y: y - 11 },
    { x: x - side * 12.5, y: y - 15 },
    { x: x - side * 7, y: y - 21 },
  ]);
  // Fizz laughs; his twin has seen better days.
  const f = x + side * 2.5;
  g.lineStyle(2.1, c.ink, 1);
  for (const s of [-1, 1]) {
    const ex = f + s * 7.4;
    if (laughs) g.strokePoints(arcOf(ex, y - 7, 3.6, 3.8, Math.PI, TAU, 7));
    else {
      g.fillStyle(c.ink, 1).fillEllipse(ex, y - 7, 6.4, 6.4);
      g.fillStyle(0xffffff, 1).fillCircle(ex - 0.8, y - 6.4, 1.2);
      g.fillStyle(c.base, 1).fillRect(ex - 4, y - 11.4, 8, 4);
      g.lineBetween(ex - 4.2, y - 7.6 + s * 0.9, ex + 4.2, y - 7.6 - s * 0.9);
    }
    g.fillStyle(0xff7d9c, 0.55).fillEllipse(ex + s * 2.4, y - 1.6, 6, 3);
  }
  if (laughs) {
    g.fillStyle(c.ink, 1).fillPoints(
      arcOf(f, y - 4.4, 4.6, 6, 0, Math.PI, 9),
      true,
    );
    g.fillStyle(0xff7d9c, 1).fillEllipse(f, y - 0.6, 4.4, 2.4);
  } else
    g.lineStyle(1.9, c.ink, 1).strokePoints(
      arcOf(f, y + 1, 3.4, 2.6, Math.PI + 0.3, TAU - 0.3, 6),
    );
}

/** The spark between them: one unbroken arc, gold at his end, blue at hers. */
function spark(g: G, line: readonly Pt[]) {
  const half = Math.ceil(line.length / 2);
  for (const [w, a] of [
    [11, 0.2],
    [6.5, 0.45],
    [3.4, 1],
  ]) {
    g.lineStyle(w, FIZZ.base, a).strokePoints(line.slice(0, half));
    g.lineStyle(w, CRACKLE.base, a).strokePoints(line.slice(half - 1));
  }
  g.lineStyle(1.5, 0xffffff, 1).strokePoints([...line]);
}

/** Their own hair, on end: thin tufts out of their own outline. */
function tufts(g: G, body: Readonly<Fallen>) {
  const count = 16;
  const blend = (a: number, b: number, k: number) =>
    [16, 8, 0].reduce((n, s) => {
      const u = (a >> s) & 255,
        v = (b >> s) & 255;
      return n | (Math.round(u + (v - u) * k) << s);
    }, 0);
  const own = body.color,
    dark = blend(own, 0x2a1420, 0.62);
  for (let i = 0; i < count; i++) {
    // From one side over the top to the other, at uneven steps.
    const w =
        Math.PI *
        (0.96 + (1.08 * (i + (hash(i + 3) - 0.5) * 0.7)) / (count - 1)),
      c = Math.cos(w),
      s = Math.sin(w),
      step = Math.round((w / TAU) * EDGE_STEPS) % EDGE_STEPS,
      root = body.edge[step] * 0.6,
      long = 13 + hash(i) * 20 + (i % 3 ? 0 : 5),
      // Pulled toward the nearer twin.
      pull = Math.sign(c) * (7 + 8 * hash(i + 9));
    const from = { x: body.x + c * root, y: body.y + s * root },
      tip = {
        x: from.x + c * (long * 1.1 + body.edge[step] * 0.26) + pull,
        y: Math.max(
          CEILING,
          from.y + s * (long * 1.15 + body.edge[step] * 0.26),
        ),
      },
      bend = {
        x: from.x + c * (long * 0.55 + body.edge[step] * 0.2) - pull * 0.35,
        y: from.y + s * (long * 0.66 + body.edge[step] * 0.2),
      };
    const line = smoothLine([from, bend, tip], 6),
      // Thin at the root too, inside them: no tuft shows a cut end.
      width = (k: number) => 8.4 * Math.min(1, 0.12 + k * 3.2) * (1 - k) + 0.5;
    g.fillStyle(dark, 1).fillPoints(
      band(line, (k) => width(k) + 2.6 * (1 - k * 0.5)),
      true,
    );
    g.fillStyle(own, 1).fillPoints(band(line, width), true);
    g.fillStyle(c < 0 ? FIZZ.base : CRACKLE.base, 1).fillPoints(
      band(line.slice(6), (k) => width(0.5 + 0.5 * k)),
      true,
    );
  }
}

export const badHairDay: KnockoutFinish = {
  length: 1.35,
  still: 0.6,
  reach: { w: 220, h: 116, feet: 0.88 },
  cues: [],
  full(behind, front, _t, _rich, body = USUAL) {
    const x = body.x,
      out = body.r + 34,
      y = -30;
    // From twin to twin, behind the fallen one.
    const jag = Array.from({ length: 19 }, (_, i): Pt => {
      const k = i / 18,
        ends = Math.sin(k * Math.PI);
      return {
        x: x - out + 16 + (out - 16) * 2 * k,
        y:
          y -
          8 -
          44 * ends +
          (i % 2 ? 1 : -1) * (2.4 + 3.4 * hash(i)) * Math.min(1, ends * 3),
      };
    });
    spark(behind, jag);
    tufts(behind, body);
    twin(front, x - out, y, FIZZ, true);
    twin(front, x + out, y, CRACKLE, false);
  },
  groundLength: 1.1,
  ground() {},
  groundCues: [],
};
