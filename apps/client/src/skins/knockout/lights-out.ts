/* Lumiwick's knockout finish: Lights Out. */

import { easeOut, life, smooth, span } from "../fx-timing";
import { STREWN, USUAL, type G, type KnockoutFinish, type Pt } from "./finish";
import { posed } from "./posed";
import {
  arcOf,
  band,
  cloud,
  form,
  groundShadow,
  smoothLine,
  type Ball,
  type Tone,
} from "./shapes";
import { LYING } from "./stand-in";

const INK = 0x40170f;
const PAPER: Tone = {
  ink: INK,
  dark: 0xd2502e,
  base: 0xf68a55,
  light: 0xffd9a0,
};
const RED: Tone = {
  ink: INK,
  dark: 0x9c2318,
  base: 0xd8402b,
  light: 0xff8a63,
};
const GOLD: Tone = {
  ink: 0x5a3208,
  dark: 0xdb8b22,
  base: 0xffc64f,
  light: 0xfff2b8,
};
const SMOKE: Tone = {
  ink: 0x55495f,
  dark: 0xbfb4c6,
  base: 0xe9e3ee,
  light: 0xffffff,
};

/** Her: a sky lantern, puffing her cheeks at whoever is on her right. */
function lumiwick(g: G, x: number, y: number) {
  const at = (u: number, v: number): Pt => ({ x: x + u, y: y + v });
  // Two silk ribbons, streaming back as she comes down.
  for (const side of [-1, 1])
    form(
      g,
      band(
        smoothLine(
          [
            at(side * 13, 18),
            at(side * 21, 11),
            at(side * 28, 13),
            at(side * 34, 5),
            at(side * 43, 4),
          ],
          6,
        ),
        (k) => 3.4 + 4.2 * Math.sin(k * 2.6) * (1 - k * 0.35) - 2.4 * k,
      ),
      RED,
      1.6,
    );
  // Tassel, flame, paper, rim.
  form(
    g,
    [
      at(-1.6, 25),
      at(1.6, 25),
      at(5.5, 37),
      at(2, 35.6),
      at(-0.4, 38.4),
      at(-2.6, 35.6),
      at(-5.4, 36.4),
    ],
    RED,
    1.6,
  );
  form(g, arcOf(x, y + 25, 2.8, 2.8, 0, Math.PI * 2, 10), GOLD, 1.3);
  form(
    g,
    smoothLine(
      [at(-4, -27), at(-5.4, -32), at(0, -40), at(4.6, -32), at(4, -27)],
      5,
    ),
    GOLD,
    1.8,
  );
  form(
    g,
    smoothLine(
      [
        at(-13, 15),
        at(-20, 3),
        at(-21.5, -9),
        at(-15, -21),
        at(0, -27),
        at(15, -21),
        at(21.5, -9),
        at(20, 3),
        at(13, 15),
      ],
      5,
    ),
    PAPER,
    2.3,
  );
  g.lineStyle(1.3, RED.dark, 0.5);
  g.strokePoints(arcOf(x, y - 5, 12, 21, 1.8, 4.5, 10));
  g.strokePoints(arcOf(x + 3, y - 5, 14, 21, -1.35, -0.5, 6));
  form(g, [at(-15, 14), at(15, 14), at(13.5, 22), at(-13.5, 22)], RED, 2);
  g.lineStyle(1.7, GOLD.base, 1).lineBetween(x - 12, y + 18, x + 12, y + 18);
  // Eyes on them, brows up, cheeks full, lips out.
  for (const u of [-1, 12]) {
    const e = at(u, -7);
    g.fillStyle(INK, 1).fillEllipse(e.x, e.y, 7, 8.6);
    g.fillStyle(GOLD.dark, 1).fillEllipse(e.x + 0.9, e.y + 0.8, 4, 5);
    g.fillStyle(0xffffff, 1).fillCircle(e.x + 0.2, e.y + 0.2, 1.2);
    // Lids half down: she has done this before.
    g.fillStyle(PAPER.base, 1).fillRect(e.x - 4.4, e.y - 5.4, 9.2, 4.2);
    g.lineStyle(2, INK, 1).lineBetween(e.x - 5, e.y - 1.4, e.x + 5, e.y - 1.8);
    g.lineStyle(1.6, INK, 1).strokePoints(
      arcOf(e.x + 0.4, e.y - 7, 3.8, 2.2, Math.PI + 0.4, Math.PI * 2 - 0.4, 5),
    );
  }
  g.fillStyle(0xff5f70, 0.65).fillEllipse(x - 5, y + 1.6, 8, 4.8);
  g.fillStyle(0xff5f70, 0.65).fillEllipse(x + 16, y + 1.6, 6.4, 4.8);
  g.fillStyle(INK, 1).fillEllipse(x + 7.6, y + 4.4, 5, 5.4);
  g.fillStyle(0x8f2f2a, 1).fillEllipse(x + 7.8, y + 4.6, 2.4, 2.8);
}

/** What happens when (s): she comes down, blows, their light goes, the smoke
 * climbs, curls into the puff, and last its face. */
const DOWN = [0, 0.22] as const,
  BLOW = [0.2, 0.46] as const,
  DARK = [0.28, 0.44] as const,
  CLIMB = [0.38, 0.6] as const,
  CURL = [0.54, 0.7] as const,
  FACE = [0.68, 0.76] as const,
  OVER = [0.87, 0.99] as const;

/** Her breath, from her lips to them: three strokes that run out and go. */
function breath(g: G, x: number, y: number, t: number) {
  const k = span(t, ...BLOW);
  if (k <= 0 || k >= 1) return;
  const a = life(k, 0, 0.2, 0.6, 1),
    go = 9 * easeOut(k);
  for (const [v, w, len] of [
    [-6, 0.55, 21],
    [0, 0.9, 28],
    [7, 0.55, 22],
  ]) {
    const far = len * easeOut(span(k, 0, 0.5));
    g.fillStyle(0xffffff, 0.95 * a).fillPoints(
      band(
        smoothLine(
          [
            { x: x + go, y: y + v * 0.45 },
            { x: x + go + far * 0.5, y: y - 1 + v },
            { x: x + go + far, y: y + 2 + v * 1.3 },
          ],
          6,
        ),
        (n) => 5.4 * w * Math.sin(Math.PI * (0.12 + 0.86 * n)),
      ),
      true,
    );
  }
}

/** The smoke's smug face, hers, at (x, y). */
function smugFace(g: G, x: number, y: number) {
  g.lineStyle(2.3, SMOKE.ink, 1);
  for (const u of [-7.5, 7.5]) {
    g.strokePoints(arcOf(x + u, y - 4.6, 4.4, 3.6, 0.05, Math.PI - 0.05, 7));
    g.lineBetween(x + u - 5.2, y - 4.4, x + u + 5.2, y - 4.4);
  }
  g.strokePoints(
    smoothLine(
      [
        { x: x - 8, y: y + 5 },
        { x: x - 1, y: y + 8.6 },
        { x: x + 7, y: y + 6 },
        { x: x + 11, y: y + 0.6 },
      ],
      5,
    ),
  );
  g.fillStyle(0xf3a0a6, 0.75).fillEllipse(x - 13, y + 2.4, 6.4, 3.6);
  g.fillStyle(0xf3a0a6, 0.75).fillEllipse(x + 15, y + 3, 5.4, 3.4);
}

/** The puff's balls round its middle: x, y, radius, the first in first. */
const PUFF: readonly Ball[] = [
  [-14, 4, 10],
  [0, 0, 14],
  [-9, -8, 10.5],
  [-5, 11, 10],
  [5, -11, 11],
  [9, 10, 10],
  [15, -1, 10.5],
];

export const lightsOut: KnockoutFinish = {
  length: 1.1,
  still: 0.82,
  reach: { w: 224, h: 116, feet: 0.84 },
  over: LYING,
  hold: (t) => ({ solid: 1 - smooth(span(t, ...OVER)) }),
  cues: [{ at: BLOW[0], sound: "story-finish-blow" }],
  /** Their own light goes out, a warm dark, and softly comes back. */
  dim: (t) => 0.72 * smooth(span(t, ...DARK)) * (1 - smooth(span(t, ...OVER))),
  full(behind, front, t, rich, body = USUAL) {
    const x = body.x,
      out = 1 - smooth(span(t, ...OVER)),
      down = easeOut(span(t, ...DOWN)),
      lx = x - body.r - 30,
      ly = -48;
    if (out <= 0) return;
    groundShadow(behind, lx, 4, 40, 1.2 * down * out);
    // She drifts down from the upper left, and leans in as she blows.
    const lean = life(t, BLOW[0] - 0.06, BLOW[0] + 0.05, 0.46, 0.62);
    lumiwick(
      posed(front, {
        about: { x: lx, y: ly },
        dx: -10 * (1 - down) + 3 * lean,
        dy: -6 * (1 - down) + Math.sin(t * 5) * 1.2 * down,
        sx: 1 + 0.05 * life(t, 0.14, 0.23, 0.24, 0.34),
        turn: 0.09 * lean,
        a: smooth(span(t, 0, 0.16)) * out,
      }),
      lx,
      ly,
    );
    breath(front, lx + 25, ly + 5, t);
    // Where their light was: one ember, and the smoke that rises off it.
    const up = body.edge[38] * 0.52,
      wick = { x: x + up * 0.3, y: Math.max(-74, body.y - up) },
      puff = { x: x + body.r + 23, y: -66 };
    const whole = smoothLine(
        [
          wick,
          { x: wick.x - 5, y: wick.y - 8 },
          { x: wick.x + 4, y: Math.max(-89, wick.y - 17) },
          { x: wick.x + 17, y: Math.max(-87, wick.y - 15) },
          { x: (wick.x + puff.x) / 2 + 9, y: -73 },
          { x: puff.x - 6, y: puff.y + 3 },
        ],
        8,
      ),
      climb = smooth(span(t, ...CLIMB)),
      reach = climb * (whole.length - 1);
    if (climb > 0) {
      // As much of it as has risen: its tip moves on between two points.
      const n = Math.floor(reach),
        a = whole[n],
        b = whole[Math.min(n + 1, whole.length - 1)],
        smoke = [
          ...whole.slice(0, n + 1),
          {
            x: a.x + (b.x - a.x) * (reach - n),
            y: a.y + (b.y - a.y) * (reach - n),
          },
        ];
      // Thin at the wick and soft at its edges: smoke, not a pipe.
      const tip = 1 - span(t, ...CURL);
      for (const [w, color, alpha] of [
        [1.5, SMOKE.ink, 0.22],
        [1.25, SMOKE.ink, 0.3],
        [1, SMOKE.dark, 0.95],
        [0.55, SMOKE.light, 0.9],
      ] as const)
        front.fillStyle(color, alpha * out * span(climb, 0, 0.2)).fillPoints(
          band(smoke, (k) => {
            const along = k * climb;
            // Its head tapers while it still climbs.
            const taper = 1 - tip * span(k, 0.6, 1) * 0.85;
            return (1.6 + 9.5 * along ** 1.4) * w * taper;
          }),
          true,
        );
    }
    const glow = smooth(span(t, DARK[0], DARK[1])) * out;
    if (glow > 0) {
      front.fillStyle(0xff7a2e, 0.35 * glow).fillCircle(wick.x, wick.y, 6);
      front.fillStyle(INK, glow).fillCircle(wick.x, wick.y, 3.6);
      front.fillStyle(0xffa347, glow).fillCircle(wick.x, wick.y, 2.3);
    }
    // It curls into a puff, ball by ball; then the smug face, last.
    const curl = span(t, ...CURL);
    if (curl > 0) {
      const balls = PUFF.map(([u, v, r], i): Ball => {
        const k = smooth(span(curl, i * 0.08, 0.5 + i * 0.08));
        return [puff.x + u * k, puff.y + v * k, r * k];
      }).filter(([, , r]) => r > 0.5);
      if (balls.length) cloud(front, balls, SMOKE, span(curl, 0, 0.4) * out, 2);
      const face = smooth(span(t, ...FACE)) * out;
      if (face > 0) {
        front
          .fillStyle(SMOKE.base, face)
          .fillEllipse(puff.x, puff.y + 1, 32, 22);
        smugFace(
          posed(front, { about: puff, a: face, dy: 2 * (1 - face) }),
          puff.x,
          puff.y,
        );
      }
    }
    if (!rich) return;
    // A few sparks of the light that went, dying as they fall.
    for (let i = 0; i < 4; i++) {
      const k = span(t, DARK[0] + i * 0.03, DARK[1] + 0.16 + i * 0.05);
      if (k <= 0 || k >= 1) continue;
      front
        .fillStyle(0xffb04a, life(k, 0, 0.2, 0.4, 1))
        .fillCircle(
          wick.x + (i - 1.2) * 13 * easeOut(k),
          wick.y - 9 * Math.sin(k * Math.PI) + 15 * k * k,
          1.8,
        );
    }
  },
  groundLength: 1.1,
  groundCues: [{ at: 0.05, sound: "story-finish-blow" }],
  /** Embers go out on the ground, each with its own wisp. */
  ground(g, t, rich) {
    STREWN.forEach(([x, y, size], i) => {
      if (!rich && i > 3) return;
      const born = i * 0.05,
        r = size * 0.42,
        ember = life(t, born, born + 0.12, 0.34 + born, 0.6 + born),
        k = span(t, 0.3 + born, 1.02);
      if (ember > 0) {
        g.fillStyle(INK, ember).fillCircle(x, y, r + 1);
        g.fillStyle(0xffa347, ember).fillCircle(x, y, r);
      }
      const a = life(k, 0, 0.3, 0.5, 1);
      if (a <= 0) return;
      for (const [u, v, n] of [
        [0, -3, 0.5],
        [2, -7, 0.7],
      ])
        g.fillStyle(SMOKE.base, 0.8 * a).fillCircle(
          x + u * k,
          y + v * k,
          size * n * (0.6 + 0.4 * k),
        );
    });
  },
};
