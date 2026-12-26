import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  billow,
  curveAt,
  cutStar,
  disc,
  limb,
  outOf,
  roundOff,
  softPool,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Sweet Dreams (Snoozaku's feat): a long low cloud full of stars drifts in
 * behind the winner, a little dream baku fast asleep on it at the left, in
 * a starry nightcap; a bubble at its trunk swells and shrinks as it
 * breathes, and stars float up out of the cloud.
 *
 * Seconds: in place at 0.6; breathing from then on; 2.35–2.95 the baku
 * sinks deep into the cloud, and the cloud thins away puff by puff.
 */
const LENGTH = 3;

const FUR = { ink: 0x33235c, base: 0x9c84dc, lit: 0xc4b2f5, shade: 0x6f58b4 };
const CREAM = { base: 0xfbeed6, shade: 0xd9c3b9 };
const CAP = { base: 0x4a3a9c, lit: 0x6f5cc8, shade: 0x33286f };
const CLOUD = { ink: 0x7d6cb8, base: 0xe3dafc, lit: 0xffffff, shade: 0xb7a6e8 };
const STAR = { ink: 0x6a4c1d, lit: 0xfff7cf, shade: 0xffcf55 };

const pts = (l: [number, number][]): Pt[] => l.map(([x, y]) => ({ x, y }));

/** The cloud's puffs, back row then front: place, size. */
interface Puff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  seed: number;
}
const BACK: Puff[] = [
  { x: 40, y: -21, rx: 21, ry: 11, seed: 4 },
  { x: 12, y: -31, rx: 27, ry: 17, seed: 2 },
  { x: -22, y: -37, rx: 34, ry: 22, seed: 5 },
  { x: -58, y: -34, rx: 36, ry: 21, seed: 1 },
  { x: -96, y: -28, rx: 30, ry: 17, seed: 3 },
];
const FRONT: Puff[] = [
  { x: 28, y: -14, rx: 25, ry: 10, seed: 8 },
  { x: -4, y: -16, rx: 34, ry: 15, seed: 6 },
  { x: -106, y: -13, rx: 27, ry: 9, seed: 9 },
  { x: -42, y: -16, rx: 36, ry: 15, seed: 10 },
  { x: -76, y: -12, rx: 36, ry: 11, seed: 7 },
];

/** In from the left, then slowly on. */
const driftAt = (t: number) =>
  -20 * (1 - easeOut(span(t, 0, 0.6))) + 3 * Math.sin(t * 1.3) + 2.5 * t;
/** How big a puff is: they gather one by one and draw in the same way. */
const fullAt = (t: number, seed: number) =>
  easeOut(span(t, 0.018 * seed, 0.2 + 0.03 * seed)) *
  (1 - 0.35 * smoothstep(2.4 + 0.022 * seed, 2.72 + 0.022 * seed, t));
/** The cloud thins into the air, once the baku has sunk into it. */
const shownAt = (t: number) => 1 - smoothstep(2.62, 2.92, t);

/** One row of the cloud as one thing: rim, body, light on top. */
function cloud(g: G, s: Stage, row: Puff[], t: number, plain: boolean) {
  const n = plain ? 18 : 30,
    shapes = row.flatMap((o) => {
      const k = fullAt(t, o.seed);
      if (k <= 0.02) return [];
      const shape = billow(1, 1, o.seed, { n, roll: t * 0.7, puffs: 5 }),
        layer = (size: number, up: number, more = 0) =>
          shape.map((p) =>
            s.at({
              x: o.x + p.x * (o.rx * size * k + more),
              // Flat below, as a cloud lies on the air.
              y: o.y + up * k + Math.min(0.62, p.y) * (o.ry * size * k + more),
            }),
          );
      return [layer];
    });
  g.fillStyle(CLOUD.ink);
  for (const l of shapes) g.fillPoints(l(1, 0, 1.9), true);
  g.fillStyle(CLOUD.shade);
  for (const l of shapes) g.fillPoints(l(1, 0), true);
  g.fillStyle(CLOUD.base);
  for (const l of shapes) g.fillPoints(l(0.88, -1.8), true);
  g.fillStyle(CLOUD.lit);
  for (const l of shapes) g.fillPoints(l(0.62, -4), true);
}

/** Stars caught in it, twinkling in turn. */
function stars(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 6 : 11;
  for (let i = 0; i < n; i++) {
    const x = mix(-114, 46, (i + 0.5 * hash(i)) / n),
      k = fullAt(t, i % 10),
      shown = Math.min(1, k * 1.5) * shownAt(t),
      glow = 0.8 + 0.2 * Math.sin(t * 4 + i * 2.1),
      p = s.at({ x, y: -13 - 13 * hash(i + 7) });
    cutStar(
      g,
      p.x,
      p.y,
      mix(4, 7, hash(i + 3)) * glow * k * s.u,
      STAR,
      shown,
      0.2 * Math.sin(t * 2 + i),
    );
  }
  // Dreams: a few let go of the cloud and float up.
  for (let i = 0; i < (plain ? 4 : 8); i++) {
    const at = 0.5 + i * 0.21,
      k = span(t, at, at + 1.15);
    if (k <= 0 || k >= 1) continue;
    const x = [50, 26, 62, 40, 70, 34, 58, 46][i],
      p = s.at({ x: x + 6 * Math.sin(k * 6 + i), y: -34 - 62 * k });
    cutStar(
      g,
      p.x,
      p.y,
      mix(4.6, 7.4, hash(i + 13)) * s.u,
      STAR,
      Math.min(1, k * 5, (1 - k) * 2.6),
      k * 2 + i,
    );
  }
}

/** The baku lies on its belly, its head down on its paws, facing left. */
const BAKU: Pt = { x: -58, y: -35 };
const BELLY = pts([
  [-26, 8],
  [-24, -16],
  [-10, -31],
  [12, -34],
  [32, -25],
  [40, -6],
  [36, 9],
  [4, 13],
]);
const SADDLE = pts([
  [-3, -34],
  [18, -34],
  [24, -14],
  [21, 13],
  [0, 13],
  [3, -12],
]);
const HEAD = pts([
  [-51, -4],
  [-52, -18],
  [-43, -31],
  [-27, -34],
  [-13, -26],
  [-9, -11],
  [-17, 3],
  [-34, 8],
]);
/** From its face out over the cloud, its tip turned up. */
const TRUNK = pts([
  [-38, -7],
  [-52, -1],
  [-65, -1],
  [-72, -9],
  [-70, -20],
]);
const NIGHTCAP = pts([
  [-46, -27],
  [-38, -43],
  [-22, -54],
  [-3, -53],
  [10, -43],
  [15, -28],
  [6, -34],
  [-4, -36],
  [-10, -25],
  [-28, -36],
]);

function baku(g: G, s: Stage, t: number, plain: boolean) {
  const up =
    easeOut(span(t, 0.17, 0.52)) * (1 - smoothstep(2.32, 2.72, t) ** 1.3);
  if (up <= 0.02) return;
  const breath = Math.sin((t - 0.6) * 4.2),
    per = plain ? 2 : 4,
    // Sunk in the cloud, whose front puffs hide the edge.
    pen = outOf(g, s.at({ x: 0, y: -11 }).y),
    low = (x: number, y: number) =>
      s.at({
        x: BAKU.x + x,
        y: BAKU.y + y + 66 * (1 - up),
      }),
    body = (p: Pt) => low(p.x, p.y * (1 + 0.035 * breath)),
    head = (p: Pt) => low(p.x, p.y + 1.3 * breath);
  // A round tail at the far end.
  const bob = body({ x: 43, y: -12 });
  pen.spot(bob, 8 * s.u, FUR.ink);
  pen.spot(bob, 6.2 * s.u, FUR.lit);
  pen.solid(roundOff(BELLY, per).map(body), FUR.base, FUR.ink, 2 * s.u);
  pen.fill(roundOff(SADDLE, per).map(body), CREAM.base);
  if (!plain) {
    pen.fill(
      roundOff(
        pts([
          [16, -20],
          [24, -14],
          [21, 13],
          [8, 13],
          [16, -2],
        ]),
        3,
      ).map(body),
      CREAM.shade,
    );
    pen.fill(
      roundOff(
        pts([
          [33, -18],
          [40, -6],
          [36, 9],
          [24, 11],
          [30, -4],
        ]),
        3,
      ).map(body),
      FUR.shade,
    );
  }
  pen.line(
    pts([
      [-3, -34],
      [3, -12],
      [0, 13],
    ]).map(body),
    1.2 * s.u,
    FUR.ink,
    0.5,
  );
  pen.line(
    pts([
      [18, -33],
      [24, -14],
      [21, 13],
    ]).map(body),
    1.2 * s.u,
    FUR.ink,
    0.5,
  );
  // A small round ear, then the head.
  const ear = roundOff(
    pts([
      [-14, -12],
      [-8, -20],
      [0, -14],
      [-2, -3],
      [-10, -1],
    ]),
    per,
  ).map(head);
  pen.solid(roundOff(HEAD, per).map(head), FUR.base, FUR.ink, 2 * s.u);
  pen.fill(
    roundOff(
      pts([
        [-48, -14],
        [-42, -26],
        [-28, -30],
        [-20, -24],
        [-34, -20],
        [-42, -10],
      ]),
      per,
    ).map(head),
    FUR.lit,
  );
  pen.solid(ear, FUR.shade, FUR.ink, 1.8 * s.u);
  // Its trunk lies along the cloud and turns up at the end, to breathe.
  const trunk = (wide: number) =>
    limb(TRUNK, (k) => mix(8, 4.6, k) * wide, 11).map(head);
  pen.solid(trunk(1), FUR.base, FUR.ink, 2 * s.u);
  const root = head({ x: -41, y: -7 });
  pen.spot(root, 9 * s.u, FUR.base);
  if (!plain)
    for (const k of [0.45, 0.62, 0.78]) {
      const p = curveAt(TRUNK, k);
      pen.line(
        [
          head({ x: p.x - 3.4, y: p.y - 3 }),
          head({ x: p.x + 1.5, y: p.y + 4 }),
        ],
        1.2 * s.u,
        FUR.shade,
      );
    }
  // Shut eye with lashes, a warm cheek.
  const cheek = head({ x: -28, y: -5 });
  if (pen.seen(cheek))
    g.fillStyle(0xff9fc4, 0.8).fillEllipse(
      cheek.x,
      cheek.y,
      11 * s.u,
      6.5 * s.u,
      14,
    );
  pen.line(
    pts([
      [-39, -15],
      [-36.5, -11.6],
      [-32, -10.6],
      [-27.6, -12],
      [-25.5, -15.6],
    ]).map(head),
    2 * s.u,
    FUR.ink,
  );
  // An ear, then the cap: a soft cone that flops back, a star on its end.
  const flop = 1.6 * Math.sin((t - 0.8) * 4.2),
    cap = (p: Pt) => head({ x: p.x, y: p.y + flop * smoothstep(-20, 14, p.x) });
  pen.solid(roundOff(NIGHTCAP, per).map(cap), CAP.base, FUR.ink, 2 * s.u);
  pen.fill(
    roundOff(
      pts([
        [-41, -32],
        [-34, -44],
        [-20, -51],
        [-6, -50],
        [-20, -44],
        [-30, -36],
      ]),
      per,
    ).map(cap),
    CAP.lit,
  );
  for (const [x, y, r] of plain
    ? [[-20, -44, 4.6]]
    : [
        [-24, -43, 4.6],
        [-7, -45, 4],
      ]) {
    const p = cap({ x, y });
    if (pen.seen(p)) cutStar(g, p.x, p.y, r * s.u, STAR, 1, 0.3);
  }
  const wool = limb(
    pts([
      [-49, -22],
      [-41, -31],
      [-27, -36],
      [-13, -30],
      [-7, -20],
    ]),
    (k) => 4.6 + 0.9 * Math.abs(Math.sin(k * 14)),
    plain ? 9 : 16,
  ).map(head);
  pen.solid(wool, CREAM.base, FUR.ink, 1.8 * s.u);
  const pom = cap({ x: 16, y: -24 });
  pen.spot(pom, 8.4 * s.u, FUR.ink);
  pen.spot(pom, 6.6 * s.u, CREAM.base);
  if (pen.seen(pom)) cutStar(g, pom.x, pom.y, 4.8 * s.u, STAR, 1);
  const nose = head({ x: -70, y: -22 });
  if (pen.seen(nose)) bubble(g, s, nose, breath, up);
}

/** The bubble on the end of its trunk, as big as the breath it holds. */
function bubble(g: G, s: Stage, from: Pt, breath: number, up: number) {
  const r = mix(4, 11, 0.5 + 0.5 * breath) * up * s.u,
    x = from.x,
    y = from.y - r * 0.9;
  g.fillStyle(0xd9f4ff, 0.42);
  disc(g, x, y, r);
  g.lineStyle(1.5 * s.u, 0xffffff, 0.95).strokeEllipse(x, y, r * 2, r * 2, 20);
  g.fillStyle(0xffffff, 0.95).fillEllipse(
    x - r * 0.36,
    y - r * 0.42,
    r * 0.5,
    r * 0.34,
    9,
  );
}

export const SWEET_DREAMS: DrawnVictory = {
  length: LENGTH,
  still: 0.95,
  reach: { w: 290, h: 142, feet: 0.6 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x + driftAt(t) * sc, y, sc),
      a = smoothstep(0, 0.4, t) * (1 - smoothstep(2.4, 2.9, t));
    // It floats low: its shade lies on the floor under all of it.
    softPool(
      under,
      s,
      { x: -38, y: 4, w: 172, flat: flat * 0.8 },
      FUR.ink,
      0.38 * a,
      plain ? 5 : 12,
    );
    const air = faded(under, shownAt(t));
    cloud(air, s, BACK, t, plain);
    baku(under, s, t, plain);
    cloud(air, s, FRONT, t, plain);
    stars(under, s, t, plain);
  },
};
