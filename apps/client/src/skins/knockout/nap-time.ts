import {
  clamp01,
  easeIn,
  easeOut,
  hash,
  life,
  pop,
  smooth,
  span,
} from "../fx-timing";
import {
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
  crescent,
  form,
  groundShadow,
  moon,
  smoothLine,
  star,
  type Tone,
} from "./shapes";
import { SEATED } from "./stand-in";

/* Snoozaku's knockout finish: Nap Time. They sink onto his moon cushion, a
 * quilt settles round them, and they nod off sitting up. */

const INK = 0x33265a;
const CUSHION: Tone = {
  ink: INK,
  dark: 0x8d7bd0,
  base: 0xc3b5f0,
  light: 0xf1ebff,
};
const QUILT: Tone = {
  ink: INK,
  dark: 0x47368c,
  base: 0x6b57ba,
  light: 0x9c8ae6,
};
/** The quilt's second cloth. */
const PATCH = 0x8a63c4;
const LINING: Tone = {
  ink: INK,
  dark: 0xa595e0,
  base: 0xd6cbf8,
  light: 0xffffff,
};
const GOLD: Tone = {
  ink: 0x5a3c10,
  dark: 0xe09c34,
  base: 0xffd35a,
  light: 0xfff2bd,
};

/** The cushion slides in; they yawn, sink and nod; the quilt comes down
 * round them; one breath blows a bubble, and it pops; it all fades (s). */
const LAID = [0, 0.14] as const,
  YAWN = [0.04, 0.12, 0.2, 0.3] as const,
  SINK = [0.24, 0.42] as const,
  SHUT = [0.14, 0.32] as const,
  WRAP = [0.26, 0.44] as const,
  BREATH = [0.46, 0.72] as const,
  POPPED = [0.77, 0.86] as const,
  OVER = [0.87, 0.99] as const;
/** How high the cushion holds them, before and after they sink in. */
const HIGH = 10,
  LOW = 1;
const seat = (t: number) =>
  easeOut(span(t, 0, 0.12)) * (HIGH - (HIGH - LOW) * pop(span(t, ...SINK)));

/** Half an ellipse with stuffed, rounder ends, left to right (`side` -1:
 * over the top, 1: underneath). */
function plump(x: number, y: number, rx: number, ry: number, side: 1 | -1) {
  return Array.from({ length: 29 }, (_, i): Pt => {
    const w = Math.PI * (1 - i / 28),
      c = Math.cos(w);
    return {
      x: x + Math.sign(c) * Math.abs(c) ** 0.72 * rx,
      y: y + side * Math.sin(w) ** 0.72 * ry,
    };
  });
}

/** One big round floor cushion, stuffed full: its middle at (`x`, `y`), a
 * seam of gold piping round its waist, dented by `sunk` (0..1). */
function cushion(g: G, x: number, y: number, half: number, sunk: number) {
  const wide = half * (1 + 0.03 * sunk),
    top = half * (0.46 - 0.05 * sunk),
    low = half * 0.46;
  /** Round its front at the waist (`v` 0) and below (to 1). */
  const round = (v: number, inset = 1) =>
    plump(x, y, wide * inset, low * (0.5 + 0.5 * v), 1);
  groundShadow(g, x + 2, y + low * 0.82, half * 2.3, 1.8);
  form(
    g,
    [...plump(x, y, wide, top, -1), ...plump(x, y, wide, low, 1).reverse()],
    CUSHION,
    2.3,
  );
  // Under the seam it turns away from the light, darkest by the floor.
  for (const v of [0.1, 0.5])
    g.fillStyle(CUSHION.dark, 0.32).fillPoints(
      [...round(v, 0.98), ...plump(x, y, wide * 0.97, low * 0.97, 1).reverse()],
      true,
    );
  // The cloth gathers at the piping, above it and below.
  g.lineStyle(1.3, INK, 0.28);
  for (let i = 1; i < 12; i++) {
    const w = 0.12 + (i / 12) * 2.9,
      px =
        x +
        Math.sign(Math.cos(w)) * Math.abs(Math.cos(w)) ** 0.72 * wide * 0.98,
      py = y + Math.sin(w) ** 0.72 * low * 0.5;
    g.lineBetween(px, py - 2, px - Math.cos(w) * 4, py - 6);
    g.lineBetween(px, py + 2, px - Math.cos(w) * 1.5, py + 6);
  }
  g.lineStyle(4, INK, 0.9).strokePoints(round(0));
  g.lineStyle(2, GOLD.base, 1).strokePoints(round(0));
  g.lineStyle(0.9, GOLD.light, 0.9).strokePoints(
    round(0).map((p) => ({ x: p.x, y: p.y - 0.7 })),
  );
  // Snoozaku's moon, sewn on under the seam.
  const sewn = crescent(x, y + low * 0.76, half * 0.095, -0.4);
  g.fillStyle(GOLD.base, 1).fillPoints(sewn, true);
  g.lineStyle(1, GOLD.ink, 0.8).strokePoints(sewn, true, true);
  // Lit where it swells on the left; pressed in where they sit.
  g.fillStyle(CUSHION.light, 0.55).fillPoints(
    smoothLine(
      [
        { x: x - wide * 0.86, y: y - 1 },
        { x: x - wide * 0.7, y: y - top * 0.62 },
        { x: x - wide * 0.4, y: y - top * 0.88 },
        { x: x - wide * 0.52, y: y - top * 0.5 },
        { x: x - wide * 0.74, y: y + 2 },
        { x: x - wide * 0.86, y: y - 1 },
      ],
      6,
    ),
    true,
  );
  g.fillStyle(CUSHION.dark, 0.35 + 0.35 * sunk).fillEllipse(
    x,
    y - top * 0.3,
    half * 1.36,
    top * 1.1,
  );
  g.fillStyle(INK, 0.22 * sunk).fillEllipse(
    x,
    y - top * 0.22,
    half * 1.1,
    top * 0.8,
  );
}

/** Where the quilt lies round them. */
interface Wrap {
  x: number;
  /** Under the chin, and its hem on the cushion. */
  neck: number;
  hem: number;
  /** Half as wide as the shoulders are. */
  wide: number;
}
/** How wide it is `v` of the way down, and how far it sags in front. */
const WIDTHS: readonly [number, number][] = [
  [0, 0.66],
  [0.2, 1.02],
  [0.5, 1.18],
  [0.8, 1.26],
  [1, 1.42],
];
function halfAt(v: number) {
  const i = Math.max(
      1,
      WIDTHS.findIndex(([at]) => at >= v),
    ),
    [v0, w0] = WIDTHS[i - 1],
    [v1, w1] = WIDTHS[i];
  return w0 + (w1 - w0) * smooth(span(v, v0, v1));
}
/** A point on it: `k` -1..1 from its left to its right, `v` 0..1 down. */
function on(q: Wrap, k: number, v: number): Pt {
  const round = Math.sqrt(Math.max(0, 1 - k * k));
  return {
    x: q.x + k * q.wide * halfAt(v),
    y: q.neck + (q.hem - q.neck) * v + round * (4 + 8 * v),
  };
}
const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

/** His quilt round their shoulders, down to soft folds on the cushion. */
function quilt(g: G, q: Wrap) {
  const wave = (k: number) => Math.sin(k * 9.5 + 0.6) * 1.7,
    hem = steps(30).map((i) => {
      const k = 1 - 2 * i,
        p = on(q, k, 1);
      return { x: p.x, y: p.y + wave(k) };
    });
  groundShadow(g, q.x, q.hem + 7, q.wide * 3, 1.3);
  form(
    g,
    [
      ...steps(12).map((v) => on(q, -1, v)),
      ...[...hem].reverse(),
      ...steps(12).map((v) => on(q, 1, 1 - v)),
      ...steps(10).map((i) => on(q, 1 - 2 * i, 0)),
    ],
    QUILT,
    2.2,
  );
  // Stuffed patches, every other one of a second cloth, lit on their upper
  // left; the seams between them sit in a shade.
  const cols = [-0.98, -0.6, -0.2, 0.2, 0.6, 0.98],
    rows = [0.06, 0.38, 0.68, 0.93],
    cell = (k0: number, k1: number, v0: number, v1: number) => [
      on(q, k0, v0),
      on(q, (k0 + k1) / 2, v0),
      on(q, k1, v0),
      on(q, k1, v1),
      on(q, (k0 + k1) / 2, v1),
      on(q, k0, v1),
    ];
  for (let c = 0; c < cols.length - 1; c++)
    for (let r = 0; r < rows.length - 1; r++) {
      const [k0, k1, v0, v1] = [cols[c], cols[c + 1], rows[r], rows[r + 1]],
        dk = k1 - k0,
        dv = v1 - v0;
      if ((c + r) % 2)
        g.fillStyle(PATCH, 0.8).fillPoints(cell(k0, k1, v0, v1), true);
      // Its right side turns out of the light.
      g.fillStyle(INK, 0.05 * c).fillPoints(cell(k0, k1, v0, v1), true);
      g.fillStyle(LINING.light, 0.24 - 0.03 * c).fillPoints(
        cell(k0 + dk * 0.14, k1 - dk * 0.34, v0 + dv * 0.12, v1 - dv * 0.42),
        true,
      );
    }
  for (const [w, color, a, off] of [
    [2.4, QUILT.dark, 0.75, 0.8],
    [1, LINING.light, 0.7, 0],
  ]) {
    g.lineStyle(w, color, a);
    const seam = (pts: Pt[]) =>
      g.strokePoints(pts.map((p) => ({ x: p.x + off, y: p.y + off })));
    for (const k of cols.slice(1, -1))
      seam(steps(6).map((v) => on(q, k, 0.04 + v * 0.88)));
    for (const v of rows.slice(1, -1))
      seam(steps(10).map((i) => on(q, -0.97 + 1.94 * i, v)));
  }
  for (const [k, v, r] of [
    [-0.4, 0.54, 4.2],
    [0.42, 0.55, 3.8],
    [0.02, 0.82, 3.4],
  ]) {
    const p = on(q, k, v);
    g.fillStyle(GOLD.base, 1).fillPoints(star(p.x, p.y, r, 0.46), true);
  }
  // Folds run up from the hem; its edge is as thick as the stuffing.
  for (const [k, lean, high] of [
    [-0.78, 2.5, 0.3],
    [-0.32, 1, 0.24],
    [0.3, -1, 0.26],
    [0.76, -2.5, 0.32],
  ]) {
    const low = on(q, k, 0.97),
      top = on(q, k, 1 - high),
      fold = smoothLine(
        [low, { x: (low.x + top.x) / 2 + lean, y: (low.y + top.y) / 2 }, top],
        4,
      );
    g.fillStyle(INK, 0.4).fillPoints(
      band(fold, (t) => 4 * (1 - t)),
      true,
    );
    g.fillStyle(LINING.light, 0.4).fillPoints(
      band(
        fold.map((p) => ({ x: p.x - 2.4, y: p.y })),
        (t) => 2 * (1 - t),
      ),
      true,
    );
  }
  g.fillStyle(QUILT.dark, 1).fillPoints(
    band(
      hem.map((p) => ({ x: p.x, y: p.y - 1.4 })),
      () => 2.8,
    ),
    true,
  );
  g.lineStyle(1.2, LINING.base, 0.9).strokePoints(
    hem.map((p) => ({ x: p.x, y: p.y - 3.4 })),
  );
  // Turned back round the neck, one side lapped over the other.
  const lap = (from: number, to: number) =>
    steps(10).map((i) => {
      const p = on(q, from + (to - from) * i, 0.02);
      return { x: p.x, y: p.y + 1.5 + 3 * i };
    });
  for (const [from, to] of [
    [0.99, -0.1],
    [-0.99, 0.24],
  ]) {
    const edge = lap(from, to);
    g.fillStyle(INK, 0.3).fillPoints(
      band(
        edge.map((p) => ({ x: p.x, y: p.y + 2.6 })),
        () => 7,
      ),
      true,
    );
    form(
      g,
      band(edge, (k) => 7.5 - 1.5 * k),
      LINING,
      1.8,
    );
    g.lineStyle(1.1, INK, 0.32);
    for (const k of [0.25, 0.5, 0.74]) {
      const p = edge[Math.round(k * 10)];
      g.lineBetween(p.x - 0.8, p.y - 2.4, p.x + 0.8, p.y + 2.2);
    }
  }
}

/** The mouth in a yawn, `k` open. */
function yawn(g: G, { x, y }: Pt, k: number) {
  if (k <= 0.05) return;
  g.fillStyle(INK, 1).fillEllipse(x, y + 1, 9.4 * k, 11.4 * k);
  g.fillStyle(0x9b3550, 1).fillEllipse(x, y + 1, 7 * k, 9 * k);
  g.fillStyle(0xf08fa0, 1).fillEllipse(x, y + 1 + 2.6 * k, 5 * k, 3.6 * k);
}

/** A clear bubble: a thin pale rim, a light and its answer. */
function bubble(g: G, x: number, y: number, r: number, a: number) {
  if (r < 0.6 || a <= 0) return;
  g.fillStyle(0xe8f8ff, 0.18 * a).fillCircle(x, y, r);
  g.lineStyle(2.4, 0x4f9fcc, 0.6 * a).strokeCircle(x, y, r);
  g.lineStyle(1.3, 0xd4f1ff, a).strokeCircle(x, y, r);
  g.lineStyle(2.1, 0xffffff, 0.95 * a).strokePoints(
    arcOf(x, y, r * 0.66, r * 0.66, 3.5, 4.5),
  );
  g.fillStyle(0xffffff, 0.9 * a).fillCircle(
    x + r * 0.42,
    y + r * 0.46,
    r * 0.13,
  );
}

/** How far right of them the moon hangs at height `y`: past an ear, a frill
 * or a feather that reaches there, as they are drawn. */
function clearOf(body: Fallen, y: number) {
  let right = 34;
  body.edge.forEach((far, i) => {
    const w = (i / body.edge.length) * TAU;
    if (Math.abs(body.y + Math.sin(w) * far - y) < 16)
      right = Math.max(right, body.x + Math.cos(w) * far);
  });
  return Math.min(74, right + 13);
}

/** A little "z": one line of three. */
function zed(g: G, x: number, y: number, s: number, a: number) {
  const z = [
    { x: x - s, y: y - s },
    { x: x + s, y: y - s },
    { x: x - s, y: y + s },
    { x: x + s, y: y + s },
  ];
  g.lineStyle(4.6, INK, a).strokePoints(z);
  g.lineStyle(2.2, LINING.light, a).strokePoints(z);
}

export const napTime: KnockoutFinish = {
  length: 1.1,
  still: 0.7,
  reach: { w: 126, h: 126, feet: 0.67 },
  over: SEATED,
  lift: (t) => (t < OVER[1] ? seat(t) : 0),
  hold: (t) => ({
    asleep: smooth(span(t, ...SHUT)),
    // The head tips back in the yawn, droops, and breathes.
    nod:
      -0.7 * life(t, ...YAWN) +
      smooth(span(t, ...SINK)) * (1 - 0.18 * life(t, 0.46, 0.6, 0.62, 0.78)),
    shown: 1 - smooth(span(t, ...OVER)),
  }),
  leaves: true,
  cues: [
    { at: BREATH[0], sound: "story-finish-snore" },
    { at: POPPED[0], sound: "story-finish-pop" },
  ],
  full(behind, front, t, rich, body = USUAL) {
    const out = 1 - smooth(span(t, ...OVER));
    if (out <= 0) return;
    const up = seat(t),
      sunk = clamp01(pop(span(t, ...SINK))),
      { head } = body,
      mouth = { x: head.mouth.x, y: head.mouth.y - up },
      wide = Math.max(23, Math.min(31, head.r * 0.72)),
      // It breathes with them, once.
      breath = 1 + 0.045 * life(t, 0.44, 0.58, 0.6, 0.76);
    const laid = smooth(span(t, ...LAID));
    cushion(
      posed(behind, {
        about: { x: 0, y: 8 },
        sx: 0.9 + 0.1 * laid,
        a: laid * out,
      }),
      0,
      3,
      wide * 1.42 + 10,
      sunk,
    );
    yawn(front, mouth, life(t, ...YAWN));
    const wrapped = easeOut(span(t, ...WRAP));
    if (wrapped > 0)
      quilt(
        posed(front, {
          about: { x: 0, y: 4 },
          dy: -16 * (1 - wrapped),
          sx: breath * (1.14 - 0.14 * wrapped),
          sy: breath,
          a: span(t, WRAP[0], WRAP[0] + 0.1) * out,
        }),
        { x: 0, neck: mouth.y + 7, hem: 0, wide },
      );
    // One breath: it grows at the corner of the mouth, and pops.
    const grown = smooth(span(t, ...BREATH)),
      r = 9.5 * grown,
      gone = span(t, ...POPPED),
      bx = mouth.x - 13 - r,
      by = mouth.y + 2 - r * 0.2;
    if (gone <= 0) bubble(front, bx, by, r, span(grown, 0, 0.15) * out);
    else if (gone < 1)
      for (let i = 0; i < 6; i++) {
        const w = (i / 6) * TAU + 0.4,
          far = r + 5 * easeOut(gone);
        front
          .fillStyle(0xd4f1ff, 1 - gone)
          .fillCircle(
            bx + Math.cos(w) * far,
            by + Math.sin(w) * far + 3 * easeIn(gone),
            1.7,
          );
      }
    // His moon over them, and a small "z" going up to it.
    const night = smooth(span(t, 0.4, 0.54)) * out;
    if (night <= 0) return;
    const my = Math.max(-78, head.y - head.r * 0.72 - up),
      mx = clearOf(body, my + up);
    moon(
      posed(front, { about: { x: mx, y: my }, a: night }),
      mx,
      my,
      8.4,
      GOLD,
    );
    if (rich) {
      const rise = span(t, 0.5, 0.86);
      zed(
        front,
        mx + 2 - 3 * Math.sin(rise * 4),
        my + 25 - 7 * rise,
        2.6 + 0.8 * rise,
        life(rise, 0, 0.25, 0.8, 1) * out,
      );
    }
  },
  groundLength: 1.1,
  groundCues: [{ at: 0.1, sound: "story-finish-snore" }],
  /** Little stars off his quilt blink out round them, one by one. */
  ground(g, t, rich) {
    STREWN.forEach(([x, y, size], i) => {
      if (!rich && i > 3) return;
      const born = i * 0.05,
        a = life(t, born, born + 0.16, 0.6 + born, 0.72 + born);
      if (a <= 0) return;
      const pen = posed(g, {
        about: { x, y },
        sx: 0.7 + 0.3 * a,
        sy: 0.7 + 0.3 * a,
        turn: (hash(i) - 0.5) * 0.8,
        a,
      });
      const tone = i % 3 ? GOLD : LINING;
      if (i % 2) form(pen, star(x, y, size, 0.46), tone, 1.2);
      else moon(pen, x, y, size * 0.85, tone, 1.2);
    });
  },
};
