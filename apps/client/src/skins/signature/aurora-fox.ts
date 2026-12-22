import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import { seasonLook } from "./season";
import {
  cutStar,
  contactShadow,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Aurora Trails finale (a season's finale): the season's stars fall and stop
 * in the air at the winner's side, lines join them into the figure of a fox,
 * and the figure fills with white fur. Its tail is the northern light: it
 * unrolls along the floor behind the winner and stands up on the other side.
 *
 * Seconds: stars in place by 0.3, joined by 0.42, a fox by 0.52; the tail
 * unrolls 0.42–0.85 and sways; the fox turns back to stars 2.35–2.7, all
 * gone by 3.
 */
const LENGTH = 3;
const LOOK = seasonLook("aurora");

const INK = 0x1f3350;
const FUR = { shade: 0xa9bfe0, base: 0xe4eefb, lit: 0xffffff };
const LIGHT = {
  edge: 0x1c6f7c,
  green: 0x37d6a0,
  mint: LOOK.hot,
  violet: 0x8f74ff,
  rose: 0xff9fd6,
  core: LOOK.core,
};
/** Where the fox sits: its middle, and the line it sits on. */
const FOX = { x: -84, y: -4 };

/** Its figure, sitting with its back to the winner: once round, from the nape. */
const BODY: Pt[] = [
  { x: 2, y: -56 },
  { x: 11, y: -46 },
  { x: 20, y: -33 },
  { x: 26, y: -18 },
  { x: 25, y: -5 },
  { x: 17, y: 0 },
  { x: -2, y: 1 },
  { x: -19, y: 1 },
  { x: -23, y: -3 },
  { x: -17, y: -7 },
  { x: -16, y: -24 },
  { x: -19, y: -38 },
  { x: -17, y: -52 },
];
/** Its head, turned to us, round its own middle. */
const HEAD_AT: Pt = { x: -9, y: -64 };
const HEAD: Pt[] = [
  { x: 0, y: -12 },
  { x: 8, y: -13 },
  { x: 16, y: -31 },
  { x: 20, y: -9 },
  { x: 25, y: 3 },
  { x: 15, y: 8 },
  { x: 6, y: 14 },
  { x: 0, y: 16 },
  { x: -6, y: 14 },
  { x: -15, y: 8 },
  { x: -25, y: 3 },
  { x: -20, y: -9 },
  { x: -16, y: -31 },
  { x: -8, y: -13 },
];

/** The figure's stars, and the lines that join them. */
const STARS: Pt[] = [
  { x: 7, y: -95 },
  { x: -25, y: -95 },
  { x: 15, y: -62 },
  { x: -33, y: -62 },
  { x: -9, y: -49 },
  { x: 24, y: -20 },
  { x: 16, y: 0 },
  { x: -20, y: 0 },
];
const LINKS = [
  [0, 2],
  [2, 4],
  [4, 3],
  [3, 1],
  [1, 0],
  [2, 5],
  [5, 6],
  [6, 7],
  [7, 4],
] as const;

/** The tail's middle line, from the fox's rump round to its tip. */
const TAIL: Pt[] = [
  { x: -66, y: -12 },
  { x: -14, y: 2 },
  { x: 50, y: 5 },
  { x: 94, y: -9 },
  { x: 113, y: -44 },
  { x: 103, y: -80 },
  { x: 93, y: -110 },
  { x: 108, y: -142 },
];
/** A point `k` of the way along it (Catmull-Rom through its points). */
function tailAt(k: number, t: number): Pt {
  const n = TAIL.length - 1,
    f = Math.min(n - 1e-6, Math.max(0, k) * n),
    i = Math.floor(f),
    u = f - i,
    p = (j: number) => TAIL[Math.max(0, Math.min(n, j))],
    [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)],
    axis = (q: "x" | "y") =>
      0.5 *
      (2 * b[q] +
        (c[q] - a[q]) * u +
        (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u +
        (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3),
    sway = Math.max(0, k - 0.45) * 13;
  return {
    x: axis("x") + sway * Math.sin(t * 2.6 - k * 3),
    y: axis("y") + 0.4 * sway * Math.cos(t * 2.1 - k * 4),
  };
}
/** Its half width there: slim at the root, full, then drawn out to a point. */
const bushy = (k: number) =>
  (6 + 18 * Math.sin(Math.min(1, k * 1.05) * Math.PI * 0.6) ** 1.5) *
  Math.max(0, 1 - Math.max(0, (k - 0.58) / 0.42) ** 1.7) ** 0.9;

/** The tail unrolled as far as `out`: bands of light, a white tip. */
function tail(
  g: G,
  s: Stage,
  t: number,
  out: number,
  a: number,
  plain: boolean,
) {
  if (out <= 0.03 || a <= 0) return;
  const n = plain ? 24 : 42,
    /** Along it: `k` of what is unrolled, which keeps its own pointed end. */
    cut = Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n,
        p = tailAt(k * out, t),
        q = tailAt(Math.min(1, k * out + 0.01), t),
        b = tailAt(k * out - 0.01, t),
        l = Math.hypot(q.x - b.x, q.y - b.y) || 1;
      return {
        k,
        p,
        nx: (q.y - b.y) / l,
        ny: -(q.x - b.x) / l,
        w: bushy(k) * mix(0.55, 1, out),
      };
    }),
    side = (w: number, ragged = 0) =>
      cut.map((c, i) => {
        const tuft =
            ragged && i % 3 === 1 && c.k > 0.12
              ? ragged * out * (w > 0 ? 1 : 0.4)
              : 0,
          d = c.w * w + Math.sign(w) * tuft * Math.min(1, c.w / 14);
        return s.at({ x: c.p.x + c.nx * d, y: c.p.y + c.ny * d });
      }),
    band = (from: number, to: number, ragged = 0) => [
      ...side(from, ragged),
      ...side(to, ragged).reverse(),
    ];
  solidShape(g, band(1, -1, 3.6), LIGHT.green, INK, 2.2 * s.u, a);
  // From green at its root to violet at its end, a stretch at a time.
  const layers: [number, number, (k: number) => number][] = [
    [1, -1, (k) => mixColour(LIGHT.green, LIGHT.violet, k)],
    [0.72, -0.42, (k) => mixColour(LIGHT.mint, 0xb6a0ff, k)],
    [0.4, 0.02, (k) => mixColour(LIGHT.core, 0xffd9f2, k)],
  ];
  for (const [from, to, tone] of layers) {
    const rough = from === 1 ? 3.6 : 0,
      l = side(from, rough),
      r = side(to, rough);
    for (let i = 0; i < n; i++) {
      g.fillStyle(tone(smoothstep(0.1, 0.85, cut[i].k)), a);
      g.fillPoints([l[i], l[i + 1], r[i + 1], r[i]], true);
    }
  }
  // Ripples of brighter light run along it, as an aurora's do.
  if (!plain) {
    const l = side(0.98),
      r = side(-0.9);
    for (let i = 1; i < n - 4; i++) {
      const wave = Math.sin(cut[i].k * 27 - t * 6);
      if (wave <= 0) continue;
      g.fillStyle(LIGHT.core, 0.34 * a * wave);
      g.fillPoints([l[i], l[i + 1], r[i + 3], r[i + 2]], true);
    }
  }
  // The white of a fox's tail tip, its edge in points.
  const tip = cut.filter((c) => c.k > 0.74),
    edge = (w: number) =>
      tip.map((c) =>
        s.at({
          x: c.p.x + c.nx * c.w * w,
          y: c.p.y + c.ny * c.w * w,
        }),
      );
  if (tip.length > 2) {
    const l = edge(1),
      r = edge(-1),
      bite = s.at(tip[2].p);
    g.fillStyle(FUR.lit, a).fillPoints([...l, ...[...r].reverse(), bite], true);
    g.fillStyle(FUR.shade, a).fillPoints(
      [...edge(-0.35).slice(2), ...[...r].reverse().slice(0, -2)],
      true,
    );
  }
}

/** The fox itself, sitting: haunch, chest, front leg, and its face to us. */
function fox(g: G, s: Stage, t: number, a: number) {
  const breath = 0.8 * Math.sin(t * 3),
    at = (p: Pt) => s.at({ x: FOX.x + p.x, y: FOX.y + p.y }),
    set = (pts: [number, number][]) => pts.map(([x, y]) => at({ x, y }));
  solidShape(g, BODY.map(at), FUR.base, INK, 2.2 * s.u, a);
  // Its back and haunch are turned from the light.
  g.fillStyle(FUR.shade, a).fillPoints(
    set([
      [2, -56],
      [11, -46],
      [20, -33],
      [26, -18],
      [25, -5],
      [17, 0],
      [5, 0.6],
      [15, -10],
      [13, -26],
      [6, -40],
    ]),
    true,
  );
  // Chest ruff in points, and the near front leg down to its paw.
  g.fillStyle(FUR.lit, a).fillPoints(
    set([
      [-17, -50],
      [1, -50],
      [-1, -36],
      [-5, -40],
      [-8, -28],
      [-11, -37],
      [-16, -31],
    ]),
    true,
  );
  g.lineStyle(1.7 * s.u, INK, 0.9 * a);
  g.strokePoints(
    set([
      [-6, -24],
      [-7, -8],
      [-13, -3],
    ]),
  );
  g.strokePoints(
    set([
      [2, -4],
      [5, -14],
      [13, -19],
      [20, -15],
    ]),
  );
  const h = (p: Pt) =>
      at({ x: HEAD_AT.x + p.x, y: HEAD_AT.y + p.y + breath * 0.6 }),
    face = (pts: [number, number][]) => pts.map(([x, y]) => h({ x, y }));
  solidShape(g, HEAD.map(h), FUR.base, INK, 2.2 * s.u, a);
  // Ears: the season's mint within, violet at the tips.
  for (const way of [-1, 1]) {
    g.fillStyle(LIGHT.violet, a).fillPoints(
      face([
        [16 * way, -30],
        [18.2 * way, -20],
        [12 * way, -21.5],
      ]),
      true,
    );
    g.fillStyle(LIGHT.mint, a).fillPoints(
      face([
        [14.4 * way, -20.6],
        [17 * way, -10],
        [10.6 * way, -12.6],
      ]),
      true,
    );
    // Cheeks: white, in points, shaded under on the far side.
    g.fillStyle(way < 0 ? FUR.lit : 0xf3f8ff, a).fillPoints(
      face([
        [0, 3],
        [9 * way, -1],
        [23 * way, 2.6],
        [14.6 * way, 7.4],
        [6 * way, 13],
        [0, 15],
      ]),
      true,
    );
  }
  g.fillStyle(LIGHT.mint, a).fillPoints(
    face([
      [0, -11],
      [3, -6],
      [0, 0],
      [-3, -6],
    ]),
    true,
  );
  // Eyes shut and smiling, a small nose.
  g.lineStyle(2.3 * s.u, INK, a);
  for (const way of [-1, 1])
    g.strokePoints(
      face([
        [6 * way, 0.4],
        [8 * way, -2.6],
        [11 * way, -3.2],
        [14 * way, -0.6],
      ]),
    );
  g.fillStyle(INK, a).fillPoints(
    face([
      [-2.8, 7],
      [2.8, 7],
      [0, 10.6],
    ]),
    true,
  );
}

/** The figure in stars: they fall into place, lines join them. */
function figure(g: G, s: Stage, t: number, leave: number, a: number) {
  const place = (i: number): Pt => {
    const k = easeOut(span(t, i * 0.018, i * 0.018 + 0.2)),
      drift = leave * (12 + 22 * hash(i + 5));
    return {
      x: FOX.x + STARS[i].x + 34 * (1 - k) + drift * (hash(i) - 0.5) * 0.8,
      y: Math.max(-140, FOX.y + STARS[i].y - 74 * (1 - k) - drift),
    };
  };
  const lines =
    a *
    Math.max(
      smoothstep(0.22, 0.34, t) * (1 - smoothstep(0.46, 0.7, t)),
      smoothstep(2.35, 2.5, t) * (1 - smoothstep(2.55, 2.8, t)),
    );
  if (lines > 0)
    for (const [w, colour] of [
      [3.6, INK],
      [1.6, LOOK.hot],
    ] as const) {
      g.lineStyle(w * s.u, colour, lines);
      for (const [i, j] of LINKS) {
        const p = s.at(place(i)),
          q = s.at(place(j));
        g.lineBetween(p.x, p.y, q.x, q.y);
      }
    }
  STARS.forEach((_, i) => {
    const k = span(t, i * 0.018, i * 0.018 + 0.2),
      p = s.at(place(i)),
      show = a * Math.min(1, k * 4);
    if (show <= 0) return;
    if (k < 1)
      g.fillStyle(LOOK.hot, 0.6 * show).fillTriangle(
        p.x - 3 * s.u,
        p.y - 2 * s.u,
        p.x + 3 * s.u,
        p.y + 2 * s.u,
        p.x + 12 * s.u,
        p.y - 25 * s.u,
      );
    // On its coat they stay as small bright points.
    const size = mix(8.5, 4.6, smoothstep(0.42, 0.6, t) * (1 - leave));
    cutStar(g, p.x, p.y, size * s.u, LOOK.star, show, 0.3 * Math.sin(t + i));
  });
}

export const AURORA_FOX: DrawnVictory = {
  length: LENGTH,
  still: 1,
  reach: { w: 284, h: 212, feet: 0.69 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      a = Math.min(1, t * 9) * (1 - smoothstep(2.6, LENGTH, t)),
      leave = smoothstep(2.35, LENGTH, t),
      fur = a * smoothstep(0.38, 0.52, t) * (1 - smoothstep(2.35, 2.6, t)),
      out = pop(span(t, 0.42, 0.85)) * (1 - smoothstep(2.2, 2.65, t)),
      steps = plain ? 4 : 9;
    if (a <= 0) return;
    softPool(
      under,
      s,
      { x: FOX.x, y: FOX.y + 1, w: 84, flat },
      INK,
      0.55 * fur,
      steps,
    );
    softPool(
      under,
      s,
      { x: 24, y: 2, w: 214, flat },
      LIGHT.green,
      0.5 * a * Math.max(0, Math.min(1, out)),
      steps,
    );
    contactShadow(under, s, { x: FOX.x + 1, y: FOX.y, w: 48 }, fur);
    tail(
      under,
      s,
      t,
      Math.min(1, out),
      a * (1 - smoothstep(2.25, 2.62, t)),
      plain,
    );
    if (fur > 0) fox(under, s, t, fur);
    figure(under, s, t, leave, a);
  },
};
