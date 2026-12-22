/* The Storm Twins' knockout finish: Bad Hair Day. */

import { easeOut, hash, life, pop, smooth, span } from "../fx-timing";
import {
  EDGE_STEPS,
  STREWN,
  TAU,
  USUAL,
  type Fallen,
  type G,
  type KnockoutFinish,
  type Pt,
} from "./finish";
import { posed } from "./posed";
import {
  arcOf,
  band,
  cloud,
  form,
  groundShadow,
  limb,
  smoothLine,
  star,
  type Ball,
  type Tone,
} from "./shapes";
import { LYING } from "./stand-in";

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

/** The spark between them: one unbroken arc, gold at his end, blue at hers.
 * `drawn`: how much of it there is, from him; `a`: how bright. */
function spark(g: G, line: readonly Pt[], drawn: number, a: number) {
  const half = Math.ceil(line.length / 2),
    n = Math.max(2, Math.ceil(line.length * drawn)),
    his = line.slice(0, Math.min(half, n)),
    hers = line.slice(half - 1, n);
  for (const [w, alpha] of [
    [11, 0.2],
    [6.5, 0.45],
    [3.4, 1],
  ]) {
    g.lineStyle(w, FIZZ.base, alpha * a).strokePoints(his);
    if (hers.length > 1)
      g.lineStyle(w, CRACKLE.base, alpha * a).strokePoints(hers);
  }
  g.lineStyle(1.5, 0xffffff, a).strokePoints(line.slice(0, n));
}

/** `a` turned toward `b` by `k`, channel by channel. */
const blend = (a: number, b: number, k: number) =>
  [16, 8, 0].reduce((n, s) => {
    const u = (a >> s) & 255,
      v = (b >> s) & 255;
    return n | (Math.round(u + (v - u) * k) << s);
  }, 0);
/** How light a colour is, 0..1. */
const lightness = (c: number) =>
  (0.3 * ((c >> 16) & 255) + 0.59 * ((c >> 8) & 255) + 0.11 * (c & 255)) / 255;

/** How far along a line each of its points is, 0..1. */
function shares(line: readonly Pt[]) {
  let far = 0;
  const at = line.map((p, i) => {
    if (i) far += Math.hypot(p.x - line[i - 1].x, p.y - line[i - 1].y);
    return far;
  });
  return at.map((d) => d / (far || 1));
}

/** Tufts of hair, and how much longer the ones on top are. */
const TUFTS = 16,
  TOP = 1.1,
  SIDE = 0.5;

/** Their own hair, on end: thin tufts out of their own outline. `stands`:
 * how far tuft `i` stands, 0..1 (a little past as it springs up). `t` lets
 * it quiver. */
function tufts(
  g: G,
  body: Readonly<Fallen>,
  stands: (i: number) => number,
  t: number,
  a: number,
) {
  // A dark coat is lifted so its hair keeps an edge and a light side.
  const deep = Math.max(0, 0.34 - lightness(body.color)),
    own = blend(body.color, 0xffffff, deep * 0.9),
    dark = blend(body.color, 0x1c0e16, 0.66),
    lit = blend(own, 0xffffff, 0.45);
  for (let i = 0; i < TUFTS; i++) {
    const up = stands(i);
    if (up <= 0.02) continue;
    // From one side over the top to the other, at uneven steps.
    const w =
        Math.PI *
        (0.96 + (1.08 * (i + (hash(i + 3) - 0.5) * 0.7)) / (TUFTS - 1)),
      c = Math.cos(w),
      s = Math.sin(w),
      step = Math.round((w / TAU) * EDGE_STEPS) % EDGE_STEPS,
      // A long crest or tail is under the hair, not part of it.
      reach = Math.min(body.edge[step], body.r * 0.86),
      root = reach * 0.5,
      long =
        (13 + hash(i) * 20 + (i % 3 ? 0 : 5)) *
        (SIDE + (TOP - SIDE) * smooth(span(-s, 0.25, 0.8))),
      // Pulled toward the nearer twin: least at the sides, which would touch.
      pull =
        Math.sign(c) * (7 + 8 * hash(i + 9)) * span(-s, 0.05, 0.6) +
        Math.sin(t * 17 + i * 2.1) * 0.9;
    // Its tip stays this side of the twins, with floor between.
    const room = body.r - 3,
      from = { x: body.x + c * root, y: body.y + s * root },
      out = (along: number, more: number, k: number): Pt => ({
        x:
          body.x +
          Math.max(
            -room,
            Math.min(
              room,
              c * root + c * (long * along + reach * more) * up + pull * k * up,
            ),
          ),
        y: Math.max(
          CEILING,
          from.y + s * (long * along * 1.08 + reach * more) * up,
        ),
      });
    const bend = out(0.55, 0.28, -0.35),
      tip = out(1.1, 0.36, 1),
      // Some curl over at the end; some split in two.
      kind = i % 4,
      turn = Math.sign(c || 1),
      line = smoothLine(
        kind === 1
          ? [
              from,
              bend,
              tip,
              { x: tip.x + turn * 3 * up, y: tip.y + 0.8 * up },
              { x: tip.x + turn * 3.6 * up, y: tip.y + 4 * up },
            ]
          : [from, bend, tip],
        6,
      ),
      // Thin at the root too, inside them: no tuft shows a cut end.
      width = (k: number) =>
        6.8 * Math.min(1, 0.12 + k * 3.2) * (1 - k * 0.94) * Math.min(1, up);
    const strands = [line];
    if (kind === 3)
      strands.push(
        smoothLine([bend, { x: tip.x - turn * 6 * up, y: tip.y + 5 * up }], 6),
      );
    for (const [n, strand] of strands.entries()) {
      // Thin by how far along it is, not by point: a curl's are close.
      const share = shares(strand),
        last = strand.length - 1,
        wide = (k: number) => {
          const at = share[Math.round(k * last)];
          return width(n ? 0.5 + 0.5 * at : at);
        },
        // Where its tip's colour starts.
        end = share.findIndex((k) => k >= (n ? 0.3 : 0.55));
      g.fillStyle(dark, a).fillPoints(
        band(strand, (k) => wide(k) + 2.6 * (1 - k * 0.5)),
        true,
      );
      g.fillStyle(own, a).fillPoints(band(strand, wide), true);
      if (!n)
        g.fillStyle(lit, 0.6 * a).fillPoints(
          band(
            strand
              .slice(1, end + 1)
              .map((p) => ({ x: p.x - 0.9, y: p.y - 0.5 })),
            (k) => 1.7 * Math.sin(Math.PI * (0.1 + 0.85 * k)) * Math.min(1, up),
          ),
          true,
        );
      g.fillStyle(c < 0 ? FIZZ.base : CRACKLE.base, a).fillPoints(
        band(strand.slice(end), (k) => {
          const from = end / last;
          return wide(from + (1 - from) * k);
        }),
        true,
      );
    }
  }
}

/** What happens when (s): the twins come in, the spark crosses, their hair
 * springs up, the spark dies, the hair settles, the twins go. */
const IN = [0, 0.18] as const,
  CROSS = [0.2, 0.32] as const,
  SPENT = [0.6, 0.74] as const,
  SETTLE = [0.78, 0.95] as const,
  OVER = [0.86, 0.99] as const;

export const badHairDay: KnockoutFinish = {
  length: 1.1,
  still: 0.56,
  reach: { w: 216, h: 116, feet: 0.84 },
  over: LYING,
  hold: (t) => ({ solid: 1 - smooth(span(t, ...OVER)) }),
  cues: [{ at: CROSS[0], sound: "story-finish-zap" }],
  full(behind, front, t, rich, body = USUAL) {
    const x = body.x,
      out = body.r + 41,
      y = -30,
      a = smooth(span(t, ...IN)) * (1 - smooth(span(t, ...OVER)));
    if (a <= 0) return;
    // From twin to twin, behind the fallen one. Its kinks wander slowly: it
    // never jumps from one shape to another, so it never flickers.
    const drawn = span(t, ...CROSS);
    if (drawn > 0 && t < SPENT[1]) {
      const jag = Array.from({ length: 19 }, (_, i): Pt => {
        const k = i / 18,
          ends = Math.sin(k * Math.PI),
          kink = 2.4 + 3.4 * hash(i) + Math.sin(t * 9 + i * 1.7) * 1.3;
        return {
          x: x - out + 16 + (out - 16) * 2 * k,
          y:
            y - 8 - 44 * ends + (i % 2 ? 1 : -1) * kink * Math.min(1, ends * 3),
        };
      });
      spark(behind, jag, drawn, 1 - smooth(span(t, ...SPENT)));
    }
    // It stands up from the middle outward, and settles the same way.
    const settle = smooth(span(t, ...SETTLE));
    tufts(
      behind,
      body,
      (i) => {
        const at = 0.27 + Math.abs(i - (TUFTS - 1) / 2) * 0.012;
        return pop(span(t, at, at + 0.2)) * (1 - settle);
      },
      t,
      span(t, 0.26, 0.32) * (1 - span(settle, 0.6, 1)),
    );
    for (const side of [-1, 1]) {
      const tx = x + side * out,
        // He shakes with laughter; she holds still.
        shake = side < 0 ? Math.sin(t * 26) * 0.8 * span(t, 0.4, 0.5) : 0;
      groundShadow(behind, tx, 3, 46, 1.3 * a);
      twin(
        posed(front, {
          about: { x: tx, y },
          dx: side * 12 * (1 - easeOut(span(t, ...IN))),
          dy: Math.sin(t * 6 + side) * 1.4 + shake,
          // Each draws itself together as the spark leaves it.
          sx: 1 + 0.07 * life(t, 0.12, 0.2, 0.2, 0.3),
          sy: 1 - 0.07 * life(t, 0.12, 0.2, 0.2, 0.3),
          a,
        }),
        tx,
        y,
        side < 0 ? FIZZ : CRACKLE,
        side < 0,
      );
    }
    if (!rich) return;
    // Specks of static drift off the hair as it settles.
    for (let i = 0; i < 5; i++) {
      const k = span(t, 0.5 + i * 0.04, 0.86 + i * 0.035);
      if (k <= 0 || k >= 1) continue;
      const w = Math.PI * (1.2 + 0.15 * i);
      front
        .fillStyle(i % 2 ? CRACKLE.light : FIZZ.light, life(k, 0, 0.25, 0.5, 1))
        .fillPoints(
          star(
            x + Math.cos(w) * (body.r + 4 + 8 * k),
            Math.max(CEILING + 4, body.y + Math.sin(w) * (body.r + 8 * k)),
            3,
            0.3,
            4,
          ),
          true,
        );
    }
  },
  groundLength: 1.1,
  groundCues: [{ at: 0.06, sound: "story-finish-zap" }],
  /** Small sparks run along the floor round them, one after another. */
  ground(g, t, rich) {
    STREWN.forEach(([x, y, size], i) => {
      if (!rich && i > 3) return;
      const born = i * 0.07,
        a = life(t, born, born + 0.1, born + 0.32, born + 0.56);
      if (a <= 0) return;
      const tone = i % 2 ? CRACKLE : FIZZ,
        r = size * (0.7 + 0.3 * easeOut(span(t, born, born + 0.2)));
      const bolt = [
        { x: x - r * 0.1, y: y - r },
        { x: x + r * 0.62, y: y - r },
        { x: x + r * 0.2, y: y - r * 0.2 },
        { x: x + r * 0.7, y: y - r * 0.2 },
        { x: x - r * 0.4, y: y + r },
        { x: x - r * 0.1, y: y + r * 0.1 },
        { x: x - r * 0.6, y: y + r * 0.1 },
      ];
      g.fillStyle(tone.base, a).fillPoints(bolt, true);
      g.lineStyle(1.3, tone.ink, a).strokePoints(bolt, true, true);
    });
  },
};
